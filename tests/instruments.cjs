// Run node tests/instruments.cjs [public directory]. No audio device or real timers.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=['data','tuning','instruments'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const load=new Function('env',`
 const {window,$,sound,performance,prefs,modal,message,hornYield,setInterval,clearInterval,setTimeout,clearTimeout}=env;
 let mode='drive',g;
 ${source}
 return {cars,transmission,specs,powertrain,horn,setGame(game){g=game},mode(value){mode=value}}
`);
function node(){
 const listeners={},classes=new Set();
 return {style:{},hidden:true,addEventListener(name,fn){(listeners[name]??=[]).push(fn)},
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
  setPointerCapture(id){this.pointer=id},
  emit(name,event={}){for(const fn of listeners[name]||[])fn({preventDefault(){},stopPropagation(){},...event})}}
}
function harness(){
 let now=0,serial=0;
 const timers=new Map(),nodes=new Map(),messages=[],voices=[],buses=[],contexts=[];
 const $=s=>{if(!nodes.has(s))nodes.set(s,node());return nodes.get(s)};
 function schedule(fn,delay,repeat=0){timers.set(++serial,{at:now+delay,fn,repeat});return serial}
 function advance(ms){
  const until=now+ms;
  for(;;){
   const [id,next]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0]||[];
   if(!next||next.at>until)break;
   now=next.at;if(next.repeat)next.at+=next.repeat;else timers.delete(id);
   next.fn()
  }
  now=until
 }
 function parameter(){
  return {events:[],setValueAtTime(v,t){this.events.push(['set',v,t])},
   linearRampToValueAtTime(v,t){this.events.push(['linear',v,t])},
   exponentialRampToValueAtTime(v,t){this.events.push(['exp',v,t])}}
 }
 class AudioContext{
  constructor(){contexts.push(this);this.destination={};this.state='suspended'}
  get currentTime(){return 2+now/1000}
  async resume(){this.state='running'}
  createGain(){const bus={gain:parameter(),connect(out){this.out=out}};buses.push(bus);return bus}
  createOscillator(){
   const osc={frequency:parameter(),connect(out){this.out=out},start(t){this.startAt=t},stop(t){this.stopAt=t}};
   voices.push(osc);return osc
  }
 }
 const env={window:Object.assign(node(),{AudioContext}),$,sound:{enabled:false},modal:{open:false},prefs:{drive:1},
   performance:{now:()=>now},setTimeout:schedule,setInterval:(fn,ms)=>schedule(fn,ms,ms),
   clearTimeout:id=>timers.delete(id),clearInterval:id=>timers.delete(id),
   message:text=>messages.push(text),attempts:0,hornYield:()=>{env.attempts++;return env.room}};
 const api=load(env),p=api.powertrain;
 function car(id='a4',saved=null,build=0){
  const car=api.cars.find(c=>c.id===id),g={car,stats:api.specs(car,build),v:0,boost:false,brake:false};
  api.setGame(g);p.setup(g,saved);return g
 }
 return {env,api,car,p,advance,voices,buses,contexts,messages,$}
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' differs from '+b);
{
 const {api,car,p,env,$}=harness();
 let shifts=0;
 for(const c of api.cars)for(const tune of [0,3]){
  env.prefs.drive=c.id==='a4'?2:1; // only S has steps on the Multitronic
  const g=car(c.id,null,tune),s=g.motorState;
  assert.equal(s.petrol,['bmw','macan','compasspetrol','rapid','city'].includes(c.id));
  assert.equal(s.gear,1);assert.ok(s.rpm>=750&&s.rpm<=950);if(c.id==='compass')assert.equal(s.rpm,950);
  assert.equal(s.gears.length-1,api.transmission[c.id][2],c.id+' gearbox differs from garage');
  near(s.gears[1],({5:c.id==='rapid'?.26:.28,6:.19,7:.17,8:.145})[api.transmission[c.id][2]]);
  for(let i=1;i<s.gears.length-1;i++){
   const at=c.top*s.gears[i]*(env.prefs.drive===2?1.065:1);
   g.v=at-.01;p.read(g);const before=s.rpm;assert.equal(s.gear,i);
   g.v=at+.01;p.read(g);assert.equal(s.gear,i+1);assert.ok(before-s.rpm>600);
   g.v=at-.01;p.read(g);assert.equal(s.gear,i+1,'no hunting near shift point');
   g.v=at*.85;p.read(g);assert.equal(s.gear,i);assert.ok(s.rpm<before);shifts++
  }
  g.v=g.stats.top+51;g.boost=true;p.read(g);
  assert.equal(s.gear,s.gears.length-1);assert.ok(s.rev<=.93&&s.rpm>=4000);assert.equal(s.rpm,Math.round(Math.min(s.change*g.v/c.top/s.gears.at(-1),(s.petrol?8000:6000)*.93)));
  assert.equal(s.rpm,Math.round(s.rev*(s.petrol?8000:6000)));
 }
 const g=car();g.v=g.stats.top*.54;
 const run=(seconds,pedal)=>{for(let n=0;n<seconds*100;n++)p.step(g,.01,pedal)};
 run(1.5,true);p.hud(g);
 const rpm=g.motorState.rpm;assert.match($('#tach').textContent,/^D · [0-9]+ RPM$/);
 assert.ok(g.motorState.cvt&&rpm>3800&&rpm<4000);
 env.prefs.drive=2;p.read(g);p.hud(g);assert.match($('#tach').textContent,/^S[0-9] ·/);assert.ok(!g.motorState.cvt&&g.motorState.rpm>rpm);
 env.prefs.drive=0;run(1.5,true);assert.ok(g.motorState.cvt&&g.motorState.rpm<rpm);
 g.boost=true;p.read(g);p.hud(g);assert.match($('#tach').textContent,/^S/);assert.ok(g.motorState.rpm>rpm);
 console.log('PASS',api.cars.length,'cars,',shifts,'shift thresholds, RPM scales, drive and boost indicators')
}
{
 const {car,p,messages,$,env}=harness();env.prefs.drive=2;
 const g=car(),s=g.motorState;
 function run(game,seconds,pedal=true){for(let n=0;n<seconds*100;n++)p.step(game,.01,pedal)}
 assert.equal(p.power(g),1);run(g,20);assert.equal(s.heat,0);
 g.v=g.stats.top*s.gears[1]*.8;run(g,5);assert.ok(s.rpm<4000);assert.equal(s.heat,0);
 g.v=g.stats.top*s.gears[1]*1.06;run(g,4.5);p.hud(g);
 assert.ok(s.rpm>=4000&&s.heat>.55&&!s.hot&&p.power(g)<1);
 assert.equal($('#powerInfo').className,'warm');assert.match($('#temperature').textContent,/Heat \d+%/);
 run(g,10);p.hud(g);assert.equal(s.heat,1);assert.ok(s.hot);near(p.power(g),.47);
 assert.equal($('#powerInfo').className,'hot');assert.equal($('#heatLine').style.width,'100.0%');
 assert.deepEqual(messages,['Engine hot · Lift off']);
 run(g,3,false);assert.ok(s.hot&&s.heat>.27&&s.heat<.4);g.brake=true;
 run(g,2);p.hud(g);assert.equal(s.heat,0);assert.ok(!s.hot);assert.equal(p.power(g),1);
 assert.equal($('#temperature').textContent,'');assert.deepEqual(messages,['Engine hot · Lift off','Power restored']);
 const saved=car('q7',{hot:true,heat:.5});assert.ok(saved.motorState.hot);
 run(saved,1);near(saved.motorState.heat,.395);
 assert.ok(!car('q7',{hot:true,heat:.25}).motorState.hot);
 assert.equal(car('q7',{hot:true,heat:Infinity}).motorState.heat,0);
 for(const key of ['daily','mission','multi']){
   const timed=car();timed[key]={};timed.v=timed.stats.top;timed.boost=true;
   run(timed,20);assert.ok(timed.motorState.rpm>=4000);assert.equal(timed.motorState.heat,0);assert.equal(p.power(timed),1)
 }
 const heat=(id,boost=false)=>{
   const test=car(id);test.v=test.stats.top+45;test.boost=boost;run(test,1.5);return test.motorState.heat
 };
 assert.ok(heat('compasspetrol')<heat('compass'));assert.ok(heat('compass',true)>heat('compass'));
 console.log('PASS engine stress, progressive power loss, cooldown, save state and challenge isolation')
}
{
 const {api,env,car,advance,voices,buses,contexts,$}=harness();
 const {horn}=api;car();env.room=true;horn.toot();
 function tones(note,expected){
  const bus=buses[note],pair=voices.slice(note*2,note*2+2);
  assert.equal(pair.length,2);assert.equal(bus.out,contexts[0].destination);
  const start=pair[0].startAt;
  assert.deepEqual(bus.gain.events.map(e=>e[0]),['set','linear','set','exp']);
  assert.ok(bus.gain.events[1][1]>.01&&bus.gain.events.at(-1)[1]<.001);
  near(bus.gain.events.at(-1)[2],start+.24);
  pair.forEach((o,i)=>{
    assert.equal(o.type,'sawtooth');assert.equal(o.out,bus);
    near(o.startAt,start);near(o.stopAt,start+.25);
    assert.deepEqual(o.frequency.events,[['set',expected[i]*.957,start],['linear',expected[i],start+.02]])
  })
 }
 tones(0,[410,510]);assert.equal(voices[0].startAt,2);assert.equal(contexts[0].state,'running');
 const reply=$('#hornReply');assert.equal(reply.textContent,'Making room');advance(209);horn.toot();
 assert.equal(voices.length,2);assert.equal(env.attempts,1);
 advance(1);env.room=false;horn.toot();assert.equal(voices.length,4);near(voices[2].startAt,2.21);
 assert.equal(reply.textContent,'Beep!');advance(320);assert.ok(reply.hidden);
 car('q7');horn.toot();tones(2,[340,425]);assert.equal(contexts.length,1);
 api.mode('paused');advance(500);horn.toot();api.mode('drive');env.modal.open=true;horn.toot();
 assert.equal(voices.length,6);
 console.log('PASS both horn chords, Web Audio routing, envelopes, 210 ms debounce, paused and modal suppression')
}
{
 const {api,env,car,advance,voices,$}=harness();car();api.horn.bind();
 const btn=$('#honk'),reply=$('#hornReply'),key=env.window;
 const down=id=>btn.emit('pointerdown',{pointerId:id});
 down(7);assert.equal(btn.pointer,7);assert.ok(btn.classList.contains('active'));advance(460);
 assert.equal(voices.length,4);down(8);btn.emit('pointerup',{pointerId:8});advance(460);
 assert.equal(voices.length,6);assert.equal(env.attempts,2);
 assert.equal(reply.textContent,'Horn beda, guru!');assert.equal(reply.className,'chat');
 btn.emit('pointercancel',{pointerId:7});assert.ok(!btn.classList.contains('active'));
 advance(300);api.horn.toot();assert.equal(reply.textContent,'Horn beda, guru!');
 advance(1149);assert.equal(reply.hidden,false);advance(1);assert.equal(reply.hidden,true);
 advance(3500);assert.equal(voices.length,8);
 for(const text of ['Bhai, bas kar!','Swalpa shaanti, maga!','Horn se udega kya?','Horn beda, guru!']){
   const n=voices.length;key.emit('keydown',{code:'KeyH',repeat:true});key.emit('keydown',{code:'KeyH',ctrlKey:true});
   assert.equal(voices.length,n);key.emit('keydown',{code:'KeyH'});advance(919);assert.equal(reply.textContent,'Beep!');
   advance(1);assert.equal(reply.textContent,text);key.emit('keyup',{code:'KeyH'});advance(3500);assert.equal(voices.length,n+6)
 }
 down(9);btn.emit('lostpointercapture',{pointerId:9});const n=voices.length;advance(2000);assert.equal(voices.length,n);
 down(10);api.horn.stop();advance(2000);assert.equal(voices.length,n+2);
 console.log('PASS touch and keyboard hold, third-honk slang, rotation, expiry, cancellation and release')
}
{
 const {api,car,env,voices,$,advance}=harness();
 delete env.window.AudioContext;
 car();api.horn.bind();
 const tap=()=>$('#honk').emit('click',{detail:0});
 tap();advance(240);tap();advance(3000);tap();
 assert.equal($('#hornReply').textContent,'Beep!');assert.equal(voices.length,0);
 console.log('PASS keyboard-generated clicks, no Web Audio fallback and 3-second burst reset')
}
