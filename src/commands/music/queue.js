const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('queue')
    .setDescription('View the music queue')
    .addIntegerOption(o => o.setName('page').setDescription('Page number').setMinValue(1)),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue || !queue.songs.length) {
      return interaction.reply({ embeds: [errorEmbed('Empty Queue', 'Nothing in the queue. Use `/play` to add songs!')], flags: MessageFlags.Ephemeral });
    }

    const page = interaction.options.getInteger('page') || 1;
    const perPage = 10;
    const totalPages = Math.ceil(queue.songs.length / perPage);
    const start = (page - 1) * perPage;
    const songs = queue.songs.slice(start, start + perPage);

    const loopEmoji = queue.loop === 'song' ? '🔂 Song Loop' : queue.loop === 'queue' ? '🔁 Queue Loop' : '➡️ No Loop';

    const description = songs.map((s, i) => {
      const pos = start + i;
      if (pos === 0) return `▶️ **[${s.title}](${s.url})** \`${s.duration}\` — *Now Playing*`;
      return `**${pos}.** [${s.title}](${s.url}) \`${s.duration}\` — <@${s.requestedBy || 'Unknown'}>`;
    }).join('\n');

    const embed = new EmbedBuilder()
      .setColor(0x1db954)
      .setTitle('🎵 Music Queue')
      .setDescription(description)
      .addFields(
        { name: '📊 Total Songs', value: `${queue.songs.length}`, inline: true },
        { name: '🔁 Loop Mode',   value: loopEmoji,               inline: true },
        { name: '🔊 Volume',      value: `${queue.volume}%`,      inline: true },
      )
      .setFooter({ text: `Page ${page}/${totalPages} • Use /queue <page> for more` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
