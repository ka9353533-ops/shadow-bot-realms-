const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stop')
    .setDescription('Stop music and clear the entire queue'),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing.')], flags: MessageFlags.Ephemeral });

    const count = queue.songs.length;
    queue.destroy();

    await interaction.reply({ embeds: [successEmbed('⏹️ Stopped', `Music stopped and **${count}** song${count !== 1 ? 's' : ''} cleared from queue.`)] });
  },
};
