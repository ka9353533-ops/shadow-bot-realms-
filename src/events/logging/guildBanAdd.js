const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban, client) {
    const guildData = getGuild(ban.guild.id);
    if (!guildData.logging.enabled || !guildData.logging.channelId || !guildData.logging.events.memberBan) return;
    const logChannel = ban.guild.channels.cache.get(guildData.logging.channelId);
    if (!logChannel) return;
    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle('🔨 Member Banned')
      .addFields(
        { name: 'User', value: `${ban.user.tag} (${ban.user.id})` },
        { name: 'Reason', value: ban.reason || 'No reason provided' },
      )
      .setTimestamp();
    await logChannel.send({ embeds: [embed] }).catch(() => {});
  },
};
