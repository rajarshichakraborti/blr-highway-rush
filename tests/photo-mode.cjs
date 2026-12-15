'use strict';
// Pause controls and JPEG compositing without granting filesystem or network access.
const fs=require('node:fs'),assert=require('node:assert/strict');
const harness=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0]
 .replace("'missions','game'","'missions','rewind','photo','game'")
 .replace('get state(){return g}', 'drivePhoto,get state(){return g}')
 .replace('function drawFrame(){}',`
 const world=document.querySelector('#world'),W=920,H=760,innerWidth=W,innerHeight=H;
 function drawFrame(g){document.redraws++;document.pose=g.dist}
 const ramp=()=>null;
 function makeTile(w,h,paint){
   const frames=[];
   paint({drawImage(s){frames.push(s)},fillRect(){},fillText(){}});
   return {toBlob(callback,type){document.frames=frames;document.type=type;callback(new Blob(['demo']))}}
 }`);
const createBrowser=new Function('require',harness+';return createBrowser')(require);
for(const enhanced of [false,true]){
 const b=createBrowser(),{a,document,el}=b;
 document.body=el('body');document.redraws=0;
 const world=el('#world');world.dataset.renderer=enhanced?'webgl2':'classic';
 const create=document.createElement;
 document.createElement=kind=>Object.assign(create(),{querySelector:el,querySelectorAll:()=>[],click(){document.name=this.download}});
 a.prefs.opponent='solo';a.setup(3,2,0,1,'light');b.startLine();b.key('KeyW');b.wait(3200);
 const state=()=>[a.state.time,a.state.v,a.state.dist,a.state.hits,a.state.charge,a.prefs.view];
 const baseline=state();
 a.command('photo');assert.ok(!a.drivePhoto.active());
 a.command('pause');assert.match(el('#modalInner').innerHTML,/Photo mode/);a.command('photo');
 const d=el('#photoStudio');assert.ok(a.state.photo.frames>18);
 assert.ok(d.open&&a.drivePhoto.active());assert.equal(a.state.photo.gl,enhanced);
 b.key('KeyP');b.key('KeyW');b.wait(2000);assert.equal(a.mode,'paused');
 const click=data=>d.emit('click',{stopPropagation(){},target:{closest:()=>({dataset:data,hasAttribute:k=>k==='data-angle'?!!data.angle:!!data.seat})}});
 if(enhanced){
   click({angle:'90'});assert.equal(a.state.photo.yaw,90);
   d.emit('pointerdown',{pointerId:99,clientX:20,clientY:40});
   d.emit('pointermove',{pointerId:99,clientX:80,clientY:50});b.tick(33);
   assert.ok(a.state.photo.yaw<90&&a.state.photo.yaw>0)
 }else{
   click({seat:'inside'});assert.ok(a.state.photo.cockpit)
 }
 d.emit('input',{target:{value:'140'}});b.wait(60);assert.equal(a.state.photo.zoom,1.4);
 d.emit('input',{target:{id:'reviewLens',value:'0'}});b.wait(50);
 assert.ok(document.pose<baseline[2]);assert.ok(el('#momentText').textContent.includes('−'));
 click({photo:'save'});assert.ok(document.name.endsWith('-'+Math.round(document.pose)+'m.jpg'));
 click({photo:'replay'});b.wait(520);assert.ok(document.pose<baseline[2]);
 click({photo:'replay'});const frozen=document.pose;b.wait(520);assert.equal(document.pose,frozen);
 click({photo:'replay'});b.wait(6000);assert.equal(document.pose,baseline[2]);assert.equal(el('#momentText').textContent,'Now');
 click({photo:'save'});assert.match(document.name,/^BLR-Rush-.*\.jpg$/);
 assert.equal(document.type,'image/jpeg');assert.equal(document.frames.length,enhanced?3:1);
 assert.equal(document.frames.at(-1),world);
 d.emit('cancel');assert.ok(!d.open&&!a.drivePhoto.active());assert.equal(a.panel,'pause');
 assert.equal(world.style.transform,'');assert.deepEqual(state(),baseline);
 a.command('resume');b.key('KeyW');b.wait(900);assert.ok(a.state.dist>baseline[2]);
 a.command('pause');a.state.multi={};a.command('photo');assert.ok(!a.drivePhoto.active());
}
console.log('PASS photo mode, pause, orbit, both cameras, zoom, JPEG layer selection, resume and multiplayer exclusion');
