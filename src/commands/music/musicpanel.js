const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('musicpanel')
    .setDescription('Show the music control panel'),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing. Use `/play` to start!')], flags: MessageFlags.Ephemeral });

    await interaction.deferReply();
    await queue.sendControlPanel(interaction.channel);
    await interaction.deleteReply().catch(() => {});
  },
};
