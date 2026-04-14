const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Change a member\'s nickname')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('nickname').setDescription('New nickname (leave empty to reset)')),
  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const nick = interaction.options.getString('nickname') || null;
    if (!target) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    await target.setNickname(nick);
    await interaction.reply({ embeds: [successEmbed('Nickname Updated', nick ? `Set nickname to **${nick}**` : 'Nickname reset.')] });
  },
};
