const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('./getGuild');

const tracker = new Map();

function antiNukeTracker(userId, guildId, action, threshold, timeWindow) {
  const key = `${guildId}-${userId}-${action}`;
  const now = Date.now();

  if (!tracker.has(key)) {
    tracker.set(key, { count: 1, firstAction: now });
    setTimeout(() => tracker.delete(key), timeWindow);
    return false;
  }

  const data = tracker.get(key);
  data.count++;
  if (data.count >= threshold) { tracker.delete(key); return true; }
  return false;
}

async function antiNukeAction(guild, executor, guildData, client, reason) {
  const { antinuke } = guildData;
  if (antinuke.whitelistedUsers.includes(executor.id)) return;
  if (executor.id === guild.ownerId) return;
  if (executor.id === client.user.id) return;

  const member = await guild.members.fetch(executor.id).catch(() => null);
  if (member && antinuke.whitelistedRoles.some(r => member.roles.cache.has(r))) return;

  const action = antinuke.punishAction || 'ban';
  try {
    if (action === 'ban') await guild.members.ban(executor.id, { reason: `[AntiNuke] ${reason}` });
    else if (action === 'kick' && member) await member.kick(`[AntiNuke] ${reason}`);
    else if (action === 'strip' && member) {
      const roles = member.roles.cache.filter(r => r.id !== guild.id);
      await member.roles.remove(roles, `[AntiNuke] ${reason}`).catch(() => {});
    }
  } catch {}

  if (antinuke.logChannelId) {
    const logChannel = guild.channels.cache.get(antinuke.logChannelId);
    if (logChannel) {
      const embed = new EmbedBuilder()
        .setColor(0xff0000)
        .setTitle('🛡️ AntiNuke Triggered')
        .addFields(
          { name: 'Reason', value: reason },
          { name: 'Executor', value: `${executor.tag} (${executor.id})` },
          { name: 'Action Taken', value: action.toUpperCase() }
        )
        .setTimestamp();
      await logChannel.send({ embeds: [embed] }).catch(() => {});
    }
  }
}

module.exports = { antiNukeTracker, antiNukeAction };
