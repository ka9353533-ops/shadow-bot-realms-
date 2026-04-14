const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { successEmbed } = require('../../utils/embed');
const db = require('../../utils/db');

module.exports = {
  data: new SlashCommandBuilder().setName('afk').setDescription('Set your AFK status')
    .addStringOption(o => o.setName('reason').setDescription('AFK reason')),
  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'AFK';
    db.save('afk', { userId: interaction.user.id, guildId: interaction.guild.id, reason, since: new Date().toISOString() });
    await interaction.reply({ embeds: [successEmbed('💤 AFK Set', `You are now AFK: **${reason}**`)] });
  },
};
