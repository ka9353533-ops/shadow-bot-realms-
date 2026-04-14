const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle , MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { errorEmbed, successEmbed } = require('../../utils/embed');
const ms = require('ms');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaway')
    .setDescription('Manage giveaways')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(sub => sub.setName('start').setDescription('Start a giveaway')
      .addStringOption(o => o.setName('prize').setDescription('Prize').setRequired(true))
      .addStringOption(o => o.setName('duration').setDescription('Duration (e.g. 1h, 1d)').setRequired(true))
      .addIntegerOption(o => o.setName('winners').setDescription('Number of winners').setMinValue(1).setMaxValue(20))
      .addChannelOption(o => o.setName('channel').setDescription('Channel to host giveaway'))
      .addRoleOption(o => o.setName('requiredrole').setDescription('Required role to enter'))
    )
    .addSubcommand(sub => sub.setName('end').setDescription('End a giveaway early')
      .addStringOption(o => o.setName('messageid').setDescription('Giveaway message ID').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('reroll').setDescription('Reroll a giveaway')
      .addStringOption(o => o.setName('messageid').setDescription('Giveaway message ID').setRequired(true))
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
      const prize = interaction.options.getString('prize');
      const duration = interaction.options.getString('duration');
      const winners = interaction.options.getInteger('winners') || 1;
      const channel = interaction.options.getChannel('channel') || interaction.channel;
      const requiredRole = interaction.options.getRole('requiredrole');

      const msTime = ms(duration);
      if (!msTime) return interaction.reply({ embeds: [errorEmbed('Invalid Duration', 'Use formats like 1h, 1d, 30m')], flags: MessageFlags.Ephemeral });

      const endsAt = new Date(Date.now() + msTime).toISOString();

      const embed = new EmbedBuilder()
        .setColor(0xff6b35)
        .setTitle('🎉 GIVEAWAY 🎉')
        .setDescription(`**Prize:** ${prize}\n\nClick the button below to enter!`)
        .addFields(
          { name: 'Winners', value: `${winners}`, inline: true },
          { name: 'Ends', value: `<t:${Math.floor(Date.now() / 1000 + msTime / 1000)}:R>`, inline: true },
          { name: 'Hosted by', value: `${interaction.user}`, inline: true },
          ...(requiredRole ? [{ name: 'Required Role', value: `${requiredRole}`, inline: true }] : []),
        )
        .setFooter({ text: '0 entries' })
        .setTimestamp(new Date(endsAt));

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('giveaway_enter').setLabel('Enter 🎉').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('giveaway_entries').setLabel('Entries').setStyle(ButtonStyle.Secondary),
      );

      const msg = await channel.send({ embeds: [embed], components: [row] });

      db.save('giveaways', {
        messageId: msg.id, channelId: channel.id, guildId: interaction.guild.id,
        hostId: interaction.user.id, prize, winners, endsAt, ended: false,
        entries: [], winnerIds: [], requiredRole: requiredRole?.id || null,
      });

      setTimeout(() => endGiveaway(msg.id, client), msTime);
      await interaction.reply({ embeds: [successEmbed('Giveaway Started!', `Giveaway started in ${channel}`)], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'end') {
      const messageId = interaction.options.getString('messageid');
      await endGiveaway(messageId, client);
      await interaction.reply({ embeds: [successEmbed('Giveaway Ended', 'The giveaway has been ended.')], flags: MessageFlags.Ephemeral });
    }

    if (sub === 'reroll') {
      const messageId = interaction.options.getString('messageid');
      const giveaway = db.findOne('giveaways', { messageId });
      if (!giveaway || !giveaway.ended) return interaction.reply({ embeds: [errorEmbed('Not Found', 'Giveaway not found or not ended.')], flags: MessageFlags.Ephemeral });
      if (!giveaway.entries?.length) return interaction.reply({ embeds: [errorEmbed('No Entries', 'No one entered this giveaway.')], flags: MessageFlags.Ephemeral });

      const pool = [...giveaway.entries];
      const newWinners = [];
      for (let i = 0; i < Math.min(giveaway.winners, pool.length); i++) {
        const idx = Math.floor(Math.random() * pool.length);
        newWinners.push(pool.splice(idx, 1)[0]);
      }

      const channel = client.channels.cache.get(giveaway.channelId);
      if (channel) await channel.send(`🎉 **Giveaway Reroll!** New winners for **${giveaway.prize}**: ${newWinners.map(id => `<@${id}>`).join(', ')} 🎉`);
      await interaction.reply({ embeds: [successEmbed('Rerolled!', `New winners: ${newWinners.map(id => `<@${id}>`).join(', ')}`)], flags: MessageFlags.Ephemeral });
    }
  },
};

async function endGiveaway(messageId, client) {
  const giveaway = db.findOne('giveaways', { messageId });
  if (!giveaway || giveaway.ended) return;

  giveaway.ended = true;
  const channel = client.channels.cache.get(giveaway.channelId);
  if (!channel) { db.save('giveaways', giveaway); return; }

  const msg = await channel.messages.fetch(messageId).catch(() => null);
  const entries = giveaway.entries || [];
  let winnerText = '🎉 No winners (no entries)';

  if (entries.length > 0) {
    const pool = [...entries];
    const winners = [];
    for (let i = 0; i < Math.min(giveaway.winners, pool.length); i++) {
      const idx = Math.floor(Math.random() * pool.length);
      winners.push(pool.splice(idx, 1)[0]);
    }
    giveaway.winnerIds = winners;
    winnerText = winners.map(id => `<@${id}>`).join(', ');
    await channel.send(`🎉 Congratulations ${winnerText}! You won **${giveaway.prize}**!`);
  }

  if (msg) {
    const endEmbed = new EmbedBuilder().setColor(0x808080).setTitle('🎉 GIVEAWAY ENDED 🎉')
      .setDescription(`**Prize:** ${giveaway.prize}\n**Winners:** ${winnerText}`).setTimestamp();
    await msg.edit({ embeds: [endEmbed], components: [] }).catch(() => {});
  }

  db.save('giveaways', giveaway);
}
