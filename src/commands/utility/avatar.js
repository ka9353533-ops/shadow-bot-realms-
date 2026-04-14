const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Get a user\'s avatar')
    .addUserOption(o => o.setName('user').setDescription('User')),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🖼️ ${target.username}'s Avatar`)
      .setImage(target.displayAvatarURL({ dynamic: true, size: 1024 }))
      .addFields(
        { name: 'PNG', value: `[Link](${target.displayAvatarURL({ format: 'png', size: 1024 })})`, inline: true },
        { name: 'JPG', value: `[Link](${target.displayAvatarURL({ format: 'jpg', size: 1024 })})`, inline: true },
        { name: 'WEBP', value: `[Link](${target.displayAvatarURL({ format: 'webp', size: 1024 })})`, inline: true },
      );

    await interaction.reply({ embeds: [embed] });
  },
};
