const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits , MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const db = require('../../utils/db');

module.exports = async function (interaction, args, client) {
  const subject = interaction.fields.getTextInputValue('subject');
  const guildData = getGuild(interaction.guild.id);

  if (!guildData.tickets.enabled) return interaction.reply({ content: 'Ticket system is not enabled.', flags: MessageFlags.Ephemeral });

  const existingTickets = db.count('tickets', { guildId: interaction.guild.id, userId: interaction.user.id, status: 'open' });
  if (existingTickets >= guildData.tickets.maxTicketsPerUser) {
    return interaction.reply({ content: `You already have ${existingTickets} open ticket(s). Please close them first.`, flags: MessageFlags.Ephemeral });
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  guildData.tickets.counter = (guildData.tickets.counter || 0) + 1;
  saveGuild(guildData);

  const ticketId = `ticket-${String(guildData.tickets.counter).padStart(4, '0')}`;

  const channel = await interaction.guild.channels.create({
    name: ticketId,
    type: ChannelType.GuildText,
    parent: guildData.tickets.categoryId || null,
    permissionOverwrites: [
      { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
      { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] },
      ...guildData.tickets.staffRoles.map(roleId => ({
        id: roleId,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
      })),
    ],
  });

  db.save('tickets', {
    ticketId, guildId: interaction.guild.id, channelId: channel.id,
    userId: interaction.user.id, subject, status: 'open',
    claimedBy: null, createdAt: new Date().toISOString(),
  });

  const embed = new EmbedBuilder()
    .setColor(0x00b0f4)
    .setTitle(`🎫 ${ticketId}`)
    .setDescription(`Hello ${interaction.user}! Support will be with you shortly.\n\n**Subject:** ${subject}`)
    .addFields(
      { name: 'Created by', value: interaction.user.tag, inline: true },
      { name: 'Ticket ID', value: ticketId, inline: true },
    )
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket_close').setLabel('Close Ticket').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
    new ButtonBuilder().setCustomId('ticket_claim').setLabel('Claim').setStyle(ButtonStyle.Primary).setEmoji('✋'),
  );

  const staffMentions = guildData.tickets.staffRoles.map(r => `<@&${r}>`).join(' ');
  await channel.send({ content: `${interaction.user} ${staffMentions}`, embeds: [embed], components: [row] });

  if (guildData.tickets.logChannelId) {
    const logChannel = interaction.guild.channels.cache.get(guildData.tickets.logChannelId);
    if (logChannel) {
      const logEmbed = new EmbedBuilder().setColor(0x00b0f4).setTitle('🎫 New Ticket Created')
        .addFields(
          { name: 'User', value: `${interaction.user.tag} (${interaction.user.id})` },
          { name: 'Ticket', value: ticketId },
          { name: 'Subject', value: subject },
        ).setTimestamp();
      await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
    }
  }

  await interaction.editReply({ content: `✅ Your ticket has been created: ${channel}` });
};
