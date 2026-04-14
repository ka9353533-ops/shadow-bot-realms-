const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('choose').setDescription('Choose between multiple options')
    .addStringOption(o => o.setName('options').setDescription('Options separated by commas (e.g. pizza, burger, sushi)').setRequired(true)),
  async execute(interaction) {
    const opts = interaction.options.getString('options').split(',').map(s => s.trim()).filter(Boolean);
    if (opts.length < 2) return interaction.reply({ content: 'Please provide at least 2 options!', flags: 64 });
    const chosen = opts[Math.floor(Math.random() * opts.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff69b4).setTitle('🎯 I Choose...').setDescription(`**${chosen}**`).addFields({ name: 'Options', value: opts.join(', ') }).setTimestamp()] });
  },
};
