const db = require('./db');

function defaultGuild(guildId) {
  return {
    guildId,
    prefix: '!',
    language: 'en',
    welcome: { enabled: false, channelId: null, message: 'Welcome {user} to {server}!', embedColor: '#5865F2', autoRole: [], showImage: true },
    leave: { enabled: false, channelId: null, message: 'Goodbye {user}!' },
    moderation: {
      enabled: true, logChannelId: null, muteRoleId: null,
      autoMod: { enabled: false, antiSpam: false, antiLink: false, antiInvite: false, antiCaps: false, antiMassMention: false, maxMentions: 5, spamThreshold: 5, spamInterval: 5000, ignoredChannels: [], ignoredRoles: [] },
    },
    tickets: { enabled: false, categoryId: null, logChannelId: null, staffRoles: [], panelChannelId: null, panelMessageId: null, transcriptChannelId: null, maxTicketsPerUser: 1, counter: 0 },
    economy: { enabled: false, currencyName: 'coins', currencyEmoji: '🪙', dailyAmount: 100, workMin: 50, workMax: 200 },
    leveling: { enabled: false, channelId: null, xpPerMessage: 15, xpCooldown: 60, levelUpMessage: 'GG {user}, you reached level {level}!', roleRewards: [] },
    logging: { enabled: false, channelId: null, events: { messageDelete: true, messageEdit: true, memberJoin: true, memberLeave: true, memberBan: true, memberUnban: true, roleCreate: true, roleDelete: true, channelCreate: true, channelDelete: true, voiceUpdate: true, nicknameChange: true } },
    suggestions: { enabled: false, channelId: null, reviewChannelId: null, autoApprove: false },
    reactionRoles: [],
    statsChannels: { enabled: false, memberCountId: null, botCountId: null, channelCountId: null, roleCountId: null },
    antinuke: { enabled: false, logChannelId: null, whitelistedUsers: [], whitelistedRoles: [], punishAction: 'ban', thresholds: { channelDelete: 3, channelCreate: 5, roleDelete: 3, roleCreate: 5, memberBan: 3, memberKick: 5, webhookCreate: 3, botAdd: true }, timeWindow: 10000 },
    giveaways: { enabled: true, managerRoles: [] },
    music: { enabled: true, djRoleId: null, defaultVolume: 50 },
    chat: { enabled: true, replyToMentions: true, reactWithCrown: true },
    botOwners: [],
    // Protected roles — max 2 pings per user per 10 minutes
    protectedRoles: { enabled: false, roleIds: [], maxPings: 2, windowMs: 600000 },
    // Word filter
    wordFilter: { enabled: false, words: [], action: 'delete', warnOnViolation: true },
    createdAt: new Date().toISOString(),
  };
}

function getGuild(guildId) {
  let guild = db.findOne('guilds', { guildId });
  if (!guild) {
    guild = defaultGuild(guildId);
    db.save('guilds', guild);
  }
  // Ensure nested defaults exist for older records
  if (!guild.chat) guild.chat = { enabled: true, replyToMentions: true, reactWithCrown: true };
  if (!guild.botOwners) guild.botOwners = [];
  if (!guild.protectedRoles) guild.protectedRoles = { enabled: false, roleIds: [], maxPings: 2, windowMs: 600000 };
  if (!guild.wordFilter) guild.wordFilter = { enabled: false, words: [], action: 'delete', warnOnViolation: true };
  return guild;
}

function saveGuild(guild) {
  return db.save('guilds', guild);
}

module.exports = { getGuild, saveGuild };
