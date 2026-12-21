# BC Patrol Operations

A dedicated Discord bot for BCGAMING San Andreas Roleplay's existing patrol channels.

## Safety and scope

- Does not create, rename, move, overwrite, or delete Discord channels or roles.
- Sends messages only to channel IDs explicitly configured in environment variables.
- Uses guild-scoped slash commands for the BCGAMING Discord server.
- Patrol-management commands require Manage Server or the configured STAFF_ROLE_ID role.
- Does not ping @everyone, @here, or roles automatically.
- Does not read message history or require the Message Content intent.
- Persistence uses only new `bc_patrol_*` tables; it does not alter existing BCGAMING/FiveM tables.
- Database migration is a separate manual command and is never run automatically at bot startup.

## Existing commands

- `/patrol-start` — publish a session announcement.
- `/patrol-end` — publish a patrol wrap-up and optional attendance count.
- `/patrol-alert` — send a patrol notification.
- `/unit-status` — post a unit status update.
- `/priority` — publish a priority status.
- `/postal`, `/patrol-map`, `/time-zones` — show configured references.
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

The confirmed Patrol-Map channel is `1540815379276894279`. Postal-Map and Time-Zones remain unconfigured until their existing channel IDs are confirmed. Do not reuse the Patrol-Map ID for Postal-Map.

## Database preparation

The persistence migration creates these isolated tables:

- `bc_patrol_sessions`
- `bc_patrol_units`
- `bc_patrol_priorities`
- `bc_patrol_attendance`
- `bc_patrol_audit_logs`

Use the existing BCGAMING MariaDB database only after creating a dedicated database user limited to the five `bc_patrol_*` tables. Do not reuse or expose the FiveM database account. Back up the database before running the migration.

Set these secrets in the hosting dashboard (never paste passwords or tokens into chat):

- `DB_HOST`
- `DB_PORT` (normally 3306)
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- Optional: `DB_SSL=true` when the database provider requires TLS.

After credentials are set and the backup is verified, run `npm run db:migrate` manually. The migration is not part of `npm start`.

## Discord setup

Set `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_GUILD_ID=1540814008087748628`, and the IDs of the existing channels in the hosting secret environment. Run `npm install`, `npm run deploy-commands`, then `npm start`. Run `/patrol-config-check` in Discord.

## Hosting

Use a persistent Node.js worker/service for the Discord Gateway connection. Never commit the real `.env` file or expose credentials.
