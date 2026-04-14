const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

async function loadCommands(client) {
  const commandsPath = path.join(__dirname, '../commands');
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
          const command = require(filePath);
          if (command.data && command.execute) {
            client.commands.set(command.data.name, command);
            loaded++;
          }
        } catch (err) {
          logger.error(`Failed to load command ${file}:`, err);
        }
      }
    }
  }

  readDir(commandsPath);
  logger.info(`✅ Loaded ${loaded} commands`);
}

module.exports = { loadCommands };
