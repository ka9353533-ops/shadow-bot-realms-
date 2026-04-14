const { SlashCommandBuilder , MessageFlags } = require('discord.js');
const { getOwoUser, saveOwoUser } = require('../../utils/owoHelper');
const { ANIMALS } = require('../../utils/owoData');
const { errorEmbed, successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('sell')
    .setDescription('Sell animals for cowoncy 💰')
    .addStringOption(o => o.setName('rarity').setDescription('Sell all animals of this rarity').addChoices(
      { name: 'Common', value: 'common' },
      { name: 'Uncommon', value: 'uncommon' },
      { name: 'Rare', value: 'rare' },
      { name: 'Epic', value: 'epic' },
    ).setRequired(true)),

  async execute(interaction) {
    const rarity = interaction.options.getString('rarity');
    const userData = getOwoUser(interaction.user.id, interaction.guild.id);
    if (!userData.zoo) userData.zoo = [];

    const toSell = userData.zoo.filter(a => a.rarity === rarity);
    if (!toSell.length) return interaction.reply({ embeds: [errorEmbed('Nothing to Sell', `You have no ${rarity} animals!`)], flags: MessageFlags.Ephemeral });

    let total = 0;
    for (const animal of toSell) {
      const data = ANIMALS.find(a => a.name === animal.name);
      total += (data?.value || 5) * animal.count;
    }

    userData.zoo = userData.zoo.filter(a => a.rarity !== rarity);
    userData.cowoncy = (userData.cowoncy || 0) + total;
    saveOwoUser(userData);

    await interaction.reply({ embeds: [successEmbed('Sold!', `Sold all **${rarity}** animals for 🪙 **${total} cowoncy**!\nBalance: 🪙 ${userData.cowoncy.toLocaleString()}`)] });
  },
};
