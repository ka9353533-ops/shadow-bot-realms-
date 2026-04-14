const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('protectedrole')
    .setDescription('Protect roles from being spammed pinged')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('add').setDescription('Add a protected role')
      .addRoleOption(o => o.setName('role').setDescription('Role to protect').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a protected role')
      .addRoleOption(o => o.setName('role').setDescription('Role to unprotect').setRequired(true)))
    .addSubcommand(s => s.setName('limit').setDescription('Set max pings allowed per 10 minutes')
      .addIntegerOption(o => o.setName('max').setDescription('Max pings (default 2)').setRequired(true).setMinValue(1).setMaxValue(10)))
    .addSubcommand(s => s.setName('toggle').setDescription('Enable or disable protection')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable/disable').setRequired(true)))
    .addSubcommand(s => s.setName('status').setDescription('View protected roles')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.protectedRoles) guildData.protectedRoles = { enabled: false, roleIds: [], maxPings: 2, windowMs: 600000 };

    if (sub === 'add') {
      const role = interaction.options.getRole('role');
      if (!guildData.protectedRoles.roleIds.includes(role.id)) guildData.protectedRoles.roleIds.push(role.id);
      guildData.protectedRoles.enabled = true;
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Role Protected 🛡️', `${role} is now protected.\nUsers can only ping it **${guildData.protectedRoles.maxPings}x** per 10 minutes.`)] });
    }

    if (sub === 'remove') {
      const role = interaction.options.getRole('role');
      guildData.protectedRoles.roleIds = guildData.protectedRoles.roleIds.filter(id => id !== role.id);
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Role Unprotected', `${role} is no longer protected.`)] });
    }

    if (sub === 'limit') {
      const max = interaction.options.getInteger('max');
      guildData.protectedRoles.maxPings = max;
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Limit Updated', `Protected roles can now be pinged max **${max}x** per 10 minutes.`)] });
    }

    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled');
      guildData.protectedRoles.enabled = enabled;
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Protection Updated', `Protected role ping limit: **${enabled ? 'Enabled ✅' : 'Disabled ❌'}**`)] });
    }

    if (sub === 'status') {
      const pr = guildData.protectedRoles;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('🛡️ Protected Roles')
        .addFields(
          { name: 'Status', value: pr.enabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Max Pings', value: `${pr.maxPings} per 10 min`, inline: true },
          { name: 'Protected Roles', value: pr.roleIds.length > 0 ? pr.roleIds.map(id => `<@&${id}>`).join('\n') : 'None set' },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }
  },
};
