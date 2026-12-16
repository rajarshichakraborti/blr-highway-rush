'use strict';
// Use only in-memory driving sessions. Runs even when no DOM or network is available.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const helper=path.join(__dirname,'qa-city.cjs');
const code=fs.readFileSync(helper,'utf8').split('const problems=[]')[0]
 .replace("'missions','game'", "'missions','ghost','daily','timelog','weekend','game'")
 .replace('lastPassed,recordKey','timeLog,commute,ghostTape,showStop(){command("darshini");return $("#modalInner").innerHTML},lastPassed,recordKey')
 .replace('new Date(2026,11,15,0,5,0,0).getTime()', 'Date.UTC(2026,11,15,0,5,0,0)');
const browser=new Function('require',code+';return createBrowser')(require);
const page=b=>b.el('#modalInner').innerHTML;
const act=(b,cmd)=>b.select({cmd});
const entry=b=>b.a.storage.get('driveLog',[]);
function welcome(b){
 let inserted='';
 b.a.timeLog.welcome({querySelector(s){
  if(s==='.startStage')return {insertAdjacentHTML:(dest,html)=>{assert.equal(dest,'beforeend');inserted=html}};
  return null
 }});
 return inserted
}
function play(store=new Map(),hit=1,secs=60){
 const b=browser(store);if(b.a.panel!=='daily')act(b,'daily');
 act(b,'goDaily');b.startLine();
 const g=b.a.state;
 assert.equal(g.daily.key,'2026-12-15');
 const meters=g.route.length,bump=g.route.marks[2]+110;
 for(let i=1;i<=secs*10;i++){
  const prev=g.dist;g.dist=meters*i/(secs*10);g.time=i/10;g.v=meters/secs*3.6;
  if(g.dist>=bump)g.hits=hit;
  b.a.timeLog.step(g,prev,.1);b.a.ghostTape.record(g)
 }
 b.a.finish();return b
}
const b=play();
assert.match(page(b),/Nice drive. Save your time/);
assert.match(page(b),/3 sectors/);assert.match(page(b),/11[0123] m after Madiwala/);
assert.equal(entry(b).length,0);assert.equal(b.a.storage.get('driveReminder').cs,undefined);
assert.match(page(b),/raceBest/);
act(b,'timeSave');
assert.equal(entry(b).length,1);assert.deepEqual(entry(b)[0].splits.reduce((a,n)=>a+n,0),6000);
assert.equal(entry(b)[0].cs,6300);assert(!b.a.storage.get('dailyBoardSeat'));
act(b,'raceBest');b.startLine();assert.equal(b.a.state.daily.label,'Personal best');
assert.equal(b.a.state.daily.target,63);assert(b.a.state.rival?.ghost);
assert.equal(b.a.state.hits,0);assert.equal(b.a.state.time,0);
const faster=play(b.store,0,58);
assert.match(page(faster),/5.00 s quicker/);assert.match(page(faster),/Clean drive/);
const returner=browser(b.store);assert.match(welcome(returner),/00:58.00/);act(returner,'timeLater');
assert(!welcome(returner));assert(!welcome(browser(b.store)));assert.equal(entry(returner).length,1);
const darshini=browser(b.store);
assert.match(darshini.a.showStop(),/00:58.00/);assert.match(page(darshini),/Filter coffee/);assert.equal(darshini.a.panel,'darshini');
act(darshini,'timeSave');assert.equal(entry(darshini).length,2);
assert.match(darshini.el('#darshiniHistory').innerHTML,/00:58.00/);
assert.match(darshini.el('#spotLogAsk').outerHTML,/Last saved/);
assert.equal(welcome(browser(b.store)),'');
act(darshini,'timeConfirm');assert.equal(entry(darshini).length,0);
assert.equal(darshini.a.storage.get('daily-2026-12-15').total,58);
const old=browser();old.a.storage.set('records',{'east-short-light':{time:184.321,car:'A4',tune:'Stock'}});assert.match(welcome(old),/03:04.32/);
act(old,'timeSave');assert.equal(entry(old).length,1);assert.equal(welcome(browser(old.store)),'');
const f=browser();act(f,'close');f.a.setup(0,f.a.routes.findIndex(r=>r.id==='east'),0,1,'light',false);
f.startLine();const g=f.a.state;g.time=102.123;g.reds=1;g.dist=g.route.length;f.a.finish();
assert.match(page(f),/Save your time/);act(f,'timeLater');assert.equal(entry(f).length,0);
assert.match(f.a.showStop(),/01:47.12/);act(f,'timeSave');assert.equal(entry(f)[0].cs,10712);
const m=browser();act(m,'close');m.a.setJob('pickup');m.a.start();m.startLine();
const gm=m.a.state;gm.time=72;gm.hits=1;gm.reds=1;gm.dist=gm.route.length;m.a.finish();
assert.match(page(m),/Save your time/);act(m,'timeSave');assert.equal(entry(m)[0].cs,8000);
const failed=browser();act(failed,'close');failed.a.setJob('pickup');failed.a.start();failed.startLine();
failed.a.state.time=400;failed.a.finish();assert.doesNotMatch(page(failed),/Save your time/);
const storeTester=browser();storeTester.a.storage.set('records',{'nice-short-light':{time:100,car:'Audi Q7'}});
assert.match(welcome(storeTester),/Nice drive/);
storeTester.a.storage.set=()=>{};
act(storeTester,'timeSave');assert.match(storeTester.el('#homeLogAsk').innerHTML,/Can’t save/);
const cap=browser();
cap.a.storage.set('driveLog',Array.from({length:25},(_,i)=>({ts:1700000000000-i*100000,key:'route',cs:4500+i,name:'Test '+i,car:'Audi A4'})));
assert.match(cap.a.timeLog.history(),/Earlier drives \(21\)/);assert.doesNotMatch(cap.a.timeLog.history(),/Test 24/);
const tampered=browser();
tampered.a.storage.set('driveLog',[{key:'xx',ts:1234,cs:20,name:'<img src=x>',car:'<script>'}]);
assert.doesNotMatch(tampered.a.timeLog.history(),/<img|<script/);
console.log('PASS opt-in log, 3 splits, fault location, personal ghost retry, faster run, private reminders, Darshini, dismissal, clear, old saves, normal and successful/failed missions, stored HTML escaped');
