const { SlashCommandBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const { getUser } = require('../../utils/getUser');
const { getGuild } = require('../../utils/getGuild');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Check your or someone else\'s balance')
    .addUserOption(o => o.setName('user').setDescription('User to check')),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const guildData = getGuild(interaction.guild.id);

    if (!guildData.economy.enabled) {
      return interaction.reply({ embeds: [errorEmbed('Economy Disabled', 'Economy is not enabled on this server.')], flags: MessageFlags.Ephemeral });
    }

    const userData = getUser(target.id, interaction.guild.id);
    const { currencyEmoji, currencyName } = guildData.economy;

    const embed = new EmbedBuilder()
      .setColor(0xffd700)
      .setTitle(`${currencyEmoji} ${target.username}'s Balance`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { name: 'Wallet', value: `${currencyEmoji} ${(userData.balance || 0).toLocaleString()} ${currencyName}`, inline: true },
        { name: 'Bank', value: `${currencyEmoji} ${(userData.bank || 0).toLocaleString()} ${currencyName}`, inline: true },
        { name: 'Total', value: `${currencyEmoji} ${((userData.balance || 0) + (userData.bank || 0)).toLocaleString()} ${currencyName}`, inline: true },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
