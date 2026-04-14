const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('timestamp').setDescription('Generate Discord timestamps')
    .addIntegerOption(o => o.setName('year').setDescription('Year').setRequired(true))
    .addIntegerOption(o => o.setName('month').setDescription('Month (1-12)').setRequired(true))
    .addIntegerOption(o => o.setName('day').setDescription('Day').setRequired(true))
    .addIntegerOption(o => o.setName('hour').setDescription('Hour (0-23)'))
    .addIntegerOption(o => o.setName('minute').setDescription('Minute')),
  async execute(interaction) {
    const y = interaction.options.getInteger('year');
    const mo = interaction.options.getInteger('month') - 1;
    const d = interaction.options.getInteger('day');
    const h = interaction.options.getInteger('hour') || 0;
    const mi = interaction.options.getInteger('minute') || 0;
    const unix = Math.floor(new Date(y, mo, d, h, mi).getTime() / 1000);
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('🕐 Discord Timestamps')
      .setDescription([
        `**Short Time:** <t:${unix}:t> → \`<t:${unix}:t>\``,
        `**Long Time:** <t:${unix}:T> → \`<t:${unix}:T>\``,
        `**Short Date:** <t:${unix}:d> → \`<t:${unix}:d>\``,
        `**Long Date:** <t:${unix}:D> → \`<t:${unix}:D>\``,
        `**Short:** <t:${unix}:f> → \`<t:${unix}:f>\``,
        `**Long:** <t:${unix}:F> → \`<t:${unix}:F>\``,
        `**Relative:** <t:${unix}:R> → \`<t:${unix}:R>\``,
      ].join('\n'));
    await interaction.reply({ embeds: [embed] });
  },
};
