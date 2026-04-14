const { AuditLogEvent } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');
const { antiNukeAction, antiNukeTracker } = require('../../utils/antinuke');

module.exports = {
  name: 'webhookUpdate',
  async execute(channel, client) {
    const guildData = await getGuild(channel.guild.id);
    if (!guildData.antinuke.enabled) return;

    const auditLogs = await channel.guild.fetchAuditLogs({ type: AuditLogEvent.WebhookCreate, limit: 1 }).catch(() => null);
    if (!auditLogs) return;

    const entry = auditLogs.entries.first();
    if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

    const executor = entry.executor;
    if (!executor || executor.id === client.user.id) return;

    const triggered = antiNukeTracker(executor.id, channel.guild.id, 'webhookCreate', guildData.antinuke.thresholds.webhookCreate, guildData.antinuke.timeWindow);
    if (!triggered) return;

    await antiNukeAction(channel.guild, executor, guildData, client, 'Mass Webhook Create');
  },
};
