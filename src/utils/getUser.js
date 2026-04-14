const db = require('./db');

function defaultUser(userId, guildId) {
  return {
    userId,
    guildId,
    balance: 0,
    bank: 0,
    lastDaily: null,
    lastWork: null,
    lastRob: null,
    inventory: [],
    xp: 0,
    level: 0,
    totalXp: 0,
    lastXpGain: null,
    warnings: [],
    mutedUntil: null,
    createdAt: new Date().toISOString(),
  };
}

function getUser(userId, guildId) {
  let user = db.findOne('users', { userId, guildId });
  if (!user) {
    user = defaultUser(userId, guildId);
    db.save('users', user);
  }
  return user;
}

function saveUser(user) {
  return db.save('users', user);
}

function getLevelFromXp(xp) {
  return Math.floor(0.1 * Math.sqrt(xp));
}

function getXpForLevel(level) {
  return Math.pow(level / 0.1, 2);
}

module.exports = { getUser, saveUser, getLevelFromXp, getXpForLevel };
