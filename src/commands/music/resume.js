const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder().setName('resume').setDescription('Resume the music'),
  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing.')], flags: MessageFlags.Ephemeral });
    queue.resume();
    await queue.updateControlPanel();
    await interaction.reply({ embeds: [successEmbed('Resumed ▶️', 'Music resumed.')] });
  },
};
