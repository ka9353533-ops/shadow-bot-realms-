const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../../utils/db');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View server leaderboards')
    .addStringOption(o => o.setName('type').setDescription('Leaderboard type').addChoices(
      { name: 'Economy', value: 'economy' },
      { name: 'Levels', value: 'levels' },
    )),

  async execute(interaction) {
    const type = interaction.options.getString('type') || 'economy';
    const guildData = getGuild(interaction.guild.id);
    await interaction.deferReply();

    if (type === 'economy') {
      const users = db.findSorted('users', { guildId: interaction.guild.id }, 'balance', -1, 10);
      const { currencyEmoji, currencyName } = guildData.economy;
      const embed = new EmbedBuilder()
        .setColor(0xffd700)
        .setTitle(`${currencyEmoji} Economy Leaderboard`)
        .setDescription(users.length === 0 ? 'No data yet.' : users.map((u, i) =>
          `**${i + 1}.** <@${u.userId}> — ${currencyEmoji} ${(u.balance || 0).toLocaleString()} ${currencyName}`
        ).join('\n'))
        .setTimestamp();
      return interaction.editReply({ embeds: [embed] });
    }

    if (type === 'levels') {
      const users = db.findSorted('users', { guildId: interaction.guild.id }, 'xp', -1, 10);
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('⭐ Level Leaderboard')
        .setDescription(users.length === 0 ? 'No data yet.' : users.map((u, i) =>
          `**${i + 1}.** <@${u.userId}> — Level **${u.level || 0}** (${(u.xp || 0).toLocaleString()} XP)`
        ).join('\n'))
        .setTimestamp();
      return interaction.editReply({ embeds: [embed] });
    }
  },
};
