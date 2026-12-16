'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=['damage','service'].map(n=>fs.readFileSync('public/'+n+'.js','utf8')).join('\n');
const {collisionDamage:damage,repairService}=Function('clamp','message',source+'\nreturn {collisionDamage,repairService}')( (v,a,b)=>Math.min(b,Math.max(a,v)),()=>{});
const g={car:{id:'a4',engine:'TDI',weight:1600,hp:[177]},route:{length:6000},dist:0,v:0};
damage.setup(g);damage.add(g,{zone:'front',loss:45,mass:1600});
assert.ok(g.damage.total>0&&damage.power(g)<1);
const bot={};damage.vehicle(bot,'front',45,0,1600);assert.ok(bot.damage.total>0);
repairService.setup(g);assert.ok(g.service.stations.length);
const f=g.service;g.dist=f.stations[0]-29;f.last=g.dist;f.queued=true;
repairService.step(g,.05);assert.ok(f.repairing&&f.duration>2);
repairService.step(g,f.duration);assert.equal(g.damage.total,0);assert.equal(damage.power(g),1);assert.equal(repairService.power(g),1);assert.equal(repairService.limit(g),Infinity);
damage.add(g,{zone:'right',loss:55,mass:2400,kind:'kerb'});
assert.ok(g.damage.tyre>0&&g.damage.alignment>0&&damage.grip(g)<1);
damage.add(g,{zone:'front',loss:85,mass:18000});
assert.ok(repairService.tow(g));repairService.step(g,g.service.duration);
assert.equal(g.damage.total,0);assert.equal(damage.grip(g),1);
for(const extra of [{multi:true},{daily:true}]){const t={...g,...extra};repairService.setup(t);assert.equal(t.service,null)}
const clean={car:g.car,route:g.route,dist:0,v:180};
damage.setup(clean);repairService.setup(clean,{fuel:{level:0,queued:true,duration:7,repairing:false,elapsed:1}});
assert.equal(clean.service.duration,0);assert.equal(clean.service.queued,false);
for(let i=0;i<100;i++){clean.dist+=70;repairService.step(clean,.5);assert.equal(repairService.power(clean),1);assert.equal(repairService.limit(clean),Infinity)}
assert.equal('fuel' in repairService.save(clean),false);
console.log('PASS no fuel consumption, old empty fuel save ignored, unlimited clean driving');
console.log('PASS AI damage, station repair, full power restoration, ranked/online service excluded');
