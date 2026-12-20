# BC Patrol Operations

A dedicated Discord bot for BCGAMING San Andreas Roleplay's existing **Patrol Info** channels.

## Safety and scope

- Does not create, rename, move, overwrite, or delete Discord channels or roles.
- Sends messages only to channel IDs explicitly configured in environment variables.
- Uses guild-scoped slash commands for the BCGAMING Discord server.
- Patrol-management commands require Manage Server or the configured STAFF_ROLE_ID role.
- Does not ping @everyone, @here, or roles automatically.
- Does not read message history or require the Message Content intent.

## Commands

- `/patrol-start` — publish a session announcement.
- `/patrol-end` — publish a patrol wrap-up and optional attendance count.
- `/patrol-alert` — send a routine, important, or urgent patrol notification.
- `/unit-status` — post a unit callsign/status/location update.
- `/priority` — publish active, on-hold, or closed priority status.
- `/postal` — show the configured postal-map reference.
- `/patrol-map` — show the configured patrol-map reference.
- `/time-zones` — show the time-zone coordination channel.
- `/ingame-post` — publish an in-character post to Instagram or Tweets.
- `/patrol-config-check` — privately check configured channel connections.

## Existing channel mapping

| Environment key | Existing channel |
|---|---|
| SESSION_ANNOUNCEMENTS_CHANNEL_ID | Session-Announcements |
| PATROL_NOTIFICATIONS_CHANNEL_ID | Patrol-Notifications |
| TIME_ZONES_CHANNEL_ID | Time-Zones |
| PATROL_MAP_CHANNEL_ID | Patrol-Map |
| POSTAL_MAP_CHANNEL_ID | Postal-Map |
| INGAME_INSTAGRAM_CHANNEL_ID | In-Game-instagram |
| INGAME_TWEETS_CHANNEL_ID | In-Game-tweets |
| PRIORITY_TRACKER_CHANNEL_ID | Priority-Tracker |

## Setup

1. Create a Discord application and bot in the Discord Developer Portal.
2. Invite it with bot and applications.commands scopes. Minimum permissions: View Channels, Send Messages, Embed Links. Do not grant Administrator.
3. Set DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID in host secret environment settings.
4. Set the existing channel IDs above. The bot cannot infer channel IDs from names.
5. Run `npm install`, `npm run deploy-commands`, then `npm start`.
6. Run `/patrol-config-check` in the server.

## Hosting

Use a persistent Node.js worker/service for the Discord Gateway connection. Never commit the real .env file or expose the bot token. Deployment is not configured yet.
