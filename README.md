# 🌑 Shadow Bot Realms

The ultimate all-in-one Discord bot — combining every major bot feature into one powerful, customizable system.

## ✨ Features

| Category | Features |
|---|---|
| ⚙️ Setup | `/setup` for all systems — one command to configure everything |
| 🎫 Tickets | Dropdown panels, buttons, transcripts, staff roles, auto-logging |
| 👋 Welcome | Custom embeds, auto-role, join/leave messages |
| 🔨 Moderation | Ban, kick, mute, warn, purge, auto-mod |
| 🤖 AutoMod | Anti-spam, anti-link, anti-invite, anti-caps, anti-mass-mention |
| 🛡️ AntiNuke | Mass ban/kick/channel/role detection, whitelist, auto-punish |
| 💰 Economy | Balance, daily, work, pay, leaderboard |
| ⭐ Leveling | XP system, level-up messages, role rewards |
| 🎉 Giveaways | Start, end, reroll, required roles |
| 💡 Suggestions | Submit, upvote/downvote, review |
| 🎭 Reaction Roles | Add/remove reaction-based role assignment |
| 🎵 Music | Play, skip, stop, queue, loop, shuffle, playlist, control panel |
| 🎙️ Custom VC | Auto-create, lock/unlock, hide/show, trust/ban, rename, limit, transfer |
| 🐾 OwO | Hunt, battle, zoo, pray/curse, daily, profile, sell, give |
| 📊 Logging | Message delete/edit, member join/leave, bans |
| 📋 Utility | Help, serverinfo, userinfo, avatar, ping, poll, embed creator |

## 🚀 Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in your TOKEN, CLIENT_ID, MONGO_URI, OWNER_ID
```

### 3. Deploy slash commands
```bash
npm run deploy
```

### 4. Start the bot
```bash
npm start
```

## ⚙️ Quick Server Setup

Once the bot is in your server, use these commands:

```
/setup welcome    — Configure welcome messages
/setup moderation — Set mod log channel
/setup logging    — Enable server logging
/setup tickets    — Create ticket panel
/setup economy    — Enable economy
/setup leveling   — Enable XP system
/setup antinuke   — Enable anti-nuke protection
/setup suggestions — Enable suggestion system
```

## 🎙️ Custom Voice Channels

```
/setupcustomvc   — Create the "Join to Create" VC
/setupvcpanel    — Post the VC control panel
```

When a member joins the "Join to Create" channel, a private VC named after them is created automatically. They get full control via the panel:

- 🔒 Lock / 🔓 Unlock — block or allow others
- 👁️ Hide / 👁️‍🗨️ Show — make VC invisible
- ✅ Trust / ❌ Untrust — whitelist specific users
- 🚫 Kick / ⛔ Ban — remove users
- ✏️ Rename — change VC name
- 👥 Limit — set user cap
- 📢 Bitrate — adjust audio quality
- 👑 Transfer — give ownership to someone else
- 🏳️ Claim — claim an abandoned VC
- 🗑️ Delete — delete your VC

## 🐾 OwO System

```
/owo             — OwO at someone
/hunt            — Hunt for animals (15s cooldown)
/battle @user    — Battle with your animals
/zoo             — View your animal collection
/pray bless/curse — Pray or curse someone
/owodaily        — Claim daily cowoncy
/owoprofile      — View OwO stats
/sell <rarity>   — Sell animals for cowoncy
/give @user amt  — Give cowoncy to someone
```

Animals have 5 rarities: Common → Uncommon → Rare → Epic → Legendary

## 🎵 Music System

```
/play <query>    — Play song or YouTube URL
/playlist <url>  — Add entire YouTube playlist
/skip            — Skip current song
/stop            — Stop and clear queue
/pause / /resume — Pause or resume
/loop <mode>     — Off / Song / Queue loop
/shuffle         — Shuffle the queue
/volume <1-100>  — Set volume
/queue           — View queue
/nowplaying      — Current song info
/musicpanel      — Show interactive control panel
```

**Mention commands (in any text channel in your VC):**
```
@ShadowBotRealm join        — Bot joins your VC
@ShadowBotRealm p <song>    — Play a song
@ShadowBotRealm skip        — Skip
@ShadowBotRealm stop        — Stop
@ShadowBotRealm pause       — Pause
@ShadowBotRealm resume      — Resume
@ShadowBotRealm queue       — View queue
```

The music control panel has interactive buttons for ⏮️ ⏸️ ⏭️ ⏹️ 🔀 🔉 🔊 🔁 📋

Protects your server from raids and nukes:
- Detects mass channel/role deletion
- Detects mass bans/kicks
- Detects dangerous role assignments
- Whitelist trusted users/roles
- Auto-punish: ban, kick, or strip roles

```
/antinuke status       — View protection status
/antinuke whitelist    — Whitelist a user/role
/antinuke threshold    — Adjust detection thresholds
/setup antinuke        — Enable/configure
```

## 📁 Project Structure

```
src/
├── commands/
│   ├── antinuke/     — AntiNuke management
│   ├── economy/      — Economy commands
│   ├── giveaway/     — Giveaway system
│   ├── leveling/     — XP & rank commands
│   ├── moderation/   — Mod commands
│   ├── music/        — Music player
│   ├── setup/        — Setup commands
│   ├── suggestions/  — Suggestion system
│   └── utility/      — General utilities
├── events/
│   ├── antinuke/     — AntiNuke event listeners
│   ├── client/       — Bot client events
│   ├── guild/        — Guild events
│   └── logging/      — Logging events
├── handlers/
│   ├── buttons/      — Button interaction handlers
│   ├── modals/       — Modal submission handlers
│   └── selects/      — Select menu handlers
├── models/           — MongoDB schemas
└── utils/            — Shared utilities
```

## 🔧 Requirements

- Node.js 18+
- MongoDB
- Discord Bot Token (with all intents enabled)
