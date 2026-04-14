const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const facts = ['Honey never spoils. Archaeologists found 3000-year-old honey in Egyptian tombs.','A group of flamingos is called a flamboyance.','Octopuses have three hearts and blue blood.','The shortest war in history lasted 38-45 minutes.','Bananas are berries, but strawberries are not.','A day on Venus is longer than a year on Venus.','Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid.','The Eiffel Tower can grow 6 inches taller in summer due to heat expansion.','Sharks are older than trees.','There are more possible chess games than atoms in the observable universe.'];
module.exports = {
  data: new SlashCommandBuilder().setName('fact').setDescription('Get a random interesting fact 🧠'),
  async execute(interaction) {
    const fact = facts[Math.floor(Math.random() * facts.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x57f287).setTitle('🧠 Random Fact').setDescription(fact).setTimestamp()] });
  },
};
