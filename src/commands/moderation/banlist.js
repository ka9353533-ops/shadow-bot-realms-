const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('banlist')
    .setDescription('View all banned users')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
  async execute(interaction) {
    await interaction.deferReply();
    const bans = await interaction.guild.bans.fetch();
    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle(`🔨 Ban List (${bans.size})`)
      .setDescription(bans.size === 0 ? 'No banned users.' : [...bans.values()].slice(0, 20).map(b => `**${b.user.tag}** — ${b.reason || 'No reason'}`).join('\n'))
      .setTimestamp();
    await interaction.editReply({ embeds: [embed] });
  },
};
