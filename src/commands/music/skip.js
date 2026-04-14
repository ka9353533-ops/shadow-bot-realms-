const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('skip')
    .setDescription('Skip the current song'),

  async execute(interaction, client) {
    const queue = client.music.get(interaction.guild.id);
    if (!queue || !queue.songs.length) return interaction.reply({ embeds: [errorEmbed('No Music', 'Nothing is playing.')], flags: MessageFlags.Ephemeral });

    const title = queue.songs[0]?.title;
    queue.skip();
    await queue.updateControlPanel();
    await interaction.reply({ embeds: [successEmbed('Skipped ⏭️', `Skipped **${title}**`)] });
  },
};
