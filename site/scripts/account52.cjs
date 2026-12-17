'use strict';
// Run with node scripts/account52.cjs. No account, browser, D1 or network.
const A='a'.repeat(64),B='b'.repeat(64);
const row=(account=A,revision=0,data={})=>({account,revision,data});
const reply=(body,status=200)=>({ok:status===200,status,json:async()=>structuredClone(body)});
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const defer=()=>{let resolve;const promise=new Promise(done=>resolve=done);return {resolve,promise}};
const pending=id=>'hr52/'+id+'/pending';
class Element {
  constructor(tag){this.tag=tag;this.children=[];this.slots=new Map();this.hidden=false}
  setAttribute(k,v){this[k]=v}
  set innerHTML(value){this.html=value;this.children=[];this.slots.clear()}
  append(el){this.children.push(el)}
  querySelector(s){
    if(s==='button')return this.children.find(e=>e.tag==='button');
    if(!this.slots.has(s))this.slots.set(s,new Element(s));
    return this.slots.get(s)
  }
  focus(){this.focused=true}
  click(){return this.onclick({stopPropagation(){}})}
}
function local(initial={}){
  const values=new Map(Object.entries(initial).map(([k,v])=>[k,JSON.stringify(v)]));
  return {
    get length(){return values.size},key:i=>[...values.keys()][i],
    getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k),
    value:k=>JSON.parse(values.get(k)??'null')
  }
}
async function suite(){
  const [fs,path,vm,assert]=await Promise.all([
    import('node:fs'),import('node:path'),import('node:vm'),import('node:assert/strict')
  ]);
  const source=fs.readFileSync(path.join(__dirname,'../public/account52.js'),'utf8');
  async function boot(first,ls=local(),later=[]){
    const responses=[first,...later],calls=[],events={},timers=new Map(),body=new Element('body');
    const listen=(event,handler)=>events[event]=handler;
    let timer=0;
    const document={body,hidden:false,addEventListener:listen,createElement:t=>new Element(t),
      getElementById:id=>body.children.find(el=>el.id===id),querySelector:()=>null};
    const location={href:'',assign(v){this.href=v},reloads:0,reload(){this.reloads++}};
    const window={addEventListener:listen,location,top:{location}};
    const context=vm.createContext({
      document,location,window,localStorage:ls,AbortController,queueMicrotask,
      setTimeout:(fn,delay)=>{timers.set(++timer,{fn,delay});return timer},clearTimeout:id=>timers.delete(id),
      fetch:async(url,options)=>{
        calls.push({url,options,body:options.body?JSON.parse(options.body):null});
        const response=responses.shift();
        if(response instanceof Error)throw response;
        if(!response)throw Error('No mock response queued');
        return response
      }
    });
    const api=vm.runInContext(source+'\n; rushCloud',context,{filename:'account52.js'});
    await tick();
    const gate=body.children[0],scripts=()=>body.children.filter(e=>e.tag==='script');
    const button=label=>{
      const btn=gate.querySelector('div').children.find(b=>b.textContent===label);
      assert.ok(btn,label+' not offered');btn.click()
    };
    const signout=()=>{
      const e={target:{closest:s=>s==='#logout52'},stopPropagation(){},preventDefault(){this.prevented=true}};
      return {e,done:events.click(e)}
    };
    const timerAt=delay=>{
      const found=[...timers].find(([,t])=>t.delay===delay);
      assert.ok(found,'expected timer '+delay);timers.delete(found[0]);return found[1].fn()
    };
    assert.equal(calls[0].url,'/api/save');
    assert.equal(calls[0].options.credentials,'same-origin');
    assert.equal(calls[0].options.cache,'no-store');
    return {api,store:api.storage,gate,title:()=>gate.querySelector('h1').textContent,
      scripts,responses,calls,button,signout,location,events,document,timerAt,
      redirect:()=>window.top.location.href,warning:()=>document.getElementById('saveWarning52')}
  }
  for(const [first,title] of [[Error('offline'),/load your save/],[reply({},401),/Sign in again/],[reply(row('fake')),/load your save/]]){
    const g=await boot(first);
    assert.equal(g.scripts().length,0);assert.match(g.title(),title);
    g.button('Try again');assert.equal(g.location.reloads,1)
  }
  const old=local({'blrhr1-careerV1':{cash:5500},'blrhr1-officeLeague1':{token:'private'},'blrhr1-prefs':{hour:18},
    'blrhr1-driver-v1':{name:'Raj'},'blrhr1-daily-2026-12-17':{total:78}});
  const fresh=await boot(reply(row(B)),old);
  assert.equal(fresh.scripts().length,0);assert.match(fresh.title(),/guest progress/);assert.equal(fresh.calls.length,1);
  fresh.button('Start fresh');
  const same=await boot(reply(row(B)),old);
  assert.equal(same.scripts().length,1);assert.equal(same.store.get('careerV1',null),null);
  assert.equal(fresh.scripts().length,1);assert.equal(fresh.store.get('careerV1',null),null);
  assert.equal(old.value('blrhr1-careerV1').cash,5500);
  const imported=await boot(reply(row()),old,[reply({account:A,revision:1})]);
  imported.button('Import my progress');await tick();
  assert.match(imported.api.badge(),/data-state="saved"/);
  assert.match(imported.api.panel(),/Signed in/);
  assert.match(imported.api.panel(),/save automatically/);
  assert.equal(imported.calls.length,2);
  assert.deepEqual(imported.calls[1].body,row(A,0,{careerV1:{cash:5500},'driver-v1':{name:'Raj'},'daily-2026-12-17':{total:78}}));
  assert.equal(imported.calls[1].options.headers['Content-Type'],'application/json');
  assert.match(imported.scripts()[0].src,/game\.js/);assert.ok(imported.gate.hidden);
  assert.equal(old.value('hr52/imported'),true);assert.equal(old.value(pending(A)),null);
  imported.store.set('prefs',{hour:9});imported.store.set('officeLeague1',{token:'my-group'});
  imported.store.set('car',2);
  assert.match(imported.api.badge(),/data-state="saving"/);
  const other=await boot(reply(row(B)),old);
  assert.equal(other.scripts().length,1);
  for(const key of ['officeLeague1','prefs','careerV1','car'])assert.equal(other.store.get(key,null),null);
  assert.equal(other.calls.length,1);assert.equal(old.value(pending(A)).data.car,2);
  const resumed=await boot(reply(row(A,1)),old,[reply({account:A,revision:2})]);
  assert.equal(resumed.calls.length,2);assert.equal(resumed.calls[1].body.revision,1);
  assert.equal(resumed.store.get('prefs').hour,9);assert.equal(resumed.store.get('officeLeague1').token,'my-group');
  assert.ok(!JSON.stringify(resumed.calls[1].body).includes('my-group'));
  assert.equal(old.value(pending(A)),null);
  console.log('PASS boot gate, sign-in and network failures, opt-in legacy import, device settings, account isolation and pending recovery');

  const ls=local(),first=defer();
  const g=await boot(reply(row(A,4,{careerV1:{cash:50}})),ls,[first.promise,reply({account:A,revision:6})]);
  const copy=g.store.get('careerV1');copy.cash=25;assert.equal(g.store.get('careerV1').cash,50);
  g.store.set('car',2);g.store.set('car',3);
  const writing=g.timerAt(450);
  assert.equal(g.calls[1].body.data.car,3);assert.equal(g.calls[1].body.revision,4);
  g.store.set('stage',1);const duplicate=g.api.flush();
  assert.equal(g.calls.length,2);
  first.resolve(reply({account:A,revision:5}));await writing;await duplicate;
  assert.equal(ls.value(pending(A)).revision,5);
  await g.timerAt(50);
  assert.deepEqual(g.calls[2].body,row(A,5,{careerV1:{cash:50},car:3,stage:1}));
  assert.equal(ls.value(pending(A)),null);
  assert.match(g.api.panel(),/Saved to your account/);
  g.store.set('stage',1);await g.api.flush();assert.equal(g.calls.length,3);
  for(let n=1;n<=16;n++)g.store.set('daily-2026-12-'+String(n).padStart(2,'0'),{total:n});
  assert.equal(g.store.get('daily-2026-12-02',null),null);assert.equal(g.store.get('daily-2026-12-03').total,3);
  g.responses.push(reply({},409));
  assert.equal(await g.api.flush(),false);
  assert.match(g.title(),/Refresh your save/);
  g.store.set('car',7);assert.equal(g.store.get('car'),3);
  assert.equal(await g.api.flush(),false);assert.ok(ls.value(pending(A)));
  const conflict=await boot(reply(row(A,8,{car:4})),ls);
  assert.equal(conflict.scripts().length,0);assert.equal(conflict.calls.length,1);
  conflict.button('Load latest save');assert.equal(conflict.location.reloads,1);assert.equal(ls.value(pending(A)),null);
  console.log('PASS write coalescing, monotonic revisions, in-flight updates, rolling history, stale-tab and pending conflict gates');

  const retries=local(),r=await boot(reply(row(A,1)),retries,[Error('offline'),reply({},503),reply({account:A,revision:2})]);
  r.store.set('stage',2);assert.equal(await r.api.flush(),false);
  assert.match(r.api.badge(),/data-state="warn"/);
  assert.ok(retries.value(pending(A)));assert.match(r.warning().textContent,/Retry/);
  await r.timerAt(12000);assert.equal(r.calls.length,3);
  r.warning().click();await tick();
  assert.ok(r.warning().hidden);assert.equal(retries.value(pending(A)),null);
  assert.deepEqual(r.calls.slice(1).map(c=>c.body.revision),[1,1,1]);
  const last=defer();r.responses.push(last.promise,reply({account:A,revision:4}));
  r.store.set('car',1);
  const logout=r.signout();assert.equal(logout.e.prevented,true);assert.equal(r.redirect(),'');
  r.store.set('car',3);last.resolve(reply({account:A,revision:3}));await logout.done;
  assert.equal(r.calls.at(-1).body.data.car,3);assert.equal(r.calls.at(-1).body.revision,3);
  assert.equal(r.redirect(),'/signout-with-chatgpt?return_to=%2F');
  const expired=local();
  const signedOut=await boot(reply(row()),expired,[reply({},401)]);
  signedOut.store.set('route',4);await signedOut.signout().done;assert.equal(signedOut.redirect(),'');
  assert.equal(signedOut.location.reloads,1);
  assert.deepEqual(expired.value(pending(A)),{revision:0,data:{route:4}});
  const back=await boot(reply(row(A,1,{route:4})),expired);
  assert.ok(back.gate.hidden);
  assert.equal(expired.value(pending(A)),null,'acknowledged data should not trigger a false conflict after reauthentication');
  assert.equal(back.calls.length,1);
  assert.equal(back.signout().e.prevented,undefined,'clean sign-out follows the native link');
  const newer=await boot(reply(row(A,2)),local(),[reply(row(A,3))]);
  await newer.events.visibilitychange();
  assert.match(newer.title(),/Refresh your save/);
  // An earlier visibility refresh may return after the user's own save.
  const earlier=defer();
  const racing=await boot(reply(row(A,4)),local(),[earlier.promise,reply({account:A,revision:5})]);
  const verify=racing.events.visibilitychange();
  racing.store.set('car',2);await racing.api.flush();
  earlier.resolve(reply(row(A,4)));await verify;
  assert.ok(racing.gate.hidden,'Out-of-order verify triggered false conflict');
  assert.equal(racing.store.get('car'),2);
  const changed=await boot(reply(row()),local(),[reply(row(B))]);
  await changed.events.visibilitychange();assert.equal(changed.location.reloads,1);
  changed.events.pageshow({persisted:true});assert.equal(changed.location.reloads,2);
  console.log('PASS automatic retries, manual retry, sign-out draining, expired-session handling, account switch, out-of-order refresh and bfcache reload')
}
suite().catch(error=>{console.error(error);process.exitCode=1});
