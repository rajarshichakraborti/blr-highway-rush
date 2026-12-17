'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
let now=1000,reduced=false,gas=false;
const nodes={};
const $=id=>nodes[id]??={classList:new Set(),hidden:true,dataset:{renderer:'webgl2'}};
$('#race').classList.remove=$('#race').classList.delete;
const film=Function('$','held','window','performance','sound',fs.readFileSync('public/startFilm.js','utf8')+'\nreturn startFilm')($,()=>gas,{matchMedia:()=>({matches:reduced})},{now:()=>now},{enabled:false});
const run={car:{id:'a4',name:'Audi A4'},route:{city:'Kolkata',name:'Salt Lake'},time:0,dist:0,wait:.72};
const active=()=>!$('#film51').hidden&&$('#race').classList.has('rolling51');
for(const flag of ['daily','multi','tharRun']){
 film.begin({...run,[flag]:true},false);assert.ok(!active());
}
reduced=true;film.begin(run,false);assert.ok(!active());
reduced=false;film.begin(run,true);assert.ok(!active());
film.begin(run,false);assert.ok(active());assert.ok(film.frame(run));assert.ok(run.photo.gl&&run.photo.yaw>100);
assert.equal($('#filmCar').textContent,'Audi A4');assert.equal($('#filmRoad').textContent,'Salt Lake');
now+=995;assert.ok(film.frame(run));assert.ok(run.photo.yaw<0);
now+=1100;assert.ok(film.frame(run));assert.equal(run.photo,undefined);
now+=600;assert.ok(!film.frame(run));assert.ok(!active());assert.deepEqual([run.time,run.dist,run.wait],[0,0,.72]);
for(const code of ['Enter','Space','Escape','KeyW','ArrowUp']){
 film.begin(run,false);film.frame(run);
 assert.equal(film.key(code),!['KeyW','ArrowUp'].includes(code));assert.ok(!active()&&!run.photo&&run.repaint)
}
$('#world').dataset.renderer='classic';film.begin(run,false);film.frame(run);
assert.equal($('#film51').dataset.still,'true');assert.ok(!run.photo);$('#filmSkip').onclick();assert.ok(!active());
film.begin(run,false);gas=true;assert.ok(!film.frame(run)&&!active());
console.log('PASS camera cuts, car and street, skip, no clock movement, resume, reduced motion, input, fallback and multiplayer exclusion');
