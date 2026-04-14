const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const compliments = ['You light up every room you walk into! ✨','You have an incredible ability to make people smile! 😊','Your kindness is truly inspiring! 💙','You\'re more fun than bubble wrap! 🎉','You have the best laugh! 😄','You\'re a gift to those around you! 🎁','You\'re braver than you believe! 💪','Your creativity is amazing! 🎨','You make the world a better place! 🌍','You\'re absolutely wonderful! 🌟'];
module.exports = {
  data: new SlashCommandBuilder().setName('compliment').setDescription('Compliment someone 💙')
    .addUserOption(o => o.setName('user').setDescription('User to compliment').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const c = compliments[Math.floor(Math.random() * compliments.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff69b4).setTitle(`💙 Complimenting ${target.username}`).setDescription(c).setTimestamp()] });
  },
};
