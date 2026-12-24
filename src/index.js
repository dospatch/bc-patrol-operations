require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, Events, ChannelType, PermissionFlagsBits, REST, Routes } = require('discord.js');
const { commands } = require('./commands');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const cfg = process.env;
const channelEnv = {
  announcements: 'SESSION_ANNOUNCEMENTS_CHANNEL_ID',
  notifications: 'PATROL_NOTIFICATIONS_CHANNEL_ID',
  timezones: 'TIME_ZONES_CHANNEL_ID',
  patrolMap: 'PATROL_MAP_CHANNEL_ID',
  postalMap: 'POSTAL_MAP_CHANNEL_ID',
  instagram: 'INGAME_INSTAGRAM_CHANNEL_ID',
  tweets: 'INGAME_TWEETS_CHANNEL_ID',
  priority: 'PRIORITY_TRACKER_CHANNEL_ID'
};

// Runtime-only roster. Entries clear when this worker restarts; durable storage is not configured.
const activeUnits = new Map();

function configuredId(key) { return cfg[channelEnv[key]]?.trim(); }
async function getTextChannel(guild, key) {
  const id = configuredId(key);
  if (!id) return null;
  const ch = await guild.channels.fetch(id).catch(() => null);
  return ch && ch.type === ChannelType.GuildText ? ch : null;
}
function isStaff(interaction) {
  if (interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild)) return true;
  const role = cfg.STAFF_ROLE_ID;
  return Boolean(role && interaction.member?.roles?.cache?.has(role));
}
async function requireStaff(interaction) {
  if (isStaff(interaction)) return true;
  await interaction.reply({ content: 'You do not have permission to use this patrol-management command.', ephemeral: true });
  return false;
}
async function sendTo(interaction, key, payload) {
  const channel = await getTextChannel(interaction.guild, key);
  if (!channel) {
    await interaction.reply({ content: 'This feature is not configured. Ask an administrator to set ' + channelEnv[key] + ' to the ID of the existing channel. No channel was created or changed.', ephemeral: true });
    return false;
  }
  await channel.send({ ...payload, allowedMentions: { parse: [] } });
  return true;
}
const embed = (title, description, color = 0x2457a6) =>
  new EmbedBuilder().setColor(color).setTitle(title).setDescription(description).setTimestamp();

client.once(Events.ClientReady, async c => {
  console.log('BC Patrol Operations online as ' + c.user.tag);
  if (cfg.DISCORD_CLIENT_ID && cfg.DISCORD_GUILD_ID) {
    try {
      const rest = new REST({ version: '10' }).setToken(cfg.DISCORD_TOKEN);
      await rest.put(Routes.applicationGuildCommands(cfg.DISCORD_CLIENT_ID, cfg.DISCORD_GUILD_ID), { body: commands });
      console.log('Registered ' + commands.length + ' BCGAMING patrol slash commands.');
    } catch (error) {
      console.error('Slash-command registration failed:', error);
    }
  } else {
    console.warn('DISCORD_CLIENT_ID or DISCORD_GUILD_ID is missing; slash commands were not refreshed.');
  }
});
client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    const name = interaction.commandName;
    if (['patrol-start','patrol-end','patrol-alert','priority','unit-status','patrol-config-check'].includes(name)) {
      if (!await requireStaff(interaction)) return;
    }
    if (name === 'patrol-start') {
      const title = interaction.options.getString('title', true);
      const details = interaction.options.getString('details') || 'Further details will be shared by patrol leadership.';
      const time = interaction.options.getString('time') || 'Time to be confirmed';
      const ok = await sendTo(interaction, 'announcements', { embeds: [embed('📌 Patrol Session: ' + title, '**Start:** ' + time + '\n**Details:** ' + details)] });
      if (ok) await interaction.reply({ content: 'Patrol session announcement posted.', ephemeral: true });
    } else if (name === 'patrol-end') {
      const summary = interaction.options.getString('summary', true);
      const count = interaction.options.getInteger('attendance');
      const detail = summary + (count === null ? '' : '\n**Attendance:** ' + count);
      const ok = await sendTo(interaction, 'announcements', { embeds: [embed('🏁 Patrol Session Concluded', detail)] });
      if (ok) await interaction.reply({ content: 'Patrol wrap-up posted.', ephemeral: true });
    } else if (name === 'patrol-alert') {
      const urgency = interaction.options.getString('urgency', true);
      const message = interaction.options.getString('message', true);
      const ok = await sendTo(interaction, 'notifications', { embeds: [embed('🚨 ' + urgency + ' Patrol Notification', message, urgency === 'Urgent' ? 0xc0392b : 0xd18b26)] });
      if (ok) await interaction.reply({ content: 'Patrol notification sent.', ephemeral: true });
    } else if (name === 'priority') {
      const status = interaction.options.getString('status', true);
      const reason = interaction.options.getString('reason') || 'No additional details provided.';
      const label = { active: '🔴 PRIORITY ACTIVE', hold: '🟡 PRIORITY ON HOLD', closed: '🟢 PRIORITY CLOSED' }[status];
      const color = status === 'active' ? 0xc0392b : status === 'hold' ? 0xd18b26 : 0x238b57;
      const ok = await sendTo(interaction, 'priority', { embeds: [embed(label, reason + '\n\nUpdated by ' + interaction.user.tag + '.', color)] });
      if (ok) await interaction.reply({ content: 'Priority tracker updated.', ephemeral: true });
    } else if (name === 'unit-status') {
      const callsign = interaction.options.getString('callsign', true);
      const status = interaction.options.getString('status', true);
      const location = interaction.options.getString('location') || 'Not provided';
      const ok = await sendTo(interaction, 'notifications', { embeds: [embed('🚓 Unit ' + callsign, '**Status:** ' + status + '\n**Location:** ' + location)] });
      if (ok) await interaction.reply({ content: 'Unit status posted.', ephemeral: true });
    } else if (name === 'patrol-sign-in') {
      const callsign = interaction.options.getString('callsign', true).trim().slice(0, 32);
      const assignment = interaction.options.getString('assignment', true).trim().slice(0, 80);
      const location = (interaction.options.getString('location') || 'Not provided').trim().slice(0, 100);
      const duplicate = [...activeUnits.values()].find(unit => unit.callsign.toLowerCase() === callsign.toLowerCase() && unit.userId !== interaction.user.id);
      if (duplicate) { await interaction.reply({ content: 'That callsign is already in use by another signed-in member. Contact patrol leadership if this is an assignment error.', ephemeral: true }); return; }
      activeUnits.set(interaction.user.id, { userId: interaction.user.id, displayName: interaction.member?.displayName || interaction.user.username, callsign, assignment, location, signedInAt: new Date() });
      const channel = await getTextChannel(interaction.guild, 'notifications');
      if (channel) await channel.send({ embeds: [embed('🟢 Officer Signed In', '**Officer:** ' + interaction.user + '\n**Callsign:** ' + callsign + '\n**Assignment:** ' + assignment + '\n**Location:** ' + location)], allowedMentions: { parse: [] } });
      await interaction.reply({ content: (channel ? 'You are signed in as ' + callsign + '. Use /patrol-roster to view active units.' : 'You are signed in as ' + callsign + ', but the notification channel is not configured.') + ' The roster entry is active only while this bot process is running.', ephemeral: true });
    } else if (name === 'patrol-sign-out') {
      const unit = activeUnits.get(interaction.user.id);
      if (!unit) { await interaction.reply({ content: 'You are not currently signed into patrol.', ephemeral: true }); return; }
      activeUnits.delete(interaction.user.id);
      const channel = await getTextChannel(interaction.guild, 'notifications');
      if (channel) await channel.send({ embeds: [embed('⚫ Officer Signed Out', '**Officer:** ' + interaction.user + '\n**Callsign:** ' + unit.callsign + '\n**Assignment:** ' + unit.assignment)], allowedMentions: { parse: [] } });
      await interaction.reply({ content: channel ? 'You have signed out of patrol (' + unit.callsign + ').' : 'You have signed out of patrol (' + unit.callsign + '); the notification channel is not configured.', ephemeral: true });
    } else if (name === 'patrol-roster') {
      const units = [...activeUnits.values()].sort((a, b) => a.callsign.localeCompare(b.callsign));
      const description = units.length ? units.map(unit => '**' + unit.callsign + '** — ' + unit.displayName + '\n' + unit.assignment + ' · ' + unit.location).join('\n\n') : 'No officers are currently signed into patrol.';
      await interaction.reply({ embeds: [embed('🚓 Active Patrol Roster (' + units.length + ')', description)], ephemeral: false });
    } else if (['postal','patrol-map','time-zones'].includes(name)) {
      const key = name === 'postal' ? 'postalMap' : name === 'patrol-map' ? 'patrolMap' : 'timezones';
      const id = configuredId(key);
      const channel = id ? await interaction.guild.channels.fetch(id).catch(() => null) : null;
      const url = name === 'postal' ? cfg.POSTAL_MAP_URL : name === 'patrol-map' ? cfg.PATROL_MAP_URL : null;
      const lines = [];
      if (channel) lines.push('Channel: <#' + channel.id + '>');
      if (url) lines.push('Reference: ' + url);
      if (!lines.length) lines.push('This reference is not configured yet.');
      await interaction.reply({ content: lines.join('\n'), ephemeral: true });
    } else if (name === 'ingame-post') {
      const platform = interaction.options.getString('platform', true);
      const content = interaction.options.getString('content', true);
      const key = platform === 'instagram' ? 'instagram' : 'tweets';
      const title = platform === 'instagram' ? '📱 In-Game Instagram' : '📱 In-Game Tweets';
      const ok = await sendTo(interaction, key, { embeds: [embed(title, content)] });
      if (ok) await interaction.reply({ content: 'In-character post published.', ephemeral: true });
    } else if (name === 'patrol-config-check') {
      const rows = await Promise.all(Object.entries(channelEnv).map(async ([key, env]) => {
        const id = cfg[env]?.trim();
        if (!id) return '⚪ **' + key + '** — not configured';
        const ch = await interaction.guild.channels.fetch(id).catch(() => null);
        return ch ? '🟢 **' + key + '** — <#' + ch.id + '>' : '🔴 **' + key + '** — ID set but channel unavailable';
      }));
      await interaction.reply({ content: rows.join('\n'), ephemeral: true });
    }
  } catch (error) {
    console.error('Command error:', error);
    const msg = 'Something went wrong while processing that command. Check the bot logs.';
    if (interaction.deferred || interaction.replied) await interaction.followUp({ content: msg, ephemeral: true }).catch(() => {});
    else await interaction.reply({ content: msg, ephemeral: true }).catch(() => {});
  }
});

if (!cfg.DISCORD_TOKEN) {
  console.error('DISCORD_TOKEN is missing. Add it as a secret environment variable.');
  process.exit(1);
}
client.login(cfg.DISCORD_TOKEN);
