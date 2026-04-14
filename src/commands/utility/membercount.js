const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('membercount').setDescription('View server member count'),
  async execute(interaction) {
    const guild = interaction.guild;
    await guild.members.fetch();
    const total = guild.memberCount;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humans = total - bots;
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`👥 ${guild.name} — Member Count`)
      .addFields(
        { name: '👥 Total', value: `${total}`, inline: true },
        { name: '🧑 Humans', value: `${humans}`, inline: true },
        { name: '🤖 Bots', value: `${bots}`, inline: true },
      )
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
