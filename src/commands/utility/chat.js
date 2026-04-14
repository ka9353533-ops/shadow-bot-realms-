const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder , MessageFlags } = require('discord.js');
const { getGuild, saveGuild } = require('../../utils/getGuild');
const { isBotAdmin } = require('../../utils/permissions');
const { successEmbed, errorEmbed } = require('../../utils/embed');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('chat')
    .setDescription('Configure the AI chat system')
    .addSubcommand(sub => sub.setName('toggle')
      .setDescription('Enable or disable AI chat replies')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('crown')
      .setDescription('Toggle crown reaction when owner is mentioned')
      .addBooleanOption(o => o.setName('enabled').setDescription('Enable or disable').setRequired(true))
    )
    .addSubcommand(sub => sub.setName('status')
      .setDescription('View current chat settings')
    ),

  async execute(interaction) {
    if (!await isBotAdmin(interaction.user.id, interaction.guild.id)) {
      return interaction.reply({ embeds: [errorEmbed('Access Denied', 'Only bot owners can configure chat settings.')], flags: MessageFlags.Ephemeral });
    }

    const sub = interaction.options.getSubcommand();
    const guildData = getGuild(interaction.guild.id);
    if (!guildData.chat) guildData.chat = { enabled: true, replyToMentions: true, reactWithCrown: true };

    if (sub === 'toggle') {
      const enabled = interaction.options.getBoolean('enabled');
      guildData.chat.enabled = enabled;
      saveGuild(guildData);
      return interaction.reply({
        embeds: [successEmbed('Chat Updated', `AI chat is now **${enabled ? 'enabled ✅' : 'disabled ❌'}**\n\nMention me to chat! I auto-detect your language and reply with emojis & GIFs.`)]
      });
    }

    if (sub === 'crown') {
      const enabled = interaction.options.getBoolean('enabled');
      guildData.chat.reactWithCrown = enabled;
      saveGuild(guildData);
      return interaction.reply({
        embeds: [successEmbed('Crown React Updated', `Crown 👑 reaction when owner is mentioned: **${enabled ? 'enabled ✅' : 'disabled ❌'}**`)]
      });
    }

    if (sub === 'status') {
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle('💬 Chat System Status')
        .addFields(
          { name: 'AI Chat Replies', value: guildData.chat.enabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'Crown React', value: guildData.chat.reactWithCrown ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: 'How it works', value: '• Mention the bot to chat\n• Auto-detects language (EN, HI, AR, UR, ES, FR, DE, and more)\n• Replies with emojis + GIFs\n• Reacts to messages randomly\n• Reacts 👑 when owner is pinged', inline: false },
          { name: 'Giphy', value: process.env.GIPHY_API_KEY && process.env.GIPHY_API_KEY !== 'your_giphy_api_key_here' ? '✅ Configured' : '⚠️ Not configured (add GIPHY_API_KEY to .env)', inline: false },
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed] });
    }
  },
};
