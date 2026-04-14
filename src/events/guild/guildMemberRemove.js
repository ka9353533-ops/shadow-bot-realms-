const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  name: 'guildMemberRemove',
  async execute(member, client) {
    const guildData = getGuild(member.guild.id);

    if (guildData.leave.enabled && guildData.leave.channelId) {
      const channel = member.guild.channels.cache.get(guildData.leave.channelId);
      if (channel) {
        const msg = guildData.leave.message
          .replace('{user}', member.user.tag)
          .replace('{server}', member.guild.name)
          .replace('{membercount}', member.guild.memberCount);

        const embed = new EmbedBuilder()
          .setColor(0xed4245)
          .setTitle('👋 Member Left')
          .setDescription(msg)
          .setThumbnail(member.user.displayAvatarURL())
          .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    if (guildData.logging.enabled && guildData.logging.channelId && guildData.logging.events.memberLeave) {
      const logChannel = member.guild.channels.cache.get(guildData.logging.channelId);
      if (logChannel) {
        const embed = new EmbedBuilder()
          .setColor(0xed4245)
          .setTitle('📤 Member Left')
          .setThumbnail(member.user.displayAvatarURL())
          .addFields({ name: 'User', value: `${member.user.tag} (${member.id})` })
          .setTimestamp();
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }
  },
};
