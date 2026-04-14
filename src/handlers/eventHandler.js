const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

async function loadEvents(client) {
  const eventsPath = path.join(__dirname, '../events');
  let loaded = 0;

  function readDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const filePath = path.join(dir, file);
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        readDir(filePath);
      } else if (file.endsWith('.js')) {
        try {
          const event = require(filePath);
          if (event.once) {
            client.once(event.name, (...args) => event.execute(...args, client));
          } else {
            client.on(event.name, (...args) => event.execute(...args, client));
          }
          loaded++;
        } catch (err) {
          logger.error(`Failed to load event ${file}:`, err);
        }
      }
    }
  }

  readDir(eventsPath);
  logger.info(`✅ Loaded ${loaded} events`);
}

module.exports = { loadEvents };
