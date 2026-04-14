const { EmbedBuilder , MessageFlags } = require('discord.js');

module.exports = async function (interaction, args, client) {
  const channelId = args[0];
  const channel = interaction.guild.channels.cache.get(channelId) || interaction.channel;

  const title = interaction.fields.getTextInputValue('title');
  const description = interaction.fields.getTextInputValue('description');
  const color = interaction.fields.getTextInputValue('color');
  const footer = interaction.fields.getTextInputValue('footer');

  let hexColor = 0x5865f2;
  if (color) {
    const parsed = parseInt(color.replace('#', ''), 16);
    if (!isNaN(parsed)) hexColor = parsed;
  }

  const embed = new EmbedBuilder()
    .setColor(hexColor)
    .setDescription(description)
    .setTimestamp();

  if (title) embed.setTitle(title);
  if (footer) embed.setFooter({ text: footer });

  await channel.send({ embeds: [embed] });
  await interaction.reply({ content: `✅ Embed sent to ${channel}`, flags: MessageFlags.Ephemeral });
};
