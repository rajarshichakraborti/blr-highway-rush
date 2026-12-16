'use strict';
// Private, in-memory room doubles only. Test the actual invitation, history,
// rematch and league-target code without contacting the live game.
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=f=>fs.readFileSync('public/'+f+'.js','utf8');
const room='a'.repeat(32),token='f'+'b'.repeat(32),origin='https://example.test/rush/';
const location=new URL(origin+'?room='+room+'#other'),requests=[],links=[],nodes={},cache={};
const window={addEventListener(){},history:{replaceState(_,__,path){location.href=new URL(path,origin).href}}};
const $=s=>nodes[s]??={dataset:{},focus(){},select(){},addEventListener(){}};
const storage={get:(k,d)=>structuredClone(cache[k]??d),set:(k,v)=>cache[k]=structuredClone(v)};
const makePlayer=(alias,car,finish,penalty=0)=>({alias,car,finish,penalty,done:!!finish,ready:true,points:0});
function race(start,time,car=0){
 const self=makePlayer('Local',car,time,2),other=makePlayer('Rival',1,52);
 return {d:{start,self,players:[self,other],track:0,car:0,format:'individual',size:2,me:0,reverse:true,rain:true,hour:17,round:1,room,token,series:[0,0]},complete:true}
}
const tape={};
function sheet(title,html){Object.assign(tape,{title,html})}
async function fetch(_,opts){
 requests.push(JSON.parse(opts.body));
 const d=race(0,0).d;d.players[1]=null;d.now=Date.now();d.joined=false;
 return {ok:true,json:async()=>d}
}
const duel=Function('location','window','storage','fetch','sheet','$','navigator',`
 let panel='online',mode='home',g=null;
 const document={addEventListener(){}};const btn=(cmd,label)=>'<button data-cmd="'+cmd+'">'+label+'</button>',icon=()=>'',setTimeout=()=>0,clearTimeout=()=>{},surfaceResult=()=>'';
 `+['data','routes','drive'].map(read).join('\n;\n')+';'+
 read('duel').replace('return {create,action,boot,lastButton,','return {parseInvite,result,rememberBoard,recent,bestTime,setupOf,create,action,boot,lastButton,')+
 ';return duel')(location,window,storage,fetch,sheet,$,{clipboard:{writeText:async s=>{links.push(s)}}});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function run(){
 for(const bad of ['',room+'!',origin+'?league='+room,'javascript:alert(1)?room='+room,'https://bad.test/?room=123'])assert.equal(duel.parseInvite(bad),'');
 assert.equal(duel.parseInvite(' '+room.toUpperCase()+' '),room);
 assert.equal(duel.parseInvite(location.href),room);
 duel.action('pasteRoom');$('#pasteRoom').value=location.href;duel.action('openInvite');
 assert.equal(requests.length,0);assert.match(tape.html,/Watch live/);
 duel.action('joinRace');await tick();
 assert.equal(location.href,origin);assert.deepEqual(requests[0],{op:'join',room});
 assert.match(tape.title,/Round 1/);assert.match(tape.html,/Share invite/);
 duel.action('copyRoom');await tick();
 assert.deepEqual(links,[origin+'?room='+room]);assert.ok(!links[0].includes(token));
 duel.leave();await tick();
 const initial=race(1001,54);
 duel.result(initial);duel.rememberBoard(initial);
 assert.equal(duel.recent().length,1);
 assert.match(tape.html,/First time on this setup/);
 assert.match(tape.html,/4.00s behind Rival/);
 duel.result(race(1002,50));
 assert.match(tape.title,/Dead heat/);
 assert.match(tape.html,/4.00s faster than your recent best/);
 assert.match(tape.html,/Rematch · Round 2/);
 assert.ok(!tape.html.includes(room)&&!tape.html.includes(token));
 const setup=duel.setupOf(initial.d);
 for(const changes of [{track:1},{car:1},{reverse:false},{hour:6},{rain:false},{contact:true},{size:3},{format:'team'}])
   assert.equal(duel.bestTime({...setup,...changes},duel.recent()),null);
 assert.equal(duel.bestTime(setup,duel.recent()),52);
 assert.ok(!JSON.stringify(cache).includes(room)&&!JSON.stringify(cache).includes(token));
 for(let i=0;i<15;i++)duel.rememberBoard(race(2000+i,51));
 assert.equal(duel.recent().length,12);
 duel.action('multiHistory');assert.match(tape.html,/Host last setup/);assert.match(tape.html,/Local · You/);
 duel.action('repeatRoom');await tick();assert.deepEqual(requests.at(-1),{op:'create',...setup});
 const office=Function('window','location','raceTime',"const icon=()=>'';"+read('leagues').replace('return {open,action,finish,result,boot,close}', 'return {ranked,standings,challenge}')+';return officeLeague')(window,location,n=>n.toFixed(2));
 const d={week:0,me:1,members:[{seat:1,name:'Local',weeks:{0:[5000,0,0]}},{seat:2,name:'Rival',weeks:{0:[4990,4600,5100]}}]};
 assert.match(office.standings(d),/lgChase1/);
 d.members[0].weeks[0]=[5000,4800,5100];
 assert.match(office.standings(d),/lgChase2/);
 d.members[0].weeks[0]=[5000,4800,4900];
 const target=office.standings(d);assert.match(target,/lgChase0/);assert.match(target,/0.10s behind/);
 d.members[0].weeks[0]=[3900,3900,3900];
 assert.doesNotMatch(office.standings(d),/lgChase/);
 console.log('PASS live room link consent, lobby, saved setup privacy, fresh invite, time comparisons, rematch and Office League chase targets')
}
run().catch(e=>{console.error(e);process.exitCode=1})
