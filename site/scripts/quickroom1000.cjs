const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=path.join(__dirname,'..');
const local=require('node:module').createRequire(path.join(root,'package.json'));
const {Miniflare}=local('miniflare');
const code=local('esbuild').buildSync({entryPoints:[path.join(root,'worker/rooms.ts')],bundle:true,write:false,format:'cjs',define:{'import.meta.env.DEV':'false','Date.now':'clock'}}).outputFiles[0].text;
let now=1797323939000;
const rooms=Function('clock','module',code+';return module.exports.rooms')(()=>now,{});
const mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response('ready')}}",d1Databases:['DB'],compatibilityDate:'2026-05-15'});
async function test(){
 const DB=await mf.getD1Database('DB'),dir=path.join(root,'drizzle');
 for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.sql')).sort()){
   for(const stmt of fs.readFileSync(path.join(dir,file),'utf8').split('--> statement-breakpoint'))if(stmt.trim())await DB.prepare(stmt.trim()).run();
 }
 async function post(user,data,status=200){
   const origin='https://game.test';
   const headers={Origin:origin,'Content-Type':'application/json'};
   if(user){headers['oai-authenticated-user-id']='user-'+user;headers['oai-authenticated-user-email']='synthetic'+user+'@test.invalid'}
   const res=await rooms(new Request(origin+'/api/room',{method:'POST',headers,body:JSON.stringify(data)}),{DB});
   const d=await res.json();assert.equal(res.status,status,user+' '+data.op+' '+d.error);
   assert.doesNotMatch(JSON.stringify(d),/user-|test\.invalid|sensitive|[a-z]_key/);return d
 }
 const match=(u,s)=>post(u,{op:'quick'},s),act=(u,d,op='sync',fields={},s=200)=>post(u,{op,room:d.room,token:d.token,...fields},s);
 const friend=await post('private',{op:'create',track:2,car:0,size:2,hour:13,rain:false,reverse:false,quick:1});
 assert.equal(friend.quick,undefined);
 await match(null,401);await post('bad',{op:'quick',room:friend.room},400);
 const a=await match('a');assert.match(a.room,/^q[0-9a-f]{32}$/);assert.ok(!a.joined);
 await match('a',409);
 for(const op of ['join','watch','fill','rematch','advance'])await act('a',a,op,{},404);
 await act('b',a,'sync',{},404);await act(null,a,'sync',{},401);
 const b=await match('b');assert.equal(a.room,b.room);assert.ok(b.joined);assert.equal(b.me,1);
 const priv=await post('friend',{op:'join',room:friend.room});assert.equal(priv.joined,true);assert.notEqual(priv.room,a.room);
 const packet={alias:'sensitive',paint:1,stripe:2,car:14,chat:4,ready:true};
 const syncA=await act('a',a,'sync',packet);assert.equal(syncA.start,0);
 const syncB=await act('b',b,'sync',packet);assert.equal(syncB.start,now+6000);
 for(const p of syncB.players){assert.equal(p.alias,'');assert.equal(p.paint,null);assert.equal(p.stripe,null);assert.equal(p.chat,0);assert.equal(p.car,a.car)}
 await act('a',{room:a.room,token:b.token},'sync',{},404);
 now+=10000;
 const race=await act('a',a,'sync',{...packet,z:230,v:200});assert.equal(race.self.z,230);
 const check=await act('b',b);assert.equal(check.other.z,230);assert.equal(check.other.chat,0);
 await act('a',a,'leave');assert.ok((await act('b',b)).left);
 console.log('PASS auth, opt-in, invite isolation, blocked spectator/fill, seat binding, forced stock car, privacy, race, leave');
 const c=await match('c');await act('c',c,'leave');const d=await match('d');assert.equal(d.joined,false);
 now+=11000;await act('d',d,'sync',{},404);
 const e=await match('e');for(let i=0;i<5;i++){now+=5000;await act('e',e)}
 now+=1500;await act('e',e,'sync',{},404);
 const users=Array.from({length:20},(_,i)=>'racer'+i);
 const all=await Promise.all(users.map(u=>match(u)));
 const ids=new Set(all.map(r=>r.room));assert.equal(ids.size,10);
 for(const id of ids){const pair=all.filter(r=>r.room===id);assert.equal(pair.length,2);assert.notEqual(pair[0].me,pair[1].me)}
 const storage=JSON.stringify((await DB.prepare("SELECT * FROM race_rooms WHERE id LIKE 'q%'").all()).results);
 assert.doesNotMatch(storage,/user-|sensitive|test\.invalid/);
 for(const d of all)assert.ok(!storage.includes(d.token));
 now+=19000;await act(users[0],all[0],'sync',{},404);
 console.log('PASS cancellation, lease, hard timeout, 20 simultaneous users paired once each, no account details in D1, abandoned paired seats expire');
 await require('./helpers/quickUI.cjs')({rooms,DB,root,time:()=>now,step:n=>now+=n});
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf.dispose());
