const { getGuild } = require('../../utils/getGuild');

module.exports = {
  name: 'messageReactionRemove',
  async execute(reaction, user, client) {
    if (user.bot) return;
    if (reaction.partial) await reaction.fetch().catch(() => {});
    if (!reaction.message.guild) return;

    const guildData = getGuild(reaction.message.guild.id);
    const rr = guildData.reactionRoles.find(r =>
      r.messageId === reaction.message.id && r.emoji === reaction.emoji.toString()
    );
    if (!rr) return;

    const member = await reaction.message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return;
    const role = reaction.message.guild.roles.cache.get(rr.roleId);
    if (role) await member.roles.remove(role).catch(() => {});
  },
};
