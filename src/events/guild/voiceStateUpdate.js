const { ChannelType, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState, client) {
    const guild = newState.guild || oldState.guild;
    const guildVC = db.findOne('guild_vc', { guildId: guild.id });
    if (!guildVC || !guildVC.enabled) return;

    // User joined the "Join to Create" channel
    if (newState.channelId === guildVC.joinChannelId) {
      const member = newState.member;
      const channel = await guild.channels.create({
        name: `${member.displayName}'s VC`,
        type: ChannelType.GuildVoice,
        parent: guildVC.categoryId || null,
        permissionOverwrites: [
          {
            id: member.id,
            allow: [
              PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect,
              PermissionFlagsBits.Speak, PermissionFlagsBits.MuteMembers,
              PermissionFlagsBits.DeafenMembers, PermissionFlagsBits.MoveMembers,
              PermissionFlagsBits.ManageChannels,
            ],
          },
          { id: guild.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect] },
        ],
      });

      await member.voice.setChannel(channel).catch(() => {});

      db.save('custom_vc', {
        guildId: guild.id,
        ownerId: member.id,
        channelId: channel.id,
        name: channel.name,
        locked: false,
        hidden: false,
        userLimit: 0,
        trustedUsers: [],
        bannedUsers: [],
        bitrate: 64000,
      });
    }

    // User left a custom VC — delete if empty
    if (oldState.channelId && oldState.channelId !== guildVC.joinChannelId) {
      const leftChannel = oldState.channel;
      if (!leftChannel) return;
      const vc = db.findOne('custom_vc', { channelId: leftChannel.id });
      if (!vc) return;
      if (leftChannel.members.size === 0) {
        await leftChannel.delete().catch(() => {});
        db.deleteOne('custom_vc', { channelId: leftChannel.id });
      }
    }
  },
};
