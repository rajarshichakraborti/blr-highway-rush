// node tests/cinematic-motion.cjs [public directory]
// Verify light/shade geometry with a canvas spy, no DOM or image decoder.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const files=['data','cinema','render'];
const src=files.map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const patches=[];
const fill={addColorStop(){}};
const c={
 save(){},restore(){},globalAlpha:1,createRadialGradient:()=>fill,createLinearGradient:()=>fill,
 translate(){},scale(){},fillRect(){},beginPath(){},moveTo(){},quadraticCurveTo(){},ellipse(){},fill(){},stroke(){},
 drawImage(m,...args){assert.ok(args.every(Number.isFinite));assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);patches.push([m,args])}
};
let created=0;
const doc={querySelector:()=>({getContext:()=>c}),createElement:()=>{created++;return {getContext:()=>({...c})}}};
const tile={},prefs={rain:0};
const cine=Function('document','prefs','tile',src+`
 let visualStyle='cinematic';
 scenery={trees:[tile]};W=1100;H=640;
 return cinema
`)(doc,prefs,tile);
const branch={z:17,x:-9,w:24,art:tile,squash:.62,lean:.4};
const g={dist:10,half:4.14,route:{reverse:false},night:false,path:{elev:[...Array(30)].fill(0)},car:{width:1.82},x:0};
const cast=cine.shadows(g,[branch],true);
assert.equal(cast.crowns.length,1);
const a={z:10,x:550,y:530,u:80,elev:0},b={z:12,x:550,y:472,u:65,elev:0};
cine.leafBand(c,g,a,b,cast.crowns);
assert.equal(c.globalAlpha,1);assert.ok(patches.length>0);
const mask=patches[0][0];
assert.ok(patches.every(([m])=>m===mask));
assert.equal(patches.reduce((sum,[,args])=>sum+args[7],0),58);
function body(){
 patches.length=0;cine.bodyShade(c,g,cast);
 assert.equal(patches.length,1);assert.equal(patches[0][0],mask);assert.equal(c.globalAlpha,1);return patches[0][1]
}
const stationary=body();
assert.deepEqual(stationary,body());
g.dist+=1;
const moving=body();
assert.equal(moving[0],stationary[0]);assert.equal(moving[1]-stationary[1],110);
g.x+=1;assert.ok(body()[0]<moving[0]);
g.path.elev[11]=4;patches.length=0;cine.bodyShade(c,g,cast);assert.equal(patches.length,0);
for(let i=0;i<120;i++)assert.equal(cine.shadows(g,[branch],true).crowns[0].mask,mask);
assert.equal(created,2);
g.night=true;assert.equal(cine.shadows(g,[branch],true).crowns,undefined);
g.night=false;prefs.rain=1;assert.equal(cine.shadows(g,[branch],true).crowns,undefined);
console.log('PASS matched body and pavement canopy texture, stationary redraw, travel and steering, flyover, rain, night and bounded texture cache');
