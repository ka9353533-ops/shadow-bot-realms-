const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { COLORS } = require('../../utils/embed');

const categories = {
  '⚙️ Setup': ['setup', 'setupcustomvc', 'setupvcpanel'],
  '🔨 Moderation': ['ban', 'kick', 'mute', 'unmute', 'warn', 'purge', 'automod'],
  '💰 Economy': ['balance', 'daily', 'work', 'pay', 'leaderboard'],
  '⭐ Leveling': ['rank', 'leaderboard'],
  '🎫 Tickets': ['(panel via /setup tickets)'],
  '🎉 Giveaways': ['giveaway start', 'giveaway end', 'giveaway reroll'],
  '💡 Suggestions': ['suggest'],
  '🛡️ AntiNuke': ['antinuke status', 'antinuke whitelist', 'antinuke threshold'],
  '🎵 Music': ['play', 'skip', 'stop', 'pause', 'resume', 'queue', 'loop', 'shuffle', 'volume', 'nowplaying', 'playlist', 'musicpanel'],
  '🎙️ Custom VC': ['setupcustomvc', 'setupvcpanel', '(VC panel buttons)'],
  '🐾 OwO': ['owo', 'hunt', 'battle', 'zoo', 'pray', 'owodaily', 'owoprofile', 'sell', 'give'],
  '🎭 Reaction Roles': ['reactionrole add', 'reactionrole remove', 'reactionrole list'],
  '📊 Utility': ['help', 'serverinfo', 'userinfo', 'avatar', 'ping', 'embed', 'poll'],
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('View all commands and features'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle('🌑 Shadow Bot Realms — Command Center')
      .setDescription([
        'The ultimate all-in-one Discord bot.',
        '',
        '**💡 Tip:** Mention me to control music!',
        '`@ShadowBotRealm join` — Join your VC',
        '`@ShadowBotRealm p <song>` — Play a song',
        '`@ShadowBotRealm skip/stop/pause/resume/queue`',
      ].join('\n'))
      .setThumbnail(interaction.client.user.displayAvatarURL())
      .addFields(
        ...Object.entries(categories).map(([cat, cmds]) => ({
          name: cat,
          value: cmds.map(c => c.startsWith('(') ? c : `\`/${c}\``).join(', '),
          inline: false,
        }))
      )
      .setFooter({ text: `Shadow Bot Realms • ${interaction.guild.name}`, iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
