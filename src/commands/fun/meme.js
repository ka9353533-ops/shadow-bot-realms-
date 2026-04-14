const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');
module.exports = {
  data: new SlashCommandBuilder().setName('meme').setDescription('Get a random meme 😂'),
  async execute(interaction) {
    await interaction.deferReply();
    try {
      const res = await axios.get('https://meme-api.com/gimme', { timeout: 5000 });
      const meme = res.data;
      const embed = new EmbedBuilder().setColor(0xff6b35).setTitle(meme.title).setImage(meme.url).setFooter({ text: `👍 ${meme.ups} • r/${meme.subreddit}` }).setTimestamp();
      await interaction.editReply({ embeds: [embed] });
    } catch {
      await interaction.editReply('Could not fetch a meme right now. Try again!');
    }
  },
};
