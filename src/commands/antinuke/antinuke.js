const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder , MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { isBotAdmin } = require('../../utils/permissions');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('antinuke')
    .setDescription('Manage anti-nuke protection')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub => sub.setName('status').setDescription('View anti-nuke status'))
    .addSubcommand(sub => sub.setName('whitelist').setDescription('Whitelist a user or role')
      .addUserOption(o => o.setName('user').setDescription('User to whitelist'))
      .addRoleOption(o => o.setName('role').setDescription('Role to whitelist'))
    )
    .addSubcommand(sub => sub.setName('unwhitelist').setDescription('Remove from whitelist')
      .addUserOption(o => o.setName('user').setDescription('User to remove'))
      .addRoleOption(o => o.setName('role').setDescription('Role to remove'))
    )
    .addSubcommand(sub => sub.setName('threshold').setDescription('Set action thresholds')
      .addStringOption(o => o.setName('action').setDescription('Action type').setRequired(true).addChoices(
        { name: 'Channel Delete', value: 'channelDelete' },
        { name: 'Channel Create', value: 'channelCreate' },
        { name: 'Role Delete', value: 'roleDelete' },
        { name: 'Role Create', value: 'roleCreate' },
        { name: 'Member Ban', value: 'memberBan' },
        { name: 'Member Kick', value: 'memberKick' },
      ))
      .addIntegerOption(o => o.setName('limit').setDescription('Max actions before trigger').setRequired(true).setMinValue(1).setMaxValue(20))
    ),

  async execute(interaction) {
    if (!await isBotAdmin(interaction.user.id, interaction.guild.id) && !interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ embeds: [errorEmbed('Access Denied', 'Administrator permission required.')], flags: MessageFlags.Ephemeral });
    }

    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);

    if (sub === 'status') {
      const an = guildData.antinuke;
      const embed = new EmbedBuilder()
        .setColor(an.enabled ? 0x57f287 : 0xed4245)
        .setTitle('🛡️ AntiNuke Status')
        .addFields(
          { name: 'Status', value: an.enabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Punishment', value: an.punishAction.toUpperCase(), inline: true },
          { name: 'Log Channel', value: an.logChannelId ? `<#${an.logChannelId}>` : 'Not set', inline: true },
          { name: 'Thresholds', value: Object.entries(an.thresholds).map(([k, v]) => `${k}: **${v}**`).join('\n') },
          { name: 'Whitelisted Users', value: an.whitelistedUsers.length > 0 ? an.whitelistedUsers.map(id => `<@${id}>`).join(', ') : 'None' },
          { name: 'Whitelisted Roles', value: an.whitelistedRoles.length > 0 ? an.whitelistedRoles.map(id => `<@&${id}>`).join(', ') : 'None' },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }

    if (sub === 'whitelist') {
      const user = interaction.options.getUser('user');
      const role = interaction.options.getRole('role');
      if (user && !guildData.antinuke.whitelistedUsers.includes(user.id)) guildData.antinuke.whitelistedUsers.push(user.id);
      if (role && !guildData.antinuke.whitelistedRoles.includes(role.id)) guildData.antinuke.whitelistedRoles.push(role.id);
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Whitelisted', 'Added to anti-nuke whitelist.')] });
    }

    if (sub === 'unwhitelist') {
      const user = interaction.options.getUser('user');
      const role = interaction.options.getRole('role');
      if (user) guildData.antinuke.whitelistedUsers = guildData.antinuke.whitelistedUsers.filter(id => id !== user.id);
      if (role) guildData.antinuke.whitelistedRoles = guildData.antinuke.whitelistedRoles.filter(id => id !== role.id);
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Removed', 'Removed from anti-nuke whitelist.')] });
    }

    if (sub === 'threshold') {
      const action = interaction.options.getString('action');
      const limit = interaction.options.getInteger('limit');
      guildData.antinuke.thresholds[action] = limit;
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Threshold Updated', `**${action}** threshold set to **${limit}**`)] });
    }
  },
};
