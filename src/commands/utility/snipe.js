const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

// In-memory snipe store
const snipeStore = new Map();

// Export so messageDelete event can populate it
module.exports = {
  data: new SlashCommandBuilder().setName('snipe').setDescription('Show the last deleted message in this channel'),
  async execute(interaction) {
    const snipe = snipeStore.get(interaction.channel.id);
    if (!snipe) return interaction.reply({ embeds: [errorEmbed('Nothing to Snipe', 'No recently deleted messages found.')], flags: MessageFlags.Ephemeral });
    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setAuthor({ name: snipe.author, iconURL: snipe.avatar })
      .setDescription(snipe.content || '*[No text content]*')
      .setFooter({ text: `Deleted` })
      .setTimestamp(snipe.time);
    await interaction.reply({ embeds: [embed] });
  },
  snipeStore,
};
