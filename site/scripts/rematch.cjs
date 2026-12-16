'use strict';
// Local D1 only. Run with node scripts/rematch.cjs from the Site checkout.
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
 // New office-room features: names, spectators, bots, contact and cup scoring.
 const h=await post({op:'create',track:13,size:4,format:'individual',car:0,hour:10,reverse:false,rain:false,contact:true});
 const guest=await post({op:'join',room:h.room});
 const hz=await post({...ready(h),ready:false,alias:'Raj <x>'});assert.equal(hz.self.alias,'Raj x');
 const gz=await post({...ready(guest),ready:false,alias:'Kaustubh',car:13});assert.equal(gz.self.alias,'Kaustubh');
 await post({op:'fill',room:h.room,token:guest.token},403);
 const full=await post({op:'fill',room:h.room,token:h.token});
 assert.equal(full.players.filter(p=>p?.bot).length,2);
 assert.equal(full.joined,true);
 await post({op:'join',room:h.room},409);
 const watching=await post({op:'watch',room:h.room});assert.equal(watching.me,-1);assert.equal(watching.self,null);assert.equal(watching.token,undefined);
 await post({...ready(h),alias:'Raj'});
 const started=await post({...ready(guest),alias:'Kaustubh',car:13});
 assert.equal(started.start,now+6000);
 now+=9000;
 const hp=await post({...ready(h),z:80,v:110,x:0,chat:1});
 assert.equal(hp.self.chat,1);
 const cp=await post({...ready(guest),z:82,v:60,x:0});
 assert.ok(cp.self.impact>0);assert.ok(cp.players[0].impact===cp.self.impact);
 assert.ok(cp.self.damage>0);assert.ok(cp.players[0].damage>0);
 const ct=await post({...ready(h),z:83,v:110,x:0});
 assert.equal(ct.self.impact,cp.self.impact);assert.equal(ct.self.damage,cp.players[0].damage);
 const view=await post({op:'watch',room:h.room});assert.equal(view.players[0].chat,1);assert.ok(view.players[2].z>0);
 now+=55000;
 await post({...ready(h),done:true,z:h.metres,penalty:3});
 now+=300;
 await post({...ready(guest),done:true,z:guest.metres,penalty:0});
 const next=await post(vote(h));assert.equal(next.round,2);assert.ok(next.series.every(n=>n>0));
 assert.equal(next.players.filter(p=>p?.bot).length,2);assert.equal(next.self.alias,'Raj');
 const second=await post(vote(guest));assert.equal(second.self.car,13);assert.equal(second.self.alias,'Kaustubh');
 await post({...ready(next),alias:'Raj'});assert.equal((await post({...ready(second),alias:'Kaustubh'})).start,now+6000);
 console.log('PASS named 4-seat room, host-only bot fill, read-only spectator, quick chat, paired contact cooldown, series points and rematch bots');
 for(const [size,format] of [[2,"individual"],[3,"individual"],[4,"individual"],[4,"team"]]){
   const host=await post({op:'create',track:13,size,format,car:7,hour:10,reverse:true,rain:true});
   assert.equal(host.format,format);
   const old=[host];
   while(old.length<size)old.push(await post({op:'join',room:host.room}));
   assert.equal(old.at(-1).players.length,size);await post({op:'join',room:host.room},409);
   for(let i=0;i<size;i++){
     const p=old[i],selected=[0,13,14,10][i];
     assert.equal((await post({...ready(p),ready:false,car:selected})).self.car,selected);
   }
   const choices=[0,13,14,10].slice(0,size);
   assert.deepEqual((await post({...ready(host),ready:false})).players.map(p=>p.car),choices);
   await post({...ready(host),ready:false,car:99},400);
   for(let i=0;i<size;i++)await post({...ready(old[i]),car:choices[i]});
   assert.equal((await post({...ready(host),car:8})).self.car,choices[0]);
   await post(vote(host),409);
   now+=8000;
   await post({...ready(host),damage:101},400);
   const damaged=await post({...ready(host),z:20,v:40,damage:37});
   assert.equal(damaged.self.damage,37);
   assert.equal((await post(ready(old[1]))).players[host.me].damage,37);
   assert.equal((await post({...ready(host),z:21,v:40,damage:12})).self.damage,37);
   now+=45000;
   for(const p of old)await post({...ready(p),done:true,z:p.metres,points:200,penalty:5});
   // Non-host first, then a simultaneous wave of the remaining drivers.
   const first=await post(vote(old.at(-1)));
   assert.equal(first.players.filter(p=>p.pending).length,size-1);
   assert.equal((await post(ready(first))).start,0);
   assert.ok((await post(vote(old.at(-1)))).self.ready);
   await post({op:'join',room:first.room},409);
   await post({...ready(host),room:first.room},404);
   const entrants=await Promise.all(old.slice(0,-1).map(p=>post(vote(p))));
   entrants.push(first);
   let start=0;
   for(let j=0;j<size;j++){
     const p=entrants[j];
     assert.equal(p.me,j);assert.equal(p.room,first.room);assert.equal(p.self.car,choices[j]);
     assert.notEqual(p.room,host.room);assert.notEqual(p.token,old[j].token);
     for(const k of ['track','hour','reverse','rain','car','size','format'])assert.equal(p[k],host[k]);
     for(const k of ['z','points','penalty','finish','damage'])assert.equal(p.self[k],0);
     start=(await post(ready(p))).start
   }
   assert.equal(start,now+6000);
   await post(vote(host),409);
   assert.equal((await post(ready(host))).self.penalty,5);
   assert.equal((await post(ready(first))).start,start);
   console.log('PASS',size,format,'drivers, full room, shared damage, concurrent rematch, preserved cars, format and clock')
 }
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose());
