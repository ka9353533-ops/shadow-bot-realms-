const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const quotes = [['The only way to do great work is to love what you do.','Steve Jobs'],['In the middle of every difficulty lies opportunity.','Albert Einstein'],['It does not matter how slowly you go as long as you do not stop.','Confucius'],['Life is what happens when you\'re busy making other plans.','John Lennon'],['The future belongs to those who believe in the beauty of their dreams.','Eleanor Roosevelt'],['Strive not to be a success, but rather to be of value.','Albert Einstein'],['You miss 100% of the shots you don\'t take.','Wayne Gretzky'],['Whether you think you can or you think you can\'t, you\'re right.','Henry Ford'],['The best time to plant a tree was 20 years ago. The second best time is now.','Chinese Proverb'],['An unexamined life is not worth living.','Socrates']];
module.exports = {
  data: new SlashCommandBuilder().setName('quote').setDescription('Get an inspirational quote 💭'),
  async execute(interaction) {
    const [q, a] = quotes[Math.floor(Math.random() * quotes.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('💭 Inspirational Quote').setDescription(`*"${q}"*`).setFooter({ text: `— ${a}` }).setTimestamp()] });
  },
};
