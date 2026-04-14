const {
  joinVoiceChannel, createAudioPlayer, createAudioResource,
  AudioPlayerStatus, VoiceConnectionStatus, entersState, StreamType
} = require('@discordjs/voice');
const YTDlpWrap = require('yt-dlp-wrap-extended');
const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
const ffmpegPath = ffmpegInstaller.path;
const { spawn } = require('child_process');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const path = require('path');

// ── yt-dlp binary path (works on Windows and Linux) ─────────────────────────
const os = require('os');
const YTDLP_PATH = os.platform() === 'win32'
  ? path.join(process.cwd(), 'yt-dlp.exe')
  : path.join(process.cwd(), 'yt-dlp');

const ytDlp = new YTDlpWrap.default(YTDLP_PATH);

// ── Search / Info ─────────────────────────────────────────────────────────────
async function searchYouTube(query) {
  const isUrl = /^https?:\/\//i.test(query);
  const searchArg = isUrl ? query : `ytsearch1:${query}`;

  const raw = await ytDlp.execPromise([
    searchArg,
    '--dump-json',
    '--no-playlist',
    '--quiet',
    '--no-warnings',
  ]);

  const info = JSON.parse(raw.trim());
  return {
    title:      info.title,
    url:        info.webpage_url,
    duration:   formatDuration(info.duration),
    thumbnail:  info.thumbnail || null,
    requestedBy: null,
  };
}

function formatDuration(seconds) {
  if (!seconds || isNaN(seconds)) return 'Unknown';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// ── Create audio stream via yt-dlp piped through ffmpeg ───────────────────────
function createStream(url) {
  const ytdlpProc = spawn(YTDLP_PATH, [
    url,
    '-f', 'bestaudio/best',
    '-o', '-',
    '--quiet',
    '--no-warnings',
    '--no-playlist',
  ]);

  const ffmpegProc = spawn(ffmpegPath, [
    '-i', 'pipe:0',
    '-f', 's16le',
    '-ar', '48000',
    '-ac', '2',
    '-loglevel', 'quiet',
    'pipe:1',
  ]);

  // Suppress all pipe/EOF errors — these are expected when stream is destroyed early
  ytdlpProc.stdout.on('error', () => {});
  ytdlpProc.stderr.on('data', () => {});
  ytdlpProc.on('error', () => {});
  ffmpegProc.stdin.on('error', () => {});   // ← fixes write EOF crash
  ffmpegProc.stdout.on('error', () => {});
  ffmpegProc.stderr.on('data', () => {});
  ffmpegProc.on('error', () => {});

  ytdlpProc.stdout.pipe(ffmpegProc.stdin);

  const stream = ffmpegProc.stdout;
  stream._ytdlpProc  = ytdlpProc;
  stream._ffmpegProc = ffmpegProc;

  stream.on('close', () => {
    try { ytdlpProc.kill('SIGKILL'); } catch {}
    try { ffmpegProc.kill('SIGKILL'); } catch {}
  });

  stream.on('error', () => {});  // prevent unhandled error on stream itself

  return stream;
}

// ── MusicQueue ────────────────────────────────────────────────────────────────
class MusicQueue {
  constructor(guild, voiceChannel, textChannel, client) {
    this.guild        = guild;
    this.voiceChannel = voiceChannel;
    this.textChannel  = textChannel;
    this.client       = client;
    this.songs        = [];
    this.volume       = 100;
    this.loop         = 'none';   // 'none' | 'song' | 'queue'
    this.playing      = false;
    this.paused       = false;
    this._skipping    = false;
    this._currentStream = null;
    this.controlPanelMsg = null;

    this.connection = joinVoiceChannel({
      channelId: voiceChannel.id,
      guildId:   guild.id,
      adapterCreator: guild.voiceAdapterCreator,
    });

    this.player = createAudioPlayer();
    this.connection.subscribe(this.player);

    this.player.on(AudioPlayerStatus.Idle, () => {
      if (this._skipping) return;
      this._advance();
    });

    this.player.on('error', err => {
      console.error('[Music] Player error:', err.message);
      this._advance();
    });

    this.connection.on(VoiceConnectionStatus.Disconnected, async () => {
      try {
        await Promise.race([
          entersState(this.connection, VoiceConnectionStatus.Signalling, 5000),
          entersState(this.connection, VoiceConnectionStatus.Connecting, 5000),
        ]);
      } catch {
        this.destroy();
      }
    });
  }

  // ── Advance to next song ────────────────────────────────────────────────────
  async _advance() {
    if (this.loop === 'song' && this.songs.length > 0) {
      await this._play(this.songs[0]);
      return;
    }
    if (this.loop === 'queue' && this.songs.length > 0) {
      this.songs.push(this.songs.shift());
      await this._play(this.songs[0]);
      return;
    }

    this.songs.shift();

    if (this.songs.length > 0) {
      await this._play(this.songs[0]);
      if (this.textChannel) {
        const song = this.songs[0];
        const embed = new EmbedBuilder()
          .setColor(0x1db954)
          .setTitle('🎵 Now Playing')
          .setDescription(`**[${song.title}](${song.url})**`)
          .setThumbnail(song.thumbnail)
          .addFields(
            { name: '⏱️ Duration',     value: song.duration || 'Unknown', inline: true },
            { name: '👤 Requested by', value: song.requestedBy || 'Unknown', inline: true },
            { name: '⏭️ Up Next',      value: this.songs[1]?.title || 'Nothing', inline: true },
          )
          .setFooter({ text: `${this.songs.length} song${this.songs.length !== 1 ? 's' : ''} in queue` })
          .setTimestamp();
        this.textChannel.send({ embeds: [embed] }).catch(() => {});
      }
    } else {
      this.playing = false;
      await this.updateControlPanel();
      if (this.textChannel) {
        this.textChannel.send({
          embeds: [new EmbedBuilder()
            .setColor(0x2c2f33)
            .setDescription('✅ Queue finished! Add more songs with `/play`.')
            .setTimestamp()
          ]
        }).catch(() => {});
      }
      setTimeout(() => { if (this.songs.length === 0) this.destroy(); }, 30000);
    }
  }

  // ── Actually play a song ────────────────────────────────────────────────────
  async _play(song) {
    try {
      // Kill previous stream processes
      if (this._currentStream) {
        try { this._currentStream._ytdlpProc?.kill('SIGKILL'); } catch {}
        try { this._currentStream._ffmpegProc?.kill('SIGKILL'); } catch {}
        this._currentStream = null;
      }

      const stream = createStream(song.url);
      this._currentStream = stream;

      const resource = createAudioResource(stream, {
        inputType: StreamType.Raw,
        inlineVolume: true,
      });

      if (resource.volume) resource.volume.setVolumeLogarithmic(this.volume / 100);

      this.player.play(resource);
      this.playing = true;
      this.paused  = false;
      await this.updateControlPanel();
    } catch (err) {
      console.error('[Music] _play error:', err.message);
      this.songs.shift();
      if (this.songs.length > 0) await this._play(this.songs[0]);
      else this.destroy();
    }
  }

  // ── Public API ──────────────────────────────────────────────────────────────
  async addSong(query) {
    const song = await searchYouTube(query);
    this.songs.push(song);
    return song;
  }

  async playSong(song) {
    await this._play(song);
  }

  skip() {
    if (!this.songs.length) return;
    this._skipping = true;

    if (this.loop === 'queue') {
      this.songs.push(this.songs.shift());
    } else {
      this.songs.shift();
    }

    if (this.songs.length > 0) {
      this._play(this.songs[0]).then(() => { this._skipping = false; });
    } else {
      this.player.stop(true);
      this.playing = false;
      this._skipping = false;
      this.updateControlPanel();
      setTimeout(() => { if (this.songs.length === 0) this.destroy(); }, 30000);
    }
  }

  pause()  { this.player.pause();   this.paused = true;  }
  resume() { this.player.unpause(); this.paused = false; }
  setLoop(mode) { this.loop = mode; }

  shuffle() {
    if (this.songs.length <= 1) return;
    const current = this.songs.shift();
    this.songs.sort(() => Math.random() - 0.5);
    this.songs.unshift(current);
  }

  remove(position) {
    if (position < 1 || position > this.songs.length) return null;
    return this.songs.splice(position - 1, 1)[0];
  }

  move(from, to) {
    if (from < 1 || to < 1 || from > this.songs.length || to > this.songs.length) return false;
    const [song] = this.songs.splice(from - 1, 1);
    this.songs.splice(to - 1, 0, song);
    return true;
  }

  destroy() {
    this.songs = [];
    try { this.player.stop(true); } catch {}
    try { this._currentStream?._ytdlpProc?.kill('SIGKILL'); } catch {}
    try { this._currentStream?._ffmpegProc?.kill('SIGKILL'); } catch {}
    try { this.connection.destroy(); } catch {}
    this.client.music.delete(this.guild.id);
  }

  // ── Control panel ───────────────────────────────────────────────────────────
  buildControlEmbed() {
    const song = this.songs[0];
    if (!song) {
      return new EmbedBuilder()
        .setColor(0x2c2f33)
        .setTitle('🎵 Music Player')
        .setDescription('Queue is empty. Use `/play` to add songs!')
        .setTimestamp();
    }
    const loopLabel = this.loop === 'song' ? '🔂 Song' : this.loop === 'queue' ? '🔁 Queue' : '➡️ Off';
    const upNext = this.songs[1] ? `[${this.songs[1].title}](${this.songs[1].url})` : 'Nothing';
    return new EmbedBuilder()
      .setColor(0x1db954)
      .setTitle(`${this.paused ? '⏸️' : '▶️'} Now Playing`)
      .setDescription(`**[${song.title}](${song.url})**`)
      .setThumbnail(song.thumbnail)
      .addFields(
        { name: '⏱️ Duration',     value: song.duration || 'Unknown', inline: true },
        { name: '🔁 Loop',         value: loopLabel,                  inline: true },
        { name: '🔊 Volume',       value: `${this.volume}%`,          inline: true },
        { name: '📋 Queue',        value: `${this.songs.length} song${this.songs.length !== 1 ? 's' : ''}`, inline: true },
        { name: '👤 Requested by', value: song.requestedBy || 'Unknown', inline: true },
        { name: '⏭️ Up Next',      value: upNext, inline: false },
      )
      .setFooter({ text: 'Shadow Realms Music 🎵 • Use buttons to control' })
      .setTimestamp();
  }

  buildControlRows() {
    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('music_prev').setEmoji('⏮️').setStyle(ButtonStyle.Secondary).setLabel('Restart'),
      new ButtonBuilder().setCustomId('music_pause').setEmoji(this.paused ? '▶️' : '⏸️').setStyle(ButtonStyle.Primary).setLabel(this.paused ? 'Resume' : 'Pause'),
      new ButtonBuilder().setCustomId('music_skip').setEmoji('⏭️').setStyle(ButtonStyle.Secondary).setLabel('Skip'),
      new ButtonBuilder().setCustomId('music_stop').setEmoji('⏹️').setStyle(ButtonStyle.Danger).setLabel('Stop'),
      new ButtonBuilder().setCustomId('music_shuffle').setEmoji('🔀').setStyle(ButtonStyle.Secondary).setLabel('Shuffle'),
    );
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('music_voldown').setEmoji('🔉').setStyle(ButtonStyle.Secondary).setLabel('Vol -'),
      new ButtonBuilder().setCustomId('music_volup').setEmoji('🔊').setStyle(ButtonStyle.Secondary).setLabel('Vol +'),
      new ButtonBuilder().setCustomId('music_loop').setEmoji('🔁').setStyle(this.loop === 'none' ? ButtonStyle.Secondary : ButtonStyle.Success).setLabel(
        this.loop === 'none' ? 'Loop Off' : this.loop === 'song' ? 'Loop Song' : 'Loop Queue'
      ),
      new ButtonBuilder().setCustomId('music_queue').setEmoji('📋').setStyle(ButtonStyle.Secondary).setLabel('Queue'),
      new ButtonBuilder().setCustomId('music_lyrics').setEmoji('📝').setStyle(ButtonStyle.Secondary).setLabel('Lyrics'),
    );
    return [row1, row2];
  }

  async sendControlPanel(channel) {
    const embed = this.buildControlEmbed();
    const rows  = this.buildControlRows();
    if (this.controlPanelMsg) {
      const edited = await this.controlPanelMsg.edit({ embeds: [embed], components: rows }).catch(() => null);
      if (!edited) this.controlPanelMsg = null;
    }
    if (!this.controlPanelMsg) {
      this.controlPanelMsg = await channel.send({ embeds: [embed], components: rows }).catch(() => null);
    }
  }

  async updateControlPanel() {
    if (!this.controlPanelMsg) return;
    const embed = this.buildControlEmbed();
    const rows  = this.buildControlRows();
    await this.controlPanelMsg.edit({ embeds: [embed], components: rows }).catch(() => {});
  }
}

module.exports = { MusicQueue };
