'use strict';
// Local D1 only. Run with node scripts/social49.cjs from the Site checkout.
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
 const advance=({room,token})=>({op:'advance',room,token});
 const create={op:'create',track:13,size:4,format:'knockout',car:0,hour:10,reverse:false,rain:false,contact:true};
 await post({...create,size:3},400);
 await post({...create,format:'final'},400);
 const host=await post(create),grid=[host];
 assert.equal(host.contact,0);
 for(let i=1;i<4;i++)grid.push(await post({op:'join',room:host.room}));
 for(const [i,p] of grid.entries())await post({...ready(p),alias:'Racer '+i,car:i});
 await post(advance(host),409);
 now+=25000;
 // Second racer wins pair 1 on adjusted time. Pair 2 tie goes to lower starting slot.
 const hit=await post({...ready(host),z:host.metres,done:true,penalty:8,damage:44,reds:1,busHit:true});
 assert.equal(hit.self.busHit,true);assert.equal(hit.self.reds,1);
 now+=1000;
 for(const p of grid.slice(1))await post({...ready(p),z:p.metres,done:true});
 await post(vote(host),409);
 await post({...advance(host),token:'a'+'0'.repeat(32)},409);
 const [out,a,b,out2]=await Promise.all(grid.map(p=>post(advance(p))));
 for(const x of [out,a,b,out2]){
   assert.equal(x.room,out.room);assert.equal(x.format,'final');
   assert.deepEqual(x.players.map(p=>p.car),[1,2]);
 }
 assert.equal(out.me,-1);assert.equal(out2.token,undefined);assert.equal(out.self,null);
 assert.equal(a.me,0);assert.equal(b.me,1);assert.notEqual(a.token,grid[1].token);
 assert.equal((await post(advance(grid[1]))).token,a.token);
 await post({op:'join',room:out.room},409);
 await post({...ready(host),room:out.room},404);
 await post({...ready(a),alias:'Racer 1',car:7});
 assert.ok((await post(advance(grid[1]))).self.ready);
 const start=await post({...ready(b),alias:'Racer 2'});
 assert.equal(start.start,now+6000);assert.equal(start.players[0].car,7);
 now+=23000;
 await post({...ready(a),z:a.metres,done:true});
 now+=500;
 const end=await post({...ready(b),z:b.metres,done:true});
 await post(vote(b),409);
 const bots=await post(create);
 await post({op:'fill',room:bots.room,token:bots.token});
 await post(ready(bots));now+=24000;await post({...ready(bots),z:bots.metres,done:true});
 now+=50000;
 const botFinal=await post(advance(bots));assert.equal(botFinal.players[1].alias,'Pace bot 3');assert.ok(botFinal.players[1].ready);
 assert.equal((await post(ready(botFinal))).start,now+6000);
 const read=file=>fs.readFileSync(path.join(root,'public',file+'.js'),'utf8');
 const cache={},storage={get:(k,d)=>structuredClone(cache[k]??d),set:(k,v)=>cache[k]=structuredClone(v)};
 const location=new URL(origin),window={addEventListener(){}};
 const client=Function('location','window','storage',`
   const cars=Array.from({length:15},(_,i)=>({name:'Car '+i})),routes=Array.from({length:27},()=>({name:'Lake',city:'Kolkata'}));
   const raceTime=s=>s.toFixed(2);
 `+read('duel').replace('return {create,action,boot,lastButton,','return {bracket,summaryText,rememberBoard,rivalries,')+';return duel')(location,window,storage);
 const session={d:end,complete:true};
 client.rememberBoard(session);
 assert.match(client.bracket(end),/Champion · Racer 1/);
 const summary=client.summaryText(session.board);
 assert.match(summary,/Knockout champion · Racer 1/);assert.match(summary,/Photo finish/);
 assert.ok(!summary.includes(end.token)&&!summary.includes(end.room));
 assert.match(client.rivalries([session.board]),/0 W · 1 L/);
 const league=Function('location','window','storage',`
   let panel='league';const document={hidden:true},sheet=()=>{},btn=()=>'',icon=()=>'',setTimeout=()=>0,$=()=>null;
 `+read('leagues').replace('return {open,action,finish,result,boot,close}','return {switchGroup,groups,read,shortcuts}')+';return officeLeague')(location,window,storage);
 const one={title:'Office',name:'Driver',invite:'a'.repeat(32),token:'1'.repeat(32),pending:[{week:1,stage:0,cs:5000}]};
 const two={...one,title:'Friends',invite:'b'.repeat(32),token:'2'.repeat(32),pending:[]};
 storage.set('officeLeague1',one);league.switchGroup(null);
 assert.equal(league.read(),null);assert.equal(league.groups().length,1);
 storage.set('officeLeague1',two);league.switchGroup(league.groups()[0]);
 assert.equal(league.read().token,one.token);assert.equal(league.read().pending[0].cs,5000);
 assert.equal(league.groups()[0].token,two.token);assert.equal(league.groups()[0].pending.length,0);
 assert.ok(!league.shortcuts().includes(two.token));
 console.log('PASS knockout pairs, ties, penalties, final permissions, spectators, bots, results, local rivalries and independent group shortcuts')
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose());
