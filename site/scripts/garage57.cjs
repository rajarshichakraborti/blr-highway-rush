'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync('public/'+name+'.js','utf8');
const ctx={now:Date.parse('2026-12-19T08:00:00+05:30'),plate:{value:''},data:{},blocked:false};
class Clock extends Date{static now(){return ctx.now}}
const app=Function('ctx','Date',`
  'use strict';
  const storage={get:(k,v)=>structuredClone(ctx.data[k]??v),set:(k,v)=>{if(!ctx.blocked)ctx.data[k]=structuredClone(v)}};
  let mode='home',ci=0,panel='',ri=0,tune=0,dealerPref=false;
  const prefs={},showCar=i=>ci=(i+cars.length)%cars.length,showRoute=()=>{},dismiss=()=>panel='';
  const $=id=>id==='#plate57'?ctx.plate:null,$$=()=>[],sheet=(title,html)=>Object.assign(ctx,{title,html});
  const btn=(cmd,label)=>'<button data-cmd="'+cmd+'">'+label+'</button>';
  const collisionDamage={repair:g=>g.damage.total};
  ${['data','tuning','career','garage57','service'].map(src).join('\n;\n')}
  return {cars,career,garage57,repairService,cmd:cmd=>garage57.action(cmd)||career.action(cmd),
    setup:(extra={})=>{const run={car:cars[ci],stats:specs(cars[ci],mapIndex()),...extra};garage57.setup(run);return run},
    mode:v=>mode=v,select:showCar,panel:()=>panel}
`)(ctx,Clock);
const {cars,career,garage57:g,cmd}=app;
function has(needle){assert.ok(ctx.html.includes(needle),needle)}
cmd('garage57');has('Fictional registration');
cmd('g57-paint-4');cmd('g57-stripe-1');cmd('g57-rims-3');
ctx.plate.value='wb02au1234';cmd('g57-plate');
assert.deepEqual(g.look('a4'),{paint:0xbc202b,stripe:0xeceff6,rims:0x282a33,voice:0,plate:'WB 02 AU 1234'});
ctx.plate.value='<svg onload="bad">';cmd('g57-plate');assert.ok(!ctx.html.includes('onload'));assert.equal(g.look(cars[0]).plate,'WB 02 AU 1234');
assert.equal(g.look('q7').paint,null);
cmd('g57-build');cmd('g57-map-5');has('Stage 2');cmd('g57-voice-1');cmd('g57-crew-1');cmd('g57-filter-a4');
assert.equal(career.read().cash,1050);cmd('g57-filter-a4');assert.equal(career.read().cash,1050);
const run=app.setup({mission:{}}),solo=app.setup();
assert.equal(run.kit57.voice,1);assert.ok(run.stats.accel>solo.stats.accel);assert.equal(run.kit57.crew.rate,.75);
g.setup(run);assert.equal(run.stats.accel,solo.stats.accel*1.025);
for(const tag of ['multi','daily','tharRun']){
 const drive=app.setup({mission:{},[tag]:true});assert.equal(drive.stats.accel,solo.stats.accel);assert.equal(drive.kit57.crew,undefined)
}
Object.assign(run,{route:{length:4000},dist:0,damage:{total:40}});app.repairService.setup(run);
run.dist=run.service.stations[0]-15;run.service.queued=true;app.repairService.step(run,.1);
assert.ok(run.service.duration>5);app.repairService.step(run,run.service.duration);
assert.equal(run.service.paid,510);assert.equal(career.read().cash,540);
cmd('g57-ask-15');has('wants three different Story jobs');
cmd('g57-ask-10');const negotiated=app.setup({mission:{}});assert.ok(Math.abs(negotiated.kit57.crew.rate-.675)<1e-6);assert.ok(negotiated.kit57.crew.time>run.kit57.crew.time);
cmd('g57-meet');const weekend=g.programme();assert.ok(weekend.weekend);
const finish='g57-answer-'+weekend.week+'-'+weekend.target;
cmd(finish);cmd(finish);assert.equal(career.read().cash,1540);
ctx.now+=3*86400000;const week=g.programme();assert.ok(!week.weekend);
cmd('g57-answer-'+week.week+'-'+week.target);assert.equal(career.read().cash,1540);
ctx.data.careerV1.cash=200000;
const pick=()=>{const o=career.offers()[0];cmd('market');cmd('offer-'+o.c.id);const deal=ctx.html.match(/data-cmd="(g57-deal-[^"]+)"/)[1];cmd(deal);return o};
pick();ctx.now+=86400000;cmd('g57-bid-1');assert.equal(app.panel(),'market');assert.equal(career.read().cash,200000);
let o=pick();cmd('g57-bid-2');ctx.blocked=true;cmd('g57-buy');assert.equal(career.read().cash,200000);assert.ok(!career.owns(o.c));ctx.blocked=false;
o=pick();cmd('g57-bid-2');cmd('g57-buy');cmd('g57-buy');
const paid=200000-career.read().cash;assert.ok(paid<o.ask&&paid>career.price(o.c)*.65);assert.ok(career.owns(o.c));
app.mode('drive');g.q7();assert.equal(app.panel(),'careerBought');app.mode('home');
g.q7();has('₹16.4 lakh');cmd('g57-bid-0');has('exceeds');cmd('g57-bid-2');has('₹14.9 lakh');cmd('g57-buy');assert.ok(career.read().owned.includes('q7old'));
assert.equal(g.look('a4').plate,'WB 02 AU 1234');
console.log('PASS per-car paint, safe plates, maps, intake, exhaust, repair quotes, timed fairness, weekend reward, inspection, offer expiry, negotiation and Q7 deal');
