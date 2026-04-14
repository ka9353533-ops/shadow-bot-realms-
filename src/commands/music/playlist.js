const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { MusicQueue } = require('../../utils/musicManager');
const ytdl = require('@distube/ytdl-core');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('playlist')
    .setDescription('Add multiple songs by searching (comma-separated)')
    .addStringOption(o => o.setName('songs').setDescription('Song names separated by commas').setRequired(true)),

  async execute(interaction, client) {
    const input = interaction.options.getString('songs');
    const voiceChannel = interaction.member.voice.channel;

    if (!voiceChannel) return interaction.reply({ embeds: [errorEmbed('Not in Voice', 'Join a voice channel first!')], flags: MessageFlags.Ephemeral });

    await interaction.deferReply();

    const queries = input.split(',').map(s => s.trim()).filter(Boolean).slice(0, 10);

    try {
      let queue = client.music.get(interaction.guild.id);
      if (!queue) {
        queue = new MusicQueue(interaction.guild, voiceChannel, interaction.channel, client);
        client.music.set(interaction.guild.id, queue);
      }

      let added = 0;
      for (const query of queries) {
        try {
          const song = await queue.addSong(query);
          song.requestedBy = interaction.user.tag;
          added++;
        } catch { /* skip failed */ }
      }

      const wasEmpty = queue.songs.length === added;
      if (wasEmpty && queue.songs.length > 0) await queue.playSong(queue.songs[0]);

      const embed = new EmbedBuilder()
        .setColor(0x1db954)
        .setTitle('📋 Songs Added to Queue')
        .setDescription(`Added **${added}** songs to the queue!`)
        .addFields({ name: 'Queue Size', value: `${queue.songs.length} songs`, inline: true })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
      await queue.sendControlPanel(interaction.channel);
    } catch (err) {
      await interaction.editReply({ embeds: [errorEmbed('Error', err.message)] });
    }
  },
};
