const { getGuild, saveGuild } = require('../../utils/getGuild');
const { getUser, saveUser, getLevelFromXp } = require('../../utils/getUser');
const { EmbedBuilder } = require('discord.js');
const { MusicQueue } = require('../../utils/musicManager');
const { containsBadWord, containsCustomBadWord } = require('../../utils/badwords');

const spamMap = new Map();
// Track protected role pings per user: key = userId-guildId, value = { count, firstPing }
const pingTracker = new Map();

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;

    const guildData = getGuild(message.guild.id);

    // ── Crown react when owner is mentioned ──────────────────────────────────
    if (guildData.chat?.reactWithCrown !== false) {
      const ownerId = process.env.OWNER_ID;
      const botOwners = guildData.botOwners || [];
      const allOwners = [ownerId, ...botOwners].filter(Boolean);
      const ownerMentioned = message.mentions.users.some(u => allOwners.includes(u.id));
      if (ownerMentioned) await message.react('👑').catch(() => {});
    }

    // ── Word Filter ───────────────────────────────────────────────────────────
    if (guildData.wordFilter?.enabled) {
      const matched = containsBadWord(message.content) || containsCustomBadWord(message.content, guildData.wordFilter.words || []);
      if (matched) {
        await handleWordViolation(message, matched, guildData);
        return;
      }
    }

    // ── Protected Role Ping Limit ─────────────────────────────────────────────
    if (guildData.protectedRoles?.enabled && guildData.protectedRoles.roleIds?.length > 0) {
      const mentionedProtected = message.mentions.roles.some(r => guildData.protectedRoles.roleIds.includes(r.id));
      if (mentionedProtected) {
        const blocked = await handleProtectedPing(message, guildData);
        if (blocked) return;
      }
    }

    // ── @Bot mention — music commands only ───────────────────────────────────
    if (message.mentions.has(client.user.id)) {
      await handleMentionCommands(message, client);
      return;
    }

    // ── Auto-mod ─────────────────────────────────────────────────────────────
    if (guildData.moderation.autoMod.enabled) {
      await handleAutoMod(message, guildData);
    }

    // ── XP / Leveling ────────────────────────────────────────────────────────
    if (guildData.leveling.enabled) {
      await handleXP(message, guildData, client);
    }
  },
};

// ─── Word Filter Handler ──────────────────────────────────────────────────────
async function handleWordViolation(message, matchedWord, guildData) {
  if (message.member.permissions.has('ManageMessages')) return;
  await message.delete().catch(() => {});
  const embed = new EmbedBuilder()
    .setColor(0xed4245)
    .setTitle('🚫 Message Removed')
    .setDescription(`<@${message.author.id}>, your message was removed for containing **prohibited language**.\nPlease keep the chat clean and respectful! 🙏`)
    .setFooter({ text: 'Shadow Realms • Word Filter' })
    .setTimestamp();
  const warn = await message.channel.send({ embeds: [embed] });
  setTimeout(() => warn.delete().catch(() => {}), 8000);
  if (guildData.moderation.logChannelId) {
    const logChannel = message.guild.channels.cache.get(guildData.moderation.logChannelId);
    if (logChannel) {
      await logChannel.send({ embeds: [new EmbedBuilder().setColor(0xed4245).setTitle('🚫 Word Filter Triggered')
        .addFields(
          { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
          { name: 'Channel', value: `${message.channel}`, inline: true },
          { name: 'Matched', value: `\`${matchedWord}\``, inline: true },
          { name: 'Message', value: message.content.slice(0, 500) },
        ).setTimestamp()] }).catch(() => {});
    }
  }
}

// ─── Protected Role Ping Handler ─────────────────────────────────────────────
async function handleProtectedPing(message, guildData) {
  if (message.member.permissions.has('Administrator')) return false;
  const botOwners = [process.env.OWNER_ID, ...(guildData.botOwners || [])].filter(Boolean);
  if (botOwners.includes(message.author.id)) return false;

  const key = `${message.author.id}-${message.guild.id}`;
  const now = Date.now();
  const windowMs = guildData.protectedRoles.windowMs || 600000;
  const maxPings = guildData.protectedRoles.maxPings || 2;

  const data = pingTracker.get(key) || { count: 0, firstPing: now };
  if (now - data.firstPing > windowMs) { data.count = 0; data.firstPing = now; }
  data.count++;
  pingTracker.set(key, data);

  if (data.count > maxPings) {
    await message.delete().catch(() => {});
    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle('⚠️ Ping Limit Reached')
      .setDescription(`<@${message.author.id}>, you can only ping protected roles **${maxPings} times** every 10 minutes.\nYour message has been removed.`)
      .setFooter({ text: 'Shadow Realms • Protected Role System' })
      .setTimestamp();
    const warn = await message.channel.send({ embeds: [embed] });
    setTimeout(() => warn.delete().catch(() => {}), 8000);
    if (guildData.moderation.logChannelId) {
      const logChannel = message.guild.channels.cache.get(guildData.moderation.logChannelId);
      if (logChannel) {
        await logChannel.send({ embeds: [new EmbedBuilder().setColor(0xfee75c).setTitle('⚠️ Protected Ping Blocked')
          .addFields(
            { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
            { name: 'Channel', value: `${message.channel}`, inline: true },
            { name: 'Ping Count', value: `${data.count}/${maxPings}`, inline: true },
          ).setTimestamp()] }).catch(() => {});
      }
    }
    return true;
  }
  return false;
}

// ─── Mention commands — music only, no AI chat ───────────────────────────────
async function handleMentionCommands(message, client) {
  const content = message.content.replace(/<@!?[\d]+>/g, '').trim().toLowerCase();

  // Empty mention — just react, don't reply
  if (!content) {
    await message.react('👋').catch(() => {});
    return;
  }

  if (content === 'join') {
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) { await message.reply('You need to be in a voice channel first!'); return; }
    let queue = client.music.get(message.guild.id);
    if (queue) { await message.reply('I\'m already in a voice channel!'); return; }
    queue = new MusicQueue(message.guild, voiceChannel, message.channel, client);
    client.music.set(message.guild.id, queue);
    await message.reply(`✅ Joined **${voiceChannel.name}**!`);
    return;
  }

  if (content.startsWith('p ')) {
    const query = content.slice(2).trim();
    if (!query) { await message.reply('Please provide a song name or URL!'); return; }
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) { await message.reply('You need to be in a voice channel first!'); return; }

    const loadingMsg = await message.reply('🔍 Searching...');
    try {
      let queue = client.music.get(message.guild.id);
      if (!queue) {
        queue = new MusicQueue(message.guild, voiceChannel, message.channel, client);
        client.music.set(message.guild.id, queue);
      }
      const song = await queue.addSong(query);
      song.requestedBy = message.author.tag;
      const wasEmpty = queue.songs.length === 1;
      if (wasEmpty) await queue.playSong(queue.songs[0]);

      const embed = new EmbedBuilder()
        .setColor(0x1db954)
        .setTitle(wasEmpty ? '🎵 Now Playing' : '📋 Added to Queue')
        .setDescription(`**[${song.title}](${song.url})**`)
        .setThumbnail(song.thumbnail)
        .addFields(
          { name: 'Duration', value: song.duration || 'Unknown', inline: true },
          { name: 'Requested by', value: message.author.tag, inline: true },
        )
        .setTimestamp();

      await loadingMsg.edit({ content: null, embeds: [embed] });
      await queue.sendControlPanel(message.channel);
    } catch (err) {
      await loadingMsg.edit(`❌ Error: ${err.message}`);
    }
    return;
  }

  if (content === 'stop') {
    const queue = client.music.get(message.guild.id);
    if (!queue) { await message.reply('Nothing is playing!'); return; }
    queue.destroy();
    await message.reply('⏹️ Stopped music!');
    return;
  }

  if (content === 'skip') {
    const queue = client.music.get(message.guild.id);
    if (!queue || !queue.songs.length) { await message.reply('Nothing to skip!'); return; }
    queue.skip();
    await message.reply('⏭️ Skipped!');
    return;
  }

  if (content === 'pause') {
    const queue = client.music.get(message.guild.id);
    if (!queue) { await message.reply('Nothing is playing!'); return; }
    queue.pause();
    await message.reply('⏸️ Paused!');
    return;
  }

  if (content === 'resume') {
    const queue = client.music.get(message.guild.id);
    if (!queue) { await message.reply('Nothing is playing!'); return; }
    queue.resume();
    await message.reply('▶️ Resumed!');
    return;
  }

  if (content === 'queue' || content === 'q') {
    const queue = client.music.get(message.guild.id);
    if (!queue || !queue.songs.length) { await message.reply('Queue is empty!'); return; }
    const list = queue.songs.slice(0, 10).map((s, i) =>
      i === 0 ? `▶️ **${s.title}**` : `${i}. ${s.title}`
    ).join('\n');
    await message.reply(`🎵 **Queue:**\n${list}`);
    return;
  }

  // Unknown mention command — show quick help, don't chat
  await message.reply({
    content: [
      '> **Shadow Realms Bot** — Mention Commands',
      '> `@bot join` — Join your voice channel',
      '> `@bot p <song>` — Play a song',
      '> `@bot skip` • `@bot stop` • `@bot pause` • `@bot resume` • `@bot queue`',
      '> Use `/help` for all slash commands!',
    ].join('\n'),
  });
}

// ─── Auto-mod ─────────────────────────────────────────────────────────────────
async function handleAutoMod(message, guildData) {
  const { autoMod } = guildData.moderation;
  const member = message.member;

  if (autoMod.ignoredChannels.includes(message.channel.id)) return;
  if (member.roles.cache.some(r => autoMod.ignoredRoles.includes(r.id))) return;
  if (member.permissions.has('ManageMessages')) return;

  if (autoMod.antiLink) {
    const urlRegex = /https?:\/\/[^\s]+/gi;
    if (urlRegex.test(message.content)) {
      await message.delete().catch(() => {});
      const warn = await message.channel.send(`<@${message.author.id}> ⚠️ Links are not allowed here!`);
      setTimeout(() => warn.delete().catch(() => {}), 5000);
      return;
    }
  }

  if (autoMod.antiInvite) {
    const inviteRegex = /(discord\.gg|discord\.com\/invite)\/[a-zA-Z0-9]+/gi;
    if (inviteRegex.test(message.content)) {
      await message.delete().catch(() => {});
      const warn = await message.channel.send(`<@${message.author.id}> ⚠️ Discord invites are not allowed here!`);
      setTimeout(() => warn.delete().catch(() => {}), 5000);
      return;
    }
  }

  if (autoMod.antiCaps && message.content.length > 10) {
    const upper = message.content.replace(/[^a-zA-Z]/g, '');
    if (upper.length > 0 && (upper.split('').filter(c => c === c.toUpperCase()).length / upper.length) > 0.7) {
      await message.delete().catch(() => {});
      const warn = await message.channel.send(`<@${message.author.id}> ⚠️ Please don't use excessive caps!`);
      setTimeout(() => warn.delete().catch(() => {}), 5000);
      return;
    }
  }

  if (autoMod.antiMassMention) {
    const mentions = message.mentions.users.size + message.mentions.roles.size;
    if (mentions >= autoMod.maxMentions) {
      await message.delete().catch(() => {});
      const warn = await message.channel.send(`<@${message.author.id}> ⚠️ Too many mentions!`);
      setTimeout(() => warn.delete().catch(() => {}), 5000);
      return;
    }
  }

  if (autoMod.antiSpam) {
    const key = `${message.author.id}-${message.guild.id}`;
    const now = Date.now();
    const userData = spamMap.get(key) || { count: 0, lastMessage: now };
    if (now - userData.lastMessage < autoMod.spamInterval) {
      userData.count++;
    } else {
      userData.count = 1;
    }
    userData.lastMessage = now;
    spamMap.set(key, userData);
    if (userData.count >= autoMod.spamThreshold) {
      await message.delete().catch(() => {});
      const warn = await message.channel.send(`<@${message.author.id}> ⚠️ Stop spamming!`);
      setTimeout(() => warn.delete().catch(() => {}), 5000);
      spamMap.delete(key);
    }
  }
}

// ─── XP / Leveling ────────────────────────────────────────────────────────────
async function handleXP(message, guildData, client) {
  const userData = getUser(message.author.id, message.guild.id);
  const now = Date.now();
  const cooldown = (guildData.leveling.xpCooldown || 60) * 1000;

  if (userData.lastXpGain && now - new Date(userData.lastXpGain).getTime() < cooldown) return;

  const xpGain = guildData.leveling.xpPerMessage || 15;
  const oldLevel = getLevelFromXp(userData.xp);

  userData.xp += xpGain;
  userData.totalXp += xpGain;
  userData.lastXpGain = new Date().toISOString();
  saveUser(userData);

  const newLevel = getLevelFromXp(userData.xp);

  if (newLevel > oldLevel) {
    const levelMsg = guildData.leveling.levelUpMessage
      .replace('{user}', `<@${message.author.id}>`)
      .replace('{level}', newLevel);

    const channel = guildData.leveling.channelId
      ? message.guild.channels.cache.get(guildData.leveling.channelId)
      : message.channel;

    if (channel) {
      const embed = new EmbedBuilder()
        .setColor(0xffd700)
        .setDescription(`🎉 ${levelMsg}`)
        .setTimestamp();
      await channel.send({ embeds: [embed] }).catch(() => {});
    }

    if (guildData.leveling.roleRewards?.length > 0) {
      const reward = guildData.leveling.roleRewards.find(r => r.level === newLevel);
      if (reward) {
        const role = message.guild.roles.cache.get(reward.roleId);
        if (role) await message.member.roles.add(role).catch(() => {});
      }
    }
  }
}
