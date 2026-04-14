const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove')
    .setDescription('Remove a song from the queue')
    .addIntegerOption(o => o.setName('position').setDescription('Position in queue (1 = current song)').setRequired(true).setMinValue(1)),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue || !queue.songs.length) {
      return interaction.reply({ embeds: [errorEmbed('Empty Queue', 'Nothing in the queue.')], flags: MessageFlags.Ephemeral });
    }

    const pos = interaction.options.getInteger('position');
    if (pos > queue.songs.length) {
      return interaction.reply({ embeds: [errorEmbed('Invalid Position', `Queue only has ${queue.songs.length} songs.`)], flags: MessageFlags.Ephemeral });
    }

    const removed = queue.remove(pos);
    if (!removed) return interaction.reply({ embeds: [errorEmbed('Error', 'Could not remove that song.')], flags: MessageFlags.Ephemeral });

    // If we removed the currently playing song (pos 1), skip to next
    if (pos === 1) {
      if (queue.songs.length > 0) {
        await queue._play(queue.songs[0]);
      } else {
        queue.player.stop(true);
        queue.playing = false;
      }
    }

    await queue.updateControlPanel();
    await interaction.reply({ embeds: [successEmbed('Removed 🗑️', `Removed **${removed.title}** from the queue.`)] });
  },
};
