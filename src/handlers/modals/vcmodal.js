const { MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = async function (interaction, args, client) {
  const action = args[0];
  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel) return interaction.reply({ embeds: [errorEmbed('Error', 'You must be in your VC!')], flags: MessageFlags.Ephemeral });

  const vc = db.findOne('custom_vc', { channelId: voiceChannel.id });
  if (!vc) return interaction.reply({ embeds: [errorEmbed('Error', 'Not a custom VC.')], flags: MessageFlags.Ephemeral });
  if (vc.ownerId !== interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Not Owner', 'Only the VC owner can do this!')], flags: MessageFlags.Ephemeral });

  if (action === 'rename') {
    const name = interaction.fields.getTextInputValue('name');
    await voiceChannel.setName(name);
    vc.name = name; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Renamed ✏️', `VC renamed to **${name}**`)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'limit') {
    const limit = parseInt(interaction.fields.getTextInputValue('limit'));
    if (isNaN(limit) || limit < 0 || limit > 99) return interaction.reply({ embeds: [errorEmbed('Invalid', 'Enter a number between 0-99.')], flags: MessageFlags.Ephemeral });
    await voiceChannel.setUserLimit(limit);
    vc.userLimit = limit; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Limit Set 👥', `User limit set to **${limit === 0 ? 'Unlimited' : limit}**`)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'bitrate') {
    const kbps = parseInt(interaction.fields.getTextInputValue('bitrate'));
    if (isNaN(kbps) || kbps < 8 || kbps > 384) return interaction.reply({ embeds: [errorEmbed('Invalid', 'Enter a value between 8-384 kbps.')], flags: MessageFlags.Ephemeral });
    await voiceChannel.setBitrate(kbps * 1000);
    vc.bitrate = kbps * 1000; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Bitrate Set 📢', `Bitrate set to **${kbps}kbps**`)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'trust') {
    const userId = interaction.fields.getTextInputValue('userid').trim();
    const targetMember = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!targetMember) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    if (!vc.trustedUsers) vc.trustedUsers = [];
    if (!vc.trustedUsers.includes(userId)) vc.trustedUsers.push(userId);
    await voiceChannel.permissionOverwrites.edit(userId, { Connect: true, Speak: true, ViewChannel: true });
    db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Trusted ✅', `${targetMember.user.tag} can now join your VC.`)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'untrust') {
    const userId = interaction.fields.getTextInputValue('userid').trim();
    if (!vc.trustedUsers) vc.trustedUsers = [];
    vc.trustedUsers = vc.trustedUsers.filter(id => id !== userId);
    await voiceChannel.permissionOverwrites.delete(userId).catch(() => {});
    db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Untrusted ❌', 'User removed from trusted list.')], flags: MessageFlags.Ephemeral });
  }

  if (action === 'kick') {
    const userId = interaction.fields.getTextInputValue('userid').trim();
    const targetMember = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!targetMember) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    if (targetMember.voice.channelId !== voiceChannel.id) return interaction.reply({ embeds: [errorEmbed('Not in VC', 'That user is not in your VC.')], flags: MessageFlags.Ephemeral });
    await targetMember.voice.disconnect('Kicked from custom VC');
    return interaction.reply({ embeds: [successEmbed('Kicked 🚫', `${targetMember.user.tag} was kicked from your VC.`)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'ban') {
    const userId = interaction.fields.getTextInputValue('userid').trim();
    const targetMember = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!targetMember) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    if (!vc.bannedUsers) vc.bannedUsers = [];
    if (!vc.bannedUsers.includes(userId)) vc.bannedUsers.push(userId);
    await voiceChannel.permissionOverwrites.edit(userId, { Connect: false, ViewChannel: false });
    if (targetMember.voice.channelId === voiceChannel.id) await targetMember.voice.disconnect();
    db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Banned ⛔', `${targetMember.user.tag} is banned from your VC.`)], flags: MessageFlags.Ephemeral });
  }

  if (action === 'transfer') {
    const userId = interaction.fields.getTextInputValue('userid').trim();
    const targetMember = await interaction.guild.members.fetch(userId).catch(() => null);
    if (!targetMember) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    if (targetMember.user.bot) return interaction.reply({ embeds: [errorEmbed('Invalid', 'Cannot transfer to a bot.')], flags: MessageFlags.Ephemeral });
    vc.ownerId = userId; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('Transferred 👑', `Ownership transferred to ${targetMember.user.tag}.`)], flags: MessageFlags.Ephemeral });
  }
};
