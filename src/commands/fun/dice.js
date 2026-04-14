const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('dice').setDescription('Roll a dice')
    .addIntegerOption(o => o.setName('sides').setDescription('Number of sides (default 6)').setMinValue(2).setMaxValue(100)),
  async execute(interaction) {
    const sides = interaction.options.getInteger('sides') || 6;
    const result = Math.floor(Math.random() * sides) + 1;
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🎲 Dice Roll').setDescription(`You rolled a **${result}** out of ${sides}!`).setTimestamp()] });
  },
};
