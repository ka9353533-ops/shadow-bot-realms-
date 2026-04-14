const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { successEmbed, COLORS } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setupvcpanel')
    .setDescription('Post the VC control panel in a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(o => o.setName('channel').setDescription('Channel to post the panel').setRequired(true)),

  async execute(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const channel = interaction.options.getChannel('channel');

    const embed = new EmbedBuilder()
      .setColor(COLORS.primary)
      .setTitle('🎙️ Voice Channel Control Panel')
      .setDescription([
        '> Use the buttons below to manage your personal voice channel.',
        '> You must be **in your own VC** to use these controls.',
        '',
        '**🔒 Lock / 🔓 Unlock** — Block or allow others from joining',
        '**👁️ Hide / 👀 Show** — Make your VC invisible or visible',
        '**✅ Trust / ❌ Untrust** — Whitelist specific users',
        '**🚫 Kick / ⛔ Ban** — Remove users from your VC',
        '**✏️ Rename / 👥 Limit / 📢 Bitrate** — Customize settings',
        '**👑 Transfer / 🏳️ Claim / 🗑️ Delete** — Ownership controls',
      ].join('\n'))
      .setFooter({ text: `${interaction.guild.name} • Custom VC System` })
      .setTimestamp();

    // Row 1 — Lock, Unlock, Hide, Show, Rename
    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('vc_lock').setLabel('Lock').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
      new ButtonBuilder().setCustomId('vc_unlock').setLabel('Unlock').setStyle(ButtonStyle.Success).setEmoji('🔓'),
      new ButtonBuilder().setCustomId('vc_hide').setLabel('Hide').setStyle(ButtonStyle.Secondary).setEmoji('👁️'),
      new ButtonBuilder().setCustomId('vc_show').setLabel('Show').setStyle(ButtonStyle.Secondary).setEmoji('👀'),
      new ButtonBuilder().setCustomId('vc_rename').setLabel('Rename').setStyle(ButtonStyle.Primary).setEmoji('✏️'),
    );

    // Row 2 — Trust, Untrust, Kick, Ban, Limit
    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('vc_trust').setLabel('Trust').setStyle(ButtonStyle.Success).setEmoji('✅'),
      new ButtonBuilder().setCustomId('vc_untrust').setLabel('Untrust').setStyle(ButtonStyle.Danger).setEmoji('❌'),
      new ButtonBuilder().setCustomId('vc_kick').setLabel('Kick').setStyle(ButtonStyle.Danger).setEmoji('🚫'),
      new ButtonBuilder().setCustomId('vc_ban').setLabel('Ban').setStyle(ButtonStyle.Danger).setEmoji('⛔'),
      new ButtonBuilder().setCustomId('vc_limit').setLabel('Limit').setStyle(ButtonStyle.Primary).setEmoji('👥'),
    );

    // Row 3 — Bitrate, Transfer, Delete, Info, Claim
    const row3 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId('vc_bitrate').setLabel('Bitrate').setStyle(ButtonStyle.Primary).setEmoji('📢'),
      new ButtonBuilder().setCustomId('vc_transfer').setLabel('Transfer').setStyle(ButtonStyle.Primary).setEmoji('👑'),
      new ButtonBuilder().setCustomId('vc_delete').setLabel('Delete').setStyle(ButtonStyle.Danger).setEmoji('🗑️'),
      new ButtonBuilder().setCustomId('vc_info').setLabel('Info').setStyle(ButtonStyle.Secondary).setEmoji('ℹ️'),
      new ButtonBuilder().setCustomId('vc_claim').setLabel('Claim').setStyle(ButtonStyle.Success).setEmoji('🏳️'),
    );

    const msg = await channel.send({ embeds: [embed], components: [row1, row2, row3] });

    let guildVC = db.findOne('guild_vc', { guildId: interaction.guild.id });
    if (!guildVC) guildVC = { guildId: interaction.guild.id };
    guildVC.panelChannelId = channel.id;
    guildVC.panelMessageId = msg.id;
    db.save('guild_vc', guildVC);

    await interaction.editReply({ embeds: [successEmbed('VC Panel Created!', `Control panel posted in ${channel}`)] });
  },
};
