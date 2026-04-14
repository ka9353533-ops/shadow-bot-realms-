const { SlashCommandBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const { getOwoUser, saveOwoUser, checkCooldown } = require('../../utils/owoHelper');
const { errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('owodaily')
    .setDescription('Claim your daily cowoncy! 🪙'),

  async execute(interaction) {
    const userData = getOwoUser(interaction.user.id, interaction.guild.id);
    const cd = checkCooldown(userData.lastDaily, 86400000);
    if (cd.onCooldown) {
      const hours = Math.floor(cd.remaining / 3600);
      const mins = Math.floor((cd.remaining % 3600) / 60);
      return interaction.reply({ embeds: [errorEmbed('Already Claimed', `Come back in **${hours}h ${mins}m**!`)], flags: MessageFlags.Ephemeral });
    }

    const amount = Math.floor(Math.random() * 200) + 100;
    userData.cowoncy = (userData.cowoncy || 0) + amount;
    userData.lastDaily = new Date().toISOString();
    saveOwoUser(userData);

    const embed = new EmbedBuilder()
      .setColor(0xff69b4)
      .setTitle('🪙 Daily Cowoncy!')
      .setDescription(`You claimed your daily reward!\n\n+🪙 **${amount} cowoncy**`)
      .addFields({ name: 'Total Cowoncy', value: `🪙 ${userData.cowoncy.toLocaleString()}`, inline: true })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
