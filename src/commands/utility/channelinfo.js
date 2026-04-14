const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('channelinfo')
    .setDescription('View information about a channel')
    .addChannelOption(o => o.setName('channel').setDescription('Channel to inspect')),
  async execute(interaction) {
    const channel = interaction.options.getChannel('channel') || interaction.channel;
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`📋 #${channel.name}`)
      .addFields(
        { name: 'ID', value: channel.id, inline: true },
        { name: 'Type', value: channel.type.toString(), inline: true },
        { name: 'Category', value: channel.parent?.name || 'None', inline: true },
        { name: 'Topic', value: channel.topic || 'No topic', inline: false },
        { name: 'NSFW', value: channel.nsfw ? '✅' : '❌', inline: true },
        { name: 'Created', value: `<t:${Math.floor(channel.createdTimestamp / 1000)}:R>`, inline: true },
      )
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
