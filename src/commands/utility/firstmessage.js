const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('firstmessage').setDescription('Get the first message in this channel'),
  async execute(interaction) {
    await interaction.deferReply();
    const messages = await interaction.channel.messages.fetch({ limit: 1, after: '0' });
    const first = messages.first();
    if (!first) return interaction.editReply('No messages found.');
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('📜 First Message')
      .setDescription(first.content || '*[No text]*')
      .setURL(first.url)
      .addFields(
        { name: 'Author', value: first.author.tag, inline: true },
        { name: 'Sent', value: `<t:${Math.floor(first.createdTimestamp / 1000)}:R>`, inline: true },
      )
      .setTimestamp();
    await interaction.editReply({ embeds: [embed] });
  },
};
