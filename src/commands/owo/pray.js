const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { getOwoUser, saveOwoUser, checkCooldown } = require('../../utils/owoHelper');
const { errorEmbed } = require('../../utils/embed');

const COOLDOWN = 30000;

const PRAY_MSGS = [
  'You pray to the OwO gods... they smile upon you! ✨',
  'The heavens open and bless you! 🌟',
  'Your prayers have been heard! 🙏',
  'The OwO spirits grant you their blessing! 💫',
];

const CURSE_MSGS = [
  'You curse your enemy with dark OwO energy! 💀',
  'Dark forces answer your call! 🌑',
  'Your curse lands perfectly! ⚡',
  'The shadows embrace your curse! 🖤',
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('pray')
    .setDescription('Pray for blessings or curse an enemy 🙏')
    .addSubcommand(sub => sub.setName('bless').setDescription('Pray for blessings')
      .addUserOption(o => o.setName('user').setDescription('User to bless (optional)')))
    .addSubcommand(sub => sub.setName('curse').setDescription('Curse someone 💀')
      .addUserOption(o => o.setName('user').setDescription('User to curse').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const target = interaction.options.getUser('user');
    const userData = getOwoUser(interaction.user.id, interaction.guild.id);
    const cd = checkCooldown(userData.lastPray, COOLDOWN);

    if (cd.onCooldown) return interaction.reply({ embeds: [errorEmbed('Cooldown', `Wait **${cd.remaining}s**!`)], flags: MessageFlags.Ephemeral });

    const reward = Math.floor(Math.random() * 30) + 10;

    if (sub === 'bless') {
      const msg = PRAY_MSGS[Math.floor(Math.random() * PRAY_MSGS.length)];
      userData.cowoncy = (userData.cowoncy || 0) + reward;
      userData.prayCount = (userData.prayCount || 0) + 1;
      userData.lastPray = new Date().toISOString();
      saveOwoUser(userData);

      const embed = new EmbedBuilder()
        .setColor(0xffd700)
        .setTitle('🙏 Prayer')
        .setDescription(target ? `${interaction.user} prays for ${target}!\n\n${msg}` : msg)
        .addFields({ name: 'Reward', value: `🪙 +${reward} cowoncy`, inline: true })
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }

    if (sub === 'curse') {
      if (target.id === interaction.user.id) return interaction.reply({ embeds: [errorEmbed('Invalid', 'You cannot curse yourself!')], flags: MessageFlags.Ephemeral });
      const msg = CURSE_MSGS[Math.floor(Math.random() * CURSE_MSGS.length)];
      userData.curseCount = (userData.curseCount || 0) + 1;
      userData.lastPray = new Date().toISOString();
      saveOwoUser(userData);

      const embed = new EmbedBuilder()
        .setColor(0x2c2f33)
        .setTitle('💀 Curse')
        .setDescription(`${interaction.user} curses ${target}!\n\n${msg}`)
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }
  },
};
