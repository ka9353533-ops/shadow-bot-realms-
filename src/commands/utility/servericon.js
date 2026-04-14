const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('servericon').setDescription('Get the server icon'),
  async execute(interaction) {
    const guild = interaction.guild;
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🖼️ ${guild.name} Icon`)
      .setImage(guild.iconURL({ size: 1024, dynamic: true }))
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
