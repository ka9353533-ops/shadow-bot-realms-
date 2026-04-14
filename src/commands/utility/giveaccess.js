const { SlashCommandBuilder, EmbedBuilder , MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { isBotOwner } = require('../../utils/permissions');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('giveaccess')
    .setDescription('Grant or revoke bot owner access to a user')
    .addSubcommand(sub => sub.setName('grant')
      .setDescription('Grant bot access to a user')
      .addUserOption(o => o.setName('user').setDescription('User to grant access').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('revoke')
      .setDescription('Revoke bot access from a user')
      .addUserOption(o => o.setName('user').setDescription('User to revoke access from').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('list')
      .setDescription('List all users with bot access')
    ),

  async execute(interaction) {
    // Only the main OWNER_ID can use this
    if (!isBotOwner(interaction.user.id)) {
      return interaction.reply({
        embeds: [errorEmbed('Access Denied', 'Only the **main bot owner** can manage bot access.')],
        flags: MessageFlags.Ephemeral,
      });
    }

    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.botOwners) guildData.botOwners = [];

    if (sub === 'grant') {
      const target = interaction.options.getUser('user');

      if (target.id === interaction.user.id) {
        return interaction.reply({ embeds: [errorEmbed('Invalid', 'You are already the main owner!')], flags: MessageFlags.Ephemeral });
      }
      if (target.bot) {
        return interaction.reply({ embeds: [errorEmbed('Invalid', 'Cannot grant access to a bot.')], flags: MessageFlags.Ephemeral });
      }
      if (guildData.botOwners.includes(target.id)) {
        return interaction.reply({ embeds: [errorEmbed('Already Granted', `${target.tag} already has bot access.`)], flags: MessageFlags.Ephemeral });
      }

      guildData.botOwners.push(target.id);
      saveGuild(guildData);

      const embed = new EmbedBuilder()
        .setColor(0x57f287)
        .setTitle('✅ Bot Access Granted')
        .setDescription(`**${target.tag}** has been granted bot owner access.`)
        .addFields(
          { name: 'User', value: `${target} (${target.id})`, inline: true },
          { name: 'Granted by', value: `${interaction.user.tag}`, inline: true },
          { name: 'Permissions', value: 'Can use all bot owner commands in this server', inline: false },
        )
        .setThumbnail(target.displayAvatarURL())
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    if (sub === 'revoke') {
      const target = interaction.options.getUser('user');

      if (!guildData.botOwners.includes(target.id)) {
        return interaction.reply({ embeds: [errorEmbed('Not Found', `${target.tag} does not have bot access.`)], flags: MessageFlags.Ephemeral });
      }

      guildData.botOwners = guildData.botOwners.filter(id => id !== target.id);
      saveGuild(guildData);

      return interaction.reply({
        embeds: [successEmbed('Access Revoked', `**${target.tag}**'s bot access has been removed.`)],
      });
    }

    if (sub === 'list') {
      const owners = guildData.botOwners;

      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('👑 Bot Access List')
        .addFields(
          { name: '🔑 Main Owner', value: `<@${process.env.OWNER_ID}>`, inline: false },
          {
            name: `🛡️ Granted Users (${owners.length})`,
            value: owners.length > 0 ? owners.map(id => `<@${id}>`).join('\n') : 'None',
            inline: false,
          },
        )
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }
  },
};
