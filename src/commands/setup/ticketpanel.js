const {
  SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder,
  ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
  MessageFlags
} = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { successEmbed, errorEmbed } = require('../../utils/embed');

// ── Built-in Minecraft GIF presets ───────────────────────────────────────────
const MC_GIFS = {
  creeper:  'https://media.giphy.com/media/3oEjHWPTo7c0ajPwty/giphy.gif',
  steve:    'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif',
  sword:    'https://media.giphy.com/media/xT9IgG50Lg7russbDa/giphy.gif',
  nether:   'https://media.giphy.com/media/26BRuo6sLetdllPAQ/giphy.gif',
  diamond:  'https://media.giphy.com/media/3o7TKSjRrfIPjeiVyM/giphy.gif',
  ender:    'https://media.giphy.com/media/l0HlNQ03J5JxX6lva/giphy.gif',
  night:    'https://media.giphy.com/media/xT9IgDECMFdQ5kEXiM/giphy.gif',
  castle:   'https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif',
  zombie:   'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif',
  skeleton: 'https://media.giphy.com/media/3o7TKF1fSIs1R19B8k/giphy.gif',
  village:  'https://media.giphy.com/media/xT9IgG8zB0XbBMSmKc/giphy.gif',
  pvp:      'https://media.giphy.com/media/l0HlPwMAzh13pcZ20/giphy.gif',
};

// ── Helper: build the full panel embed ───────────────────────────────────────
function buildPanelEmbed(guild, gifUrl) {
  return new EmbedBuilder()
    .setColor(0x7B2FBE)
    .setAuthor({
      name: '⚔️ Shadow Realms Network',
      iconURL: guild.iconURL({ dynamic: true }) || undefined,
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
      { name: '⚔️ General Support',   value: '> Questions, help, anything else',    inline: true },
      { name: '🛡️ Report a Player',   value: '> Report cheaters & rule breakers',   inline: true },
      { name: '💎 Purchase Support',  value: '> Rank & store issues',               inline: true },
      { name: '🏗️ Bug Report',        value: '> Found a bug? Tell us!',             inline: true },
      { name: '⚖️ Staff Application', value: '> Apply to join the team',            inline: true },
      { name: '🔨 Ban Appeal',        value: '> Appeal a punishment',               inline: true },
    )
    .setImage(gifUrl)
    .setFooter({
      text: '⚔️ Shadow Realms Network • Click the menu below to open a ticket',
      iconURL: guild.iconURL({ dynamic: true }) || undefined,
    })
    .setTimestamp();
}

function buildSelectRow() {
  return new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId('ticketcategory_select')
      .setPlaceholder('⚔️ Select a ticket category...')
      .addOptions([
        new StringSelectMenuOptionBuilder().setLabel('General Support').setDescription('Questions, help, or anything else').setValue('general').setEmoji('⚔️'),
        new StringSelectMenuOptionBuilder().setLabel('Report a Player').setDescription('Report rule breakers or cheaters').setValue('report').setEmoji('🛡️'),
        new StringSelectMenuOptionBuilder().setLabel('Purchase Support').setDescription('Rank issues, store problems, missing items').setValue('purchase').setEmoji('💎'),
        new StringSelectMenuOptionBuilder().setLabel('Bug Report').setDescription('Found a bug or glitch on the server').setValue('bug').setEmoji('🏗️'),
        new StringSelectMenuOptionBuilder().setLabel('Staff Application').setDescription('Apply to become a staff member').setValue('staffapp').setEmoji('⚖️'),
        new StringSelectMenuOptionBuilder().setLabel('Ban Appeal').setDescription('Appeal a ban or mute punishment').setValue('appeal').setEmoji('🔨'),
      ])
  );
}

// ── Helper: post or update the panel ─────────────────────────────────────────
async function applyPanel(interaction, guildData, gifUrl) {
  const panelChannel = interaction.guild.channels.cache.get(guildData.tickets.panelChannelId);
  if (!panelChannel) return null;

  const embed = buildPanelEmbed(interaction.guild, gifUrl);
  const row   = buildSelectRow();

  // Try to edit existing message first
  if (guildData.tickets.panelMessageId) {
    const old = await panelChannel.messages.fetch(guildData.tickets.panelMessageId).catch(() => null);
    if (old) {
      await old.edit({ embeds: [embed], components: [row] });
      return panelChannel;
    }
  }

  // Otherwise post fresh
  const msg = await panelChannel.send({ embeds: [embed], components: [row] });
  guildData.tickets.panelMessageId = msg.id;
  return panelChannel;
}

// ── Command ───────────────────────────────────────────────────────────────────
module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticketpanel')
    .setDescription('Customize and manage the ticket panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

    // /ticketpanel preset — pick from built-in Minecraft GIFs
    .addSubcommand(s => s
      .setName('preset')
      .setDescription('Choose a built-in Minecraft GIF preset')
      .addStringOption(o => o
        .setName('style')
        .setDescription('Minecraft GIF style')
        .setRequired(true)
        .addChoices(
          { name: '💥 Creeper Explosion',  value: 'creeper'  },
          { name: '🧑 Steve Running',      value: 'steve'    },
          { name: '⚔️ Sword Fight',        value: 'sword'    },
          { name: '🔥 Nether Portal',      value: 'nether'   },
          { name: '💎 Diamond Mining',     value: 'diamond'  },
          { name: '🌌 Ender Dragon',       value: 'ender'    },
          { name: '🌙 Night Scene',        value: 'night'    },
          { name: '🏰 Castle Build',       value: 'castle'   },
          { name: '🧟 Zombie Attack',      value: 'zombie'   },
          { name: '💀 Skeleton Archer',    value: 'skeleton' },
          { name: '🏘️ Village Scene',      value: 'village'  },
          { name: '⚔️ PvP Battle',         value: 'pvp'      },
        )
      )
    )

    // /ticketpanel url — paste any GIF/image URL (Giphy, Tenor, Imgur, etc.)
    .addSubcommand(s => s
      .setName('url')
      .setDescription('Set a custom image/GIF URL (Giphy, Tenor, Imgur, direct link)')
      .addStringOption(o => o
        .setName('link')
        .setDescription('Direct URL to a GIF or image (must end in .gif/.png/.jpg or be a Giphy/Tenor link)')
        .setRequired(true)
      )
    )

    // /ticketpanel upload — attach a file from your PC or phone
    .addSubcommand(s => s
      .setName('upload')
      .setDescription('Upload a GIF or image from your PC / phone as the panel banner')
      .addAttachmentOption(o => o
        .setName('file')
        .setDescription('Upload a .gif, .png, or .jpg file')
        .setRequired(true)
      )
    )

    // /ticketpanel refresh — repost the panel (useful if it got buried)
    .addSubcommand(s => s
      .setName('refresh')
      .setDescription('Repost the ticket panel in its channel (keeps current GIF)')
    )

    // /ticketpanel preview — preview what the panel looks like with a URL
    .addSubcommand(s => s
      .setName('preview')
      .setDescription('Preview the panel with a URL before applying it')
      .addStringOption(o => o
        .setName('link')
        .setDescription('URL to preview')
        .setRequired(true)
      )
    ),

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);

    if (!guildData.tickets.enabled || !guildData.tickets.panelChannelId) {
      return interaction.reply({
        embeds: [errorEmbed('Not Setup', 'Run `/setup tickets` first to create the panel.')],
        flags: MessageFlags.Ephemeral,
      });
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    // ── PRESET ───────────────────────────────────────────────────────────────
    if (sub === 'preset') {
      const style = interaction.options.getString('style');
      const gifUrl = MC_GIFS[style];

      guildData.tickets.panelGif = gifUrl;
      saveGuild(guildData);

      const channel = await applyPanel(interaction, guildData, gifUrl);
      saveGuild(guildData);

      return interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('✅ Panel GIF Updated!')
          .setDescription(`Preset **${style}** applied to the ticket panel.`)
          .setImage(gifUrl)
          .setTimestamp()
        ],
      });
    }

    // ── URL ───────────────────────────────────────────────────────────────────
    if (sub === 'url') {
      const link = interaction.options.getString('link').trim();

      // Basic URL validation
      if (!link.startsWith('http')) {
        return interaction.editReply({ embeds: [errorEmbed('Invalid URL', 'Please provide a valid URL starting with http:// or https://')] });
      }

      guildData.tickets.panelGif = link;
      saveGuild(guildData);

      await applyPanel(interaction, guildData, link);
      saveGuild(guildData);

      return interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('✅ Panel Updated with Custom URL!')
          .setDescription('Your custom URL has been applied to the ticket panel.')
          .setImage(link)
          .addFields({ name: '💡 Tips for URLs', value: '• Giphy: right-click GIF → Copy GIF Link\n• Tenor: right-click → Copy GIF Address\n• Imgur: use direct `.gif` link\n• Discord: upload a file and copy its CDN link' })
          .setTimestamp()
        ],
      });
    }

    // ── UPLOAD ────────────────────────────────────────────────────────────────
    if (sub === 'upload') {
      const attachment = interaction.options.getAttachment('file');

      // Validate file type
      const validTypes = ['image/gif', 'image/png', 'image/jpeg', 'image/webp'];
      const validExts  = ['.gif', '.png', '.jpg', '.jpeg', '.webp'];
      const ext = attachment.name ? '.' + attachment.name.split('.').pop().toLowerCase() : '';

      if (!validTypes.includes(attachment.contentType) && !validExts.includes(ext)) {
        return interaction.editReply({
          embeds: [errorEmbed('Invalid File', 'Please upload a `.gif`, `.png`, `.jpg`, or `.webp` file.')],
        });
      }

      // Discord CDN URL from the attachment — permanent after being sent
      const fileUrl = attachment.url;

      guildData.tickets.panelGif = fileUrl;
      saveGuild(guildData);

      await applyPanel(interaction, guildData, fileUrl);
      saveGuild(guildData);

      return interaction.editReply({
        embeds: [new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('✅ Panel Updated with Uploaded File!')
          .setDescription(`Your uploaded **${attachment.name}** is now the ticket panel banner.`)
          .setImage(fileUrl)
          .addFields(
            { name: '📁 File', value: attachment.name, inline: true },
            { name: '📏 Size', value: `${(attachment.size / 1024).toFixed(1)} KB`, inline: true },
          )
          .setTimestamp()
        ],
      });
    }

    // ── REFRESH ───────────────────────────────────────────────────────────────
    if (sub === 'refresh') {
      const gifUrl = guildData.tickets.panelGif || MC_GIFS.creeper;

      // Delete old and repost fresh
      const panelChannel = interaction.guild.channels.cache.get(guildData.tickets.panelChannelId);
      if (!panelChannel) return interaction.editReply({ embeds: [errorEmbed('Channel Not Found', 'Panel channel no longer exists. Run `/setup tickets` again.')] });

      if (guildData.tickets.panelMessageId) {
        const old = await panelChannel.messages.fetch(guildData.tickets.panelMessageId).catch(() => null);
        if (old) await old.delete().catch(() => {});
      }

      const embed = buildPanelEmbed(interaction.guild, gifUrl);
      const row   = buildSelectRow();
      const msg   = await panelChannel.send({ embeds: [embed], components: [row] });

      guildData.tickets.panelMessageId = msg.id;
      saveGuild(guildData);

      return interaction.editReply({
        embeds: [successEmbed('Panel Refreshed! ✅', `Ticket panel reposted in ${panelChannel}`)],
      });
    }

    // ── PREVIEW ───────────────────────────────────────────────────────────────
    if (sub === 'preview') {
      const link = interaction.options.getString('link').trim();

      if (!link.startsWith('http')) {
        return interaction.editReply({ embeds: [errorEmbed('Invalid URL', 'Please provide a valid URL.')] });
      }

      const previewEmbed = buildPanelEmbed(interaction.guild, link);

      return interaction.editReply({
        content: '👀 **Preview** — This is how the panel will look. Use `/ticketpanel url` to apply it.',
        embeds: [previewEmbed],
      });
    }
  },
};
