// Run node tests/food.cjs [public directory]. No network or canvas needed.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(process.argv[2] || '.', file), 'utf8');
const {routes, runRoute, foodTrail} = Function(
  read('routes.js') + '\n;\n' + read('food.js') + '\n;return {routes, runRoute, foodTrail}'
)();

function list(route) {
  const spots = foodTrail.list(route);
  let previous = -1;
  for (const spot of spots) {
    const label = route.id + ' / ' + spot.name;
    assert.ok(spot.name.trim() && spot.area.trim(), label);
    assert.ok(Number.isFinite(spot.z) && spot.z >= 0 && spot.z <= route.length, label);
    assert.ok(spot.z >= previous, label + ' out of driving order');
    previous = spot.z;
    if (/\bempire\b/i.test(spot.name)) {
      assert.equal(spot.local, true, label + ' is a local landmark');
      assert.doesNotMatch(spot.source || '', /sahilk\.in/i, label);
    } else {
      assert.ok(!spot.local && spot.dish.trim(), label + ' needs a recommendation');
      assert.match(new URL(spot.source).hostname, /^(www\.)?sahilk\.in$/i, label);
    }
  }
  return spots;
}

const names = spots => spots.map(s => s.name);
for (const long of [false, true]) {
  for (const r of routes) {
    const full = runRoute(r.i, long);
    const all = list(full);
    if (r.id === 'sol55') {
      for (const place of [/j[\s-]*san/i, /kuchina/i]) {
        assert.ok(all.some(s => place.test(s.name)), 'Indiranagar route missing ' + place);
      }
    }
    if (r.id === 'cooke' || r.id === 'hosur') {
      assert.ok(all.some(s => /\bempire\b/i.test(s.name)), r.id + ' missing Empire');
    }
    if (r.city === 'Delhi') assert.deepEqual(all, [], 'Bengaluru places leaked onto ' + r.id);
    if (!all.length) continue;

    // A single-leg drive should contain just the stops in that stretch,
    // with distances measured from the chosen starting junction.
    const sections = full.marks.slice(1).map((_, from) => ({route: r.i, from, to: from + 1}));
    for (const section of [null, ...sections]) {
      const segment = runRoute(r.i, long, section);
      const expected = all.filter(s => s.z >= segment.origin && s.z < segment.origin + segment.length);
      for (const reverse of [false, true]) {
        const route = runRoute(r.i, long, section, reverse);
        const actual = list(route);
        const ordered = reverse ? [...expected].reverse() : expected;
        const label = [r.id, long, route.from, route.to, reverse].join(' / ');
        assert.deepEqual(names(actual), names(ordered), label);
        actual.forEach((s, i) => {
          const offset = ordered[i].z - segment.origin;
          assert.ok(Math.abs(s.z - (reverse ? route.length - offset : offset)) <= 1,
            label + ' misplaced ' + s.name);
        });
      }
    }
  }
}
console.log('PASS restaurant recommendations, Empire attribution, route sections and both directions at both lengths');

// Render the actual facades through a recording canvas. Test both light
// states, photo availability, signage credits and the transition at 120 m.
const words = [], photos = [];
const ctx = {
  fillText(t){words.push(t)}, fillRect(){}, createLinearGradient(){return {addColorStop(){}}},
  drawImage(image){ photos.push(image.name) }
};
const mockArt = name=>({complete:true,naturalWidth:600,name});
const trail = Function('document','art',read('routes.js')+'\n;'+read('boards.js')+'\n;'+read('food.js')+'\n;return foodTrail')(
  {createElement:()=>({getContext:()=>ctx})},mockArt
);
const picks=new Set(),represented=new Set();
let placements=0;
for (const r of routes) for (const long of [false,true]) for(const reverse of [false,true]){
  const route=runRoute(r.i,long,null,reverse);
  const g={route,night:reverse,half:5};
  const plan=trail.plan(g);
  assert.deepEqual(plan.map(p=>p.name),trail.list(route).map(p=>p.name));
  for(const p of plan){
    const k=Math.floor(p.z/120);
    words.length=0;
    const items=[k-1,k,k+1].flatMap(j=>trail.add(g,j,[])).filter(it=>it.restaurant===p.name);
    assert.equal(items.length,1);
    assert.ok(Math.abs(items[0].x)-items[0].w/2>g.half);
    if(words.length){
      assert.ok(words.includes(p.name.toUpperCase()));
      assert.equal(words.some(w=>w.includes('sahilk.in')),!p.local);
    }
    if(!p.local){picks.add(p.name);represented.add(r.id)}
    placements++;
  }
}
for (const name of ['canopy','monsoon']){
  assert.ok(photos.includes(name));
  const img=fs.readFileSync(path.join(process.argv[2]||'.','art',name+'.webp'));
  assert.equal(img.toString('ascii',8,12),'WEBP');
  let off=12;
  while(off<img.length){
    assert.ok(!['EXIF','XMP ','ICCP'].includes(img.toString('ascii',off,off+4)));
    const size=img.readUInt32LE(off+4);off+=8+size+(size%2);
  }
  assert.equal(off,img.length);
}
assert.match(read('food.js'),/href="https:\/\/sahilk\.in\/blog"/);
console.log('PASS',picks.size,'picks on',represented.size,'routes,',placements,'facades, source credits and two metadata-free WebPs');
