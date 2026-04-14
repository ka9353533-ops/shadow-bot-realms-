const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  name: 'messageUpdate',
  async execute(oldMessage, newMessage, client) {
    if (!newMessage.guild || newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;
    const guildData = getGuild(newMessage.guild.id);
    if (!guildData.logging.enabled || !guildData.logging.channelId || !guildData.logging.events.messageEdit) return;
    const logChannel = newMessage.guild.channels.cache.get(guildData.logging.channelId);
    if (!logChannel) return;
    const embed = new EmbedBuilder()
      .setColor(0xfee75c)
      .setTitle('✏️ Message Edited')
      .setURL(newMessage.url)
      .addFields(
        { name: 'Author', value: `${newMessage.author.tag} (${newMessage.author.id})` },
        { name: 'Channel', value: `${newMessage.channel}` },
        { name: 'Before', value: oldMessage.content?.slice(0, 512) || 'Unknown' },
        { name: 'After', value: newMessage.content?.slice(0, 512) || 'Unknown' },
      )
      .setTimestamp();
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
