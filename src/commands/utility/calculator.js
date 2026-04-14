const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder().setName('calculator').setDescription('Calculate a math expression')
    .addStringOption(o => o.setName('expression').setDescription('Math expression (e.g. 2+2*5)').setRequired(true)),
  async execute(interaction) {
    const expr = interaction.options.getString('expression').replace(/[^0-9+\-*/.() %]/g, '');
    let result;
    try { result = Function(`"use strict"; return (${expr})`)(); }
    catch { return interaction.reply({ embeds: [errorEmbed('Invalid', 'Invalid math expression.')], flags: MessageFlags.Ephemeral }); }
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('🧮 Calculator')
      .addFields(
        { name: 'Expression', value: `\`${expr}\``, inline: true },
        { name: 'Result', value: `\`${result}\``, inline: true },
      );
    await interaction.reply({ embeds: [embed] });
  },
};
