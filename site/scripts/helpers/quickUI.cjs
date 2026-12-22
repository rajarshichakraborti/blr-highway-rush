const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=async function quickUI({rooms,DB,root,time,step}){
 const source=fs.readFileSync(root+'/public/duel.js','utf8');
 function racer(user){
   const ui={"#race":{classList:{remove(){}}}},storage={get:()=>assert.fail('personal local data read'),set:()=>assert.fail('private storage changed')};
   let count=0,timers=new Map(),serial=0,active=new Map(),pending=[];
   const calls=[],c={window:{addEventListener(){}},document:{hidden:false},location:new URL('https://game.test/'),
      Date:{now:time},mode:'home',panel:'online',ri:9,ci:2,tune:2,dealerPref:0,prefs:{},rushCloud:{},g:null,
      routes:Array.from({length:27},(_,i)=>({name:'Course '+i})),cars:Array.from({length:15},(_,i)=>({name:'Car '+i,id:'car'+i,width:2})),
      runRoute:i=>c.routes[i],kmLabel:d=>d+' km',AbortController,URL,$:id=>ui[id]??={},btn:(id,t)=>id+' '+t,
      storage,sound:{init(){}},rushRadio:{drive(){}},garage57:{look(){assert.fail('personal paint read')}},
      sheet(t,h){ui.title=t;ui.html=h},start(){count++;c.mode='drive'},dismiss(){},grid:{show(online){c.panel=online?'online':'grid'}},
      setTimeout(fn,ms){let k=++serial;timers.set(k,{fn,ms});return k},
      clearTimeout:k=>timers.delete(k),setInterval(fn){let k=++serial;active.set(k,fn);return k},clearInterval:k=>active.delete(k),
      fetch:async(url,init)=>{
         const data=JSON.parse(init.body);calls.push(data);assert.equal(init.credentials,'same-origin');assert.equal(url,'/api/room');
         for(const field of ['alias','paint','stripe','chat','plate','car'])assert.ok(!(field in data),field);
         const r=rooms(new Request('https://game.test/api/room',{...init,headers:{'Content-Type':'text/plain',Origin:'https://game.test','oai-authenticated-user-id':'test'+user,'oai-authenticated-user-email':'client'+user+'@test.invalid'}}),{DB});
         pending.push(r);return r
      }
   };
   vm.runInNewContext(source+'\nwindow.duel=duel;',c);
   const api=c.window.duel;
   async function idle(){await Promise.all(pending);pending=[];await new Promise(ok=>setImmediate(ok))}
   async function tick(){
     await idle();const [k,{fn}]=[...timers].sort((a,b)=>a[1].ms-b[1].ms)[0];timers.delete(k);await fn();await idle();
   }
   async function find(){
     assert.ok(api.action('quickMatch'));assert.match(ui.html,/No spectators or chat/);assert.equal(calls.length,0);
     assert.ok(api.action('findRival'));await idle();assert.match(ui.html,/Cancel search/);assert.ok(!ui.html.includes('inviteUrl'));
   }
   return {ui,api,find,tick,idle,calls,c,refresh(){for(const fn of active.values())fn()},count:()=>count,clean(){assert.equal(active.size+timers.size,0)}}
 }
 const A=racer('alpha'),B=racer('bravo');
 await A.find();await A.tick();assert.equal(A.calls.at(-1).ready,false);await B.find();await B.tick();assert.equal(B.calls.at(-1).ready,true);
 await A.tick();await A.tick();await B.tick();
 assert.equal(A.count(),1);assert.equal(B.count(),1);assert.equal(A.c.ci,B.c.ci);assert.equal(A.c.ri,B.c.ri);assert.equal(A.api.delay(),B.api.delay());assert.equal(A.api.delay(),6);
 for(const x of [A,B]){x.api.leave();await x.idle();x.clean()}
 const C=racer('cancel');await C.find();C.api.action('backLobby');await C.idle();assert.equal(C.calls.at(-1).op,'leave');C.clean();
 const D=racer('timeout');await D.find();step(27000);D.refresh();await D.idle();assert.match(D.ui.html,/Search again/);D.api.action('quickSolo');assert.equal(D.c.panel,'grid');D.clean();
 const G=racer('hide');await G.find();G.c.document.hidden=true;G.refresh();await G.idle();assert.equal(G.calls.at(-1).op,'leave');G.clean();
 console.log('PASS browser clients + D1, explicit opt-in, no local aliases/paint, 6s synchronized countdown, cancel, timeout, hidden-tab exit and timer cleanup');
};
