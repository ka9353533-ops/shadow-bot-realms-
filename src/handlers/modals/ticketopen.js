const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ChannelType, PermissionFlagsBits, MessageFlags
} = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const db = require('../../utils/db');

const CATEGORY_INFO = {
  general:  { label: 'General Support',    emoji: '⚔️',  color: 0x5865f2, description: 'General help and questions' },
  report:   { label: 'Player Report',      emoji: '🛡️',  color: 0xed4245, description: 'Reporting a rule-breaking player' },
  purchase: { label: 'Purchase Support',   emoji: '💎',  color: 0xffd700, description: 'Store and rank issues' },
  bug:      { label: 'Bug Report',         emoji: '🏗️',  color: 0xff6b35, description: 'Reporting a bug or glitch' },
  staffapp: { label: 'Staff Application',  emoji: '⚖️',  color: 0x57f287, description: 'Applying for staff' },
  appeal:   { label: 'Ban Appeal',         emoji: '🔨',  color: 0xfee75c, description: 'Appealing a punishment' },
};

module.exports = async function (interaction, args, client) {
  const category = args[0];
  const info = CATEGORY_INFO[category] || CATEGORY_INFO.general;

  const subject = interaction.fields.getTextInputValue('subject');
  const details = interaction.fields.getTextInputValue('details') || 'No additional details provided.';

  const guildData = getGuild(interaction.guild.id);
  if (!guildData.tickets.enabled) return interaction.reply({ content: 'Ticket system is not enabled.', flags: MessageFlags.Ephemeral });

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  guildData.tickets.counter = (guildData.tickets.counter || 0) + 1;
  saveGuild(guildData);

  const ticketId = `${category}-${String(guildData.tickets.counter).padStart(4, '0')}`;

  // Create the ticket channel
  const channel = await interaction.guild.channels.create({
    name: `${info.emoji.replace(/\uFE0F/g, '')}-${ticketId}`,
    type: ChannelType.GuildText,
    parent: guildData.tickets.categoryId || null,
    topic: `${info.label} | ${interaction.user.tag} | ${subject}`,
    permissionOverwrites: [
      { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      {
        id: interaction.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
      },
      {
        id: client.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.EmbedLinks],
      },
      ...guildData.tickets.staffRoles.map(roleId => ({
        id: roleId,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageMessages],
      })),
    ],
  });

  // Save ticket to db
  db.save('tickets', {
    ticketId,
    category,
    guildId: interaction.guild.id,
    channelId: channel.id,
    userId: interaction.user.id,
    subject,
    details,
    status: 'open',
    claimedBy: null,
    createdAt: new Date().toISOString(),
    closedAt: null,
  });

  // ── Beautiful ticket channel embed ──────────────────────────────────────────
  const ticketEmbed = new EmbedBuilder()
    .setColor(info.color)
    .setAuthor({
      name: `⚔️ Shadow Realms — ${info.label}`,
      iconURL: interaction.guild.iconURL({ dynamic: true }),
    })
    .setTitle(`${info.emoji} Ticket #${String(guildData.tickets.counter).padStart(4, '0')}`)
    .setDescription([
      `> Welcome ${interaction.user}! Our staff team will be with you shortly.`,
      `> Please be patient — average response time is **< 24 hours**.`,
      '',
      '```',
      `  Category : ${info.label}`,
      `  Subject  : ${subject}`,
      `  Opened   : ${new Date().toUTCString()}`,
      '```',
      '',
      `**📝 Details:**`,
      `> ${details}`,
    ].join('\n'))
    .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
    .addFields(
      { name: '👤 Opened by', value: `${interaction.user} (${interaction.user.tag})`, inline: true },
      { name: '🎫 Ticket ID', value: `\`${ticketId}\``, inline: true },
      { name: '📂 Category', value: `${info.emoji} ${info.label}`, inline: true },
    )
    .setFooter({ text: '⚔️ Shadow Realms Network • Use the buttons below to manage this ticket' })
    .setTimestamp();

  // Control buttons
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_close')
      .setLabel('Close Ticket')
      .setStyle(ButtonStyle.Danger)
      .setEmoji('🔒'),
    new ButtonBuilder()
      .setCustomId('ticket_claim')
      .setLabel('Claim')
      .setStyle(ButtonStyle.Primary)
      .setEmoji('✋'),
    new ButtonBuilder()
      .setCustomId('ticket_adduser')
      .setLabel('Add User')
      .setStyle(ButtonStyle.Secondary)
      .setEmoji('➕'),
  );

  const staffMentions = guildData.tickets.staffRoles.map(r => `<@&${r}>`).join(' ') || '';
  await channel.send({
    content: `${interaction.user} ${staffMentions}`.trim(),
    embeds: [ticketEmbed],
    components: [row],
  });

  // Log the ticket
  if (guildData.tickets.logChannelId) {
    const logChannel = interaction.guild.channels.cache.get(guildData.tickets.logChannelId);
    if (logChannel) {
      const logEmbed = new EmbedBuilder()
        .setColor(info.color)
        .setTitle(`${info.emoji} New Ticket Opened`)
        .addFields(
          { name: 'User', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
          { name: 'Ticket', value: `\`${ticketId}\``, inline: true },
          { name: 'Category', value: info.label, inline: true },
          { name: 'Subject', value: subject },
          { name: 'Channel', value: `${channel}`, inline: true },
        )
        .setThumbnail(interaction.user.displayAvatarURL())
        .setTimestamp();
      await logChannel.send({ embeds: [logEmbed] }).catch(() => {});
    }
  }

  await interaction.editReply({
    embeds: [new EmbedBuilder()
      .setColor(info.color)
      .setTitle(`${info.emoji} Ticket Created!`)
      .setDescription(`Your ticket has been opened: ${channel}\n\nA staff member will assist you shortly. Please describe your issue in detail.`)
    ],
  });
};
