'use strict';
// Local D1 only. Run with node scripts/crew59.cjs from the Site checkout.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {Miniflare}=require('miniflare');
const root=path.join(__dirname,'..'), origin='https://rajarshichakraborti.github.io';
const code=require('esbuild').buildSync({entryPoints:[path.join(root,'worker/rooms.ts')],bundle:true,write:false,format:'cjs',
  define:{'import.meta.env.DEV':'false','Date.now':'clock'}}).outputFiles[0].text;
let now=1797323900000;
const rooms=Function('clock','module',code+';return module.exports.rooms')(()=>now,{});
const mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response('ready')}}",
  d1Databases:['DB'],compatibilityDate:'2026-05-15'});
async function test(){
 const DB=await mf.getD1Database('DB'),dir=path.join(root,'drizzle');
 for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.sql')).sort()){
   for(const stmt of fs.readFileSync(path.join(dir,file),'utf8').split('--> statement-breakpoint')){
     if(stmt.trim())await DB.prepare(stmt.trim()).run()
   }
 }
 async function post(data,status=200){
   const req=new Request('https://ring-rush-india.raj-chakraborti.chatgpt.site/api/room',{
    method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)
   });
   const res=await rooms(req,{DB});
   const body=await res.json();
   assert.equal(res.status,status,body.error);
   return body
 }
 const vote=({room,token})=>({op:'rematch',room,token});
 const ready=({room,token})=>({op:'sync',ready:true,room,token});
 const create={op:'create',track:13,size:12,format:'individual',car:0,hour:10,reverse:false,rain:true,contact:true};
 for(const size of [1,13,5.5])await post({...create,size},400);
 for(const format of ['team','knockout','final'])await post({...create,format},400);
 const host=await post(create),join={op:'join',room:host.room};
 const grid=[host,...await Promise.all(Array.from({length:11},()=>post(join)))].sort((a,b)=>a.me-b.me);
 assert.deepEqual(grid.map(p=>p.me),[0,1,2,3,4,5,6,7,8,9,10,11]);await post(join,409);
 for(const p of grid){
   await post({...ready(p),token:((p.me+1)%12===0?'a':String.fromCharCode(98+p.me))+p.token.slice(1)},404);
   const d=await post({...ready(p),alias:'Pilot '+p.me,car:p.me,paint:0x101010+p.me,stripe:p.me===11?0x1000000:0xbbddff,plate:'private'});
   assert.equal(d.start,p.me===11?now+6000:0)
 }
 const watch=await post({op:'watch',room:host.room});
 assert.equal(watch.players.length,12);assert.equal(watch.players[11].stripe,null);
 const raw=JSON.stringify(watch);
 assert.ok(!/private|_key|pass|token|[0-9a-f]{64}/.test(raw));
 for(const [i,p] of watch.players.entries()){assert.equal(p.car,i);assert.equal(p.paint,0x101010+i);assert.equal(p.alias,'Pilot '+i)}
 now+=10000;
 await post({...ready(grid[11]),z:90,x:1,v:100,car:0,paint:0x000000});
 const hit=await post({...ready(grid[6]),z:92,x:1.2,v:45});
 assert.ok(hit.self.impact>0&&hit.self.impact===hit.players[11].impact);assert.equal(hit.players[11].paint,0x10101b);
 await post({...ready(grid[2]),z:130,x:1,v:80});
 const mix=await post({...ready(grid[5]),z:131,x:1,v:120});assert.equal(mix.self.impact,now);assert.equal(mix.players[2].impact,now);
 await post(vote(grid[5]),409);now+=30000;
 for(const p of grid){now+=125;await post({...ready(p),z:host.metres,done:true})}
 const again=await Promise.all(grid.map(p=>post(vote(p))));
 for(const [i,p] of again.entries()){
   assert.equal(p.me,i);assert.equal(p.self.car,i);assert.equal(p.self.paint,0x101010+i);
   assert.equal(p.room,again[0].room);assert.deepEqual(p.series,[12,11,10,9,8,7,6,5,4,3,2,1]);
   assert.notEqual(p.token,grid[i].token);await post({...ready(grid[i]),room:p.room},404)
 }
 for(const p of again)await post(ready(p));
 const quit=await post({op:'leave',room:again[11].room,token:again[11].token});assert.ok(quit.left&&quit.players[11].left);
 for(const size of [5,6,7,8,9,10,11,12]){
   const h=await post({...create,size});const fill=await post({op:'fill',room:h.room,token:h.token});
   assert.equal(fill.players.filter(p=>p?.bot).length,size-1);await post({op:'join',room:h.room},409);
   assert.ok((await post(ready(h))).start)
 }
 console.log('PASS 5–12 seats, private credentials, concurrent joins and rematches, liveries, paired contact, spectators and bots')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose());
// Verify the actual link path and a fresh driver's race against that tape.
// A detached DOM is sufficient for progress labels and replay controls.
function replayChecks(){
 const code=['data','routes','tuning','ghost','daily','crew59'].map(n=>fs.readFileSync('public/'+n+'.js','utf8')).join('\n;\n');
 const store={},location=new URL('https://example.com/?play=crew'),els={};
 const app=Function('store','location','els',code+`
 let g=null,ci=4,ri=8,tune=1,mode='home',panel='',dealerPref=0;
 const window={location,matchMedia:()=>({matches:true})},sound={init(){}},history={replaceState(){}};
 const storage={get:(k,d)=>structuredClone(store[k]??d),set:(k,v)=>store[k]=structuredClone(v)};
 const $=sel=>els[sel]??={},btn=(c,s)=>c+s,icon=()=>'',sheet=(title,html)=>els.sheet={title,html};
 const drawRouteMap=()=>{},prefs={rain:0,hour:10};
 function start(){
  mode='drive';panel='';
  g={route:runRoute(ri,false,prefs.section,prefs.reverse),dist:0,x:0,v:0,time:0,hits:0,reds:0};
  commute.bind(g)
 }
 function jobClock(){return g.time+g.hits*3+g.reds*5}
 function finish(){
   Object.assign(g,{time:g.tape.time,dist:g.route.length});ghostTape.record(g);mode='done';commute.finish(g)
 }
 return {crew59,ghostTape,routes,runRoute,finish,garage:()=>[ci,ri,tune,prefs.reverse],state:()=>g}
 `)(store,location,els);
 const {crew59,ghostTape,routes,runRoute}=app;
 let code59='';
 for(const r of routes){
   const route=runRoute(r.i,false,null,true);
   const time=route.length/29.5;
   const g={route,time:0,x:-3.64,dist:0,hits:1,reds:0,v:0,multi:true};
   const d={track:r.i,self:{car:13},hour:20,rain:true,reverse:true};
   ghostTape.record(g);
   Object.assign(g,{time:time*.5,dist:route.length/2,x:3.65,v:120});ghostTape.record(g);
   Object.assign(g,{time,dist:route.length,v:105});
   code59=crew59.capture(g,d);assert.ok(code59&&code59.length<=1222);
   const replay=ghostTape.decodeCrew(code59);
   assert.equal(replay.tape.frames.at(-1).z,route.length);assert.equal(replay.car,13);assert.equal(replay.route.reverse,true);
   assert.ok(Math.abs(ghostTape.pose(replay.tape,time*.5).z-route.length*.5)<.5);
   assert.equal(ghostTape.decodeCrew(code59.slice(0,-1)+'?'),null)
 }
 const board={setup:{track:26,car:13},results:[{name:'Guest',me:true,seconds:121.45}],token:'private'};
 crew59.save(board,code59);assert.equal(store.crew59v1.records.length,1);
 assert.ok(!JSON.stringify(store.crew59v1).includes('private')&&!JSON.stringify(store.crew59v1).includes('Guest'));
 assert.deepEqual(store.crew59Tapes,[code59]);
 crew59.open();assert.match(els.sheet.html,/crewLap0/);
 location.hash='lap='+code59;crew59.boot();assert.match(els.sheet.html,/Race this ghost/);
 assert.equal(crew59.action('crewGo'),true);assert.deepEqual(app.garage(),[13,26,0,true]);
 assert.ok(app.state().daily.crew&&app.state().tape);app.finish();assert.match(els.sheet.html,/Share my ghost/);
 console.log('PASS 27 ghost routes, checksum, compact links, route replay, reverse challenge and private crew records')
}
replayChecks()
