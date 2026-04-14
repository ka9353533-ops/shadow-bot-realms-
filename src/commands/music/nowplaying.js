const { SlashCommandBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nowplaying')
    .setDescription('Show the currently playing song'),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue || !queue.songs.length) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing.')], flags: MessageFlags.Ephemeral });

    const song = queue.songs[0];
    const embed = new EmbedBuilder()
      .setColor(0x1db954)
      .setTitle('🎵 Now Playing')
      .setDescription(`[${song.title}](${song.url})`)
      .setThumbnail(song.thumbnail)
      .addFields({ name: 'Duration', value: song.duration || 'Unknown', inline: true })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
