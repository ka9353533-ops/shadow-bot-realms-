const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

const editSnipeStore = new Map();

module.exports = {
  data: new SlashCommandBuilder().setName('editsnipe').setDescription('Show the last edited message in this channel'),
  async execute(interaction) {
    const snipe = editSnipeStore.get(interaction.channel.id);
    if (!snipe) return interaction.reply({ embeds: [errorEmbed('Nothing to Snipe', 'No recently edited messages found.')], flags: MessageFlags.Ephemeral });
    const embed = new EmbedBuilder()
      .setColor(0xfee75c)
      .setAuthor({ name: snipe.author, iconURL: snipe.avatar })
      .addFields(
        { name: 'Before', value: snipe.before || '*empty*' },
        { name: 'After', value: snipe.after || '*empty*' },
      )
      .setTimestamp(snipe.time);
    await interaction.reply({ embeds: [embed] });
  },
  editSnipeStore,
};
