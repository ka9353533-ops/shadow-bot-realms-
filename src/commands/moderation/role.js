const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Add or remove a role from a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s.setName('add').setDescription('Add a role')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a role')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const member = interaction.options.getMember('user');
    const role = interaction.options.getRole('role');
    if (!member) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    if (sub === 'add') {
      await member.roles.add(role);
      await interaction.reply({ embeds: [successEmbed('Role Added', `Added ${role} to ${member.user.tag}`)] });
    } else {
      await member.roles.remove(role);
      await interaction.reply({ embeds: [successEmbed('Role Removed', `Removed ${role} from ${member.user.tag}`)] });
    }
  },
};
