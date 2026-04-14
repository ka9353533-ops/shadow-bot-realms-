const {
  SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags
} = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { isBotAdmin } = require('../../utils/permissions');
const { successEmbed, errorEmbed, COLORS } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Configure Shadow Bot Realms features')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(sub => sub.setName('welcome').setDescription('Setup the welcome system')
      .addChannelOption(o => o.setName('channel').setDescription('Welcome channel').setRequired(true))
      .addStringOption(o => o.setName('message').setDescription('Welcome message. Use {user}, {server}, {membercount}'))
      .addRoleOption(o => o.setName('autorole').setDescription('Auto-assign role on join'))
    )
    .addSubcommand(sub => sub.setName('leave').setDescription('Setup the leave system')
      .addChannelOption(o => o.setName('channel').setDescription('Leave channel').setRequired(true))
      .addStringOption(o => o.setName('message').setDescription('Leave message'))
    )
    .addSubcommand(sub => sub.setName('moderation').setDescription('Setup moderation')
      .addChannelOption(o => o.setName('logchannel').setDescription('Mod log channel').setRequired(true))
      .addRoleOption(o => o.setName('muterole').setDescription('Mute role'))
    )
    .addSubcommand(sub => sub.setName('logging').setDescription('Setup server logging')
      .addChannelOption(o => o.setName('channel').setDescription('Log channel').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('tickets').setDescription('Setup the Shadow Realms ticket system')
      .addChannelOption(o => o.setName('panel').setDescription('Channel to post ticket panel').setRequired(true))
      .addChannelOption(o => o.setName('logs').setDescription('Ticket log channel'))
      .addChannelOption(o => o.setName('transcripts').setDescription('Transcript channel'))
      .addRoleOption(o => o.setName('staffrole').setDescription('Staff role'))
    )
    .addSubcommand(sub => sub.setName('economy').setDescription('Setup economy system')
      .addStringOption(o => o.setName('currency').setDescription('Currency name'))
      .addStringOption(o => o.setName('emoji').setDescription('Currency emoji'))
    )
    .addSubcommand(sub => sub.setName('leveling').setDescription('Setup leveling system')
      .addChannelOption(o => o.setName('channel').setDescription('Level-up announcement channel'))
      .addIntegerOption(o => o.setName('xp').setDescription('XP per message (default: 15)'))
    )
    .addSubcommand(sub => sub.setName('suggestions').setDescription('Setup suggestion system')
      .addChannelOption(o => o.setName('channel').setDescription('Suggestions channel').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('antinuke').setDescription('Setup anti-nuke protection')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable/disable anti-nuke').setRequired(true))
      .addChannelOption(o => o.setName('logchannel').setDescription('Anti-nuke log channel'))
      .addStringOption(o => o.setName('action').setDescription('Punishment action').addChoices(
        { name: 'Ban', value: 'ban' },
        { name: 'Kick', value: 'kick' },
        { name: 'Strip Roles', value: 'strip' }
      ))
    )
    .addSubcommand(sub => sub.setName('stats').setDescription('Setup server stats channels')
      .addChannelOption(o => o.setName('members').setDescription('Member count channel'))
      .addChannelOption(o => o.setName('bots').setDescription('Bot count channel'))
    ),

  cooldown: 5,

  async execute(interaction, client) {
    if (!await isBotAdmin(interaction.user.id, interaction.guild.id) && !interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return interaction.reply({ embeds: [errorEmbed('Access Denied', 'You need Administrator permission.')], flags: MessageFlags.Ephemeral });
    }

    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    // ── WELCOME ──────────────────────────────────────────────────────────────
    if (sub === 'welcome') {
      const channel = interaction.options.getChannel('channel');
      const message = interaction.options.getString('message');
      const autoRole = interaction.options.getRole('autorole');
      guildData.welcome.enabled = true;
      guildData.welcome.channelId = channel.id;
      if (message) guildData.welcome.message = message;
      if (autoRole && !guildData.welcome.autoRole.includes(autoRole.id)) guildData.welcome.autoRole.push(autoRole.id);
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Welcome Setup', `Welcome system enabled in ${channel}`)] });
    }

    // ── LEAVE ────────────────────────────────────────────────────────────────
    if (sub === 'leave') {
      const channel = interaction.options.getChannel('channel');
      const message = interaction.options.getString('message');
      guildData.leave.enabled = true;
      guildData.leave.channelId = channel.id;
      if (message) guildData.leave.message = message;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Leave Setup', `Leave system enabled in ${channel}`)] });
    }

    // ── MODERATION ───────────────────────────────────────────────────────────
    if (sub === 'moderation') {
      const logChannel = interaction.options.getChannel('logchannel');
      const muteRole = interaction.options.getRole('muterole');
      guildData.moderation.enabled = true;
      guildData.moderation.logChannelId = logChannel.id;
      if (muteRole) guildData.moderation.muteRoleId = muteRole.id;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Moderation Setup', `Mod logs → ${logChannel}`)] });
    }

    // ── LOGGING ──────────────────────────────────────────────────────────────
    if (sub === 'logging') {
      const channel = interaction.options.getChannel('channel');
      guildData.logging.enabled = true;
      guildData.logging.channelId = channel.id;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Logging Setup', `Server logs → ${channel}`)] });
    }

    // ── TICKETS — Shadow Realms Minecraft Panel ───────────────────────────────
    if (sub === 'tickets') {
      const panelChannel = interaction.options.getChannel('panel');
      const logs = interaction.options.getChannel('logs');
      const transcripts = interaction.options.getChannel('transcripts');
      const staffRole = interaction.options.getRole('staffrole');

      guildData.tickets.enabled = true;
      guildData.tickets.panelChannelId = panelChannel.id;
      if (logs) guildData.tickets.logChannelId = logs.id;
      if (transcripts) guildData.tickets.transcriptChannelId = transcripts.id;
      if (staffRole && !guildData.tickets.staffRoles.includes(staffRole.id)) guildData.tickets.staffRoles.push(staffRole.id);

      // ── Shadow Realms Minecraft Ticket Panel ──────────────────────────────
      const { StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');

      const panelEmbed = new EmbedBuilder()
        .setColor(0x7B2FBE)  // Deep purple — Shadow Realms brand
        .setAuthor({
          name: '⚔️ Shadow Realms Network',
          iconURL: interaction.guild.iconURL({ dynamic: true }) || 'https://i.imgur.com/AfFp7pu.png',
        })
        .setTitle('🏰 Shadow Realms — Support Portal')
        .setDescription([
          '```ansi',
          '\u001b[2;35m╔══════════════════════════════════════╗\u001b[0m',
          '\u001b[2;35m║\u001b[0m  \u001b[1;33m⚔️  SHADOW REALMS MINECRAFT  ⚔️\u001b[0m  \u001b[2;35m║\u001b[0m',
          '\u001b[2;35m╚══════════════════════════════════════╝\u001b[0m',
          '```',
          '',
          '> 🌑 **Welcome to the Shadow Realms Support Center!**',
          '> Our dedicated staff team is here to help you.',
          '',
          '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
          '',
          '**📋 Before opening a ticket:**',
          '> ✅  Read our **#rules** channel',
          '> ✅  Check **#faq** for common questions',
          '> ✅  Make sure your issue isn\'t already resolved',
          '',
          '**⏱️ Average Response Time: < 24 hours**',
          '',
          '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
          '',
          '**🎫 Select a category from the menu below:**',
        ].join('\n'))
        .addFields(
          { name: '⚔️ General Support', value: '> Questions, help, anything else', inline: true },
          { name: '🛡️ Report a Player', value: '> Report cheaters & rule breakers', inline: true },
          { name: '💎 Purchase Support', value: '> Rank & store issues', inline: true },
          { name: '🏗️ Bug Report', value: '> Found a bug? Tell us!', inline: true },
          { name: '⚖️ Staff Application', value: '> Apply to join the team', inline: true },
          { name: '🔨 Ban Appeal', value: '> Appeal a punishment', inline: true },
        )
        // Minecraft animated GIF — Steve running / Minecraft world
        .setImage('https://media.giphy.com/media/3oEjHWPTo7c0ajPwty/giphy.gif')
        .setFooter({
          text: '⚔️ Shadow Realms Network • Click the menu below to open a ticket',
          iconURL: interaction.guild.iconURL({ dynamic: true }) || 'https://i.imgur.com/AfFp7pu.png',
        })
        .setTimestamp();

      const selectRow = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId('ticketcategory_select')
          .setPlaceholder('⚔️ Select a ticket category...')
          .addOptions([
            new StringSelectMenuOptionBuilder()
              .setLabel('General Support')
              .setDescription('Questions, help, or anything else')
              .setValue('general')
              .setEmoji('⚔️'),
            new StringSelectMenuOptionBuilder()
              .setLabel('Report a Player')
              .setDescription('Report rule breakers or cheaters')
              .setValue('report')
              .setEmoji('🛡️'),
            new StringSelectMenuOptionBuilder()
              .setLabel('Purchase Support')
              .setDescription('Rank issues, store problems, missing items')
              .setValue('purchase')
              .setEmoji('💎'),
            new StringSelectMenuOptionBuilder()
              .setLabel('Bug Report')
              .setDescription('Found a bug or glitch on the server')
              .setValue('bug')
              .setEmoji('🏗️'),
            new StringSelectMenuOptionBuilder()
              .setLabel('Staff Application')
              .setDescription('Apply to become a staff member')
              .setValue('staffapp')
              .setEmoji('⚖️'),
            new StringSelectMenuOptionBuilder()
              .setLabel('Ban Appeal')
              .setDescription('Appeal a ban or mute punishment')
              .setValue('appeal')
              .setEmoji('🔨'),
          ])
      );

      const panelMsg = await panelChannel.send({ embeds: [panelEmbed], components: [selectRow] });
      guildData.tickets.panelMessageId = panelMsg.id;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('🎫 Ticket Panel Created!', `Shadow Realms ticket panel posted in ${panelChannel}\n\n✅ Minecraft GIF banner\n✅ 6 ticket categories\n✅ Dropdown selector\n✅ Auto-transcripts\n✅ Staff claim/close system\n\n💡 **Tip:** You can change the GIF by running \`/setup tickets\` again in a different channel, or use \`/ticketpanel gif\` to update it.`)] });
    }

    // ── ECONOMY ──────────────────────────────────────────────────────────────
    if (sub === 'economy') {
      const currency = interaction.options.getString('currency');
      const emoji = interaction.options.getString('emoji');
      guildData.economy.enabled = true;
      if (currency) guildData.economy.currencyName = currency;
      if (emoji) guildData.economy.currencyEmoji = emoji;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Economy Setup', `Economy enabled with currency: ${guildData.economy.currencyEmoji} ${guildData.economy.currencyName}`)] });
    }

    // ── LEVELING ─────────────────────────────────────────────────────────────
    if (sub === 'leveling') {
      const channel = interaction.options.getChannel('channel');
      const xp = interaction.options.getInteger('xp');
      guildData.leveling.enabled = true;
      if (channel) guildData.leveling.channelId = channel.id;
      if (xp) guildData.leveling.xpPerMessage = xp;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Leveling Setup', `Leveling enabled! XP per message: ${guildData.leveling.xpPerMessage}`)] });
    }

    // ── SUGGESTIONS ──────────────────────────────────────────────────────────
    if (sub === 'suggestions') {
      const channel = interaction.options.getChannel('channel');
      guildData.suggestions.enabled = true;
      guildData.suggestions.channelId = channel.id;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('Suggestions Setup', `Suggestions channel set to ${channel}`)] });
    }

    // ── ANTINUKE ─────────────────────────────────────────────────────────────
    if (sub === 'antinuke') {
      const enabled = interaction.options.getBoolean('enabled');
      const logChannel = interaction.options.getChannel('logchannel');
      const action = interaction.options.getString('action');
      guildData.antinuke.enabled = enabled;
      if (logChannel) guildData.antinuke.logChannelId = logChannel.id;
      if (action) guildData.antinuke.punishAction = action;
      saveGuild(guildData);
      return interaction.editReply({ embeds: [successEmbed('AntiNuke Setup', `Anti-nuke ${enabled ? 'enabled ✅' : 'disabled ❌'}\nAction: **${guildData.antinuke.punishAction}**`)] });
    }

    // ── STATS ────────────────────────────────────────────────────────────────
    if (sub === 'stats') {
      const members = interaction.options.getChannel('members');
      const bots = interaction.options.getChannel('bots');
      guildData.statsChannels.enabled = true;
      if (members) guildData.statsChannels.memberCountId = members.id;
      if (bots) guildData.statsChannels.botCountId = bots.id;
      saveGuild(guildData);
      if (members) await members.setName(`👥 Members: ${interaction.guild.memberCount}`).catch(() => {});
      if (bots) {
        const botCount = interaction.guild.members.cache.filter(m => m.user.bot).size;
        await bots.setName(`🤖 Bots: ${botCount}`).catch(() => {});
      }
      return interaction.editReply({ embeds: [successEmbed('Stats Setup', 'Stats channels configured!')] });
    }
  },
};
