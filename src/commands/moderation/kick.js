const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { errorEmbed, modEmbed } = require('../../utils/embed');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(o => o.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for kick')),

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    if (!target) return interaction.reply({ embeds: [errorEmbed('Not Found', 'User not found.')], flags: MessageFlags.Ephemeral });
    if (!target.kickable) return interaction.reply({ embeds: [errorEmbed('Cannot Kick', 'I cannot kick this user.')], flags: MessageFlags.Ephemeral });
    if (target.roles.highest.position >= interaction.member.roles.highest.position)
      return interaction.reply({ embeds: [errorEmbed('Cannot Kick', 'You cannot kick someone with equal or higher roles.')], flags: MessageFlags.Ephemeral });

    await target.kick(reason);
    const embed = modEmbed('Member Kicked', target.user, interaction.user, reason);
    await interaction.reply({ embeds: [embed] });

    const guildData = getGuild(interaction.guild.id);
    if (guildData.moderation.logChannelId) {
      const logChannel = interaction.guild.channels.cache.get(guildData.moderation.logChannelId);
      if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});
    }
  },
};
