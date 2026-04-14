const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Remove timeout from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to unmute').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    if (!target) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    await target.timeout(null);
    await interaction.reply({ embeds: [successEmbed('Unmuted', `${target.user.tag} has been unmuted.`)] });
  },
};
