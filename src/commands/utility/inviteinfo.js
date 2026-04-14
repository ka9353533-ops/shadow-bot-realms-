const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('inviteinfo').setDescription('View server invites')
    .setDefaultMemberPermissions(8n),
  async execute(interaction) {
    await interaction.deferReply();
    const invites = await interaction.guild.invites.fetch().catch(() => null);
    if (!invites?.size) return interaction.editReply('No invites found.');
    const top = [...invites.values()].sort((a, b) => b.uses - a.uses).slice(0, 10);
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🔗 Server Invites (${invites.size})`)
      .setDescription(top.map(i => `**${i.code}** — ${i.inviter?.tag || 'Unknown'} — **${i.uses}** uses`).join('\n'))
      .setTimestamp();
    await interaction.editReply({ embeds: [embed] });
  },
};
