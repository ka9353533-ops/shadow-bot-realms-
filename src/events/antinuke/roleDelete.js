const { AuditLogEvent } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');
const { antiNukeAction, antiNukeTracker } = require('../../utils/antinuke');

module.exports = {
  name: 'roleDelete',
  async execute(role, client) {
    const guildData = await getGuild(role.guild.id);
    if (!guildData.antinuke.enabled) return;

    const auditLogs = await role.guild.fetchAuditLogs({ type: AuditLogEvent.RoleDelete, limit: 1 }).catch(() => null);
    if (!auditLogs) return;

    const entry = auditLogs.entries.first();
    if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

    const executor = entry.executor;
    if (!executor || executor.id === client.user.id) return;

    const triggered = antiNukeTracker(executor.id, role.guild.id, 'roleDelete', guildData.antinuke.thresholds.roleDelete, guildData.antinuke.timeWindow);
    if (!triggered) return;

    await antiNukeAction(role.guild, executor, guildData, client, 'Mass Role Delete');
  },
};
