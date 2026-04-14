const { EmbedBuilder } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const guildData = getGuild(member.guild.id);

    // Welcome system
    if (guildData.welcome.enabled && guildData.welcome.channelId) {
      const channel = member.guild.channels.cache.get(guildData.welcome.channelId);
      if (channel) {
        const msg = guildData.welcome.message
          .replace('{user}', `<@${member.id}>`)
          .replace('{username}', member.user.username)
          .replace('{server}', member.guild.name)
          .replace('{membercount}', member.guild.memberCount);

        const embed = new EmbedBuilder()
          .setColor(guildData.welcome.embedColor || '#5865F2')
          .setTitle(`👋 Welcome to ${member.guild.name}!`)
          .setDescription(msg)
          .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
          .addFields(
            { name: 'Account Created', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
            { name: 'Member Count', value: `#${member.guild.memberCount}`, inline: true }
          )
          .setFooter({ text: member.guild.name, iconURL: member.guild.iconURL() })
          .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    // Auto-role
    if (guildData.welcome.autoRole?.length > 0) {
      for (const roleId of guildData.welcome.autoRole) {
        const role = member.guild.roles.cache.get(roleId);
        if (role) await member.roles.add(role).catch(() => {});
      }
    }

    // Logging
    if (guildData.logging.enabled && guildData.logging.channelId && guildData.logging.events.memberJoin) {
      const logChannel = member.guild.channels.cache.get(guildData.logging.channelId);
      if (logChannel) {
        const embed = new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('📥 Member Joined')
          .setThumbnail(member.user.displayAvatarURL())
          .addFields(
            { name: 'User', value: `${member.user.tag} (${member.id})` },
            { name: 'Account Age', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>` }
          )
          .setTimestamp();
        await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }
  },
};
