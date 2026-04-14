const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('rate').setDescription('Rate anything out of 10')
    .addStringOption(o => o.setName('thing').setDescription('What to rate').setRequired(true)),
  async execute(interaction) {
    const thing = interaction.options.getString('thing');
    const seed = thing.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const rating = seed % 11;
    const bar = '⭐'.repeat(rating) + '☆'.repeat(10 - rating);
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('⭐ Rating').setDescription(`**${thing}**\n\n${bar}\n**${rating}/10**`).setTimestamp()] });
  },
};
