const { PermissionFlagsBits, MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = async function (interaction, args, client) {
  const userId = interaction.fields.getTextInputValue('userid').trim();
  const ticket = db.findOne('tickets', { channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: 'Ticket not found.', flags: MessageFlags.Ephemeral });

  const member = await interaction.guild.members.fetch(userId).catch(() => null);
  if (!member) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found in this server.')], flags: MessageFlags.Ephemeral });

  await interaction.channel.permissionOverwrites.edit(member.id, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
  });

  await interaction.reply({ embeds: [successEmbed('User Added ➕', `${member.user.tag} has been added to this ticket.`)] });
};
