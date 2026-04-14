const { AuditLogEvent } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');
const { antiNukeAction, antiNukeTracker } = require('../../utils/antinuke');

module.exports = {
  name: 'channelCreate',
  async execute(channel, client) {
    if (!channel.guild) return;
    const guildData = await getGuild(channel.guild.id);
    if (!guildData.antinuke.enabled) return;

    const auditLogs = await channel.guild.fetchAuditLogs({ type: AuditLogEvent.ChannelCreate, limit: 1 }).catch(() => null);
    if (!auditLogs) return;

    const entry = auditLogs.entries.first();
    if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

    const executor = entry.executor;
    if (!executor || executor.id === client.user.id) return;

    const triggered = antiNukeTracker(executor.id, channel.guild.id, 'channelCreate', guildData.antinuke.thresholds.channelCreate, guildData.antinuke.timeWindow);
    if (!triggered) return;

    await antiNukeAction(channel.guild, executor, guildData, client, 'Mass Channel Create');
  },
};
