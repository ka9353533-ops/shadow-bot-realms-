const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('reverse').setDescription('Reverse a text')
    .addStringOption(o => o.setName('text').setDescription('Text to reverse').setRequired(true)),
  async execute(interaction) {
    const text = interaction.options.getString('text');
    const reversed = text.split('').reverse().join('');
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865f2).setTitle('🔄 Reversed Text').addFields({ name: 'Original', value: text },{ name: 'Reversed', value: reversed }).setTimestamp()] });
  },
};
