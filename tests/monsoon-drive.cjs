'use strict';
// Use the city suite's in-memory browser, clock and real keyboard/touch handlers.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const fixture = fs.readFileSync(__dirname + '/qa-city.cjs', 'utf8').split('function test(label,fn)')[0]
  .replace("'missions','game'", "'missions','ghost','daily','quick1000','banter','game'")
  .replace("const el=s=>{", "const el=s=>{if(s.includes('warnings > span'))return null;")
  .replace('get state(){return g}', 'quick1000,get state(){return g}')
  .replace('https://game.test/', 'https://game.test/?play=monsoon');
const openDrive = new Function('require', fixture + ';return store => createBrowser(store, 10, false, roadEngine)')(require);

// A new guest should see the opener without touching the Slang button.
{
  const b = openDrive();
  b.startLine();
  b.wait(2200);
  assert.equal(b.el('#driverTalk').hidden, false);
  assert.match(b.el('#lineOne').textContent, /Thom’s/);
  assert.match(b.el('#lineTwo').textContent, /Egg puff/);
  assert.equal(b.el('#slang').dataset.level, '0');
  assert.equal(b.a.state.rainCruise, true);
}

// Each pedal must take over on its own. Testing them in sequence would miss
// a broken brake or boost handoff once the accelerator had cancelled cruise.
for (const pedal of ['gas', 'brake', 'boost']) {
  const b = openDrive();
  b.startLine();
  const g = b.a.state;
  assert.ok(g.daily?.monsoon && g.night);
  assert.equal(b.a.prefs.rain, 1);
  assert.equal(g.v, 64);
  b.wait(5000);
  assert.ok(g.dist > 100 && g.rainCruise);
  assert.equal(g.v, 96);
  assert.equal(g.rainLine, undefined, 'cruise earns no points');
  b.key('KeyA');
  b.wait(200);
  b.key('KeyA', false);
  assert.ok(g.x < 0 && g.rainCruise, 'steering should leave cruise active');

  const before = g.v;
  const input = down => pedal === 'brake'
    ? b.pointer('brake', 1, down ? 'pointerdown' : 'pointerup')
    : b.key(pedal === 'gas' ? 'KeyW' : 'Space', down);
  input(true);
  b.wait(300);
  assert.equal(g.rainCruise, false, pedal);
  assert.ok(pedal === 'brake' ? g.v < before : g.v > before, pedal);
  input(false);
  b.wait(500);
  assert.equal(g.rainCruise, false, 'releasing ' + pedal + ' should not restart cruise');
}

// Cross the normal long-drive autosave threshold before leaving the page.
const trip = JSON.stringify({id:'cooke', ci:0, dist:420});
const store = new Map([
  ['blrhr1-trip', trip],
  ['blrhr1-prefs', JSON.stringify({longDrive:true, rain:0, hour:10})]
]);
const b = openDrive(store);
b.startLine();
b.wait(12000);
assert.ok(b.a.state.route.longDrive && b.a.state.dist > 220);
b.window.emit('pagehide');
assert.equal(store.get('blrhr1-trip'), trip, 'Monsoon must preserve the saved trip');
b.a.command('pause');
b.a.command('quit');
assert.equal(b.a.mode, 'home');
assert.equal(b.a.prefs.hour, 10);
assert.equal(b.a.prefs.rain, 0);
assert.equal(store.get('blrhr1-trip'), trip);

// Win using only keyboard events and the speedometer on the stock guest route.
const pilot = openDrive();
pilot.startLine();
const run = pilot.a.state;
const scores = new Set();
let gas = false;
for (let i = 0; i < 260 && run.rainLine?.points !== 600; i++) {
  const speed = Math.round(run.v);
  if (speed < 81 && !gas) { pilot.key('KeyW'); gas = true; }
  if (speed > 92 && gas) { pilot.key('KeyW', false); gas = false; }
  pilot.wait(50);
  scores.add(run.rainLine.points);
}
assert.deepEqual([...scores], [0, 100, 300, 600]);
assert.equal(pilot.el('#position strong').textContent, 'Rain Line ✓');
pilot.key('KeyW', false);
pilot.key('KeyS');
pilot.wait(1800);
assert.ok(run.v < 70);
assert.equal(run.rainLine.points, 600, 'a completed line stays won');
pilot.a.command('pause');
assert.match(pilot.el('#modalInner').innerHTML, /Rain Line complete/);
pilot.a.command('rainLineToggle');
pilot.a.command('resume');
pilot.wait(250);
assert.equal(pilot.el('#position').hidden, true);
assert.equal(run.rainLine, undefined);
pilot.a.command('pause');
pilot.a.command('rainLineToggle');
pilot.a.command('resume');
pilot.wait(250);
assert.equal(run.rainLine.points, 0);
assert.equal(pilot.el('#position').hidden, false);
pilot.a.finish();
assert.match(pilot.el('#modalInner').innerHTML, /Rain Line · best streak/);
pilot.a.command('monsoonRetry');
pilot.startLine();
assert.ok(pilot.a.state.rainCruise && pilot.a.state !== run);
assert.equal(pilot.a.state.rainLine, undefined, 'retry starts a fresh challenge');

// Exercise exact distance boundaries and faults on the final tick, which
// cannot reliably be timed with a keyboard at every display refresh rate.
const {rainStep} = pilot.a.quick1000;
function trial() {
  const car = {daily:{monsoon:true}, route:{length:900}, dist:0, time:0, hits:0, reds:0, v:70};
  const advance = (distance, change = {}) => {
    const prev = car.dist;
    Object.assign(car, change);
    car.dist += distance;
    car.time += distance / 20;
    rainStep(car, prev);
    return car.rainLine;
  };
  return advance;
}
for (const fault of [{v:69}, {v:101}, {wall:true}, {hits:1}, {reds:1}]) {
  const advance = trial();
  assert.equal(advance(79.5).points, 0);
  assert.equal(advance(.5, {v:100}).points, 100);
  assert.equal(advance(159.5).points, 300);
  const broken = advance(.5, fault);
  assert.equal(broken.metres, 0);
  assert.equal(broken.points, 0);
  assert.equal(broken.best, 239.5);
  assert.equal(advance(80, {v:85, wall:false}).points, 100);
}
const edge = trial();
assert.equal(edge(120, {v:69.5}).points, 100);
assert.equal(edge(120, {v:100.49}).points, 600);
const other = {daily:{quick:true}, v:90};
rainStep(other, 0);
assert.equal(other.rainLine, undefined);
console.log('PASS Monsoon controls, Rain Line win, resets, opt-out, saved trip and weather restoration');
