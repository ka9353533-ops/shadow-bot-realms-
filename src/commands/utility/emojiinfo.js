const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('emojiinfo')
    .setDescription('View info about a custom emoji')
    .addStringOption(o => o.setName('emoji').setDescription('Emoji ID or name').setRequired(true)),
  async execute(interaction) {
    const input = interaction.options.getString('emoji').replace(/[<>]/g, '').split(':').pop()?.replace('>', '');
    const emoji = interaction.guild.emojis.cache.find(e => e.id === input || e.name === input);
    if (!emoji) return interaction.reply({ embeds: [errorEmbed('Not Found', 'Emoji not found in this server.')], flags: MessageFlags.Ephemeral });
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`😀 ${emoji.name}`)
      .setThumbnail(emoji.url)
      .addFields(
        { name: 'ID', value: emoji.id, inline: true },
        { name: 'Animated', value: emoji.animated ? '✅' : '❌', inline: true },
        { name: 'Created', value: `<t:${Math.floor(emoji.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'Usage', value: `\`<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>\``, inline: false },
      )
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
