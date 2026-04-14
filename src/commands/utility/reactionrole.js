const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('reactionrole')
    .setDescription('Manage reaction roles')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(sub => sub.setName('add').setDescription('Add a reaction role')
      .addStringOption(o => o.setName('messageid').setDescription('Message ID').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role to assign').setRequired(true))
      .addChannelOption(o => o.setName('channel').setDescription('Channel of the message'))
    )
    .addSubcommand(sub => sub.setName('remove').setDescription('Remove a reaction role')
      .addStringOption(o => o.setName('messageid').setDescription('Message ID').setRequired(true))
      .addStringOption(o => o.setName('emoji').setDescription('Emoji').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('list').setDescription('List all reaction roles')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);

    if (sub === 'add') {
      const messageId = interaction.options.getString('messageid');
      const emoji = interaction.options.getString('emoji');
      const role = interaction.options.getRole('role');
      const channel = interaction.options.getChannel('channel') || interaction.channel;

      const msg = await channel.messages.fetch(messageId).catch(() => null);
      if (!msg) return interaction.reply({ embeds: [errorEmbed('Not Found', 'Message not found.')], flags: MessageFlags.Ephemeral });

      await msg.react(emoji).catch(() => {});
      if (!guildData.reactionRoles) guildData.reactionRoles = [];
      guildData.reactionRoles.push({ messageId, channelId: channel.id, emoji, roleId: role.id });
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Reaction Role Added', `${emoji} → ${role} on message \`${messageId}\``)] });
    }

    if (sub === 'remove') {
      const messageId = interaction.options.getString('messageid');
      const emoji = interaction.options.getString('emoji');
      if (!guildData.reactionRoles) guildData.reactionRoles = [];
      guildData.reactionRoles = guildData.reactionRoles.filter(r => !(r.messageId === messageId && r.emoji === emoji));
      saveGuild(guildData);
      return interaction.reply({ embeds: [successEmbed('Removed', 'Reaction role removed.')] });
    }

    if (sub === 'list') {
      const list = guildData.reactionRoles || [];
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('🎭 Reaction Roles')
        .setDescription(list.length === 0 ? 'No reaction roles set.' : list.map(r => `${r.emoji} → <@&${r.roleId}> (msg: \`${r.messageId}\`)`).join('\n'))
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }
  },
};
