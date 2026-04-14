const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOwoUser } = require('../../utils/owoHelper');
const { OWO_RESPONSES } = require('../../utils/owoData');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('owo')
    .setDescription('OwO what\'s this?')
    .addUserOption(o => o.setName('user').setDescription('User to OwO at')),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const response = OWO_RESPONSES[Math.floor(Math.random() * OWO_RESPONSES.length)];

    const embed = new EmbedBuilder()
      .setColor(0xff69b4)
      .setDescription(target
        ? `${interaction.user} OwO'd at ${target}!\n\n**${response}** ✨`
        : `**${response}** ✨`)
      .setFooter({ text: `${interaction.user.username} • OwO Bot` });

    await interaction.reply({ embeds: [embed] });
  },
};
