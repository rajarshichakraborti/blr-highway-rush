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
    if (spot.venue) {
      assert.ok(spot.local && !spot.source, label+' must not be attributed to Sahil');
      assert.equal(spot.venue.name, spot.name);
      assert.match(spot.venue.pin, /^(560|570)[0-9]{3}$/);
    } else if (/\bempire\b/i.test(spot.name)) {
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
    const communityNames = all.filter(s=>s.venue).map(s=>s.name);
    assert.deepEqual(communityNames, ({
      sapa:['SAPA Sourdough & Pastry'],
      sol55:['Still Coffee'], cooke:['Lucid Dreams Coffee'], hosur:['Lucid Dreams Coffee'],
      east:['Juno Coffee Club'], south:['Calm Coffee'], full:['Juno Coffee Club','Calm Coffee']
    })[r.id] || [], 'Wrong coffee route '+r.id);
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
const photos = [];
const ctx = {
  fillRect(){}, createLinearGradient(){return {addColorStop(){}}},
  drawImage(image){ photos.push(image.name) }
};
const mockArt = name=>({complete:true,naturalWidth:600,name});
const trail = Function('document','art',read('routes.js')+'\n;'+read('boards.js')+'\n;'+read('food.js')+'\n;return foodTrail')(
  {createElement:()=>{const words=[];return {words,getContext:()=>({...ctx,fillText:t=>words.push(t)})}}},mockArt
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
    const items=[k-1,k,k+1].flatMap(j=>trail.add(g,j,[])).filter(it=>it.restaurant===p.name);
    assert.equal(items.length,1);
    assert.ok(Math.abs(items[0].x)-items[0].w/2>g.half);
    const {words}=items[0].art;
    assert.ok(words.includes(p.name.toUpperCase()));
    assert.equal(words.some(w=>w.includes('sahilk.in')),!p.local);
    if(r.id==='sapa')assert.ok(words.includes('MYSURU   /   BAKERY'));
    else if(p.venue)assert.ok(words.includes('BENGALURU   /   COFFEE STOP'));
    if(p.venue?.turnoff)assert.ok(words.includes(p.venue.turnoff));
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

// Exercise menu actions and the actual route selection passed to race setup.
const menu = new Function(read('routes.js')+'\n;'+read('food.js')+`
 let mode='home',panel='',html='',title='',race, mapRoute,mapReverse,mapLong,mapSection;
 const prefs={},isNight=()=>false,icon=()=>'',btn=(cmd,text)=>'<button data-cmd="'+cmd+'">'+text+'</button>';
 const sheet=(t,h)=>{title=t;html=h}, $=()=>({});
 const grid={show(){race=runRoute(mapRoute,mapLong,mapSection,mapReverse)}};
 function setRoute(){}
 return {foodTrail,open:()=>foodTrail.openCoffee(),action:foodTrail.action,
  get html(){return html},get title(){return title},get race(){return race}}
`)();
const googleQueries = html=>[...html.matchAll(/href="(https:\/\/www.google.com\/maps\/search\/[^"]+)"/g)]
 .map(m=>new URL(m[1].replaceAll('&amp;','&')).searchParams.get('query'));
for (const [i,[id,name,pin]] of [
 ['sol55','Still Coffee','560008'],['cooke','Lucid Dreams Coffee','560095'],
 ['south','Calm Coffee','560041'],['east','Juno Coffee Club','560102']
].entries()){
 menu.open();
 assert.equal(menu.title,'Coffee stops');
 const queries=googleQueries(menu.html);
 assert.equal(queries.length,4);
 assert.ok(queries[i].startsWith(name+', ')&&queries[i].includes('Bengaluru, Karnataka '+pin));
 assert.ok(menu.action('cafe'+i));
 assert.equal(menu.title,'Food trail');
 assert.ok(menu.html.includes(name));
 assert.ok(googleQueries(menu.html).includes(queries[i]));
 assert.ok(menu.action('foodGo'));
 assert.equal(menu.race.id,id);
}
const hosur=routes.find(r=>r.id==='hosur');
const from=hosur.stops.indexOf('Sony World');
menu.foodTrail.open(runRoute(hosur.i,true,{route:hosur.i,from,to:from+1},true));
menu.action('coffeeList');menu.action('cafe1');menu.action('foodGo');
assert.ok(menu.race.reverse&&menu.race.longDrive&&menu.race.custom&&menu.race.id==='hosur');
menu.action('sapaFood');
assert.equal(menu.title,'Food trail');
assert.match(menu.html,/data-job="sapa"/);
assert.ok(googleQueries(menu.html).some(q=>q.includes('SAPA Sourdough & Pastry')&&q.includes('Mysuru, Karnataka 570002')));
menu.action('foodGo');assert.equal(menu.race.id,'sapa');
console.log('PASS four coffee journeys, Google Maps street addresses, Hosur reverse section and SAPA challenge entry');

// Record map geometry and marker colors on desktop, a phone and the HUD.
const wh={devicePixelRatio:2},ink=[],pins=[],paths=[],cursor=[];
function canvas(clientWidth,clientHeight,off=false){
 let points=[];
 const ctx={save(){},restore(){},resetTransform(){},scale(){},rotate(){},translate(x,y){if(!off)cursor.push([x,y])},
  beginPath(){points=[]},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},arc(x,y,r){points.push([x,y,r])},
  fill(){if(this.fillStyle==='#79efda'||this.fillStyle==='#ffc2dc')pins.push([this.fillStyle,...points[0]])},
  stroke(){if(this.strokeStyle==='#c1ff29'&&points.length>3)paths.push(points)},
  createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return this.createLinearGradient()},
  fillRect(){},drawImage(){},setLineDash(){},closePath(){},roundRect(){},strokeText(){},
  fillText(s){ink.push(s)},measureText(s){return {width:s.length*6}}
 };
 return{dataset:{},clientWidth,clientHeight,getContext:()=>ctx}
}
new Function('window','document','foodTrail',read('routes.js')+';'+read('maps.js'))(wh,{createElement:()=>canvas(0,0,true)},foodTrail);
let draws=0;
for(const r of routes)for(const reverse of [false,true])for(const long of [false,true]){
 const route=runRoute(r.i,long,null,reverse);
 for(const [w,h,mini] of [[500,266,false],[274,146,false],[120,105,true]]){
  pins.length=paths.length=cursor.length=ink.length=0;
  wh.drawRouteMap(canvas(w,h),route,.45,mini);
  assert.equal(paths.length,1);
  assert.ok(paths[0].every(([x,y])=>x>=0&&x<w&&y>=0&&y<h),r.id+' route clipped');
  assert.ok(cursor.length===1&&cursor[0].every(Number.isFinite),r.id+' missing cursor');
  const markers=mini?[]:list(route).filter(p=>p.venue);
  assert.equal(pins.length,markers.length);
  for(const [color,x,y,radius] of pins){
   assert.equal(color,r.id==='sapa'?'#ffc2dc':'#79efda');
   assert.ok(x>=radius&&x<=w-radius&&y>=radius&&y<=h-radius,r.id+' clipped venue');
  }
  if(!mini&&['airport','sapa'].includes(r.id)){
   assert.ok(ink.includes(route.stops.at(-1)),r.id+' end label missing');
   assert.ok(ink.includes(route.stops[0]),r.id+' start label missing');
  }
  draws++;
 }
}
console.log('PASS',draws,'atlas renders with route bounds, destination labels and community pins');

// A valid map pin must also have room on a built road. In particular Juno
// shares a short leg with an ORR East work zone, another shop and a gate.
const sim=Function(['data','routes','food','service','hazards','boards'].map(n=>read(n+'.js')).join('\n;')+
 '\n;return {course,foodTrail,surfacePlan,repairService}')();
let frontages=0;
for(const r of routes)for(const reverse of [false,true])for(const long of [false,true]){
 const legs=r.stops.slice(1).map((s,from)=>({route:r.i,from,to:from+1}));
 for(const section of [null,...legs]){
  const route=runRoute(r.i,long,section,reverse);
  const venues=sim.foodTrail.list(route).filter(p=>p.venue);
  if(!venues.length)continue;
  const g={route,car:{weight:1500,engine:'Petrol'},path:sim.course(route),dist:0,half:5,gates:[]};
  for(let j=1;j<route.stops.length;j++){
   const z=route.marks[j],last=j===route.stops.length-1,prev=route.marks[j-1];
   if(!last&&(route.theme==='local'||route.urban))continue;
   g.gates.push({z:last?z:prev+Math.min(57,(z-prev)*.31)});
   if(z-prev>1150)g.gates.push({z:z-260})
  }
  sim.surfacePlan(g);sim.repairService.setup(g);
  const plan=sim.foodTrail.plan(g);
  for(const spot of venues){
   assert.ok(plan.some(p=>p.i===spot.i),r.id+' lost '+spot.name+' to a blocked frontage');
   frontages++;
  }
 }
}
console.log('PASS',frontages,'community storefronts with work zones, repair stations and gates');
