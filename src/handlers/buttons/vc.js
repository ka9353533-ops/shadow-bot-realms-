const { PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { errorEmbed, successEmbed } = require('../../utils/embed');

async function getVC(interaction) {
  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel) return { error: 'You must be in a voice channel to use this!' };
  const vc = db.findOne('custom_vc', { channelId: voiceChannel.id });
  if (!vc) return { error: 'This is not a custom VC. Join your own VC first.' };
  return { vc, voiceChannel };
}

async function requireOwner(interaction, vc) {
  if (vc.ownerId !== interaction.user.id) {
    await interaction.reply({ embeds: [errorEmbed('Not Owner', 'Only the VC owner can do this!')], flags: MessageFlags.Ephemeral });
    return false;
  }
  return true;
}

module.exports = async function (interaction, args, client) {
  const action = args[0];

  if (action === 'lock') {
    const { vc, voiceChannel, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    await voiceChannel.permissionOverwrites.edit(interaction.guild.id, { Connect: false });
    vc.locked = true; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('VC Locked 🔒', 'Your voice channel is now locked.')], flags: MessageFlags.Ephemeral });
  }

  if (action === 'unlock') {
    const { vc, voiceChannel, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    await voiceChannel.permissionOverwrites.edit(interaction.guild.id, { Connect: true });
    vc.locked = false; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('VC Unlocked 🔓', 'Your voice channel is now unlocked.')], flags: MessageFlags.Ephemeral });
  }

  if (action === 'hide') {
    const { vc, voiceChannel, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    await voiceChannel.permissionOverwrites.edit(interaction.guild.id, { ViewChannel: false });
    vc.hidden = true; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('VC Hidden 👁️', 'Your voice channel is now hidden.')], flags: MessageFlags.Ephemeral });
  }

  if (action === 'show') {
    const { vc, voiceChannel, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    await voiceChannel.permissionOverwrites.edit(interaction.guild.id, { ViewChannel: true });
    vc.hidden = false; db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('VC Visible 👀', 'Your voice channel is now visible.')], flags: MessageFlags.Ephemeral });
  }

  if (action === 'rename') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_rename').setTitle('Rename Your VC');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('name').setLabel('New channel name').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(100)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'trust') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_trust').setTitle('Trust a User');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('userid').setLabel('User ID to trust').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'untrust') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_untrust').setTitle('Untrust a User');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('userid').setLabel('User ID to untrust').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'kick') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_kick').setTitle('Kick from VC');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('userid').setLabel('User ID to kick').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'ban') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_ban').setTitle('Ban from VC');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('userid').setLabel('User ID to ban').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'limit') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_limit').setTitle('Set User Limit');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('limit').setLabel('User limit (0 = unlimited)').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'bitrate') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_bitrate').setTitle('Set Bitrate');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('bitrate').setLabel('Bitrate in kbps (8-384)').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'transfer') {
    const { vc, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    const modal = new ModalBuilder().setCustomId('vcmodal_transfer').setTitle('Transfer Ownership');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('userid').setLabel('User ID to transfer to').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  if (action === 'delete') {
    const { vc, voiceChannel, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    if (!await requireOwner(interaction, vc)) return;
    await interaction.reply({ embeds: [successEmbed('Deleting...', 'Your VC will be deleted in 3 seconds.')], flags: MessageFlags.Ephemeral });
    setTimeout(async () => {
      await voiceChannel.delete().catch(() => {});
      db.deleteOne('custom_vc', { channelId: voiceChannel.id });
    }, 3000);
  }

  if (action === 'info') {
    const { vc, voiceChannel, error } = await getVC(interaction);
    if (error) return interaction.reply({ embeds: [errorEmbed('Error', error)], flags: MessageFlags.Ephemeral });
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🎙️ ${voiceChannel.name}`)
      .addFields(
        { name: 'Owner', value: `<@${vc.ownerId}>`, inline: true },
        { name: 'Status', value: `${vc.locked ? '🔒 Locked' : '🔓 Unlocked'} | ${vc.hidden ? '👁️ Hidden' : '👀 Visible'}`, inline: true },
        { name: 'User Limit', value: vc.userLimit === 0 ? 'Unlimited' : `${vc.userLimit}`, inline: true },
        { name: 'Bitrate', value: `${(vc.bitrate || 64000) / 1000}kbps`, inline: true },
        { name: 'Members', value: `${voiceChannel.members.size}`, inline: true },
        { name: 'Trusted Users', value: vc.trustedUsers?.length > 0 ? vc.trustedUsers.map(id => `<@${id}>`).join(', ') : 'None' },
      )
      .setTimestamp();
    return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  }

  if (action === 'claim') {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) return interaction.reply({ embeds: [errorEmbed('Error', 'You must be in a voice channel!')], flags: MessageFlags.Ephemeral });
    const vc = db.findOne('custom_vc', { channelId: voiceChannel.id });
    if (!vc) return interaction.reply({ embeds: [errorEmbed('Error', 'This is not a custom VC.')], flags: MessageFlags.Ephemeral });
    if (voiceChannel.members.has(vc.ownerId)) return interaction.reply({ embeds: [errorEmbed('Cannot Claim', 'The owner is still in the VC!')], flags: MessageFlags.Ephemeral });
    vc.ownerId = interaction.user.id;
    db.save('custom_vc', vc);
    return interaction.reply({ embeds: [successEmbed('VC Claimed! 👑', 'You are now the owner of this VC.')], flags: MessageFlags.Ephemeral });
  }
};
