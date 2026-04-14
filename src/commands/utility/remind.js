const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { errorEmbed, successEmbed } = require('../../utils/embed');
const ms = require('ms');

module.exports = {
  data: new SlashCommandBuilder().setName('remind').setDescription('Set a reminder')
    .addStringOption(o => o.setName('time').setDescription('When to remind (e.g. 10m, 1h, 2d)').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('What to remind you about').setRequired(true)),
  async execute(interaction) {
    const time = interaction.options.getString('time');
    const message = interaction.options.getString('message');
    const msTime = ms(time);
    if (!msTime || msTime > 2592000000) return interaction.reply({ embeds: [errorEmbed('Invalid', 'Use formats like 10m, 1h, 2d. Max 30 days.')], flags: MessageFlags.Ephemeral });
    await interaction.reply({ embeds: [successEmbed('⏰ Reminder Set!', `I'll remind you in **${time}**:\n> ${message}`)] });
    setTimeout(async () => {
      await interaction.user.send({
        embeds: [new EmbedBuilder().setColor(0xffd700).setTitle('⏰ Reminder!').setDescription(message).setFooter({ text: `Set in ${interaction.guild.name}` }).setTimestamp()]
      }).catch(() => {
        interaction.channel.send({ content: `<@${interaction.user.id}> ⏰ **Reminder:** ${message}` }).catch(() => {});
      });
    }, msTime);
  },
};
