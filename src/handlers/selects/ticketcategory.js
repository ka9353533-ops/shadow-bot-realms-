const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ChannelType, PermissionFlagsBits, ModalBuilder, TextInputBuilder,
  TextInputStyle, MessageFlags
} = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const db = require('../../utils/db');

const CATEGORY_INFO = {
  general:  { label: 'General Support',    emoji: '⚔️',  color: 0x5865f2 },
  report:   { label: 'Player Report',      emoji: '🛡️',  color: 0xed4245 },
  purchase: { label: 'Purchase Support',   emoji: '💎',  color: 0xffd700 },
  bug:      { label: 'Bug Report',         emoji: '🏗️',  color: 0xff6b35 },
  staffapp: { label: 'Staff Application',  emoji: '⚖️',  color: 0x57f287 },
  appeal:   { label: 'Ban Appeal',         emoji: '🔨',  color: 0xfee75c },
};

module.exports = async function (interaction, args, client) {
  const category = interaction.values[0];
  const info = CATEGORY_INFO[category] || CATEGORY_INFO.general;
  const guildData = getGuild(interaction.guild.id);

  if (!guildData.tickets.enabled) {
    return interaction.reply({ content: 'Ticket system is not enabled.', flags: MessageFlags.Ephemeral });
  }

  // Check max open tickets
  const existingTickets = db.count('tickets', { guildId: interaction.guild.id, userId: interaction.user.id, status: 'open' });
  if (existingTickets >= (guildData.tickets.maxTicketsPerUser || 1)) {
    return interaction.reply({
      embeds: [new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle('❌ Ticket Limit Reached')
        .setDescription(`You already have **${existingTickets}** open ticket(s).\nPlease close your existing ticket before opening a new one.`)
      ],
      flags: MessageFlags.Ephemeral,
    });
  }

  // Show modal for subject
  const modal = new ModalBuilder()
    .setCustomId(`ticketopen_${category}`)
    .setTitle(`${info.emoji} ${info.label}`);

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId('subject')
        .setLabel('Briefly describe your issue')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder(`e.g. ${category === 'report' ? 'Player XYZ was hacking on survival' : category === 'appeal' ? 'I was banned for X reason' : 'I need help with...'}`)
        .setRequired(true)
        .setMaxLength(100)
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId('details')
        .setLabel('Additional details (optional)')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Provide any extra information, screenshots, player names, etc.')
        .setRequired(false)
        .setMaxLength(1000)
    ),
  );

  await interaction.showModal(modal);
};
