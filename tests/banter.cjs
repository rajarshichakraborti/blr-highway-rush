// Run node tests/banter.cjs [public directory].
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(process.argv[2] || '.', 'banter.js'), 'utf8');
const load = Function('storage', '$', source + '\n;return driverTalk');

function settings() {
  const saved = new Map();
  return {
    get: (key, fallback) => saved.has(key) ? saved.get(key) : fallback,
    set: (key, value) => saved.set(key, value)
  };
}
function drive(lang = 'en', store = settings()) {
  const talk = load(store, () => null);
  if (lang !== null) talk.set(lang);
  const g = {
    v: 74, time: 12, dist: 600, x: 0, car: {width: 1.85},
    route: {length: 4000, city: 'Bengaluru'}, inv: 0, hits: 0, flash: 0, message: 0
  };
  function read(blocked = false) {
    g.time += .1;
    return talk.step(g, blocked);
  }
  function pass(overrides = {}, blocked = false) {
    talk.pass(g, {
      type: 'cab', speed: 11, x: 3.6, z: g.dist - 3, hit: false,
      armed: true, scored: true, passed: true, ...overrides
    });
    return read(blocked);
  }
  function passedBy(overrides = {}) {
    const t = {type: 'cab', speed: 34, x: 3.6, z: g.dist - 6, hit: false, ...overrides};
    talk.observe(g, t, -6);
    t.z = g.dist + 6;
    talk.observe(g, t, 6);
    return read();
  }
  return {g, talk, pass, passedBy, read};
}

const languages = ['kn', 'hi', 'ta', 'en', 'bn'];
function check(message, lang) {
  assert.ok(message, 'missing banter for ' + lang);
  for (const field of ['first', 'second', 'label']) assert.ok(message[field].trim(), field);
  if (lang === 'mix') assert.ok(languages.includes(message.lang));
  else assert.equal(message.lang, lang);
}
for (const lang of [...languages, 'mix']) {
  const out = drive(lang).pass();
  const incoming = drive(lang).passedBy();
  check(out, lang);
  check(incoming, lang);
  assert.notEqual(out.otherFirst, incoming.otherFirst, 'direction should change who speaks first');
}

const store = settings();
drive('ta', store);
check(drive(null, store).pass(), 'ta');
drive('off', store);
assert.equal(drive(null, store).pass(), null);
assert.equal(drive(null, store).passedBy(), null);

{
  const run = drive();
  check(run.pass(), 'en');
  assert.equal(run.passedBy(), null, 'rapid reply during cooldown');
  run.g.time += 30;
  check(run.passedBy(), 'en');
}
{
  const {g, talk, read} = drive();
  talk.observe(g, {type: 'cab', speed: 34, x: 3.6, z: g.dist + 6}, 6);
  assert.equal(read(), null, 'traffic first seen ahead is not passing');
}
assert.equal(drive().pass({}, true), null, 'higher priority HUD event');
for (const direction of ['pass', 'passedBy']) {
  for (const [reason, state, car] of [
    ['hit traffic', {}, {hit: true}],
    ['stopped player', {v: 0}, {}],
    ['ghost', {}, {rival: true, ghost: true}],
    ['online opponent', {multi: true}, {rival: true}]
  ]) {
    const run = drive();
    Object.assign(run.g, state);
    assert.equal(run[direction](car), null, direction + ' / ' + reason);
  }
}
console.log('PASS both pass directions, language settings, reload, cooldown and suppressed driver reactions');

// Both scripts share the same scope in the game. Exercise the real trigger,
// spawn and timer together rather than replacing pursuit.start with a spy.
const chaseSource = fs.readFileSync(path.join(process.argv[2] || '.', 'pursuit.js'), 'utf8');
const loadChase = Function('storage', '$', 'clamp', 'widths',
  chaseSource + '\n;\n' + source + '\n;return {driverTalk, pursuit}');
function freeDrive(lang = 'kn', overrides = {}) {
  const {driverTalk: talk, pursuit} = loadChase(settings(), () => null,
    (x, lo, hi) => Math.max(lo, Math.min(hi, x)),{thar:2.09});
  const g = drive().g;
  Object.assign(g.route, {lanes: 3, i: 0});
  Object.assign(g, {traffic: [], ...overrides});
  talk.set(lang);
  const meter = () => talk.state(g).meter;
  function tap() {
    talk.trigger(g);
    talk.step(g, false);
  }
  return {g, talk, pursuit, tap, meter};
}
{
  const {g, talk, meter} = freeDrive();
  for (let i = 0; i < 5; i++) {
    talk.pass(g, {type: 'cab', x: 3.6, z: g.dist - 3, speed: 11, passed: true, scored: true});
    g.time += .1;
    check(talk.step(g, false), 'kn');
    assert.equal(meter(), 0, 'automatic dialogue charged Slang');
    assert.ok(!g.pursuit);
    g.time += 8;
  }
}
// Cover both sides of the road. The chase vehicle must always be a Thar.
const vehicles = [];
for (const time of [12, 13]) {
  const {g, pursuit, tap, meter} = freeDrive('mix', {time});
  for (let presses = 1; presses <= 3; presses++) {
    tap();
    assert.equal(meter(), presses);
    assert.ok(!g.pursuit, 'chase started early');
    g.time += .25;
  }
  tap();
  const chase = g.pursuit;
  assert.ok(chase, 'fourth tap did not start a chase');
  vehicles.push(chase.type);
  assert.equal(chase.left, 22);
  assert.ok(chase.z > g.dist && chase.z < g.route.length);
  assert.equal(meter(), 0);
  // Stay stopped during the timer check to isolate it from sideswipes.
  g.v = 0;
  for (let i = 1; i <= 220; i++) {
    g.time += .1;
    pursuit.tick(g, .1);
    if (i === 220) break;
    if (i % 20 === 0) tap();
    assert.equal(g.pursuit, chase);
    assert.equal(meter(), 0);
    assert.ok(Math.abs(chase.left - (22 - i / 10)) < 1e-8, 'tap reset the chase timer');
  }
  assert.equal(g.pursuit, null, 'chase should end at 22 seconds');
}
{
  const {g, talk, tap, meter} = freeDrive();
  tap();
  g.time += 3;
  tap();
  const last = g.time;
  g.time = last + 11.99;
  talk.step(g, false);
  assert.equal(meter(), 2, 'decay should be measured from the most recent tap');
  g.time = last + 12;
  talk.step(g, false);
  assert.equal(meter(), 0, 'all bars should reset twelve seconds after the last tap');
  assert.equal(talk.state(g).live, null);
  tap();
  assert.equal(meter(), 1, 'next tap starts a fresh streak');
}
for (const mode of ['off', 'mission', 'multi', 'daily', 'jam']) {
  const {g, tap, meter} = mode === 'off' ? freeDrive('off') : freeDrive('en', {[mode]: true});
  for (let i = 0; i < 5; i++) {
    tap();
    assert.equal(meter(), mode==='off'||i>=3?0:i+1);
    if(mode!=='off'&&i>=3)assert.equal(g.pursuit.type,'thar',mode);
    else assert.ok(!g.pursuit, mode + ' started a chase early');
    g.time += .25;
  }
}
console.log('PASS manual Slang trigger, 22-second timer, 12-second reset, Off and all drive modes');
assert.deepEqual(vehicles, ['thar', 'thar'], 'both starting sides should spawn a Thar');
console.log('PASS Thar on both sides');

// The co-driver follows the route as driven, including a reversed section.
// The actual city fixtures and timed HUD are covered in monsoon-drive.cjs.
for (const [city, stop, lang, clue] of [
  ['Bengaluru', 'Cooke Town', 'kn', /Thom’s/],
  ['Delhi', 'Moolchand', 'hi', /Paranthe/],
  ['Kolkata', 'Allen Kitchen', 'bn', /কাটলেট/]
]) {
  const {g, talk, read} = drive('mix');
  Object.assign(g, {time: 1, daily: {quick: true}, checkpoint: 1});
  Object.assign(g.route, {city, stops: ['Start', stop], reverse: true});
  assert.equal(read(), null);
  g.time = 2;
  assert.equal(read(true), null, 'a warning takes priority');
  const rider = read();
  check(rider, lang);
  assert.match(rider.first, clue);
  assert.equal(rider.otherFirst, true);
  assert.equal(talk.state(g).meter, 0);
  const horn = talk.hornReply(g);
  assert.ok(horn);
  assert.notEqual(talk.hornReply(g), horn);
  assert.equal(talk.state(g).meter, 0);
  talk.trigger(g);
  assert.notEqual(talk.state(g).live.first, rider.first, 'a manual tap does not replay the opening');
  assert.equal(talk.state(g).meter, 1);
}
for (const lang of [...languages, 'off']) {
  const {g, talk, read} = drive(lang);
  Object.assign(g, {time: 2, daily: {monsoon: true}});
  const opening = read();
  if (lang === 'off') {
    assert.equal(opening, null);
    assert.equal(talk.hornReply(g), '');
  } else {
    check(opening, lang);
    assert.ok(talk.hornReply(g));
  }
  g.time = 12;
  g.rainLine = {points: 300};
  assert.equal(read(), null);
  g.rainLine.points = 600;
  assert.equal(read(true), null);
  if (lang === 'off') assert.equal(read(), null);
  else check(read(), lang);
  g.time += 10;
  assert.equal(read(), null, 'do not celebrate repeatedly');
  assert.equal(talk.state(g).meter, 0);
}
{
  const {g, talk, read} = drive('mix');
  Object.assign(g, {time: 2, daily: {monsoon: true}, rainLine: {points: 600}});
  assert.equal(read(true), null);
  g.time += 8;
  assert.equal(read(), null, 'stale reactions are discarded');
  g.time = 2;
  talk.clearMeter(g);
  g.multi = true;
  assert.equal(read(), null, 'no passenger in a multiplayer run');
}
console.log('PASS local passenger, warning priority, language settings, horn replies and one-shot Rain Line congratulations');
