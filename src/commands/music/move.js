const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('move')
    .setDescription('Move a song to a different position in the queue')
    .addIntegerOption(o => o.setName('from').setDescription('Current position').setRequired(true).setMinValue(1))
    .addIntegerOption(o => o.setName('to').setDescription('New position').setRequired(true).setMinValue(1)),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue || queue.songs.length < 2) {
      return interaction.reply({ embeds: [errorEmbed('Not Enough Songs', 'Need at least 2 songs in queue.')], flags: MessageFlags.Ephemeral });
    }

    const from = interaction.options.getInteger('from');
    const to   = interaction.options.getInteger('to');

    const songTitle = queue.songs[from - 1]?.title;
    const moved = queue.move(from, to);

    if (!moved) {
      return interaction.reply({ embeds: [errorEmbed('Invalid Position', `Queue has ${queue.songs.length} songs.`)], flags: MessageFlags.Ephemeral });
    }

    await queue.updateControlPanel();
    await interaction.reply({ embeds: [successEmbed('Moved ✅', `**${songTitle}** moved from position ${from} to ${to}.`)] });
  },
};
