const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const choices = ['rock 🪨', 'paper 📄', 'scissors ✂️'];
module.exports = {
  data: new SlashCommandBuilder().setName('rps').setDescription('Play Rock Paper Scissors')
    .addStringOption(o => o.setName('choice').setDescription('Your choice').setRequired(true).addChoices({ name: 'Rock 🪨', value: 'rock 🪨' },{ name: 'Paper 📄', value: 'paper 📄' },{ name: 'Scissors ✂️', value: 'scissors ✂️' })),
  async execute(interaction) {
    const user = interaction.options.getString('choice');
    const bot = choices[Math.floor(Math.random() * 3)];
    let result = '🤝 It\'s a tie!';
    if ((user.startsWith('rock') && bot.startsWith('scissors')) || (user.startsWith('paper') && bot.startsWith('rock')) || (user.startsWith('scissors') && bot.startsWith('paper'))) result = '🏆 You win!';
    else if (user !== bot) result = '💀 Bot wins!';
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('✂️ Rock Paper Scissors').addFields({ name: 'You', value: user, inline: true },{ name: 'Bot', value: bot, inline: true },{ name: 'Result', value: result }).setTimestamp()] });
  },
};
