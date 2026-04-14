const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('banner').setDescription('Get a user\'s banner')
    .addUserOption(o => o.setName('user').setDescription('User')),
  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const user = await target.fetch();
    const bannerUrl = user.bannerURL({ size: 1024, dynamic: true });
    const embed = new EmbedBuilder()
      .setColor(user.accentColor || 0x5865f2)
      .setTitle(`🖼️ ${user.username}'s Banner`)
      .setImage(bannerUrl || null)
      .setDescription(bannerUrl ? null : 'This user has no banner.')
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
