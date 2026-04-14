const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { MusicQueue } = require('../../utils/musicManager');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('Play a song from YouTube')
    .addStringOption(o => o.setName('query').setDescription('Song name or YouTube URL').setRequired(true)),

  async execute(interaction, client) {
    const query = interaction.options.getString('query');
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) {
      return interaction.reply({ embeds: [errorEmbed('Not in Voice', 'You must be in a voice channel!')], flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply();

    try {
      let queue = client.music.get(interaction.guild.id);
      if (!queue) {
        queue = new MusicQueue(interaction.guild, voiceChannel, interaction.channel, client);
        client.music.set(interaction.guild.id, queue);
      }

      const song = await queue.addSong(query);
      song.requestedBy = interaction.user.tag;

      const wasEmpty = queue.songs.length === 1;
      if (wasEmpty) await queue.playSong(queue.songs[0]);

      const embed = new EmbedBuilder()
        .setColor(0x1db954)
        .setTitle(wasEmpty ? '🎵 Now Playing' : '📋 Added to Queue')
        .setDescription(`**[${song.title}](${song.url})**`)
        .setThumbnail(song.thumbnail)
        .addFields(
          { name: 'Duration', value: song.duration || 'Unknown', inline: true },
          { name: 'Position', value: wasEmpty ? 'Now Playing' : `#${queue.songs.length}`, inline: true },
          { name: 'Requested by', value: interaction.user.tag, inline: true },
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
      await queue.sendControlPanel(interaction.channel);
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Error', `Could not play that song: ${err.message}`)] });
    }
  },
};
