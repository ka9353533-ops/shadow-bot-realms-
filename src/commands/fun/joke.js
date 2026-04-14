const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const jokes = [
  ['Why do programmers prefer dark mode?', 'Because light attracts bugs! 🐛'],
  ['Why did the scarecrow win an award?', 'Because he was outstanding in his field! 🌾'],
  ['I told my wife she was drawing her eyebrows too high.', 'She looked surprised. 😮'],
  ['Why don\'t scientists trust atoms?', 'Because they make up everything! ⚛️'],
  ['What do you call a fake noodle?', 'An impasta! 🍝'],
  ['Why did the bicycle fall over?', 'Because it was two-tired! 🚲'],
  ['What do you call cheese that isn\'t yours?', 'Nacho cheese! 🧀'],
  ['Why can\'t you give Elsa a balloon?', 'Because she\'ll let it go! 🎈'],
  ['What do you call a sleeping dinosaur?', 'A dino-snore! 🦕'],
  ['Why did the math book look so sad?', 'Because it had too many problems! 📚'],
];
module.exports = {
  data: new SlashCommandBuilder().setName('joke').setDescription('Get a random joke 😂'),
  async execute(interaction) {
    const [setup, punchline] = jokes[Math.floor(Math.random() * jokes.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('😂 Random Joke').addFields({ name: '🎤 Setup', value: setup },{ name: '🥁 Punchline', value: punchline }).setTimestamp()] });
  },
};
