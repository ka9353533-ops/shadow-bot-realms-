const db = require('../../utils/db');
const { EmbedBuilder , MessageFlags } = require('discord.js');

module.exports = async function (interaction, args, client) {
  const action = args[0];
  const giveaway = db.findOne('giveaways', { messageId: interaction.message.id });
  if (!giveaway) return interaction.reply({ content: 'Giveaway not found.', flags: MessageFlags.Ephemeral });
  if (giveaway.ended) return interaction.reply({ content: 'This giveaway has ended.', flags: MessageFlags.Ephemeral });

  if (action === 'enter') {
    if (giveaway.requiredRole && !interaction.member.roles.cache.has(giveaway.requiredRole)) {
      return interaction.reply({ content: `You need <@&${giveaway.requiredRole}> to enter this giveaway.`, flags: MessageFlags.Ephemeral });
    }
    if (!giveaway.entries) giveaway.entries = [];

    if (giveaway.entries.includes(interaction.user.id)) {
      giveaway.entries = giveaway.entries.filter(id => id !== interaction.user.id);
      db.save('giveaways', giveaway);
      const embed = EmbedBuilder.from(interaction.message.embeds[0]).setFooter({ text: `${giveaway.entries.length} entries` });
      await interaction.message.edit({ embeds: [embed] });
      return interaction.reply({ content: '❌ You have left the giveaway.', flags: MessageFlags.Ephemeral });
    }

    giveaway.entries.push(interaction.user.id);
    db.save('giveaways', giveaway);
    const embed = EmbedBuilder.from(interaction.message.embeds[0]).setFooter({ text: `${giveaway.entries.length} entries` });
    await interaction.message.edit({ embeds: [embed] });
    return interaction.reply({ content: '🎉 You have entered the giveaway!', flags: MessageFlags.Ephemeral });
  }

  if (action === 'entries') {
    return interaction.reply({ content: `📊 This giveaway has **${giveaway.entries?.length || 0}** entries.`, flags: MessageFlags.Ephemeral });
  }
};
