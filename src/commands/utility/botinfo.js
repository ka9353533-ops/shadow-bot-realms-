const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('botinfo').setDescription('View bot information'),
  async execute(interaction, client) {
    const uptime = process.uptime();
    const h = Math.floor(uptime / 3600), m = Math.floor((uptime % 3600) / 60), s = Math.floor(uptime % 60);
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🤖 ${client.user.username}`)
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: '📊 Servers', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 Users', value: `${client.users.cache.size}`, inline: true },
        { name: '📡 Ping', value: `${client.ws.ping}ms`, inline: true },
        { name: '⏱️ Uptime', value: `${h}h ${m}m ${s}s`, inline: true },
        { name: '📦 Commands', value: `${client.commands.size}`, inline: true },
        { name: '🔧 Node.js', value: process.version, inline: true },
        { name: '📚 discord.js', value: require('discord.js').version, inline: true },
        { name: '💾 Memory', value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`, inline: true },
      )
      .setFooter({ text: 'Shadow Realms Bot • Made with ❤️' })
      .setTimestamp();
    await interaction.reply({ embeds: [embed] });
  },
};
