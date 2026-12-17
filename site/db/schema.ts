import { sqliteTable, integer, text, index } from 'drizzle-orm/sqlite-core';

// Three aggregate totals. No visitor, IP, account, device, or session identifiers.
export const traffic = sqliteTable('traffic', {
  metric: text('metric').primaryKey(),
  total: integer('total').notNull().default(0),
});

// One short-lived row per invitation. Store only digests of random invites
// and seat tokens, the agreed race setup and each player's latest game state.
export const raceRooms = sqliteTable('race_rooms', {
  id: text('id').primaryKey(),
  expires: integer('expires').notNull(),
  setup: text('setup').notNull(),
  start: integer('start').notNull().default(0),
  aKey: text('a_key').notNull(),
  bKey: text('b_key'),
  cKey: text('c_key'),
  dKey: text('d_key'),
  a: text('a').notNull(),
  b: text('b'),
  c: text('c'),
  d: text('d'),
}, table => [index('race_room_expiry').on(table.expires)]);

// Opt-in daily times. IDs are day-scoped SHA-256 digests of random passes.
// The player keeps the pass locally. Never expose digests in public results.
export const dailyTimes = sqliteTable('daily_times', {
  id: text('id').primaryKey(),
  day: text('day').notNull(),
  name: text('name').notNull(),
  time: integer('time').notNull(),
  posted: integer('posted').notNull(),
}, table => [index('daily_ranking').on(table.day, table.time, table.posted, table.id)]);

// A private league is addressable only via its invite. Optimistic revisions
// keep simultaneous stage finishes from overwriting each other.
export const officeLeagues = sqliteTable('office_leagues', {
  id: text('id').primaryKey(),
  data: text('data').notNull(),
  revision: integer('revision').notNull(),
  updated: integer('updated').notNull(),
});

// Account-bound progress only. The primary key is a game-specific digest.
// A revision guard prevents a stale tab from replacing a newer save.
export const playerSaves = sqliteTable('player_saves', {
  account: text('account').primaryKey(),
  revision: integer('revision').notNull(),
  data: text('data').notNull(),
  updated: integer('updated').notNull(),
});

// Daily totals in IST, partitioned only by access mode and route.
// No email, driver id, network address, or individual event history.
export const roadStats = sqliteTable('road_stats',{
  key:text('key').primaryKey(),day:integer('day').notNull(),
  channel:text('channel').notNull(),metric:text('metric').notNull(),
  total:integer('total').notNull().default(0)
}, t=>[index('road_stats_day').on(t.day)]);

// One opt-in, week-scoped digest per account. No names, league IDs or replays.
// The covering index bounds each city standings read to its top 12 scores.
export const cityWars = sqliteTable('city_wars', {
  id: text('id').primaryKey(),
  week: integer('week').notNull(),
  team: integer('team').notNull(),
  bengaluru: integer('bengaluru').notNull().default(0),
  kolkata: integer('kolkata').notNull().default(0),
  delhi: integer('delhi').notNull().default(0),
  points: integer('points').notNull().default(0),
}, table => [index('city_wars_standings').on(table.week, table.team, table.points)]);
