const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder , MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed, modEmbed } = require('../../utils/embed');
const { getUser, saveUser } = require('../../utils/getUser');
const { getGuild } = require('../../utils/getGuild');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addSubcommand(sub => sub.setName('add').setDescription('Add a warning')
      .addUserOption(o => o.setName('user').setDescription('User to warn').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('list').setDescription('View warnings')
      .addUserOption(o => o.setName('user').setDescription('User to check').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('clear').setDescription('Clear all warnings')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getUser('user');

    if (sub === 'add') {
      const reason = interaction.options.getString('reason');
      const userData = getUser(target.id, interaction.guild.id);
      if (!userData.warnings) userData.warnings = [];
      userData.warnings.push({ reason, moderatorId: interaction.user.id, date: new Date().toISOString() });
      saveUser(userData);

      const embed = modEmbed('Warning Issued', target, interaction.user, reason, { 'Total Warnings': userData.warnings.length });
      await interaction.reply({ embeds: [embed] });

      const guildData = getGuild(interaction.guild.id);
      if (guildData.moderation.logChannelId) {
        const logChannel = interaction.guild.channels.cache.get(guildData.moderation.logChannelId);
        if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});
      }
    }

    if (sub === 'list') {
      const userData = getUser(target.id, interaction.guild.id);
      const warnings = userData.warnings || [];
      if (!warnings.length) {
        return interaction.reply({ embeds: [successEmbed('No Warnings', `${target.tag} has no warnings.`)], flags: MessageFlags.Ephemeral });
      }
      const embed = new EmbedBuilder()
        .setColor(0xfee75c)
        .setTitle(`⚠️ Warnings for ${target.tag}`)
        .setDescription(warnings.map((w, i) =>
          `**${i + 1}.** ${w.reason}\n> By <@${w.moderatorId}> • <t:${Math.floor(new Date(w.date).getTime() / 1000)}:R>`
        ).join('\n\n'))
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    }

    if (sub === 'clear') {
      const userData = getUser(target.id, interaction.guild.id);
      userData.warnings = [];
      saveUser(userData);
      await interaction.reply({ embeds: [successEmbed('Warnings Cleared', `All warnings cleared for ${target.tag}`)] });
    }
  },
};
