const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('deafen')
    .setDescription('Server deafen a member in voice')
    .setDefaultMemberPermissions(PermissionFlagsBits.DeafenMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    if (!target?.voice?.channel) return interaction.reply({ embeds: [errorEmbed('Not in Voice', 'User is not in a voice channel.')], flags: MessageFlags.Ephemeral });
    await target.voice.setDeaf(true);
    await interaction.reply({ embeds: [successEmbed('Deafened', `${target.user.tag} has been server deafened.`)] });
  },
};
