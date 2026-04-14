const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('volume')
    .setDescription('Set music volume')
    .addIntegerOption(o => o.setName('level').setDescription('Volume (1-100)').setRequired(true).setMinValue(1).setMaxValue(100)),
  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing.')], flags: MessageFlags.Ephemeral });
    const level = interaction.options.getInteger('level');
    queue.volume = level;
    await interaction.reply({ embeds: [successEmbed('Volume', `Volume set to **${level}%**`)] });
  },
};
