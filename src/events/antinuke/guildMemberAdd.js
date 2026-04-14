const { AuditLogEvent } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');
const { antiNukeAction } = require('../../utils/antinuke');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    if (!member.user.bot) return;

    const guildData = await getGuild(member.guild.id);
    if (!guildData.antinuke.enabled || !guildData.antinuke.thresholds.botAdd) return;

    const auditLogs = await member.guild.fetchAuditLogs({ type: AuditLogEvent.BotAdd, limit: 1 }).catch(() => null);
    if (!auditLogs) return;

    const entry = auditLogs.entries.first();
    if (!entry || Date.now() - entry.createdTimestamp > 5000) return;

    const executor = entry.executor;
    if (!executor || executor.id === client.user.id || executor.id === member.guild.ownerId) return;

    if (guildData.antinuke.whitelistedUsers.includes(executor.id)) return;

    // Kick the bot and punish the adder
    await member.kick('[AntiNuke] Unauthorized bot add').catch(() => {});
    await antiNukeAction(member.guild, executor, guildData, client, 'Unauthorized Bot Add');
  },
};
