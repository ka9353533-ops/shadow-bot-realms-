const { SlashCommandBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const { getOwoUser, saveOwoUser, checkCooldown } = require('../../utils/owoHelper');
const { BATTLE_MOVES } = require('../../utils/owoData');
const { errorEmbed } = require('../../utils/embed');

const COOLDOWN = 20000;

module.exports = {
  data: new SlashCommandBuilder()
    .setName('battle')
    .setDescription('Battle another user with your animals! ⚔️')
    .addUserOption(o => o.setName('user').setDescription('User to battle').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    if (target.id === interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot battle yourself!')], flags: MessageFlags.Ephemeral });
    if (target.bot) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot battle a bot!')], flags: MessageFlags.Ephemeral });

    const userData = getOwoUser(interaction.user.id, interaction.guild.id);
    const cd = checkCooldown(userData.lastBattle, COOLDOWN);
    if (cd.onCooldown) return interaction.reply({ embeds: [errorEmbed('Cooldown', `Wait **${cd.remaining}s**!`)], flags: MessageFlags.Ephemeral });

    if (!userData.zoo?.length) return interaction.reply({ embeds: [errorEmbed('No Animals', 'Use `/hunt` first!')], flags: MessageFlags.Ephemeral });

    const targetData = getOwoUser(target.id, interaction.guild.id);
    if (!targetData.zoo?.length) return interaction.reply({ embeds: [errorEmbed('No Animals', `${target.username} has no animals!`)], flags: MessageFlags.Ephemeral });

    const myAnimal = userData.zoo[Math.floor(Math.random() * userData.zoo.length)];
    const theirAnimal = targetData.zoo[Math.floor(Math.random() * targetData.zoo.length)];

    const rarityScore = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 };
    const myScore = rarityScore[myAnimal.rarity] + Math.random() * 3;
    const theirScore = rarityScore[theirAnimal.rarity] + Math.random() * 3;

    const myMove = BATTLE_MOVES[Math.floor(Math.random() * BATTLE_MOVES.length)];
    const theirMove = BATTLE_MOVES[Math.floor(Math.random() * BATTLE_MOVES.length)];
    const won = myScore > theirScore;
    const reward = won ? Math.floor(Math.random() * 50) + 20 : 0;

    if (won) { userData.battleWins = (userData.battleWins || 0) + 1; userData.cowoncy = (userData.cowoncy || 0) + reward; targetData.battleLosses = (targetData.battleLosses || 0) + 1; }
    else { userData.battleLosses = (userData.battleLosses || 0) + 1; targetData.battleWins = (targetData.battleWins || 0) + 1; }

    userData.lastBattle = new Date().toISOString();
    saveOwoUser(userData);
    saveOwoUser(targetData);

    const embed = new EmbedBuilder()
      .setColor(won ? 0x57f287 : 0xed4245)
      .setTitle('⚔️ Battle Results!')
      .setDescription([
        `**${interaction.user.username}** sends out ${myAnimal.emoji} **${myAnimal.name}**!`,
        `**${target.username}** sends out ${theirAnimal.emoji} **${theirAnimal.name}**!`,
        '',
        `${myAnimal.emoji} uses **${myMove}**!`,
        `${theirAnimal.emoji} uses **${theirMove}**!`,
        '',
        won ? `🏆 **${interaction.user.username} wins!** +🪙 ${reward} cowoncy` : `💀 **${target.username} wins!** Better luck next time!`,
      ].join('\n'))
      .addFields(
        { name: interaction.user.username, value: `W: ${userData.battleWins} | L: ${userData.battleLosses}`, inline: true },
        { name: target.username, value: `W: ${targetData.battleWins} | L: ${targetData.battleLosses}`, inline: true },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
