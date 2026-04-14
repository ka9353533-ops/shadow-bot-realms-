const { PermissionFlagsBits } = require('discord.js');
const { getGuild } = require('./getGuild');

function hasPermission(member, permission) {
  return member.permissions.has(permission);
}

function isAdmin(member) {
  return member.permissions.has(PermissionFlagsBits.Administrator);
}

function isOwner(member) {
  return member.guild.ownerId === member.id;
}

function isBotOwner(userId) {
  const ownerId = process.env.OWNER_ID;
  // Support numeric ID or username match stored in client cache
  return userId === ownerId;
}

/**
 * Check if a user is a bot owner (global OWNER_ID) OR
 * has been granted bot access via /giveaccess in this guild.
 */
async function isBotAdmin(userId, guildId) {
  if (userId === process.env.OWNER_ID) return true;
  if (!guildId) return false;
  const guild = getGuild(guildId);
  return Array.isArray(guild.botOwners) && guild.botOwners.includes(userId);
}

module.exports = { hasPermission, isAdmin, isOwner, isBotOwner, isBotAdmin };
