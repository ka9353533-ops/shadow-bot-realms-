const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getOwoUser } = require('../../utils/owoHelper');
const { RARITY_EMOJIS } = require('../../utils/owoData');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('zoo')
    .setDescription('View your animal collection 🦁')
    .addUserOption(o => o.setName('user').setDescription('User to view')),

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const userData = getOwoUser(target.id, interaction.guild.id);

    if (!userData.zoo?.length) {
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xff69b4).setDescription(`${target.username} has no animals yet! Use \`/hunt\` to catch some! 🏹`)],
      });
    }

    const grouped = { legendary: [], epic: [], rare: [], uncommon: [], common: [] };
    for (const animal of userData.zoo) {
      if (grouped[animal.rarity]) grouped[animal.rarity].push(animal);
    }

    const lines = [];
    for (const [rarity, animals] of Object.entries(grouped)) {
      if (!animals.length) continue;
      lines.push(`**${RARITY_EMOJIS[rarity]} ${rarity.toUpperCase()}**`);
      lines.push(animals.map(a => `${a.emoji} ${a.name} ×${a.count}`).join('  '));
    }

    const total = userData.zoo.reduce((a, b) => a + (b.count || 1), 0);

    const embed = new EmbedBuilder()
      .setColor(0xff69b4)
      .setTitle(`🦁 ${target.username}'s Zoo`)
      .setDescription(lines.join('\n'))
      .setThumbnail(target.displayAvatarURL())
      .addFields({ name: 'Total Animals', value: `${total}`, inline: true })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
