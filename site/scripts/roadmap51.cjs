'use strict';
// Run with node scripts/roadmap51.cjs. Exercise the public modules without
// a browser, external services, a wall clock dependency or a real save.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=name=>fs.readFileSync(path.join(__dirname,'../public',name+'.js'),'utf8');
const day=86400000,monday=Date.parse('2026-12-21T00:00:00+05:30');
const cities=['Bengaluru','Kolkata','Delhi'];
const passportKey='rush-passport-1',walletKey='careerV1';
function game(at=monday-1){
  const clock={at},values={},blocked=new Set(),ui={},prefs={rain:false,view:'chase'};
  class Clock extends Date {static now(){return clock.at}}
  const storage={
    get:(k,d)=>structuredClone(values[k]??d),
    set:(k,v)=>{if(!blocked.has(k))values[k]=structuredClone(v)}
  };
  const sheet=(title,html)=>Object.assign(ui,{title,html});
  const pane={width:320,height:90,hidden:true,getContext:()=>({})};
  const drawCockpit=()=>{};
  const frames=[];
  drawCockpit.rearPane=(_,w,h,r)=>frames.push([w,h,r.time]);
  const api=Function('Date','storage','sheet','prefs','drawCockpit','pane',`
    'use strict';
    let panel='',mode='home',ci=0,ri=0;
    const $=s=>s==='#rearGlass'?pane:null;
    const showCar=i=>ci=i,showRoute=()=>{},dismiss=()=>{},message=()=>{};
    const btn=(cmd,label)=>'<button data-cmd="'+cmd+'">'+label+'</button>';
    const formatDistance=n=>n+' m',fetch=()=>{throw Error('Unexpected network request')};
    ${['data','career','city-cup','driver','passport50','boards','mirror47'].map(src).join('\n;\n')}
    return {cars,career,cityCup,driverProfile,passport:cityPassport,picks:localPicks,mirror:chaseMirror,
      panel:()=>panel,selected:()=>cars[ci],mode:v=>{mode=v}};
  `)(Clock,storage,sheet,prefs,drawCockpit,pane);
  return {...api,prefs,clock,values,storage,blocked,ui,pane,frames}
}
function drive(k,week,patch={}){
  return {route:{city:cities[k],length:5000},dist:5000,time:160,passes:10,peak:142.6,hits:0,reds:0,
    night:true,wetness:.8,daily:{cup:true,k,week},...patch}
}
function passportTests(){
  const g=game(),p=g.passport,initial=p.read(),k=initial.day%3;
  assert.equal(initial.week,0);
  assert.equal(initial.week,g.cityCup.weekAt());
  for(const patch of [{dist:4999},{time:0},{dist:NaN},{route:{city:'Unknown',length:5000}}])
    p.finish(drive(k,0,patch));
  assert.deepEqual(p.read(),initial);
  const run=drive(k,0);
  g.driverProfile.finish(run);
  const paid=p.read();
  assert.equal(paid.done,7);
  assert.equal(paid.goals,3);
  assert.equal(paid.rep,13);
  assert.equal(paid.bits,1<<k);
  assert.equal(paid.plate,'bronze');
  assert.match(run.passportNotice,/\+13 reputation/);
  assert.deepEqual(paid.stats[k],{city:cities[k],drives:1,passes:10,clean:1,km:5000,peak:143});
  g.driverProfile.finish(run);p.finish(run);
  assert.deepEqual(p.read(),paid,'same drive cannot pay twice');
  p.finish(drive(k,0));
  assert.equal(p.read().rep,14,'a second clean run earns one point only');
  assert.equal(p.read().bits,paid.bits);
  for(let i=1;i<3;i++)p.finish(drive((k+i)%3,0,{reds:1}));
  const complete=p.read();
  assert.equal(complete.rep,26);
  assert.equal(complete.cups,1);
  assert.equal(complete.plate,'silver');
  assert.equal(complete.bits,7);
  p.finish(drive(k,0,{hits:1}));
  assert.equal(p.read().rep,26,'repeat stage must not earn another cup');
  p.action('passport');p.action('vanity-gold');
  assert.equal(p.read().plate,'silver');
  p.action('vanity-factory');
  assert.equal(p.read().plate,'factory');
  assert.equal(p.perk(),2,'changing cosmetics must not revoke earned discounts');
  const before=p.read();
  g.clock.at++;
  const after=p.read();
  assert.equal(after.day,before.day+1);
  assert.equal(after.week,1);
  assert.equal(after.week,g.cityCup.weekAt());
  assert.deepEqual(after,{...before,day:before.day+1,week:1,bits:0,done:0});
  p.finish(run);
  assert.deepEqual(p.read(),after,'old drive remains paid after midnight');
  p.finish(drive(0,0));
  assert.equal(p.read().bits,0,'previous week stage must not count toward this cup');
  p.finish(drive(1,1));
  const firstDay=p.read();
  g.clock.at+=day;
  assert.deepEqual(p.read(),{...firstDay,day:firstDay.day+1,done:0},'Tuesday retains Monday progress on cup');
  // Four goal types against three cities repeat over a 12-day period.
  const rotation=game(monday),rp=rotation.passport;
  for(let i=0;i<12;i++){
    rotation.clock.at=monday+i*day;
    const {day:d,week:w,rep}=rp.read();
    const city=d%3;
    const miss=drive((city+1)%3,w,{route:{city:cities[(city+1)%3],length:1000},
      dist:1000,hits:1,passes:0,wetness:0,night:false,daily:null});
    rp.finish(miss);
    assert.equal(rp.read().done,0,'wrong city and missing goals');
    assert.equal(rp.read().rep,rep);
    rp.finish(drive(city,w));
    assert.equal(rp.read().done,7);
    assert.equal(rp.read().goals,3*(i+1));
  }
  assert.equal(rp.read().plate,'gold');
  const offline=game();
  offline.blocked.add(passportKey);
  offline.passport.finish(drive(k,0));
  offline.passport.open();
  assert.equal(offline.passport.read().rep,13);
  assert.match(offline.ui.html,/This tab only/);
  assert.equal(offline.values[passportKey],undefined);
  console.log('PASS passport, driver hook, daily and weekly IST resets, duplicate payment prevention, plate perks, in-tab storage fallback')
}
function marketTests(){
  const g=game(),c=g.career;
  const starters=['a4','compass','octavia'];
  assert.deepEqual(c.read().owned,starters);
  const initial=c.offers();
  assert.deepEqual(c.offers(),initial);
  g.values[passportKey]={rep:60};
  const discounted=c.offers();
  for(const [i,o] of discounted.entries()){
    assert.equal(o.perk,3);assert.equal(o.pct,initial[i].pct+3);
    assert.equal(o.ask,Math.round(c.price(o.c)*(100-o.pct)/100));
  }
  const seen=new Set();
  for(let i=0;i<30;i++){
    const stock=c.offers(initial[0].day+i);
    assert.equal(stock.length,4);assert.equal(new Set(stock.map(o=>o.c.id)).size,4);
    for(const {c:car,ask} of stock){
      assert.ok(!starters.includes(car.id));seen.add(car.id);
      assert.ok(ask>Math.floor(c.price(car)*.65)&&ask<c.price(car),'no trade-in arbitrage');
    }
  }
  assert.equal(seen.size,g.cars.length-starters.length);
  const wallet=(cash,owned=[])=>{g.values[walletKey]={cash,owned,jobs:{test:1},upgrades:{a4:{tyres:1}}}};
  const open=offer=>{c.action('market');c.action('offer-'+offer.c.id);assert.equal(g.panel(),'marketReview')};
  const buy=()=>c.action('marketBuy');
  const unchanged=()=>{const d=c.read();buy();assert.deepEqual(c.read(),d)};
  wallet(100000);unchanged();
  c.action('market');c.action('offer-unlisted');unchanged();
  open(discounted[0]);g.clock.at++;unchanged();
  assert.match(g.ui.html,/offers changed/i);
  assert.notEqual(c.offers()[0].c.id,discounted[0].c.id);
  open(c.offers()[0]);g.values[passportKey]={rep:0};unchanged();
  assert.match(g.ui.html,/offers changed/i);
  const o=c.offers()[0],id=o.c.id;
  wallet(o.ask-1);open(o);assert.doesNotMatch(g.ui.html,/data-cmd="marketBuy"/);unchanged();
  wallet(o.ask);open(o);wallet(10);unchanged();
  wallet(o.ask);open(o);wallet(o.ask,[id]);unchanged();
  wallet(o.ask);open(o);g.blocked.add(walletKey);unchanged();
  assert.match(g.ui.html,/Saving is unavailable/);assert.ok(!c.owns(o.c));
  g.blocked.clear();open(o);g.mode('drive');unchanged();g.mode('home');
  open(o);buy();
  assert.equal(g.panel(),'careerBought');
  assert.equal(g.selected().id,id);
  assert.equal(c.read().cash,0);
  assert.deepEqual(c.read().owned,[...starters,id]);
  assert.deepEqual(c.read().jobs,{test:1});
  assert.deepEqual(c.read().upgrades,{a4:{tyres:1}});
  unchanged();c.action('market');c.action('offer-'+id);unchanged();
  assert.equal(g.panel(),'market');
  console.log('PASS market rotation, price tiers, trade-ins, expired quotes, changed balance and ownership, blocked writes and double taps')
}
function bannerTests(){
  assert.match(src('welcome'),/localPicks[.]banner[(][)]/);
  assert.match(src('food'),/cmd==='foodPosts'/);
  assert.match(src('food'),/localPicks[.]trail[(]/);
  const g=game(),banner=g.picks.banner();
  assert.match(banner,/data-cmd="foodPosts"/);
  assert.doesNotMatch(banner,/<(?:script|iframe|a)\b/);
  const stops=[{name:'Past',dish:'Past dish',z:50},{name:'Cafe & Co',dish:'<Coffee>',z:170}];
  const trail=g.picks.trail(stops,100);
  const posts=[
    ['sahilk','2123304003312422922','More good ramen in Bangalore — Jsan opened on Sunday.','Jsan · ramen'],
    ['lightroastguy','2028041143431364879','Ordered the same, do try fraction 9 coffee roasters too','Fraction 9 · coffee']
  ];
  const cards=[...trail.matchAll(/<a\b([^>]*)>(.*?)<\/a>/g)];
  assert.equal(cards.length,2);
  for(const [i,[handle,id,text,food]] of posts.entries()){
    const [,attrs,content]=cards[i];
    assert.equal(attrs.match(/href="([^"]+)"/)[1],'https://x.com/'+handle+'/status/'+id);
    assert.match(attrs,/target="_blank"/);assert.match(attrs,/rel="noopener noreferrer"/);
    for(const part of ['@'+handle,text]){
      assert.ok(banner.includes(part));assert.ok(content.includes(part))
    }
    assert.ok(content.includes(food))
  }
  assert.match(trail,/Cafe &amp; Co/);assert.match(trail,/&lt;Coffee&gt; · 70 m/);
  assert.doesNotMatch(trail,/Past dish/);assert.doesNotMatch(g.picks.trail(stops,171),/Up ahead/);
  console.log('PASS exact banner authors, excerpts, safe X permalinks and next food recommendation')
}
function mirrorTests(){
  const g=game(),m=g.mirror,r={time:0,dist:100,traffic:[]};
  m.hud(r);assert.ok(g.pane.hidden);
  for(const item of [{z:25},{z:102},{z:90,hidden:true},{z:99,opposing:true},{z:90,ghost:true},{z:92,finishTime:1}])
    assert.equal(m.interested({...r,traffic:[item]}),false);
  assert.equal(m.interested({...r,extraRivals:[{z:78}]}),true);
  r.time=1;r.traffic=[{z:75}];m.hud(r);
  assert.deepEqual(g.frames,[[320,90,1]]);assert.ok(!g.pane.hidden);
  r.time+=.02;m.hud(r);assert.equal(g.frames.length,1);
  r.traffic=[];r.time=2;m.hud(r);assert.ok(!g.pane.hidden);
  r.time=2.5;m.hud(r);assert.ok(g.pane.hidden);
  r.time=3;r.indicator=1;m.hud(r);assert.ok(!g.pane.hidden);
  m.set('off');m.hud(r);assert.ok(g.pane.hidden);
  m.cycle();assert.equal(g.values.mirror47,'auto');
  r.indicator=0;m.set('on');m.hud(r);assert.ok(!g.pane.hidden);
  for(const key of ['photo','arcade']){r[key]=true;m.hud(r);assert.ok(g.pane.hidden);r[key]=false}
  g.prefs.view='cockpit';m.hud(r);assert.ok(g.pane.hidden);
  m.set('bogus');assert.equal(g.values.mirror47,'on');
  // Run the real compact cockpit projection on a recording 2D context.
  const colors=[];
  let depth=0;
  class Path2D { moveTo(){} arcTo(){} closePath(){} }
  const ctx={
    save(){depth++},restore(){depth--},translate(){},scale(){},clip(){},stroke(){},beginPath(){},
    arc(){},lineTo(){},moveTo(){},fillRect(){},createLinearGradient(){return {addColorStop(){}}},
    fill(){colors.push(this.fillStyle)}
  };
  const cockpit=Function('Path2D',src('cockpit')+';return drawCockpit')(Path2D);
  const view={route:{lanes:3},x:0,time:1,dist:100,indicator:1,
    traffic:[{z:100,x:-3.6},{z:90,x:1,type:'bus'}],
    rival:{z:93,x:0,rival:true,colour:'#112244'},
    extraRivals:[{z:115,x:0,rival:true,colour:'#224488'}]};
  cockpit.rearPane(ctx,320,90,view);
  assert.equal(depth,0);
  assert.ok(colors.includes('#112244'),'trailing rival is visible');
  assert.ok(!colors.includes('#224488'),'do not reveal a rival in front');
  assert.ok(colors.includes('#ffb233'),'side-by-side blind spot');
  assert.ok(colors.includes('#a8ff4a'),'clear side with turn signal');
  // Both scripts share classic-script scope in the browser.
  new vm.Script(src('render')+'\n;\n'+src('mirror47'));
  console.log('PASS rear mirror proximity, signaling, refresh cadence, view exclusions and renderer scope')
}
passportTests();marketTests();bannerTests();mirrorTests();
