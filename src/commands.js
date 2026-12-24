const { SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder().setName('patrol-start').setDescription('Announce a new patrol session')
    .addStringOption(o => o.setName('title').setDescription('Patrol/session name').setRequired(true))
    .addStringOption(o => o.setName('details').setDescription('Meeting point or instructions').setRequired(false))
    .addStringOption(o => o.setName('time').setDescription('Start time and time zone').setRequired(false)),
  new SlashCommandBuilder().setName('patrol-end').setDescription('Publish a patrol wrap-up')
    .addStringOption(o => o.setName('summary').setDescription('Brief session summary').setRequired(true))
    .addIntegerOption(o => o.setName('attendance').setDescription('Number of participants').setMinValue(0).setRequired(false)),
  new SlashCommandBuilder().setName('patrol-alert').setDescription('Send a patrol notification')
    .addStringOption(o => o.setName('message').setDescription('Alert text').setRequired(true))
    .addStringOption(o => o.setName('urgency').setDescription('Alert level').setRequired(true)
      .addChoices({name:'Routine',value:'Routine'},{name:'Important',value:'Important'},{name:'Urgent',value:'Urgent'})),
  new SlashCommandBuilder().setName('priority').setDescription('Update the priority tracker')
    .addStringOption(o => o.setName('status').setDescription('Priority status').setRequired(true)
      .addChoices({name:'Priority active',value:'active'},{name:'Priority on hold',value:'hold'},{name:'Priority closed',value:'closed'}))
    .addStringOption(o => o.setName('reason').setDescription('Additional information').setRequired(false)),
  new SlashCommandBuilder().setName('unit-status').setDescription('Post a unit status update')
    .addStringOption(o => o.setName('callsign').setDescription('Unit callsign').setRequired(true))
    .addStringOption(o => o.setName('status').setDescription('Unit status').setRequired(true)
      .addChoices({name:'10-8 Available',value:'10-8 Available'},{name:'10-6 Busy',value:'10-6 Busy'},{name:'10-7 Out of service',value:'10-7 Out of service'},{name:'10-23 On scene',value:'10-23 On scene'}))
    .addStringOption(o => o.setName('location').setDescription('Optional location / postal').setRequired(false)),
  new SlashCommandBuilder().setName('patrol-sign-in').setDescription('Sign yourself into an active patrol')
    .addStringOption(o => o.setName('callsign').setDescription('Your assigned callsign').setRequired(true))
    .addStringOption(o => o.setName('assignment').setDescription('Department or patrol assignment').setRequired(true))
    .addStringOption(o => o.setName('location').setDescription('Current location or postal').setRequired(false)),
  new SlashCommandBuilder().setName('patrol-sign-out').setDescription('Sign yourself out of patrol'),
  new SlashCommandBuilder().setName('patrol-roster').setDescription('View officers currently signed into patrol'),
  new SlashCommandBuilder().setName('postal').setDescription('Show the postal map reference'),
  new SlashCommandBuilder().setName('time-zones').setDescription('Show the time-zone coordination channel'),
  new SlashCommandBuilder().setName('patrol-map').setDescription('Show the patrol map reference'),
  new SlashCommandBuilder().setName('ingame-post').setDescription('Publish an in-character social post')
    .addStringOption(o => o.setName('platform').setDescription('Where to publish').setRequired(true)
      .addChoices({name:'In-Game Instagram',value:'instagram'},{name:'In-Game Tweets',value:'tweets'}))
    .addStringOption(o => o.setName('content').setDescription('In-character post').setMaxLength(1800).setRequired(true)),
  new SlashCommandBuilder().setName('patrol-config-check').setDescription('Check connected patrol channels')
].map(c => c.toJSON());

module.exports = { commands };
