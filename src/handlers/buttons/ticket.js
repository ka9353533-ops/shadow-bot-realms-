const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, MessageFlags
} = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const db = require('../../utils/db');

const CATEGORY_COLORS = {
  general: 0x5865f2, report: 0xed4245, purchase: 0xffd700,
  bug: 0xff6b35, staffapp: 0x57f287, appeal: 0xfee75c,
};

module.exports = async function (interaction, args, client) {
  const action = args[0];
  const guildData = getGuild(interaction.guild.id);

  // ── CLOSE ────────────────────────────────────────────────────────────────
  if (action === 'close') {
    const ticket = db.findOne('tickets', { channelId: interaction.channel.id, status: 'open' });
    if (!ticket) return interaction.reply({ content: 'This is not an open ticket.', flags: MessageFlags.Ephemeral });

    const isStaff = guildData.tickets.staffRoles.some(r => interaction.member.roles.cache.has(r));
    if (!isStaff && ticket.userId !== interaction.user.id) {
      return interaction.reply({ content: 'You cannot close this ticket.', flags: MessageFlags.Ephemeral });
    }

    ticket.status = 'closed';
    ticket.closedAt = new Date().toISOString();
    db.save('tickets', ticket);

    const color = CATEGORY_COLORS[ticket.category] || 0x5865f2;
    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle('🔒 Ticket Closed')
      .setDescription([
        `> This ticket has been closed by ${interaction.user}`,
        `> **Ticket:** \`${ticket.ticketId}\``,
        `> **Opened by:** <@${ticket.userId}>`,
        '',
        '*Staff can delete or reopen this ticket using the buttons below.*',
      ].join('\n'))
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('ticket_delete').setLabel('Delete').setStyle(ButtonStyle.Danger).setEmoji('🗑️'),
      new ButtonBuilder().setCustomId('ticket_reopen').setLabel('Reopen').setStyle(ButtonStyle.Success).setEmoji('🔓'),
      new ButtonBuilder().setCustomId('ticket_transcript').setLabel('Transcript').setStyle(ButtonStyle.Secondary).setEmoji('📋'),
    );

    await interaction.reply({ embeds: [embed], components: [row] });
    await interaction.channel.permissionOverwrites.edit(ticket.userId, { SendMessages: false }).catch(() => {});
    return;
  }

  // ── CLAIM ────────────────────────────────────────────────────────────────
  if (action === 'claim') {
    const ticket = db.findOne('tickets', { channelId: interaction.channel.id });
    if (!ticket) return;
    const isStaff = guildData.tickets.staffRoles.some(r => interaction.member.roles.cache.has(r));
    if (!isStaff) return interaction.reply({ content: 'Only staff can claim tickets.', flags: MessageFlags.Ephemeral });

    if (ticket.claimedBy) {
      return interaction.reply({ content: `This ticket is already claimed by <@${ticket.claimedBy}>.`, flags: MessageFlags.Ephemeral });
    }

    ticket.claimedBy = interaction.user.id;
    db.save('tickets', ticket);

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setDescription(`✋ **${interaction.user.tag}** has claimed this ticket and will be assisting you.`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    return;
  }

  // ── ADD USER ─────────────────────────────────────────────────────────────
  if (action === 'adduser') {
    const ticket = db.findOne('tickets', { channelId: interaction.channel.id });
    if (!ticket) return;
    const isStaff = guildData.tickets.staffRoles.some(r => interaction.member.roles.cache.has(r));
    if (!isStaff && ticket.userId !== interaction.user.id) {
      return interaction.reply({ content: 'Only the ticket owner or staff can add users.', flags: MessageFlags.Ephemeral });
    }

    const modal = new ModalBuilder().setCustomId('ticketadduser_add').setTitle('Add User to Ticket');
    modal.addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('userid').setLabel('User ID to add').setStyle(TextInputStyle.Short).setRequired(true)
    ));
    return interaction.showModal(modal);
  }

  // ── DELETE ───────────────────────────────────────────────────────────────
  if (action === 'delete') {
    const ticket = db.findOne('tickets', { channelId: interaction.channel.id });
    if (!ticket) return;
    const isStaff = guildData.tickets.staffRoles.some(r => interaction.member.roles.cache.has(r));
    if (!isStaff && !interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.reply({ content: 'Only staff can delete tickets.', flags: MessageFlags.Ephemeral });
    }

    // Auto-transcript on delete
    await generateTranscript(interaction, ticket, guildData, client);

    ticket.status = 'deleted';
    db.save('tickets', ticket);

    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setDescription('🗑️ This ticket will be deleted in **5 seconds**...')
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    return;
  }

  // ── REOPEN ───────────────────────────────────────────────────────────────
  if (action === 'reopen') {
    const ticket = db.findOne('tickets', { channelId: interaction.channel.id });
    if (!ticket) return;
    ticket.status = 'open';
    ticket.closedAt = null;
    db.save('tickets', ticket);

    await interaction.channel.permissionOverwrites.edit(ticket.userId, { ViewChannel: true, SendMessages: true }).catch(() => {});

    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle('🔓 Ticket Reopened')
      .setDescription(`> Reopened by ${interaction.user}\n> <@${ticket.userId}> can now send messages again.`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
    return;
  }

  // ── TRANSCRIPT ───────────────────────────────────────────────────────────
  if (action === 'transcript') {
    const ticket = db.findOne('tickets', { channelId: interaction.channel.id });
    if (!ticket) return;
    const isStaff = guildData.tickets.staffRoles.some(r => interaction.member.roles.cache.has(r));
    if (!isStaff) return interaction.reply({ content: 'Only staff can generate transcripts.', flags: MessageFlags.Ephemeral });

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    await generateTranscript(interaction, ticket, guildData, client, true);
    await interaction.editReply({ content: '📋 Transcript generated and sent to the transcript channel!' });
    return;
  }
};

// ── Transcript generator ──────────────────────────────────────────────────────
async function generateTranscript(interaction, ticket, guildData, client, manual = false) {
  if (!guildData.tickets.transcriptChannelId) return;
  const transcriptChannel = interaction.guild.channels.cache.get(guildData.tickets.transcriptChannelId);
  if (!transcriptChannel) return;

  const messages = await interaction.channel.messages.fetch({ limit: 100 }).catch(() => null);
  if (!messages) return;

  const lines = [...messages.values()].reverse().map(m => {
    const time = new Date(m.createdTimestamp).toISOString();
    const content = m.content || (m.embeds.length ? '[Embed]' : '[Attachment]');
    return `[${time}] ${m.author.tag}: ${content}`;
  });

  const transcriptText = [
    `═══════════════════════════════════════`,
    `  SHADOW REALMS — TICKET TRANSCRIPT`,
    `═══════════════════════════════════════`,
    `  Ticket ID : ${ticket.ticketId}`,
    `  Category  : ${ticket.category}`,
    `  Subject   : ${ticket.subject}`,
    `  Opened by : ${ticket.userId}`,
    `  Opened at : ${ticket.createdAt}`,
    `  Closed at : ${ticket.closedAt || new Date().toISOString()}`,
    `  Claimed by: ${ticket.claimedBy || 'Unclaimed'}`,
    `═══════════════════════════════════════`,
    '',
    ...lines,
  ].join('\n');

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle('📋 Ticket Transcript')
    .addFields(
      { name: 'Ticket', value: `\`${ticket.ticketId}\``, inline: true },
      { name: 'User', value: `<@${ticket.userId}>`, inline: true },
      { name: 'Subject', value: ticket.subject, inline: false },
      { name: 'Messages', value: `${lines.length}`, inline: true },
      { name: 'Closed by', value: `${interaction.user.tag}`, inline: true },
    )
    .setTimestamp();

  await transcriptChannel.send({
    embeds: [embed],
    files: [{ attachment: Buffer.from(transcriptText, 'utf8'), name: `transcript-${ticket.ticketId}.txt` }],
  }).catch(() => {});
}
