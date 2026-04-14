const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  name: 'messageDelete',
  async execute(message, client) {
    if (!message.guild || message.author?.bot) return;
    const guildData = getGuild(message.guild.id);
    if (!guildData.logging.enabled || !guildData.logging.channelId || !guildData.logging.events.messageDelete) return;
    const logChannel = message.guild.channels.cache.get(guildData.logging.channelId);
    if (!logChannel) return;
    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle('🗑️ Message Deleted')
      .addFields(
        { name: 'Author', value: message.author ? `${message.author.tag} (${message.author.id})` : 'Unknown' },
        { name: 'Channel', value: `${message.channel}` },
        { name: 'Content', value: message.content?.slice(0, 1024) || 'No content' },
      )
      .setTimestamp();
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
