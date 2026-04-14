const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { errorEmbed, modEmbed } = require('../../utils/embed');
const { getGuild } = require('../../utils/getGuild');
const ms = require('ms');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Timeout/mute a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User to mute').setRequired(true))
    .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 10m, 1h, 1d)').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason')),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const duration = interaction.options.getString('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    const msTime = ms(duration);
    if (!msTime || msTime > 2419200000)
      return interaction.reply({ embeds: [errorEmbed('Invalid Duration', 'Use formats like 10m, 1h, 1d. Max 28 days.')], flags: MessageFlags.Ephemeral });

    await target.timeout(msTime, reason);
    const embed = modEmbed('Member Muted', target.user, interaction.user, reason, { Duration: duration });
    await interaction.reply({ embeds: [embed] });

    const guildData = getGuild(interaction.guild.id);
    if (guildData.moderation.logChannelId) {
      const logChannel = interaction.guild.channels.cache.get(guildData.moderation.logChannelId);
      if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});
    }
  },
};
