const { EmbedBuilder } = require('discord.js');

const COLORS = {
  primary: 0x5865f2,
  success: 0x57f287,
  error: 0xed4245,
  warning: 0xfee75c,
  info: 0x5865f2,
  moderation: 0xff6b35,
  economy: 0xffd700,
  music: 0x1db954,
  ticket: 0x00b0f4,
};

function successEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(COLORS.success)
    .setTitle(`✅ ${title}`)
    .setDescription(description)
    .setTimestamp();
}

function errorEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(COLORS.error)
    .setTitle(`❌ ${title}`)
    .setDescription(description)
    .setTimestamp();
}

function infoEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(COLORS.info)
    .setTitle(`ℹ️ ${title}`)
    .setDescription(description)
    .setTimestamp();
}

function warnEmbed(title, description) {
  return new EmbedBuilder()
    .setColor(COLORS.warning)
    .setTitle(`⚠️ ${title}`)
    .setDescription(description)
    .setTimestamp();
}

function modEmbed(action, target, moderator, reason, extra = {}) {
  const embed = new EmbedBuilder()
    .setColor(COLORS.moderation)
    .setTitle(`🔨 ${action}`)
    .addFields(
      { name: 'User', value: `${target.tag || target} (${target.id || target})`, inline: true },
      { name: 'Moderator', value: `${moderator.tag || moderator}`, inline: true },
      { name: 'Reason', value: reason || 'No reason provided' }
    )
    .setTimestamp();

  for (const [key, value] of Object.entries(extra)) {
    embed.addFields({ name: key, value: String(value), inline: true });
  }

  return embed;
}

module.exports = { successEmbed, errorEmbed, infoEmbed, warnEmbed, modEmbed, COLORS };
