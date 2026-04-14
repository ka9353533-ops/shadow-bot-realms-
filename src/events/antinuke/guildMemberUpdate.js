const { AuditLogEvent } = require('discord.js');
const { getGuild } = require('../../utils/getGuild');
const { antiNukeAction, antiNukeTracker } = require('../../utils/antinuke');

module.exports = {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember, client) {
    const guildData = await getGuild(newMember.guild.id);
    if (!guildData.antinuke.enabled) return;

    // Detect dangerous role additions (admin/dangerous perms)
    const addedRoles = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
    const dangerousPerms = ['Administrator', 'ManageGuild', 'BanMembers', 'KickMembers', 'ManageRoles', 'ManageChannels'];

    for (const [, role] of addedRoles) {
      const hasDangerous = dangerousPerms.some(p => role.permissions.has(p));
      if (!hasDangerous) continue;

      const auditLogs = await newMember.guild.fetchAuditLogs({ type: AuditLogEvent.MemberRoleUpdate, limit: 1 }).catch(() => null);
      if (!auditLogs) continue;

      const entry = auditLogs.entries.first();
      if (!entry || Date.now() - entry.createdTimestamp > 5000) continue;

      const executor = entry.executor;
      if (!executor || executor.id === client.user.id || executor.id === newMember.guild.ownerId) continue;

      if (guildData.antinuke.whitelistedUsers.includes(executor.id)) continue;

      // Remove the dangerous role
      await newMember.roles.remove(role).catch(() => {});

      await antiNukeAction(newMember.guild, executor, guildData, client, 'Dangerous Role Assignment');
    }
  },
};
