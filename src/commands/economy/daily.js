const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { getUser, saveUser } = require('../../utils/getUser');
const { getGuild } = require('../../utils/getGuild');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Claim your daily reward'),

  async execute(interaction) {
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.economy.enabled) return interaction.reply({ embeds: [errorEmbed('Economy Disabled', 'Economy is not enabled.')], flags: MessageFlags.Ephemeral });

    const userData = getUser(interaction.user.id, interaction.guild.id);
    const now = Date.now();
    const cooldown = 86400000;

    if (userData.lastDaily && now - new Date(userData.lastDaily).getTime() < cooldown) {
      const remaining = Math.ceil((cooldown - (now - new Date(userData.lastDaily).getTime())) / 3600000);
      return interaction.reply({ embeds: [errorEmbed('Already Claimed', `Come back in **${remaining}h** for your next daily!`)], flags: MessageFlags.Ephemeral });
    }

    const amount = guildData.economy.dailyAmount;
    userData.balance = (userData.balance || 0) + amount;
    userData.lastDaily = new Date().toISOString();
    saveUser(userData);

    const { currencyEmoji, currencyName } = guildData.economy;
    await interaction.reply({
      embeds: [successEmbed('Daily Claimed!', `You received **${currencyEmoji} ${amount} ${currencyName}**!\nNew balance: ${currencyEmoji} ${userData.balance.toLocaleString()}`)]
    });
  },
};
