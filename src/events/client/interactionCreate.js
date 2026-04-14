const { Collection, MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');
const logger = require('../../utils/logger');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // Slash commands
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      const { cooldowns } = client;
      if (!cooldowns.has(command.data.name)) cooldowns.set(command.data.name, new Collection());

      const now = Date.now();
      const timestamps = cooldowns.get(command.data.name);
      const cooldownAmount = (command.cooldown || 3) * 1000;

      if (timestamps.has(interaction.user.id)) {
        const expiration = timestamps.get(interaction.user.id) + cooldownAmount;
        if (now < expiration) {
          const remaining = ((expiration - now) / 1000).toFixed(1);
          return interaction.reply({
            embeds: [errorEmbed('Cooldown', `Please wait **${remaining}s** before using this command again.`)],
            flags: MessageFlags.Ephemeral,
          });
        }
      }

      timestamps.set(interaction.user.id, now);
      setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

      try {
        await command.execute(interaction, client);
      } catch (err) {
        logger.error(`Command error [${interaction.commandName}]:`, err);
        const reply = {
          embeds: [errorEmbed('Error', 'An error occurred while executing this command.')],
          flags: MessageFlags.Ephemeral,
        };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(reply);
        } else {
          await interaction.reply(reply);
        }
      }
    }

    // Button interactions
    if (interaction.isButton()) {
      const [action, ...args] = interaction.customId.split('_');
      try {
        const handler = require(`../../handlers/buttons/${action}`);
        await handler(interaction, args, client);
      } catch (err) {
        if (err.code !== 'MODULE_NOT_FOUND') logger.error(`Button handler error [${action}]:`, err);
      }
    }

    // Select menu interactions
    if (interaction.isStringSelectMenu()) {
      const [action, ...args] = interaction.customId.split('_');
      try {
        const handler = require(`../../handlers/selects/${action}`);
        await handler(interaction, args, client);
      } catch (err) {
        if (err.code !== 'MODULE_NOT_FOUND') logger.error(`Select handler error [${action}]:`, err);
      }
    }

    // Modal submissions
    if (interaction.isModalSubmit()) {
      const [action, ...args] = interaction.customId.split('_');
      try {
        const handler = require(`../../handlers/modals/${action}`);
        await handler(interaction, args, client);
      } catch (err) {
        if (err.code !== 'MODULE_NOT_FOUND') logger.error(`Modal handler error [${action}]:`, err);
      }
    }
  },
};
