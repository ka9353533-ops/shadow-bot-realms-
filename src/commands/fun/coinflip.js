const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('coinflip').setDescription('Flip a coin'),
  async execute(interaction) {
    const result = Math.random() < 0.5 ? 'Heads 🪙' : 'Tails 🪙';
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('🪙 Coin Flip').setDescription(`**${result}**`).setTimestamp()] });
  },
};
