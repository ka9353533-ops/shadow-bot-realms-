const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder().setName('shuffle').setDescription('Shuffle the queue'),
  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue || queue.songs.length < 2) return interaction.reply({ embeds: [errorEmbed('Not Enough Songs', 'Need at least 2 songs in queue.')], flags: MessageFlags.Ephemeral });
    queue.shuffle();
    await queue.updateControlPanel();
    await interaction.reply({ embeds: [successEmbed('Shuffled 🔀', 'Queue has been shuffled!')] });
  },
};
