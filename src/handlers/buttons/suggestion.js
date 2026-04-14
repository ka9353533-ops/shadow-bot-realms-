const db = require('../../utils/db');
const { EmbedBuilder , MessageFlags } = require('discord.js');

module.exports = async function (interaction, args, client) {
  const action = args[0];
  const suggestion = db.findOne('suggestions', { messageId: interaction.message.id });
  if (!suggestion) return interaction.reply({ content: 'Suggestion not found.', flags: MessageFlags.Ephemeral });

  if (action === 'upvote') {
    suggestion.upvotes = (suggestion.upvotes || 0) + 1;
    db.save('suggestions', suggestion);
    const embed = EmbedBuilder.from(interaction.message.embeds[0])
      .spliceFields(1, 1, { name: 'Votes', value: `👍 ${suggestion.upvotes} | 👎 ${suggestion.downvotes || 0}`, inline: true });
    await interaction.message.edit({ embeds: [embed] });
    return interaction.reply({ content: '👍 Upvoted!', flags: MessageFlags.Ephemeral });
  }

  if (action === 'downvote') {
    suggestion.downvotes = (suggestion.downvotes || 0) + 1;
    db.save('suggestions', suggestion);
    const embed = EmbedBuilder.from(interaction.message.embeds[0])
      .spliceFields(1, 1, { name: 'Votes', value: `👍 ${suggestion.upvotes || 0} | 👎 ${suggestion.downvotes}`, inline: true });
    await interaction.message.edit({ embeds: [embed] });
    return interaction.reply({ content: '👎 Downvoted!', flags: MessageFlags.Ephemeral });
  }
};
