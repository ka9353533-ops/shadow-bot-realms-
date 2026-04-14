const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ship').setDescription('Ship two users together 💕')
    .addUserOption(o => o.setName('user1').setDescription('First user').setRequired(true))
    .addUserOption(o => o.setName('user2').setDescription('Second user').setRequired(true)),
  async execute(interaction) {
    const u1 = interaction.options.getUser('user1');
    const u2 = interaction.options.getUser('user2');
    const seed = (u1.id + u2.id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const pct = seed % 101;
    const bar = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10));
    const emoji = pct >= 80 ? '💞' : pct >= 50 ? '💕' : pct >= 30 ? '💛' : '💔';
    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xff69b4).setTitle(`${emoji} Ship Meter`).setDescription(`**${u1.username}** 💕 **${u2.username}**\n\n\`${bar}\` **${pct}%**`).setTimestamp()] });
  },
};
