const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const { successEmbed, errorEmbed, modEmbed } = require('../../utils/embed');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason for ban'))
    .addIntegerOption(o => o.setName('days').setDescription('Delete message history (days)').setMinValue(0).setMaxValue(7)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const days = interaction.options.getInteger('days') || 0;
    const member = interaction.guild.members.cache.get(target.id);

    if (member) {
      if (!member.bannable) return interaction.reply({ embeds: [errorEmbed('Cannot Ban', 'I cannot ban this user.')], flags: MessageFlags.Ephemeral });
      if (member.roles.highest.position >= interaction.member.roles.highest.position)
        return interaction.reply({ embeds: [errorEmbed('Cannot Ban', 'You cannot ban someone with equal or higher roles.')], flags: MessageFlags.Ephemeral });
    }

    await interaction.guild.members.ban(target.id, { reason, deleteMessageSeconds: days * 86400 });
    const embed = modEmbed('Member Banned', target, interaction.user, reason, { 'Message History Deleted': `${days} days` });
    await interaction.reply({ embeds: [embed] });

    const guildData = getGuild(interaction.guild.id);
    if (guildData.moderation.logChannelId) {
      const logChannel = interaction.guild.channels.cache.get(guildData.moderation.logChannelId);
      if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});
    }
  },
};
