const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { successEmbed } = require('../../utils/embed');
const { BAD_WORDS } = require('../../utils/badwords');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wordfilter')
    .setDescription('Manage the word filter / profanity filter')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('toggle').setDescription('Enable or disable word filter')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable/disable').setRequired(true)))
    .addSubcommand(s => s.setName('add').setDescription('Add a custom banned word')
      .addStringOption(o => o.setName('word').setDescription('Word to ban').setRequired(true)))
    .addSubcommand(s => s.setName('remove').setDescription('Remove a custom banned word')
      .addStringOption(o => o.setName('word').setDescription('Word to remove').setRequired(true)))
    .addSubcommand(s => s.setName('list').setDescription('View custom banned words'))
    .addSubcommand(s => s.setName('status').setDescription('View word filter status')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.wordFilter) guildData.wordFilter = { enabled: false, words: [], action: 'delete', warnOnViolation: true };

    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled');
      guildData.wordFilter.enabled = enabled;
      saveGuild(guildData);
      return interaction.reply({
        embeds: [successEmbed('Word Filter Updated', [
          `Word filter: **${enabled ? 'Enabled ✅' : 'Disabled ❌'}**`,
          enabled ? `\n✅ **${BAD_WORDS.length}** built-in banned words active` : '',
          enabled ? `✅ **${guildData.wordFilter.words.length}** custom words active` : '',
        ].join('\n'))]
      });
    }

    if (sub === 'add') {
      const word = interaction.options.getString('word').toLowerCase().trim();
      if (!guildData.wordFilter.words.includes(word)) guildData.wordFilter.words.push(word);
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Word Added', `\`${word}\` added to the custom word filter.`)], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'remove') {
      const word = interaction.options.getString('word').toLowerCase().trim();
      guildData.wordFilter.words = guildData.wordFilter.words.filter(w => w !== word);
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Word Removed', `\`${word}\` removed from the custom word filter.`)], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'list') {
      const words = guildData.wordFilter.words;
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle('🚫 Custom Banned Words')
        .setDescription(words.length > 0 ? words.map(w => `\`${w}\``).join(', ') : 'No custom words added.')
        .setFooter({ text: `+ ${BAD_WORDS.length} built-in words always active when filter is on` })
        .setTimestamp();
      return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'status') {
      const wf = guildData.wordFilter;
      const embed = new EmbedBuilder()
        .setColor(wf.enabled ? 0x57f287 : 0xed4245)
        .setTitle('🚫 Word Filter Status')
        .addFields(
          { name: 'Status', value: wf.enabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Built-in Words', value: `${BAD_WORDS.length}`, inline: true },
          { name: 'Custom Words', value: `${wf.words.length}`, inline: true },
          { name: 'What it blocks', value: '• English profanity\n• Hindi/Urdu abusive words\n• Common bypass attempts (f*ck, sh!t etc.)\n• Your custom words', inline: false },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }
  },
};
