const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { getOwoUser, saveOwoUser } = require('../../utils/owoHelper');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('give')
    .setDescription('Give cowoncy to another user 🎁')
    .addUserOption(o => o.setName('user').setDescription('User to give to').setRequired(true))
    .addIntegerOption(o => o.setName('amount').setDescription('Amount').setRequired(true).setMinValue(1)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot give to yourself!')], flags: MessageFlags.Ephemeral });
    if (target.bot) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot give to bots!')], flags: MessageFlags.Ephemeral });

    const sender = getOwoUser(interaction.user.id, interaction.guild.id);
    if ((sender.cowoncy || 0) < amount) return interaction.reply({ embeds: [errorEmbed('Insufficient', `You only have 🪙 ${sender.cowoncy || 0}!`)], flags: MessageFlags.Ephemeral });

    const receiver = getOwoUser(target.id, interaction.guild.id);
    sender.cowoncy = (sender.cowoncy || 0) - amount;
    receiver.cowoncy = (receiver.cowoncy || 0) + amount;
    saveOwoUser(sender);
    saveOwoUser(receiver);

    await interaction.reply({ embeds: [successEmbed('Gift Sent! 🎁', `You gave 🪙 **${amount} cowoncy** to ${target}!`)] });
  },
};
