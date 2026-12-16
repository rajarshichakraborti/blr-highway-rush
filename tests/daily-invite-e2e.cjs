'use strict';
// In-memory browser doubles. No outbound traffic, clipboard, or persistent writes.
// Run node daily-invite-e2e.cjs [public directory]. Uses the game entrypoint order.
const fs=require('node:fs'),assert=require('node:assert/strict');
const origin='https://game.test/blr-highway-rush/';
const raw=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0];
const env=raw.replace("'missions','game'", "'missions','ghost','daily','game'")
 .replace('lastPassed,recordKey', 'commute,ghostTape,selectedRoute,lastPassed,recordKey')
 .replace('navigator={onLine:false}', 'navigator=env.navigator,history=env.history,matchMedia=env.matchMedia')
 .replace('store=new Map(),hour=10','store=new Map(),hour=10,options={}')
 .replace('new Date(2026,11,15,0,5,0,0).getTime()', 'Date.UTC(2026,11,15+(options.day||0),0,5,0,0)')
 .replace("new URL('https://game.test/')","new URL(options.url||'"+origin+"')")
 .replace(' const a=load(env);',` const shared={};
 env.navigator={onLine:false,clipboard:{writeText:async s=>{shared.text=s}}};
 if(options.mobile)env.navigator.share=async data=>{shared.native=data};
 env.matchMedia=()=>({matches:!!options.mobile});
 env.history={replaceState(_,__,v){window.location=new URL(v,window.location.href)}};
 const a=load(env);`)
 .replace('return {a,el,window,document,key,pointer','return {shared,a,el,window,document,key,pointer');
const {createBrowser}=new Function('require',env+';return {createBrowser}')(require);
const controller=fs.readFileSync(__dirname+'/daily-pilot.cjs','utf8');
const pilot=new Function('assert',`
 const debug=false;
 return function drive(b,pace=190,boost=true,reaction=80,ignoreSignal=false){
 const a=b.a,g=a.state,rain=a.prefs.rain,job=g.route.id;
 `+controller.slice(controller.indexOf(' let lane='),controller.indexOf(' // Regular solo finish')).replace('if(light&&light.z','if(!ignoreSignal&&light&&light.z').replace('b.tick(reaction);',`
 b.tick(reaction);
 if(g.rival){
   const pos=a.ghostTape.pose(g.tape,g.time);
   assert.ok(Math.abs(g.rival.z-pos.z)<1e-5&&Math.abs(g.rival.x-pos.x)<1e-5);
   assert.equal(g.rival.finishTime,g.time+1e-9>=g.tape.time?g.tape.time:0);
   const ghostPct=parseFloat(b.el('#rivalMark').style.left);
   assert.ok(Math.abs(ghostPct-g.rival.z/g.route.length*100)<1e-5)
 }
 assert.equal(b.el('#clock').textContent,a.raceTime(g.time+g.hits*3+g.reds*5));
 `)+`return g}`)(assert);
const key=i=>new Date(Date.UTC(2026,11,15+i)).toISOString().slice(0,10);
const html=b=>b.el('#modalInner').innerHTML;
const act=(b,cmd)=>b.select({cmd});
const snapshot=b=>JSON.stringify([b.a.car,b.a.route,b.a.mapIndex(),b.a.prefs,b.a.selectedRoute().length]);
const score=g=>Math.round((Math.round(g.time*1000)/1000+g.hits*3+g.reds*5)*100)/100;
const view=b=>{const g=b.a.state;return [g.route.id,g.route.from,g.route.to,g.route.length,g.car.id,g.stats.map.i,b.a.gameHour(),b.a.prefs.rain,b.a.prefs.density,JSON.stringify(g.traffic.map(t=>[t.type,t.z,t.x])),JSON.stringify(g.lights)]};
const runs=[],issues=[];
function verify(name,fn){try{fn()}catch(e){issues.push(name);console.error('FAIL',name,e.message,e.stack.split('\n').filter(x=>x.includes('daily-invite-e2e')).slice(0,2))}}
function run(i){
 const date=key(i);
 const b=createBrowser(new Map(),10,{day:i}),a=b.a;assert.equal(a.mode,'home');assert.equal(a.panel,'daily');
 assert.match(html(b),/Daily challenge/);assert.match(html(b),/Hold ↑/);
 const before=snapshot(b);
 act(b,'dailyCopy');assert.equal(b.shared.text,origin+'?daily='+date);
 act(b,'goDaily');b.startLine();const g=a.state;
 const d=a.commute.calendar(date);assert.equal(g.daily.key,date);assert.equal(g.daily.target,d.goal);assert.equal(g.daily.label,'Daily target');
 assert.equal(g.tape,null);assert.equal(g.rival,null);assert.equal(g.route.length,d.route.length);
 assert.equal(g.stats.map.i,d.map);assert.equal(a.car,d.car);assert.equal(a.gameHour(),d.hour);assert.equal(a.prefs.rain,d.rain);
 assert.equal(a.prefs.density,'normal');assert.equal(a.prefs.drive,1);assert.equal(a.prefs.opponent,'solo');
 const setup=view(b);b.key('KeyM');b.key('KeyM',false);assert.equal(a.prefs.drive,1);
 act(b,'settings');assert.equal(a.mode,'paused');a.changePref('density','empty');assert.equal(a.prefs.density,'normal');act(b,'close');
 assert.equal(a.mode,'drive');pilot(b);const s=score(g);
 const won=html(b).includes('You did it!');
 assert.equal(won,s<d.goal);assert.match(html(b),/New personal best/);
 const saved=a.storage.get('daily-'+date);assert.equal(saved.total,s);assert.ok(saved.code.length>0);
 act(b,'dailyCopy');const url=b.shared.text,u=new URL(url);
 assert.equal(u.pathname,'/blr-highway-rush/');assert.equal(u.searchParams.get('daily'),date);
 assert.equal(u.searchParams.get('beat'),String(Math.round(s*100)));assert.equal(u.hash,'#ghost='+saved.code);
 assert.equal(url,a.commute.invite());
 act(b,'dailySend');assert.equal(b.shared.text,url);
 const tape=a.ghostTape.decode(saved.code,g.route.length);assert.equal(tape.hits,g.hits);assert.equal(tape.reds,g.reds);
 assert.ok(Math.abs(tape.time-g.time)<.00051);assert.ok(Math.abs(tape.total-s)<.00501);
 const f=createBrowser(new Map(),2,{day:i+8,mobile:true,url}),af=f.a;assert.equal(af.panel,'daily');
 assert.match(html(f),/A friend challenged you/);assert.match(html(f),/Hold Accelerator/);
 act(f,'dailyCopy');assert.equal(f.shared.text,url);
 act(f,'goDaily');f.startLine();assert.deepEqual(view(f),setup);
 assert.ok(af.state.rival.ghost);assert.ok(af.state.daily.friend);
 assert.equal(af.state.daily.target,s);assert.deepEqual(af.state.tape,tape);
 pilot(f);
 assert.match(html(f),/Dead heat/);assert.equal(score(af.state),s);
 act(f,'dailySend');assert.equal(f.shared.native.url,url);
 act(f,'start');f.startLine();assert.deepEqual(view(f),setup);
 assert.equal(af.state.rival.z,0);assert.equal(af.state.hits+af.state.reds+af.state.time+af.state.dist,0);
 f.key('KeyW');f.wait(2700);assert.ok(af.state.rival.z>0);act(f,'pause');const pos=af.state.rival.z;f.wait(1800);assert.equal(af.state.rival.z,pos);
 act(f,'resume');f.wait(120);assert.ok(af.state.rival.z>pos);act(f,'pause');act(f,'quit');
 assert.equal(af.mode,'home');assert.equal(f.window.location.href,origin);
 act(b,'quit');assert.equal(a.mode,'home');assert.equal(a.state,null);
 verify('garage restore '+date,()=>assert.equal(snapshot(b),before));
 act(b,'daily');assert.match(html(b),/Race your best run/);act(b,'goDaily');b.startLine();assert.deepEqual(a.state.tape,tape);
 act(b,'pause');act(b,'quit');
 const reload=createBrowser(b.store,10,{day:i});assert.equal(reload.a.panel,'');
 const invalid=createBrowser(new Map(),10,{day:12,url:url.slice(0,-1)+'!' });
 assert.match(html(invalid),/Beat your friend’s time/);act(invalid,'goDaily');assert.equal(invalid.a.state.daily.target,s);assert.equal(invalid.a.state.tape,null);
 const fallback=createBrowser(new Map(),10,{day:i,url:origin+'?daily='+date+'&beat=NaN#ghost=oops'});
 act(fallback,'goDaily');assert.equal(fallback.a.state.daily.target,d.goal);assert.equal(fallback.a.state.rival,null);
 runs.push({date,route:g.route.id,hits:g.hits,reds:g.reds,goal:d.goal,score:s,length:url.length});console.log('PASS',runs.at(-1));
}
for(let i=0;i<7;i++)verify('drive '+key(i),()=>run(i));
verify('invalid calendar, injection and oversized fragment',()=>{
 for(const date of ['2026-02-29','bad','2026-10-40','%3Cscript%3Ealert(1)%3C%2Fscript%3E']){
  const b=createBrowser(new Map(),10,{day:2,url:origin+'?daily='+date+'&beat=90000000#ghost='+'A'.repeat(100001)});
  assert.doesNotMatch(html(b),/alert\(1\)/);act(b,'goDaily');assert.equal(b.a.state.daily.key,key(2));assert.equal(b.a.state.rival,null)
 }
});
verify('alternate settings restore and retained saved preferences',()=>{
 const storedPrefs={drive:2,density:'live',opponent:'pro',rain:1,light:'night',tuner:'wolf',longDrive:true,section:{route:3,from:2,to:4},hour:16,autoGas:1,view:'cockpit',job:null};
 const store=new Map([['blrhr1-prefs',JSON.stringify(storedPrefs)],['blrhr1-car','8'],['blrhr1-stage','2'],['blrhr1-route','3']]);
 const b=createBrowser(store,10,{day:4}),before=snapshot(b);
 // Older saved drives gain weather fields on boot. The chosen hour and
 // rain must stay manual, and the temporary challenge may not overwrite them.
 const migrated={...storedPrefs,weatherMode:'manual',clockZone:'IST'};
 assert.deepEqual(JSON.parse(b.store.get('blrhr1-prefs')),migrated);
 act(b,'goDaily');b.startLine();b.key('KeyC');b.key('KeyC',false);
 assert.equal(b.a.prefs.view,'cockpit');act(b,'pause');act(b,'quit');
 assert.deepEqual(JSON.parse(b.store.get('blrhr1-prefs')),migrated);
 assert.deepEqual(JSON.parse(snapshot(b)),JSON.parse(before))
});
verify('full drive with real contact and red light, then faster and slower friends',()=>{
 const b=createBrowser(new Map(),10,{day:4}),a=b.a;act(b,'goDaily');b.startLine();const g=a.state;
 b.key('ArrowUp');b.key('ArrowRight');b.wait(9000);b.key('ArrowRight',false);b.key('ArrowUp',false);
 pilot(b,80,true,80,true);assert.ok(g.hits>0&&g.reds>0);
 assert.match(html(b),/Missed by/);act(b,'dailyCopy');const url=b.shared.text;
 const u=new URL(url),tape=a.ghostTape.decode(u.hash.slice(7),g.route.length);
 assert.equal(tape.hits,g.hits);assert.equal(tape.reds,g.reds);assert.equal(tape.total,tape.time+3*g.hits+5*g.reds);
 assert.equal(Number(u.searchParams.get('beat')),Math.round(tape.total*100));
 const f=createBrowser(new Map(),10,{day:0,url});act(f,'goDaily');f.startLine();pilot(f);
 assert.match(html(f),/You beat your friend/);act(f,'dailyCopy');const fast=f.shared.text;
 const slow=createBrowser(new Map(),10,{day:1,url:fast});act(slow,'goDaily');slow.startLine();pilot(slow,72,false,120);
 assert.match(html(slow),/Missed by/);assert.ok(slow.a.state.rival.finishTime>0);
 console.log('PASS penalty run',g.hits,g.reds,tape.time,tape.total,'fast friend',score(f.a.state),'slower friend',score(slow.a.state))
});
console.log('Integrated drives',runs.length,'Failures',issues.length,issues);
if(issues.length)process.exitCode=1;
