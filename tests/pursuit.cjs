// node tests/pursuit.cjs [public directory]
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8');
const source=['data','pursuit'].map(read).join('\n;\n');
const actual=read('game').split('function impact(')[1].split('\n}')[0];
let g,contacts,warnings,notes,touch=false,pulses=0;
const viewport={matchMedia:q=>({matches:q==='(pointer: coarse)'&&touch})};
const feedback={pulse:kind=>{assert.equal(kind,'impact');pulses++}};
const {pursuit,widths}=Function('window','rushFeel','driver','contact','message','rowdyToot','sound',source+
  '\nfunction impact('+actual.replace('{','{const g=driver();contact();')+'\n}\nreturn {pursuit,widths}')(
    viewport,feedback,()=>g,()=>contacts.push(g.time),(text)=>{if(text.includes('cutting'))warnings.push(g.time)},()=>notes++,{tick(){}});
function build(speed=120,lanes=3,flags={}){
  contacts=[];warnings=[];notes=0;pulses=0;
  return g={route:{lanes,length:6800,i:lanes},car:{width:1.83},v:speed,x:lanes===2?-1.825:0,vx:0,
    dist:500,time:0,hits:0,inv:0,traffic:[],trafficFlow:{time:0},...flags}
}
function update(dt,braking=false){
  g.time+=dt;g.dist+=g.v*dt/3.6;g.inv=Math.max(0,g.inv-dt);
  g.brake=braking;
  const old=[g.x,g.dist,g.v],p=g.pursuit,last=p?.z,x=p?.x;
  pursuit.tick(g,dt);
  assert.equal(g.x,old[0]);assert.equal(g.dist,old[1]);assert.ok(g.v<=old[2]);
  if(p&&Number.isFinite(last)){
    assert.ok(p.z>=last&&p.z-last<=dt*110+.0001,'chaser jumped');
    assert.ok(Math.abs(p.x-x)<=5.4*dt+.00001);
    assert.ok(Math.abs(p.x)<=(g.route.lanes-1)*1.825+.0001);
  }
}
for(const flag of ['daily','mission','multi','jam']){
  const peer={x:-1.8,z:800,v:95,ghost:true};
  assert.equal(pursuit.start(build(100,2,{[flag]:true,rival:peer})),true);
  for(let i=0;i<700;i++)update(.01);
  assert.ok(g.hits>0,flag);
  assert.deepEqual(peer,{x:-1.8,z:800,v:95,ghost:true});
}
assert.equal(pursuit.start(build(100,2,{dist:6800})),false);
assert.equal(pursuit.start(build(100,2,{dist:6760})),true);
assert.ok(g.pursuit.z>g.dist&&g.pursuit.z<g.route.length);
assert.equal(pursuit.start(build(100,2,{dist:6725})),true);
for(const hz of [30,60,120])for(const lanes of [2,3])for(const speed of [35,65,120,220]){
  touch=lanes===2;
  build(speed,lanes);
  assert.ok(pursuit.start(g));const p=g.pursuit;
  assert.equal(p.left,22);assert.ok(widths[p.type]&&p.z-g.dist>=45&&p.z-g.dist<=70);
  assert.equal(pursuit.start(g),false);
  const out=[];pursuit.items(g,0,p.z-1,out);assert.equal(out.length,0);
  pursuit.items(g,0,p.z+1,out);assert.equal(out[0],p);
  const snap=JSON.stringify(p);pursuit.tick(g,0);assert.equal(JSON.stringify(p),snap);
  for(let i=0;i<22*hz;i++){
    g.v=Math.min(speed,g.v+15/hz);
    assert.ok(g.pursuit);update(1/hz);
  }
  assert.equal(g.pursuit,null);assert.equal(g.hits,contacts.length);
  assert.ok(g.hits>=2&&g.hits<=6,'bounded repeat hits');
  assert.equal(warnings.length,p.attempts);assert.equal(notes,p.attempts);
  for(let i=0;i<contacts.length;i++){
    assert.ok(contacts[i]-warnings[i]>.5);
    if(i)assert.ok(contacts[i]-contacts[i-1]>=2.25);
  }
  assert.equal(pulses,touch?g.hits:0);
  assert.equal(p.hits,g.hits)
}
for(const response of ['steer','brake','inv','hazard','rival','person','repair'])for(const v of [65,120,220]){
  build(v);pursuit.start(g);const p=g.pursuit;
  for(let i=0;i<1000&&p.phase!=='cut';i++)update(.01);
  assert.equal(p.phase,'cut');
  for(let i=0;i<300;i++){
    if(response==='steer')g.x+=Math.max(-.047,Math.min(.047,-p.home-g.x));
    if(response==='brake')g.v=Math.max(0,g.v-.46);
    if(response==='inv')g.inv=1;
    if(response==='hazard')g.works=[{start:p.z+4,end:p.z+55}];
    if(response==='rival')g.rival={x:p.target,z:p.z+1};
    if(response==='person')g.streetUsers=[{x:p.target,z:p.z+1}];
    if(response==='repair')g.service={duration:1};
    update(.01,response==='brake');
  }
  assert.equal(g.hits,0,response+' '+v);
}
build(100,2,{traffic:[{x:1.825,z:554}]});
pursuit.start(g);assert.ok(Math.abs(g.pursuit.x-1.825)>2.5||Math.abs(g.pursuit.z-554)>9);
build(100,2,{works:[{start:500,end:590}]});
pursuit.start(g);assert.equal(g.pursuit.phase,'waiting');
const blocked=[];pursuit.items(g,0,900,blocked);assert.equal(blocked.length,0);
g.works=[];update(.01);assert.equal(g.pursuit.phase,'approach');
build(0);pursuit.start(g);for(let i=0;i<2200;i++)update(.01);assert.equal(g.hits,0);assert.equal(g.pursuit,null);
console.log('PASS repeated SUV pursuit, both lanes, touch feedback and 3 rates, rendered range, cooldown, pause, evasions, traffic, crossing, works, repair, invulnerability and expiry');
