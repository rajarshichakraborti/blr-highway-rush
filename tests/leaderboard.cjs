// Opt-in UI checks with an in-memory server. No production scores or network.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||process.cwd();
const source=fs.readFileSync(path.join(root,'leaderboard.js'),'utf8');
const day='2026-12-15',site='https://ring-rush-india.raj-chakraborti.chatgpt.site';
function board(url=site,store=new Map){
 const nodes=new Map,requests=[],local={day,entries:[]};
 let offline=false,now=0;
 const dom=()=>({children:[],isConnected:true,hidden:false,value:'',append(...v){this.children.push(...v)},
  replaceChildren(...v){this.children=v},focus(){this.focused=true},querySelector:s=>$(s),querySelectorAll:()=>[...nodes.values()]});
 function $(k){if(!nodes.has(k))nodes.set(k,dom());return nodes.get(k)}
 const env={window:{location:new URL(url)},document:{createElement:dom},$,
  Date:class extends Date{static now(){return Date.UTC(2026,11,15,12)+now}},icon:()=>'',raceTime:t=>t.toFixed(2),
  storage:{get:k=>store.get(k),set:(k,v)=>store.set(k,v)},
  async fetch(url,opts){
   const body=opts.body?JSON.parse(opts.body):null;
   requests.push({url,body,opts});
   if(offline)throw Error();
   if(body?.remove){
    local.entries=[];delete local.best;delete local.rank;
   }else if(body?.name){
    local.entries=[{name:body.name,time:body.time}];local.best=body.time;local.rank=1
   }
   return {ok:true,json:async()=>local}
  }};
 const a=new Function(...Object.keys(env),source+';return dailyBoard')(...Object.values(env));
 return {a,$,requests,store,local,offline:()=>offline=true,advance:()=>now+=86400000,
  async submit(name){$('#rankName').value=name;$('#postTime').onsubmit({preventDefault(){}});await settle()}}
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 const b=board();assert(b.a.enabled);assert.match(b.a.markup(6666,false),/Optional/);
 b.a.mount(day,6666);assert.equal(b.requests.length,0);assert.equal(b.store.size,0);
 for(const nick of ['A','!driver','<b>', 'x'.repeat(19)])await b.submit(nick);
 assert.equal(b.requests.length,0);
 await b.submit('ರಾಜ್   12');
 assert.equal(b.requests.length,1);
 const {url,opts,body}=b.requests[0];
 assert.equal(url,'/api/leaderboard');assert.equal(opts.credentials,'omit');assert.equal(opts.method,'POST');
 assert.deepEqual(body,{name:'ರಾಜ್ 12',time:6666,day,token:body.token});assert.match(body.token,/^[0-9a-f]{32}$/);
 assert.match(b.$('#rankStatus').textContent,/#1/);assert(b.$('#postTime').hidden);assert(!b.$('#removeRank').hidden);
 const refreshed=board(site,b.store);
 Object.assign(refreshed.local,b.local);refreshed.a.mount(day,6666,true);await settle();
 assert.deepEqual(refreshed.requests[0].body,{lookup:true,day,token:body.token});
 await refreshed.$('#removeRank').onclick();
 assert.deepEqual(refreshed.requests[1].body,{remove:true,day,token:body.token});
 assert(refreshed.$('#removeRank').hidden);assert.equal(refreshed.store.get('dailyBoardSeat'),null);
 assert(!refreshed.$('#postTime').hidden);
 const p=board('https://rajarshichakraborti.github.io/blr-highway-rush/');
 p.local.entries=[{name:'<img src=x>',time:6767}];p.a.mount(day,0,true);await settle();
 assert.equal(p.requests[0].url,site+'/api/leaderboard');assert.equal(p.requests[0].opts.method,'GET');
 const label=p.$('#rankEntries').children[0].children[1];assert.equal(label.textContent,'<img src=x>');assert.equal(label.innerHTML,undefined);
 p.offline();await p.$('#viewRanks').onclick();assert.match(p.$('#rankStatus').textContent,/still race/);
 p.advance();await p.submit('Raj');assert.equal(p.requests.length,2);assert(p.$('#postTime').hidden);
 const fork=board('https://other.example/');assert(!fork.a.enabled);fork.a.mount(day,5555,true);assert.equal(fork.requests.length,0);
 console.log('PASS private finish, explicit nickname sharing, Indian scripts, validation, safe rendering, removal, page reload, both hosts, offline and midnight reset')
})().catch(e=>{console.error(e);process.exitCode=1});

// Full game entrypoint order. Confirm a replay link cannot silently submit
// the challenger's time, even when their time is faster than yours.
{
 const harness=fs.readFileSync(path.join(__dirname,'qa-city.cjs'),'utf8').split('const problems=[]')[0]
  .replace("'missions','game'", "'missions','ghost','leaderboard','daily','game'")
  .replace('const fetch=undefined','const fetch=env.fetch')
  .replace('new Date(2026,11,15,0,5,0,0).getTime()','Date.UTC(2026,11,15,0,5)')
  .replace("new URL('https://game.test/')","new URL(page)")
  .replace('const a=load(env);',`env.fetch=mockFetch;document.documentElement=node();el('#rushRanks').querySelector=el;el('#rushRanks').querySelectorAll=()=>[];const a=load(env);`);
 const requests=[];
 const init=url=>new Function('require','page','mockFetch',harness+';return createBrowser()')(require,url,async(url,params)=>{
  requests.push(params);
  return {ok:true,json:async()=>({day,entries:[]})}
 });
 const direct=init(site+'/?play=leaderboard');
 assert.equal(direct.a.panel,'leaderboard');assert.match(direct.el('#modalInner').innerHTML,/Play today/);
 direct.select({cmd:'daily'});assert.equal(direct.a.panel,'daily');
 assert.match(direct.el('#modalInner').innerHTML,/data-cmd="leaderboard"/);
 direct.select({cmd:'leaderboard'});assert.equal(direct.a.panel,'leaderboard');
 assert.match(direct.el('#modalInner').innerHTML,/data-cmd="goDaily"/);
 direct.select({cmd:'goDaily'});direct.startLine();
 const g=direct.a.state;g.time=56;g.hits=2;g.reds=1;g.dist=g.route.length;
 direct.a.finish();assert.equal(direct.a.panel,'result');
 assert.match(direct.el('#modalInner').innerHTML,/Optional · Post 01:07.00/);
 assert(!requests.some(r=>r.body));assert(!direct.a.storage.get('dailyBoardSeat'));
 const other=init(site+'/?daily=2026-12-14&beat=4500');
 assert.doesNotMatch(other.el('#modalInner').innerHTML,/data-cmd="leaderboard"/);
 other.select({cmd:'goDaily'});other.startLine();other.a.state.time=58;other.a.finish();
 assert.doesNotMatch(other.el('#modalInner').innerHTML,/postTime/);
 console.log('PASS launch, challenge menu, penalty-adjusted finish, no automatic submission and old links');
}
