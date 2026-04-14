const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { getUser, getLevelFromXp, getXpForLevel } = require('../../utils/getUser');
const { getGuild } = require('../../utils/getGuild');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Check your or someone\'s rank')
    .addUserOption(o => o.setName('user').setDescription('User to check')),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const guildData = getGuild(interaction.guild.id);

    if (!guildData.leveling.enabled) {
      return interaction.reply({ embeds: [errorEmbed('Leveling Disabled', 'Leveling is not enabled on this server.')], flags: MessageFlags.Ephemeral });
    }

    const userData = getUser(target.id, interaction.guild.id);
    const xp = userData.xp || 0;
    const level = getLevelFromXp(xp);
    const currentLevelXp = getXpForLevel(level);
    const nextLevelXp = getXpForLevel(level + 1);
    const progress = Math.max(0, xp - currentLevelXp);
    const needed = Math.max(1, nextLevelXp - currentLevelXp);
    const percentage = Math.min(100, Math.floor((progress / needed) * 100));
    const filled = Math.floor(percentage / 10);
    const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`⭐ ${target.username}'s Rank`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: 'Level',    value: `**${level}**`,                    inline: true },
        { name: 'XP',       value: `**${xp.toLocaleString()}**`,      inline: true },
        { name: 'Total XP', value: `**${(userData.totalXp || 0).toLocaleString()}**`, inline: true },
        { name: `Progress to Level ${level + 1}`, value: `\`${bar}\` ${percentage}%\n${progress.toLocaleString()} / ${needed.toLocaleString()} XP` },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
