const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { getUser, saveUser } = require('../../utils/getUser');
const { getGuild } = require('../../utils/getGuild');
const { successEmbed, errorEmbed } = require('../../utils/embed');

const jobs = ['programmer', 'chef', 'driver', 'teacher', 'doctor', 'artist', 'musician', 'engineer'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('work')
    .setDescription('Work to earn coins'),

  async execute(interaction) {
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.economy.enabled) return interaction.reply({ embeds: [errorEmbed('Economy Disabled', 'Economy is not enabled.')], flags: MessageFlags.Ephemeral });

    const userData = getUser(interaction.user.id, interaction.guild.id);
    const now = Date.now();
    const cooldown = 3600000;

    if (userData.lastWork && now - new Date(userData.lastWork).getTime() < cooldown) {
      const remaining = Math.ceil((cooldown - (now - new Date(userData.lastWork).getTime())) / 60000);
      return interaction.reply({ embeds: [errorEmbed('Too Tired', `Rest for **${remaining}m** before working again.`)], flags: MessageFlags.Ephemeral });
    }

    const { workMin, workMax, currencyEmoji, currencyName } = guildData.economy;
    const earned = Math.floor(Math.random() * (workMax - workMin + 1)) + workMin;
    const job = jobs[Math.floor(Math.random() * jobs.length)];

    userData.balance = (userData.balance || 0) + earned;
    userData.lastWork = new Date().toISOString();
    saveUser(userData);

    await interaction.reply({
      embeds: [successEmbed('Work Complete!', `You worked as a **${job}** and earned **${currencyEmoji} ${earned} ${currencyName}**!\nBalance: ${currencyEmoji} ${userData.balance.toLocaleString()}`)]
    });
  },
};
