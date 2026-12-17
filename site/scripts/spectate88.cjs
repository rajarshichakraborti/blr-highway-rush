// Exercise actual spectator flow against a deterministic local stream.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const location=new URL('https://local.test/'),ui={},requests=[],maps=[],frames=[],timers=new Map();
const document={hidden:false};
let timerId=0;
const room='a'.repeat(32),driver=(alias,z,v=60)=>({alias,z,v,car:0,ready:true,penalty:0,damage:0});
const frame=(now,...players)=>({room,now,start:1000,track:0,car:0,size:2,me:-1,players,metres:1000});
frames.push(frame(1200,driver('<R>',300),driver('D',100)),
 frame(4200,{...driver('<R>',320),damage:45},driver('D',400,120)),
 frame(61000,{...driver('<R>',1000),finish:58,penalty:3,done:true},{...driver('D',1000),finish:59,done:true}));
const source=fs.readFileSync('public/duel.js','utf8');
const duel=Function('location','document','ui','fetch','drawRouteMap','setTimeout','clearTimeout',`
 const routes=[{name:'Kolkata'}],cars=[{name:'Car'}],window={addEventListener(){}};
 const $=id=>ui[id]??={},runRoute=()=>routes[0],sheet=()=>{},btn=()=>'',raceTime=t=>t+'s';
 let panel='';`+source+';return duel')(location,document,ui,async(_,opts)=>{
 requests.push(JSON.parse(opts.body));return Response.json(frames.shift())
},(...args)=>maps.push(args),(fn,ms)=>{timers.set(++timerId,fn);return timerId},id=>timers.delete(id));
function tick(){const [id,fn]=timers.entries().next().value;timers.delete(id);return fn()}
async function test(){
 duel.boot(room);duel.action('watchRace');
 await new Promise(r=>setImmediate(r));
 assert.equal(maps[0][2],.3);assert.equal(maps[0][5][0].label,'2');
 assert.ok(!ui['#spectatorFocus'].innerHTML.includes('<R>'));
 ui['#spectatorSelect'].onchange({target:{value:'1'}});
 assert.equal(maps.at(-1)[2],.1);assert.match(ui['#spectatorFocus'].innerHTML,/200 m back/);
 document.hidden=true;await tick();assert.equal(requests.length,1);
 document.hidden=false;await tick();
 assert.match(ui['#spectatorEvents'].innerHTML,/takes the lead/);assert.match(ui['#spectatorEvents'].innerHTML,/45% damage/);
 assert.match(ui['#spectatorFocus'].innerHTML,/120 km\/h/);
 await tick();assert.match(ui['#spectatorInfo'].textContent,/Final standings/);
 assert.equal(timers.size,0);assert.equal(requests.length,3);
 for(const req of requests)assert.deepEqual(req,{op:'watch',room});
 ui['#spectatorSelect'].onchange({target:{value:'0'}});
 assert.match(ui['#spectatorFocus'].innerHTML,/\+2.00s/);
 duel.stopWatch();console.log('PASS read-only spectating, focus, escape, telemetry, lead changes, hidden tabs and final adjusted gap')
}
test().catch(e=>{console.error(e);process.exitCode=1})
