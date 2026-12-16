// Each X excerpt must be attached to a building. No pause list or dashboard copy.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(process.argv[2]||'.',name),'utf8');
const seen=[],draws=[];
const c={fillRect(){},translate(){},scale(){},fillText(x){seen.push(x)},drawImage(...args){draws.push(args)}};
const facades=[{width:363,height:552},{width:456,height:410},{width:338,height:657}];
const boards=Function('document','scenery',read('boards.js')+';return cityPosts')({createElement:()=>({getContext:()=>c})},{facades});
const routes=Function(read('data.js')+';'+read('routes.js')+';return routes.map((r,i)=>runRoute(i,false,null,false))')();
const route=id=>routes.find(r=>r.id===id);
const g={route:route('cooke'),half:5,dist:49,gates:[],works:[]};
const locations=boards.inRange(g,0,g.route.length);
assert.equal(new Set(locations.map(p=>p.index)).size,24);
const buildings=[];
for(let i=0;i<Math.ceil(g.route.length/120);i++)buildings.push(...boards.add(g,i,[]));
assert.equal(buildings.length,locations.length);
for(const it of buildings)assert.ok(Math.abs(it.x)-it.w/2>g.half&&it.art.height>=820);
assert.equal(draws.length,locations.length);
assert.ok(draws.every(args=>facades.includes(args[0])));
assert.equal(seen.filter(s=>s==='@sahilk').length>=10,true);
assert.equal(seen.filter(s=>s==='@lightroastguy').length>=10,true);
for(const f of ['game.js','cockpit.js','grid.css'])assert.doesNotMatch(read(f),/cityPosts|postExcerpt|lightroastguy|sahilk/i);
g.works=[{start:15,end:160}];assert.equal(boards.add(g,0,[]).length,0);
g.works=[];g.service={stations:[61]};assert.equal(boards.add(g,0,[]).length,0);
assert.ok(boards.inRange(g,0,g.route.length).every(o=>Math.abs(o.z-61)>=55));
g.service=null;g.route=route('east');
assert.ok(boards.inRange(g,0,2000).length>0);
const tree={art:{},z:44,x:-9,w:15},parked={art:{},road:true,z:48,x:-9,w:1.3};
const roadside=boards.add(g,0,[tree,parked]);
assert.ok(!roadside.includes(tree)&&roadside.includes(parked));
console.log('PASS 24 X excerpts baked onto building facades, no pause list or dashboard copy, hazard clearance, parked cars unchanged');
const treeArt={};
const streetPosts=Function('document','scenery',read('boards.js')+';return cityPosts')({createElement:()=>({getContext:()=>c})},{facades,trees:[treeArt]});
const dg={route:route('cooke'),half:6,gates:[{z:57}],dist:0};
const canopy={art:treeArt,x:-9,w:14,z:38};
const street=streetPosts.add(dg,0,[canopy]);
assert.ok(!street.includes(canopy));
assert.equal(street.length,1);
assert.equal(street[0].banner,true);
const first=streetPosts.inRange(dg,0,120)[0];
assert.equal(first.index,0);
assert.equal(first.z,street[0].z);
assert.ok(Math.abs(first.z-dg.gates[0].z)>=16);
// This feed now belongs to urban Bengaluru. Other cities keep their own
// scenery, including trees that would otherwise obstruct a billboard.
for(const route of routes){
 const drive={...dg,route,gates:[]},eligible=route.city==='Bengaluru'&&route.theme!=='country';
 assert.equal(streetPosts.inRange(drive,0,route.length).length>0,eligible,route.id);
 if(!eligible)assert.deepEqual(streetPosts.add(drive,0,[canopy]),[canopy],route.id)
}
console.log('PASS unobstructed Bengaluru facades, gantry clearance and city-specific placement across '+routes.length+' routes');
