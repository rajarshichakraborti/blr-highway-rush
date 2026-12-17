'use strict';
// Node + isolated Miniflare D1. Never reaches deployed game or uses player data.
const fs=require('node:fs'),assert=require('node:assert/strict'),{Miniflare}=require('miniflare');
const js=require('esbuild').buildSync({entryPoints:['worker/leagues.ts'],bundle:true,write:false,format:'cjs',
 define:{'import.meta.env.DEV':'false','Date.now':'clock'}}).outputFiles[0].text;
const monday=Date.parse('2026-12-13T18:30:00Z'),week=604800000;
let now=monday;
const leagues=Function('clock','module',js+';return module.exports.leagues')(()=>now,{});
const mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response('ready')}}",d1Databases:['DB'],compatibilityDate:'2026-05-15'});
const origin='https://ring-rush-india.raj-chakraborti.chatgpt.site';
const invite='a'.repeat(32),token='b'.repeat(32),other='c'.repeat(32),token3='d'.repeat(32);
const game=['data','routes','tuning','ghost','daily','city-cup'].map(f=>fs.readFileSync('public/'+f+'.js','utf8')).join('\n;\n');
const {build}=Function(game+';return cityCup')();
async function test(){
 const DB=await mf.getD1Database('DB');
 for(const file of fs.readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()){
   for(const stmt of fs.readFileSync('drizzle/'+file,'utf8').split('--> statement-breakpoint')){
     if(stmt.trim())await DB.prepare(stmt.trim()).run()
   }
 }
 const endpoint=(body,from=origin,account)=>leagues(new Request(origin+'/api/leagues',{method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)}),{DB},account);
 async function call(op,extra={},status=200,from=origin){
   const res=await endpoint({op,invite,token,...extra},from),text=await res.text();
   assert.equal(res.status,status,text);
   assert.ok(!text.includes(token)&&!text.includes(other)&&!text.includes(invite)&&!text.includes('auth'),'secrets never returned');
   return JSON.parse(text)
 }
 const create={name:'Driver 1',title:'Friday Drivers'};
 await call('create',create,403,'https://example.test');
 await call('create',{name:'<img>',title:'Friday Drivers'},400);
 await call('create',{...create,invite:'junk'},400);
 await call('create',{...create,title:'x'.repeat(1600)},400);
 const board=await call('create',create);
 assert.equal(board.week,0);
 assert.deepEqual(board,await call('create',create));
 const raw=await DB.prepare('SELECT * FROM office_leagues').first();
 assert.ok(!JSON.stringify(raw).includes(invite)&&!JSON.stringify(raw).includes(token));
 await call('read',{token:other},403);
 await call('join',{token:other,name:'DRIVER 1'},409);
 await Promise.all([call('join',{token:other,name:'Driver 2'}),call('join',{token:token3,name:'Driver 3'})]);
 assert.equal((await call('read')).members.length,3);
 const score=(stage,cs,w=0)=>({week:w,stage,cs,hits:0,reds:0,metres:build(w)[stage].route.length});
 await call('score',score(0,1),400);
 await call('score',{...score(0,3800),hits:11},400);
 await call('score',{...score(0,4700),reds:-1},400);
 await call('score',{...score(0,4700),metres:42},400);
 await call('score',score(0,4700,1),409);
 await Promise.all([call('score',score(0,5000)),call('score',score(1,5500)),call('score',{...score(0,4000),token:other})]);
 await call('score',score(2,4300));
 await call('score',score(2,4700));
 const improved=await call('score',score(1,4900));
 assert.deepEqual(improved.members[0].weeks[0],[5000,4900,4300]);
 assert.deepEqual(improved.members.find(m=>m.name==='Driver 2').weeks[0],[4000,0,0]);
 now=monday+week;
 await call('score',score(1,4000),409);
 assert.equal((await call('read')).week,1);
 for(let w=1;w<27;w++){
   now=monday+w*week;
   for(let k=0;k<3;k++)await call('score',score(k,5100,w))
 }
 assert.equal(Object.keys((await call('read')).members[0].weeks).length,9);
 await call('leave',{token:token3});
 await call('read',{token:token3},403);
 await call('leave',{token:other});
 assert.equal((await call('read')).members.length,1);
 // An original pass migrates one old seat. The same account can open
 // its invite on a different browser. No account or pass reaches a client.
 const signed=async (op,account,pass=token,status=200)=>{
   const res=await endpoint({op,invite,token:pass,name:'Driver 1'},origin,account);
   const data=await res.text();assert.equal(res.status,status,data);
   assert.ok(!data.includes(account)&&!data.includes(pass)&&!data.includes('auth'));
   return JSON.parse(data)
 };
 const before=await signed('read','my-account');
 const after=await signed('join','my-account',other);
 assert.deepEqual(before,after);assert.equal(after.members.length,1);
 assert.ok(!JSON.stringify(await DB.prepare('SELECT * FROM office_leagues').first()).includes('my-account'));
 await signed('read','another-account',token,403);
 await call('read',{},403);
 await signed('leave','my-account');
 await call('read',{},404);
 now=monday;
 // Client through the same D1 API, with browser-only functions stubbed.
 class Clock extends Date{static now(){return now}}
 const client=fs.readFileSync('public/leagues.js','utf8');
 // Run every bracket size against the production match resolver.
 const bracket=Function('location',client.replace('return {open,action,finish,result,boot,close}','return bracket')+';return officeLeague')(new URL(origin));
 for(let size=2;size<=16;size++){
   const members=Array.from({length:size},(_,i)=>({seat:i+1,name:'Driver '+i,weeks:{0:[4600,5400,5100]}}));
   const d={members,week:0},cup={seats:members.map(m=>m.seat),week:0,final:1};
   const result=bracket(d,cup);
   assert.equal(result.winner.seat,1);assert.equal(result.rounds.at(-1).stage,1);
   assert.equal(result.rounds[0].matches.filter(m=>m.a&&m.b).length,size-result.rounds[0].matches.length);
   for(const m of members)m.weeks={};
   assert.equal(bracket(d,cup).winner,null)
 }
 const make=account=>{
  const ui={},store={},requests=[],online={},page={};let connection=true;
  const api=Function('Date','ui','store','location','window','document','fetch','page',game+';'+client+';'+`
    const storage={get:(k,d)=>structuredClone(store[k]??d),set:(k,v)=>store[k]=structuredClone(v)};
    const $=s=>ui[s]??={dataset:{}},icon=()=>'',btn=(cmd,label)=>cmd+' '+label;
    const history={replaceState(){}},welcome={show(){}};
    let panel='',mode='home';
    function dismiss(){panel=''}
    function sheet(title,html){page.title=title;page.html=html}
    return officeLeague
  `)(Clock,ui,store,new URL(origin),{addEventListener:(event,cb)=>online[event]=cb},{hidden:false},async(_,opts)=>{
    const body=JSON.parse(opts.body);requests.push(body);
    if(!connection)throw Error('offline');
    return endpoint(body,origin,account)
  },page);
  return {api,ui,store,requests,page,setOnline(v){connection=v;if(v)online.online()}}
 };
 const until=async cb=>{for(let i=0;i<100;i++){if(cb())return;await new Promise(r=>setTimeout(r,15))}throw Error('Timed out waiting for league')};
 const a=make('signed-A'),b=make('signed-B');
 try{
   a.api.open();a.ui['#leagueAlias']={value:'Joy'};a.ui['#leagueTitle']={value:'Local Drivers'};
   a.api.action('lgCreate');
   await until(()=>a.store.officeLeague1);
   const invite=a.store.officeLeague1.invite;
   b.api.boot(new URLSearchParams({league:invite}));assert.equal(b.requests.length,0);
   b.ui['#leagueAlias']={value:'Ravi'};b.ui['#leagueInvite']={value:origin+'/?league='+invite};b.api.action('lgJoin');
   await until(()=>b.store.officeLeague1);
   const req={op:'cup',invite,token:b.store.officeLeague1.token,final:1,week:0};
   assert.equal((await endpoint(req,origin,'signed-B')).status,403);
   assert.equal((await endpoint(req,origin,'signed-A')).status,409);
   assert.equal((await endpoint({...req,final:4},origin,'signed-A')).status,400);
   assert.equal((await endpoint(req)).status,401);
   a.api.action('lgRefresh');await until(()=>a.ui['#leagueCup'].innerHTML?.includes('lgPlan1'));
   a.api.action('lgPlan1');assert.match(a.ui['#leagueCup'].innerHTML,/Lock 2 drivers/);
   a.api.action('lgStart1');await until(()=>a.ui['#leagueCup'].innerHTML?.includes('Final · Kolkata'));
   const locked=await (await endpoint(req,origin,'signed-A')).json();
   assert.equal(locked.cups.length,1);
   assert.equal((await endpoint({...req,final:0},origin,'signed-A')).status,409);
   const requestCount=a.requests.length;
   const drive=(k,time,w=0)=>({daily:build(w)[k],route:build(w)[k].route,time,hits:1,reds:1});
   a.api.finish({});a.api.finish(drive(1,40,-1));assert.equal(a.requests.length,requestCount);
   a.setOnline(false);a.api.finish(drive(0,42));await until(()=>a.api.result().includes('queued'));
   a.api.finish(drive(0,44));await new Promise(r=>setTimeout(r,5));
   assert.equal(a.store.officeLeague1.pending[0].cs,5000);
   a.setOnline(true);await until(()=>!a.store.officeLeague1.pending.length);
   for(const k of [1,2]){a.api.finish(drive(k,40));await until(()=>!a.store.officeLeague1.pending.length)}
   assert.match(a.api.result(),/#1 of 2/);
   b.api.finish(drive(0,36));await until(()=>!b.store.officeLeague1.pending.length);
   assert.match(b.ui['#leagueRivals'].innerHTML,/1 W · 0 L/);
   assert.match(b.ui['#leagueCup'].innerHTML,/Provisional winner · <b>Joy/);
   assert.match(b.ui['#leagueSeason'].innerHTML,/Joy.*3.12 stages.*6 pts/);
   assert.match(b.ui['#leagueSeason'].innerHTML,/4 \/ 24 crew stages/);
   assert.ok(!a.requests.some(r=>r.code||r.tape||r.location));
   now+=week;b.api.action('lgRefresh');await until(()=>b.ui['#leagueTitles'].innerHTML?.includes('Joy'));
   assert.match(b.ui['#leagueCup'].innerHTML,/Last week’s cup · Joy/);
   now=monday+week*4;b.api.action('lgRefresh');await until(()=>b.ui['#leagueSeason'].innerHTML?.includes('Last season · Joy · 6 pts'));
   assert.match(b.ui['#leagueSeason'].innerHTML,/0 \/ 24 crew stages/);
   b.api.action('lgLeave');b.api.action('lgDelete');await until(()=>!b.store.officeLeague1)
 }finally{a.api.close();b.api.close()}
 now=monday;
 const war=async (account,op,fields={},status=200)=>{
   const res=await endpoint({op,...fields},origin,account);
   const raw=await res.text();assert.equal(res.status,status,raw);
   assert.ok(!raw.includes('account-')&&!/[a-f0-9]{64}/.test(raw));
   return JSON.parse(raw)
 };
 const entry={week:0,team:1};
 const teamOf=(d,team,ago=0)=>d.board.find(r=>r.team===team&&r.ago===ago);
 await war(undefined,'war',{account:'account-injected'},401);
 await war('account-A','warJoin',{...entry,team:3},400);
 await war('account-A','warScore',{...entry,...score(0,4700)},409);
 await war('account-A','warJoin',entry);
 await war('account-A','warJoin',{...entry,team:0},409);
 await war('account-A','warScore',{...entry,...score(0,1)},400);
 await Promise.all([0,1,2].map((k,i)=>war('account-A','warScore',{...entry,...score(k,[5500,6400,6600][i])})));
 assert.equal((await war('account-A','war')).mine.points,6);
 await Promise.all([4300,5800,5200].map(cs=>war('account-A','warScore',{...entry,...score(2,cs)})));
 const my=await war('account-A','war');
 assert.equal(my.mine.points,8);assert.equal(my.mine.delhi,4300);
 for(let i=0;i<12;i++){
   const who='account-other'+i;
   await war(who,'warJoin',entry);
   await war(who,'warScore',{...entry,...score(0,4100)})
 }
 const watcher=await war('account-watcher','war');
 assert.equal(watcher.mine,null);
 assert.equal(teamOf(watcher,1).points,41);assert.equal(teamOf(watcher,1).scorers,12);
 assert.ok(!JSON.stringify(watcher).includes('4300'));
 const racer=make('account-solo');
 try{
   racer.api.action('lgWars');await until(()=>racer.ui['#lgWars']?.innerHTML?.includes('lgWarPick0'));
   racer.api.action('lgWarPick0');racer.api.action('lgWarJoin0');
   await until(()=>racer.store.cityWars90?.team===0);
   assert.equal(racer.store.officeLeague1,undefined);
   racer.setOnline(false);
   racer.api.finish({daily:build(0)[1],route:build(0)[1].route,time:51,hits:0,reds:0});
   await until(()=>racer.api.result().includes('queued'));
   racer.setOnline(true);await until(()=>racer.api.result().includes('2/9 pts'));
   assert.ok(racer.requests.every(q=>!q.invite&&!q.token&&!q.name&&!q.route&&!q.tape));
   assert.equal(teamOf(await war('account-watcher','war'),0).points,2)
 }finally{racer.api.close()}
 now=monday+week;
 const fresh=await war('account-A','war');
 assert.equal(fresh.mine,null);assert.equal(teamOf(fresh,1,1).points,41);
 assert.equal(teamOf(fresh,1).points,0);
 await war('account-A','warScore',{...entry,...score(0,5100)},409);
 assert.equal((await war('account-A','warJoin',{week:1,team:0})).mine.team,0);
 const rawRows=await DB.prepare('SELECT * FROM city_wars').all();
 assert.ok(!JSON.stringify(rawRows).includes('account-'));
 console.log('PASS City Wars account gating, consent, private scores, atomic bests, top 12 cap, retries and IST rollover');
 console.log('PASS D1 league privacy, concurrent joins and results, 27 grids, expiry, browser consent, offline retry, account recovery, season rollover and 2–16 driver tournaments')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose())
