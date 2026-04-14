const { ActivityType } = require('discord.js');
const logger = require('../../utils/logger');

function updateStatus(client) {
  const count = client.guilds.cache.size;
  client.user.setPresence({
    status: 'dnd',
    activities: [{
      name: `Shadow Realms | ${count} server${count !== 1 ? 's' : ''}`,
      type: ActivityType.Listening,
    }],
  });
}

module.exports = {
  name: 'clientReady',
  once: true,
  async execute(client) {
    logger.info(`✅ Logged in as ${client.user.tag}`);
    logger.info(`📊 Serving ${client.guilds.cache.size} guilds | ${client.users.cache.size} users`);

    // Set initial status
    updateStatus(client);

    // Update every time bot joins or leaves a guild
    client.on('guildCreate', () => updateStatus(client));
    client.on('guildDelete', () => updateStatus(client));

    // Refresh every 5 minutes to stay accurate
    setInterval(() => updateStatus(client), 300000);
  },
};
