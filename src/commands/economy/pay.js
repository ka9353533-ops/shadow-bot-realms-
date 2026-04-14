const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { getUser, saveUser } = require('../../utils/getUser');
const { getGuild } = require('../../utils/getGuild');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pay')
    .setDescription('Pay another user')
    .addUserOption(o => o.setName('user').setDescription('User to pay').setRequired(true))
    .addIntegerOption(o => o.setName('amount').setDescription('Amount to pay').setRequired(true).setMinValue(1)),

  async execute(interaction) {
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.economy.enabled) return interaction.reply({ embeds: [errorEmbed('Economy Disabled', 'Economy is not enabled.')], flags: MessageFlags.Ephemeral });

    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');

    if (target.id === interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot pay yourself.')], flags: MessageFlags.Ephemeral });
    if (target.bot) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot pay bots.')], flags: MessageFlags.Ephemeral });

    const sender = getUser(interaction.user.id, interaction.guild.id);
    if ((sender.balance || 0) < amount) return interaction.reply({ embeds: [errorEmbed('Insufficient Funds', `You only have ${sender.balance || 0} coins.`)], flags: MessageFlags.Ephemeral });

    const receiver = getUser(target.id, interaction.guild.id);
    sender.balance = (sender.balance || 0) - amount;
    receiver.balance = (receiver.balance || 0) + amount;
    saveUser(sender);
    saveUser(receiver);

    const { currencyEmoji, currencyName } = guildData.economy;
    await interaction.reply({
      embeds: [successEmbed('Payment Sent', `You paid **${currencyEmoji} ${amount} ${currencyName}** to ${target}`)]
    });
  },
};
