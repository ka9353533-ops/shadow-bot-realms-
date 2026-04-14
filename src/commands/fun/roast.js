const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const roasts = ['You\'re the reason they put instructions on shampoo.','I\'d agree with you but then we\'d both be wrong.','You\'re not stupid; you just have bad luck thinking.','I\'d call you a tool, but even tools are useful.','You\'re like a cloud. When you disappear, it\'s a beautiful day.','I\'d roast you harder but my mom said I\'m not allowed to burn trash.','You have your entire life to be an idiot. Take a day off!','I\'d explain it to you, but I don\'t have crayons with me.','You\'re proof that even evolution makes mistakes.','Somewhere out there is a tree working hard to produce oxygen for you. You owe it an apology.'];
module.exports = {
  data: new SlashCommandBuilder().setName('roast').setDescription('Roast someone 🔥')
    .addUserOption(o => o.setName('user').setDescription('User to roast').setRequired(true)),
  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const roast = roasts[Math.floor(Math.random() * roasts.length)];
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff6b35).setTitle(`🔥 Roasting ${target.username}`).setDescription(roast).setTimestamp()] });
  },
};
