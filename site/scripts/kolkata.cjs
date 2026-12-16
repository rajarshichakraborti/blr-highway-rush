const assert=require('node:assert/strict'),fs=require('node:fs');
const routes=fs.readFileSync('public/routes.js','utf8');
const {specs,runRoute}=Function(routes+';return {specs:routes,runRoute}')();
const rooms=fs.readFileSync('worker/rooms.ts','utf8');
const distances=JSON.parse(rooms.match(/const distance = (\[[\s\S]*?\])/)[1]);
assert.deepEqual(distances,specs.map(r=>Math.round(r.km*1000)));
assert.deepEqual(specs.slice(-6).map(r=>r.id),['kol-howrah','kol-north','kol-newtown','kol-south','kol-vip','kol-saltlake']);
for(const r of specs.slice(-6)) {
  assert.equal(r.city,'Kolkata');
  const f=runRoute(r.i,false),b=runRoute(r.i,false,null,true);
  assert.equal(f.length,b.length);assert.equal(f.stops[0],b.stops.at(-1));
}
const traffic=fs.readFileSync('public/traffic.js','utf8');
const dest=Function(traffic+';return busDestination')();
assert.equal(dest({id:'kol-howrah'},0),'PARK STREET');
assert.equal(dest({id:'kol-howrah',reverse:true},0),'HOWRAH');
assert.equal(dest({id:'east'},0),'500C  SILK BOARD');
assert.ok(fs.statSync('public/art/kolkata-city.webp').size>1000);
console.log('PASS Kolkata: new routes/reverse drives, server distances, city bus destinations and cityscape');
