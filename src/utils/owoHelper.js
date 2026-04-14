const db = require('./db');

function defaultOwoUser(userId, guildId) {
  return {
    userId, guildId,
    cowoncy: 0,
    lastDaily: null, lastHunt: null, lastBattle: null, lastPray: null,
    animals: [],
    zoo: [],
    huntCount: 0,
    battleWins: 0, battleLosses: 0,
    prayCount: 0, curseCount: 0,
    createdAt: new Date().toISOString(),
  };
}

function getOwoUser(userId, guildId) {
  let user = db.findOne('owo_users', { userId, guildId });
  if (!user) {
    user = defaultOwoUser(userId, guildId);
    db.save('owo_users', user);
  }
  return user;
}

function saveOwoUser(user) {
  return db.save('owo_users', user);
}

function owoify(text) {
  return text
    .replace(/r/g, 'w').replace(/R/g, 'W')
    .replace(/l/g, 'w').replace(/L/g, 'W')
    .replace(/n([aeiou])/g, 'ny$1').replace(/N([aeiou])/g, 'Ny$1')
    .replace(/ove/g, 'uv')
    .replace(/th/g, 'd').replace(/Th/g, 'D');
}

function checkCooldown(lastTime, cooldownMs) {
  if (!lastTime) return { onCooldown: false, remaining: 0 };
  const diff = Date.now() - new Date(lastTime).getTime();
  if (diff < cooldownMs) return { onCooldown: true, remaining: Math.ceil((cooldownMs - diff) / 1000) };
  return { onCooldown: false, remaining: 0 };
}

module.exports = { getOwoUser, saveOwoUser, owoify, checkCooldown };
