const { EmbedBuilder , MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

module.exports = async function (interaction, args, client) {
  const action = args[0];
  const queue = client.music.get(interaction.guild.id);

  if (!queue) {
    return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing right now.')], flags: MessageFlags.Ephemeral });
  }

  const voiceChannel = interaction.member.voice.channel;
  if (!voiceChannel || voiceChannel.id !== queue.voiceChannel.id) {
    return interaction.reply({ embeds: [errorEmbed('Not in VC', 'You must be in the same voice channel!')], flags: MessageFlags.Ephemeral });
  }

  switch (action) {
    case 'pause': {
      if (queue.paused) {
        queue.resume();
        await interaction.reply({ content: '▶️ Resumed!', flags: MessageFlags.Ephemeral });
      } else {
        queue.pause();
        await interaction.reply({ content: '⏸️ Paused!', flags: MessageFlags.Ephemeral });
      }
      await queue.updateControlPanel();
      break;
    }

    case 'skip': {
      if (!queue.songs.length) return interaction.reply({ embeds: [errorEmbed('Empty', 'Nothing to skip.')], flags: MessageFlags.Ephemeral });
      const skipped = queue.songs[0]?.title;
      queue.skip();
      await interaction.reply({ content: `⏭️ Skipped **${skipped}**`, flags: MessageFlags.Ephemeral });
      break;
    }

    case 'stop': {
      queue.destroy();
      await interaction.reply({ content: '⏹️ Stopped music and cleared queue.', flags: MessageFlags.Ephemeral });
      if (interaction.message) {
        await interaction.message.edit({ components: [] }).catch(() => {});
      }
      break;
    }

    case 'shuffle': {
      queue.shuffle();
      await interaction.reply({ content: '🔀 Queue shuffled!', flags: MessageFlags.Ephemeral });
      await queue.updateControlPanel();
      break;
    }

    case 'loop': {
      const modes = ['none', 'song', 'queue'];
      const current = modes.indexOf(queue.loop);
      const next = modes[(current + 1) % modes.length];
      queue.setLoop(next);
      const labels = { none: '➡️ No Loop', song: '🔂 Song Loop', queue: '🔁 Queue Loop' };
      await interaction.reply({ content: `Loop set to: **${labels[next]}**`, flags: MessageFlags.Ephemeral });
      await queue.updateControlPanel();
      break;
    }

    case 'volup': {
      queue.volume = Math.min(100, queue.volume + 10);
      await interaction.reply({ content: `🔊 Volume: **${queue.volume}%**`, flags: MessageFlags.Ephemeral });
      await queue.updateControlPanel();
      break;
    }

    case 'voldown': {
      queue.volume = Math.max(0, queue.volume - 10);
      await interaction.reply({ content: `🔉 Volume: **${queue.volume}%**`, flags: MessageFlags.Ephemeral });
      await queue.updateControlPanel();
      break;
    }

    case 'prev': {
      await interaction.reply({ content: '⏮️ Restarting current song...', flags: MessageFlags.Ephemeral });
      if (queue.songs[0]) await queue.playSong(queue.songs[0]);
      break;
    }

    case 'queue': {
      if (!queue.songs.length) return interaction.reply({ embeds: [errorEmbed('Empty', 'Queue is empty.')], flags: MessageFlags.Ephemeral });

      const embed = new EmbedBuilder()
        .setColor(0x1db954)
        .setTitle('🎵 Music Queue')
        .setDescription(queue.songs.map((s, i) =>
          i === 0 ? `▶️ **${s.title}** (Now Playing)` : `**${i}.** ${s.title}`
        ).slice(0, 15).join('\n'))
        .setFooter({ text: `${queue.songs.length} songs total` })
        .setTimestamp();

      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      break;
    }

    case 'lyrics': {
      await interaction.reply({ content: '📝 Lyrics feature coming soon!', flags: MessageFlags.Ephemeral });
      break;
    }

    default:
      await interaction.reply({ content: 'Unknown action.', flags: MessageFlags.Ephemeral });
  }
};
