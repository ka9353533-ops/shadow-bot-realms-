require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const logger = require('./utils/logger');

// ── Prevent any single error from crashing the bot ───────────────────────────
process.on('uncaughtException', err => {
  // Ignore known harmless pipe/EOF errors from music streams
  if (err.code === 'EOF' || err.code === 'EPIPE' || err.message?.includes('write EOF')) return;
  logger.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason) => {
  const msg = reason?.message || String(reason);
  if (msg.includes('EOF') || msg.includes('EPIPE') || msg.includes('write EOF')) return;
  logger.error('Unhandled Rejection:', reason);
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildEmojisAndStickers,
    GatewayIntentBits.GuildIntegrations,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildInvites,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.GuildMember, Partials.User],
});

client.commands = new Collection();
client.cooldowns = new Collection();
client.music = new Collection();
client.giveaways = new Collection();

async function init() {
  try {
    // Download yt-dlp if not present (needed on Linux hosting)
    const { ensureYtdlp } = require('./utils/setupYtdlp');
    await ensureYtdlp();

    await loadCommands(client);
    await loadEvents(client);
    await client.login(process.env.TOKEN);
    logger.info('✅ Shadow Bot Realms is online! (JSON storage — no MongoDB needed)');
  } catch (err) {
    logger.error('❌ Startup error:', err);
    process.exit(1);
  }
}

init();

module.exports = client;
