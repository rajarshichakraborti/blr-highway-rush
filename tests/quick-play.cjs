'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = ['data','routes','quick1000'].map(n => fs.readFileSync(n+'.js','utf8')).join('\n;\n');
const memory = new Map();
const store = {getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v)};
const ghosts = {encode: () => '', decode: () => null};
const quick = Function('localStorage','ghostTape','document',source+'\nreturn quick1000')(store, ghosts, {addEventListener(){}});
function finish(daily, time) {
  return quick.complete({daily, time, dist: daily.route.length, route: daily.route, hits: 0, reds: 0});
}
for (let day=20700;day<20760;day++) {
  const trio = [0,1,2].map(slot => quick.pick(slot,day));
  assert.deepEqual(trio.map(d=>d.route.city).sort(),['Bengaluru','Delhi','Kolkata']);
  for (let slot = 0;slot<3;slot++) {
    const race = trio[slot];
    assert(race.route.length>0 && race.car>=0);
    assert.equal(quick.pick(null, day).slot,slot);
    const score = finish(race, 56);
    assert.equal(score.count,slot+1);
    assert.equal(score.bonus,slot===2?60:20);
    assert.equal(score.days,day-20700+1);
    assert.equal(finish(race, 53).bonus,0);
    assert.equal(finish(race, 58).record,false);
  }
}
assert.equal(finish(quick.pick(0,20761),54).days,1);
console.log('PASS Quick Play city rotation, route sections, one-time XP, best times and streak reset');
