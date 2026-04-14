const { SlashCommandBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const { getOwoUser, saveOwoUser, checkCooldown } = require('../../utils/owoHelper');
const { getRandomAnimal, RARITY_COLORS, RARITY_EMOJIS, HUNT_MESSAGES } = require('../../utils/owoData');
const { errorEmbed } = require('../../utils/embed');

const COOLDOWN = 15000;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hunt')
    .setDescription('Hunt for animals! 🏹'),

  async execute(interaction) {
    const userData = getOwoUser(interaction.user.id, interaction.guild.id);
    const cd = checkCooldown(userData.lastHunt, COOLDOWN);
    if (cd.onCooldown) return interaction.reply({ embeds: [errorEmbed('Cooldown', `Rest for **${cd.remaining}s** before hunting again!`)], flags: MessageFlags.Ephemeral });

    const animal = getRandomAnimal();
    const huntMsg = HUNT_MESSAGES[Math.floor(Math.random() * HUNT_MESSAGES.length)];

    if (!userData.zoo) userData.zoo = [];
    const existing = userData.zoo.find(z => z.name === animal.name);
    if (existing) { existing.count++; } else { userData.zoo.push({ name: animal.name, emoji: animal.emoji, rarity: animal.rarity, count: 1 }); }

    userData.huntCount = (userData.huntCount || 0) + 1;
    userData.lastHunt = new Date().toISOString();
    saveOwoUser(userData);

    const embed = new EmbedBuilder()
      .setColor(RARITY_COLORS[animal.rarity])
      .setTitle('🏹 Hunt Results!')
      .setDescription(`${huntMsg}\n\nYou caught a **${animal.emoji} ${animal.name}**!`)
      .addFields(
        { name: 'Rarity', value: `${RARITY_EMOJIS[animal.rarity]} ${animal.rarity.charAt(0).toUpperCase() + animal.rarity.slice(1)}`, inline: true },
        { name: 'Value', value: `🪙 ${animal.value}`, inline: true },
        { name: 'Total Hunts', value: `${userData.huntCount}`, inline: true },
      )
      .setFooter({ text: 'Cooldown: 15s' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
