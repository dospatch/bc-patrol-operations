# BC Patrol Operations

A dedicated Discord bot for BCGAMING San Andreas Roleplay's existing Patrol Info channels.

## Safety and scope

- Does not create, rename, move, overwrite, or delete Discord channels or roles.
- Sends messages only to channel IDs explicitly configured in environment variables.
- Uses guild-scoped slash commands for the BCGAMING Discord server.
- Patrol-management commands require Manage Server or the configured STAFF_ROLE_ID role.
- Officers can sign themselves in and out; members cannot sign out another officer.
- Does not ping @everyone, @here, or roles automatically.
- Does not read message history or require the Message Content intent.

## Commands

- /patrol-start — publish a session announcement.
- /patrol-end — publish a patrol wrap-up.
- /patrol-alert — send a routine, important, or urgent patrol notification.
- /unit-status — post a unit callsign/status/location update.
- /patrol-sign-in — add yourself to the active roster with callsign and assignment.
- /patrol-sign-out — remove your own active roster entry.
- /patrol-roster — show officers currently signed into patrol.
- /priority — publish active, on-hold, or closed priority status.
- /postal — show the configured postal-map reference.
- /patrol-map — show the configured patrol-map reference.
- /time-zones — show the time-zone coordination channel.
- /ingame-post — publish an in-character post to Instagram or Tweets.
- /patrol-config-check — privately check configured channel connections.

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

## Deployment

Render is configured to auto-deploy commits on main. After this branch is merged, run npm run deploy-commands so the guild slash commands refresh. Required secrets: DISCORD_TOKEN, DISCORD_CLIENT_ID, and DISCORD_GUILD_ID. Configure channel IDs only for existing channels.

## Roster storage limitation

The active roster currently lives in the running Node.js process and clears when Render restarts or redeploys the worker. A database or mounted persistent disk is required before durable roster history can be claimed. No database credentials or persistent disk were present in the inspected service configuration.
