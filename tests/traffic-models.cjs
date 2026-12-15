'use strict';
// Test the pooled traffic geometry with the same dimensions and car IDs as the game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync(path.join(process.argv[2]||'.',name+'.js'),'utf8');
const {widths,cars}=Function(src('data').split('const clamp=')[0]+';return {widths,cars}')();
const T=Function(src('three-r180')+';return THREE')();
const rs=Function('widths',src('roadcars')+';return roadCars3D')(widths);
const g={dist:0,time:0};
let checks=0;
for(const type of new Set([...Object.keys(widths),...cars.map(c=>c.id),'car','person','cycle','ebike','scooter'])){
 const o={type,speed:11,z:0,x:0},entry=rs.create(T,o,g);
 const geos=entry.root.children.map(c=>c.geometry);
 type==='person'?assert.equal(geos.length,1):assert.equal(geos.length,2,type+' 2 batches');
 entry.update(o,g,0);
 const clean=geos.map(g=>g.attributes.position.array.slice());
 checks++;
 for(const d of [{front:89,rear:70,left:60,right:12},{left:80},{rear:60},{front:50},null]){
  o.damage=d;entry.update(o,g,0);
  for(let i=0;i<geos.length;i++){
   const geo=geos[i],pos=geo.attributes.position;
   for(const attr of Object.values(geo.attributes)){
    assert.equal(attr.count,pos.count,type+' matching attributes');
    assert(attr.array.every(Number.isFinite),type+' finite');
   }
   assert(geo.index.array.every(n=>n>=0&&n<pos.count),type+' buffer index');
   if(!d)assert.deepEqual(pos.array,clean[i],type+' reset');
  }
 }
 if(['thar','cab','creta','van','bus','school'].includes(type)){
  const y=clean[0].filter((v,i)=>i%3===1);assert(Math.abs(Math.min(...y))<1e-5,type+' wheels planted');
 }
 for(let j=0;j<6;j++){g.time+=1/30;g.night=!g.night;o.brake=j%3===0;entry.update(o,g,1/30)}
}
console.log('PASS',checks,'traffic types, geometry, damage and reset, braking and tyre contact');
