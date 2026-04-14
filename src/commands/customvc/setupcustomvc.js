const { SlashCommandBuilder, PermissionFlagsBits, ChannelType , MessageFlags } = require('discord.js');
const db = require('../../utils/db');
const { successEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setupcustomvc')
    .setDescription('Setup the custom voice channel system')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(o => o.setName('category').setDescription('Category to create VCs in (optional)'))
    .addStringOption(o => o.setName('channelname').setDescription('Name for the "Join to Create" channel (default: ➕ Create VC)')),

  async execute(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const category = interaction.options.getChannel('category');
    const channelName = interaction.options.getString('channelname') || '➕ Create VC';

    const joinChannel = await interaction.guild.channels.create({
      name: channelName,
      type: ChannelType.GuildVoice,
      parent: category?.id || null,
    });

    let guildVC = db.findOne('guild_vc', { guildId: interaction.guild.id });
    if (!guildVC) guildVC = { guildId: interaction.guild.id };
    guildVC.joinChannelId = joinChannel.id;
    guildVC.categoryId = category?.id || null;
    guildVC.enabled = true;
    db.save('guild_vc', guildVC);

    await interaction.editReply({
      embeds: [successEmbed('Custom VC Setup!',
        `✅ Join-to-Create channel: **${joinChannel.name}**\n\nWhen a member joins <#${joinChannel.id}>, a private VC is created for them.\n\nUse \`/setupvcpanel\` to post the control panel.`
      )]
    });
  },
};
