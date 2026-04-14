const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('serverbanner').setDescription('Get the server banner'),
  async execute(interaction) {
    const guild = interaction.guild;
    const bannerUrl = guild.bannerURL({ size: 1024 });
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🖼️ ${guild.name} Banner`)
      .setImage(bannerUrl || null)
      .setDescription(bannerUrl ? null : 'This server has no banner.')
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
