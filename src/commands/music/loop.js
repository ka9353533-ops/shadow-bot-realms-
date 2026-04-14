const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('loop')
    .setDescription('Set loop mode')
    .addStringOption(o => o.setName('mode').setDescription('Loop mode').setRequired(true).addChoices(
      { name: 'Off', value: 'none' },
      { name: 'Song', value: 'song' },
      { name: 'Queue', value: 'queue' },
    )),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing.')], flags: MessageFlags.Ephemeral });

    const mode = interaction.options.getString('mode');
    queue.setLoop(mode);
    await queue.updateControlPanel();

    const labels = { none: '➡️ Loop Off', song: '🔂 Song Loop', queue: '🔁 Queue Loop' };
    await interaction.reply({ embeds: [successEmbed('Loop Updated', labels[mode])] });
  },
};
