const { AuditLogEvent } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');
const { antiNukeAction, antiNukeTracker } = require('../../utils/antinuke');

module.exports = {
  name: 'guildBanAdd',
  async execute(ban, client) {
    const guildData = await getGuild(ban.guild.id);
    if (!guildData.antinuke.enabled) return;

    const auditLogs = await ban.guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 1 }).catch(() => null);
    if (!auditLogs) return;

    const entry = auditLogs.entries.first();
    if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

    const executor = entry.executor;
    if (!executor || executor.id === client.user.id) return;

    const triggered = antiNukeTracker(executor.id, ban.guild.id, 'memberBan', guildData.antinuke.thresholds.memberBan, guildData.antinuke.timeWindow);
    if (!triggered) return;

    await antiNukeAction(ban.guild, executor, guildData, client, 'Mass Ban');
  },
};
