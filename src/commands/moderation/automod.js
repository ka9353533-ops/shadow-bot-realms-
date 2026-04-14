const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const { successEmbed } = require('../../utils/embed');
const { getGuild, saveGuild } = require('../../utils/getGuild');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('automod')
    .setDescription('Configure auto-moderation')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub => sub.setName('toggle').setDescription('Toggle auto-mod features')
      .addStringOption(o => o.setName('feature').setDescription('Feature to toggle').setRequired(true).addChoices(
        { name: 'Anti-Spam', value: 'antiSpam' },
        { name: 'Anti-Link', value: 'antiLink' },
        { name: 'Anti-Invite', value: 'antiInvite' },
        { name: 'Anti-Caps', value: 'antiCaps' },
        { name: 'Anti-Mass Mention', value: 'antiMassMention' },
      ))
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('status').setDescription('View auto-mod status')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);

    if (sub === 'toggle') {
      const feature = interaction.options.getString('feature');
      const enabled = interaction.options.getBoolean('enabled');
      guildData.moderation.autoMod[feature] = enabled;
      guildData.moderation.autoMod.enabled = true;
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('AutoMod Updated', `**${feature}** is now ${enabled ? 'enabled ✅' : 'disabled ❌'}`)] });
    }

    if (sub === 'status') {
      const am = guildData.moderation.autoMod;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('🤖 AutoMod Status')
        .addFields(
          { name: 'Anti-Spam', value: am.antiSpam ? '✅' : '❌', inline: true },
          { name: 'Anti-Link', value: am.antiLink ? '✅' : '❌', inline: true },
          { name: 'Anti-Invite', value: am.antiInvite ? '✅' : '❌', inline: true },
          { name: 'Anti-Caps', value: am.antiCaps ? '✅' : '❌', inline: true },
          { name: 'Anti-Mass Mention', value: am.antiMassMention ? '✅' : '❌', inline: true },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }
  },
};
