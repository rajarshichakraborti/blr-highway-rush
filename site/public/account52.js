'use strict';
// Loaded in place of game.js only after the server verifies the session.
// The second identity check loads just this driver's save before any game code
// reads storage. No credentials or email address are sent to the client here.
const rushCloud=(()=>{
 const endpoint='/api/save',logout='/signout-with-chatgpt?return_to=%2F';
 const slots=new Set(['careerV1','records','missionTimes','wins','trip','driver-v1','rush-passport-1','solo-clean-v1','rush-events-v1','rush-weekly-v60','crew59v1','district58','recent65','collection96','night98','india100','driveLog','cleanChallenge','car','stage','route']);
 const owned=k=>slots.has(k)||/^(?:arcade-v1-[012]-[a-z0-9]+|(?:daily-|cup-v1-)20\d\d-\d\d-\d\d|cleanBest-[a-z0-9_@-]+)$/.test(k);
 let data={},account='',revision=0,epoch=0,posted=0,writing=null,alarm,blocked=false,ready=false,syncText='Loading…';
 const clone=v=>JSON.parse(JSON.stringify(v));
 const read=(key,def=null)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}};
 const write=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}};
 const drop=key=>{try{localStorage.removeItem(key)}catch{}};
 const prefix=()=>'hr52/'+account+'/';
 const pending=()=>prefix()+'pending';
 const layer=document.createElement('div');
 layer.className='accountGate52';layer.setAttribute('role','dialog');
 layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','Driver account');
 document.body.append(layer);
 function gate(title,body,options=[]){
   layer.hidden=false;
   layer.innerHTML='<section><b>HIGHWAY <i>RUSH</i></b><h1></h1><p></p><div></div><a href="'+logout+'" target="_top">Sign out</a></section>';
   layer.querySelector('h1').textContent=title;layer.querySelector('p').textContent=body;
   const choices=layer.querySelector('div');
   for(const [label,action] of options){
     const el=document.createElement('button');el.type='button';el.textContent=label;
     el.onclick=e=>{e.stopPropagation();action()};choices.append(el)
   }
   const first=choices.querySelector('button');if(first)first.focus()
 }
 function status(text,warn=false){
   syncText=text;
   const badge=document.getElementById('syncBadge60');
   if(badge){
    badge.textContent=warn?'Retry':text==='Saving…'?'Saving…':'Saved';
    badge.title=text;badge.dataset.state=warn?'warn':text==='Saving…'?'saving':'saved'
   }
   const label=document.getElementById('saveState52');if(label)label.textContent=text;
   let flag=document.getElementById('saveWarning52');
   if(warn&&!flag){
     flag=document.createElement('button');flag.id='saveWarning52';
     flag.onclick=ev=>{ev.stopPropagation();flush()};document.body.append(flag)
   }
   if(flag){flag.hidden=!warn;flag.textContent=text+' · Retry'}
 }
 function remember(){
   return write(pending(),{revision,data})
 }
 const storage={
   get(key,d){
     if(owned(key))return data[key]==null?d:clone(data[key]);
     // Device-only settings and private multiplayer seats are account scoped.
     return read(prefix()+key,d)
   },
   set(key,value){
     if(key==='prefs'&&typeof cityStories!=='undefined')value=cityStories.saved(value);
     if(!owned(key)){write(prefix()+key,value);return}
     if(!ready||blocked||value===undefined||JSON.stringify(data[key])===JSON.stringify(value))return;
     data[key]=clone(value);
     prune(data);
     epoch++;remember();status('Saving…');schedule(450)
   }
 };
 function schedule(delay){clearTimeout(alarm);alarm=setTimeout(flush,delay)}
 function stale(message){
   blocked=true;clearTimeout(alarm);
   if(ready&&typeof pause==='function'&&typeof mode!=='undefined'&&['drive','count'].includes(mode))pause();
   // A native game dialog sits above normal stacking contexts.
   document.querySelector('dialog[open]')?.close();
   gate('Refresh your save',message,[['Load latest save',()=>{drop(pending());location.reload()}]])
 }
 async function request(opts={}){
   const ctr=new AbortController(),timeout=setTimeout(()=>ctr.abort(),12000);
   try{
     const r=await fetch(endpoint,{cache:'no-store',credentials:'same-origin',referrerPolicy:'same-origin',signal:ctr.signal,...opts});
     if(!r.ok)throw Object.assign(Error('Save unavailable'),{status:r.status});
     return await r.json()
   }finally{clearTimeout(timeout)}
 }
 async function flush(){
   if(writing)return writing;
   if(!ready||blocked||posted===epoch)return !blocked;
   clearTimeout(alarm);
   const mark=epoch,body=JSON.stringify({account,revision,data});
   writing=(async()=>{
     try{
       const r=await request({method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:body.length<48000});
       if(r.account!==account||r.revision!==revision+1)throw Error('Wrong save response');
       revision=r.revision;posted=mark;
       if(epoch===mark){drop(pending());status('Saved to your account')}
       else{remember();schedule(50)}
       return true
     }catch(e){
       if(e.status===401){location.reload();return false}
       if(e.status===409){
         stale('Your save changed in another tab or device. Reloading uses the latest cloud save and discards unsynced changes here.');
       }else{
         const ok=remember();
         status(e.status===400||e.status===413?'Save rejected':ok?'Sync pending':'Keep this tab open',true);
         if(![400,413].includes(e.status))schedule(12000)
       }
       return false
     }finally{writing=null}
   })();
   return writing
 }
 function prune(copy){
   const days=[];
   for(const p of ['daily-','cup-v1-']){
     const keys=Object.keys(copy).filter(k=>k.startsWith(p)).sort();
     while(keys.length>14)delete copy[keys.shift()];
     days.push(...keys)
   }
   const bytes=()=>encodeURIComponent(JSON.stringify(copy)).replace(/%[0-9A-F]{2}/g,'x').length;
   if(days.length&&bytes()>120000){
     for(const k of days.sort((a,b)=>a.slice(-10).localeCompare(b.slice(-10)))){
       const list=Array.isArray(copy[k])?copy[k]:[copy[k]];
       for(const item of list)if(typeof item?.code==='string')delete item.code;
       if(bytes()<116000)break
     }
   }
 }
 function legacy(){
   const result={};
   if(revision!==0||read('hr52/imported')||read(prefix()+'skipGuest'))return result;
   try{
     for(let i=0;i<localStorage.length;i++){
       const name=localStorage.key(i);if(!name?.startsWith('blrhr1-'))continue;
       const key=name.slice(7);if(!owned(key))continue;
       const v=read(name);if(v!==null)result[key]=v
     }
   }catch{}
   prune(result);
   return result
 }
 function start(){
   if(ready)return;
   ready=true;layer.hidden=true;status('Saved to your account');
   if(epoch>posted){status('Saving…');flush()}
   const entry=document.createElement('script');entry.src='/game.js?v=rush-v100-afterhours1';
   entry.onerror=()=>gate('Unable to load Rush','Check your connection and try again.',[['Retry',()=>location.reload()]]);
   document.body.append(entry)
 }
 async function boot(){
   gate('Opening your garage','Checking your saved progress…');
   try{
     const row=await request();
     if(!/^[a-f0-9]{64}$/.test(row.account)||!Number.isSafeInteger(row.revision)||!row.data||typeof row.data!=='object')throw Error();
     account=row.account;revision=row.revision;data=row.data;
     const saved=read(pending());
     if(saved?.data&&saved.revision===revision){data=saved.data;epoch++;start();return}
     if(saved?.data&&saved.revision!==revision){
       if(JSON.stringify(saved.data)!==JSON.stringify(data)){
         stale('A newer cloud save is available. Load it to discard this browser’s unsynced changes.');return
       }
       drop(pending())
     }
     const old=legacy();
     if(Object.keys(old).some(k=>!['route','stage','car'].includes(k))){
       gate('Bring your guest progress?','Your account is empty. Copy the garage, routes and records on this device only if they are yours. The local copy will stay here.',[
         ['Import my progress',()=>{data=old;epoch++;write('hr52/imported',true);remember();start()}],
         ['Start fresh',()=>{write(prefix()+'skipGuest',true);start()}]
       ]);return
     }
     start()
   }catch(e){
     gate(e.status===401?'Sign in again':'Couldn’t load your save','Your progress has not been replaced. Check your connection or sign in again.',[['Try again',()=>location.reload()]])
   }
 }
 async function verify(){
   if(!ready||blocked||writing)return;
   if(epoch!==posted){flush();return}
   try{
     const r=await request();
     if(r.account!==account)location.reload();
     else if(!writing&&posted===epoch&&r.revision>revision)stale('Your progress changed on another device. Load it before continuing.')
   }catch(e){if(e.status===401)location.reload()}
 }
 function badge(){
   const state=syncText==='Saving…'?'saving':syncText==='Saved to your account'?'saved':'warn';
   return '<span id="syncBadge60" data-state="'+state+'" title="'+syncText+'">'+(state==='saved'?'Saved':state==='saving'?'Saving…':'Retry')+'</span>'
 }
 function panel(){
   return '<div class="profile52"><div><strong>Signed in</strong><span role="status" id="saveState52">'+syncText+'</span></div><a id="logout52" target="_top" href="'+logout+'">Sign out</a></div><p class="dpCopy">Your garage, Story, Free Roam and weekly progress save automatically. Sign in with this account on another device to continue. Driving settings stay on this device.</p>'
 }
 document.addEventListener('click',async e=>{
   if(e.target.closest?.('#logout52')){
     if(posted===epoch&&!writing)return;
     e.preventDefault();e.stopPropagation();
     while(posted!==epoch){if(!await flush())return}
     window.location.assign(logout)
   }
 },true);
 document.addEventListener('visibilitychange',()=>document.hidden?flush():verify());
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 window.addEventListener('pagehide',()=>queueMicrotask(flush));
 window.addEventListener('online',flush);
 boot();
 return {storage,panel,flush,badge}
})();
