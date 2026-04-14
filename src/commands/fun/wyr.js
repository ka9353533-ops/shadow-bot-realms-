const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const questions = [['fly','be invisible'],['live without music','live without internet'],['be always hot','be always cold'],['have super strength','have super speed'],['know when you\'ll die','know how you\'ll die'],['be able to speak all languages','be able to talk to animals'],['never sleep','never dream'],['be famous','be rich'],['have a pause button for life','have a rewind button for life'],['fight 100 duck-sized horses','fight 1 horse-sized duck']];
module.exports = {
  data: new SlashCommandBuilder().setName('wyr').setDescription('Would you rather? 🤔'),
  async execute(interaction) {
    const [a, b] = questions[Math.floor(Math.random() * questions.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x9b59b6).setTitle('🤔 Would You Rather...').setDescription(`**Option A:** ${a}\n\n**OR**\n\n**Option B:** ${b}`).setTimestamp()] });
  },
};
