const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle , MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { getGuild } = require('../../utils/getGuild');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Submit a suggestion')
    .addStringOption(o => o.setName('suggestion').setDescription('Your suggestion').setRequired(true).setMaxLength(1000)),

  async execute(interaction) {
    const content = interaction.options.getString('suggestion');
    const guildData = getGuild(interaction.guild.id);

    if (!guildData.suggestions.enabled || !guildData.suggestions.channelId) {
      return interaction.reply({ embeds: [errorEmbed('Suggestions Disabled', 'Suggestions are not enabled on this server.')], flags: MessageFlags.Ephemeral });
    }

    const channel = interaction.guild.channels.cache.get(guildData.suggestions.channelId);
    if (!channel) return interaction.reply({ embeds: [errorEmbed('Error', 'Suggestion channel not found.')], flags: MessageFlags.Ephemeral });

    const suggestion = db.save('suggestions', {
      guildId: interaction.guild.id,
      authorId: interaction.user.id,
      content,
      status: 'pending',
      upvotes: 0,
      downvotes: 0,
      createdAt: new Date().toISOString(),
    });

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('💡 New Suggestion')
      .setDescription(content)
      .addFields(
        { name: 'Submitted by', value: interaction.user.tag, inline: true },
        { name: 'Status', value: '⏳ Pending', inline: true },
      )
      .setThumbnail(interaction.user.displayAvatarURL())
      .setFooter({ text: `ID: ${suggestion._id}` })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('suggestion_upvote').setLabel('👍 Upvote').setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId('suggestion_downvote').setLabel('👎 Downvote').setStyle(ButtonStyle.Danger),
    );

    const msg = await channel.send({ embeds: [embed], components: [row] });
    suggestion.messageId = msg.id;
    db.save('suggestions', suggestion);

    await interaction.reply({ embeds: [{ color: 0x57f287, description: '✅ Your suggestion has been submitted!' }], flags: MessageFlags.Ephemeral });
  },
};
