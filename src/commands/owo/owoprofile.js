const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOwoUser } = require('../../utils/owoHelper');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('owoprofile')
    .setDescription('View your OwO profile 🐾')
    .addUserOption(o => o.setName('user').setDescription('User to view')),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const userData = getOwoUser(target.id, interaction.guild.id);

    const totalAnimals = (userData.zoo || []).reduce((a, b) => a + (b.count || 1), 0);
    const uniqueAnimals = (userData.zoo || []).length;
    const wins = userData.battleWins || 0;
    const losses = userData.battleLosses || 0;
    const winRate = wins + losses > 0 ? Math.floor((wins / (wins + losses)) * 100) : 0;

    const embed = new EmbedBuilder()
      .setColor(0xff69b4)
      .setTitle(`🐾 ${target.username}'s OwO Profile`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '🪙 Cowoncy',    value: (userData.cowoncy || 0).toLocaleString(), inline: true },
        { name: '🏹 Hunts',      value: `${userData.huntCount || 0}`,             inline: true },
        { name: '🦁 Animals',    value: `${totalAnimals} (${uniqueAnimals} unique)`, inline: true },
        { name: '⚔️ Battles',    value: `${wins}W / ${losses}L`,                  inline: true },
        { name: '📊 Win Rate',   value: `${winRate}%`,                            inline: true },
        { name: '🙏 Prayers',    value: `${userData.prayCount || 0}`,             inline: true },
      )
      .setFooter({ text: 'OwO Bot • Shadow Realms' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
