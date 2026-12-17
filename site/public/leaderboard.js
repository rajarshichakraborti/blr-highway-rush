'use strict';
// The daily grid is identical for all drivers. Public sharing is a separate,
// explicit action. Ghosts, the rest of the garage and location stay local.
const dailyBoard=(()=>{
 const site='ring-rush-india.raj-chakraborti.chatgpt.site';
 const {hostname,pathname}=window.location||{};
 const pages=hostname==='rajarshichakraborti.github.io'&&pathname?.startsWith('/blr-highway-rush/');
 const enabled=pages||[site,'127.0.0.1','localhost','terminal.local'].includes(hostname);
 const endpoint=(pages?'https://'+site:'')+'/api/leaderboard';
 const key='dailyBoardSeat';
 const dayNow=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 const clock=t=>raceTime(t/100+.000001);
 function valid(name){
  return [...name].length>=2&&[...name].length<=18&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]*$/u.test(name)
 }
 function owner(day){
  const saved=storage.get(key,null);
  return saved?.day===day&&/^[0-9a-f]{32}$/.test(saved.token)?saved.token:null
 }
 function seat(day){
  const existing=owner(day);
  if(existing)return existing;
  const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  storage.set(key,{day,token});
  return owner(day)
 }
 function markup(total,standalone){
  if(typeof guest63!=='undefined'&&guest63.enabled())return guest63.panelLink('rank63','Sign in for the daily leaderboard');
  if(!enabled)return standalone?'<p>The daily leaderboard is available on the official game links.</p>':'';
  return '<section class="rushRanks" id="rushRanks" aria-label="Daily leaderboard">'+
    '<div class="rankHead"><b>'+icon('trophy')+(standalone?'Top 20 today':'Daily leaderboard')+'</b>'+
      '<button type="button" id="viewRanks">'+(standalone?'Refresh':'View top 20')+'</button></div>'+
    (total?'<form id="postTime" autocomplete="off"><label for="rankName">Optional · Post '+clock(total)+' with a nickname</label>'+
       '<div><input id="rankName" type="text" placeholder="Nickname" maxlength="36" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" aria-describedby="rankPrivacy" required>'+
       '<button type="submit">Post time</button></div></form>':'')+
    '<p id="rankPrivacy">Nicknames and best times are public until midnight in Bengaluru.</p>'+
    '<div id="rankStatus" role="status"></div><button type="button" id="removeRank" hidden>Remove my time</button>'+
    '<ol id="rankEntries" aria-label="Fastest times"></ol></section>'
 }
 function mount(day,total,standalone=false){
  if(!enabled)return;
  const host=$('#rushRanks');
  if(!host)return;
  const el=s=>host.querySelector(s),view=el('#viewRanks'),form=el('#postTime'),name=el('#rankName');
  const status=el('#rankStatus'),rows=el('#rankEntries'),remove=el('#removeRank');
  function paint(data){
   const list=data.entries.slice(0,20).map(({name,time},i)=>{
    const row=document.createElement('li');
    if(data.rank===i+1)row.className='myRank';
    const label=document.createElement('span'),pos=document.createElement('b'),value=document.createElement('strong');
    label.textContent=name;pos.textContent='#'+(i+1);value.textContent=clock(time);
    row.append(pos,label,value);return row
   });
   rows.replaceChildren(...list)
  }
  let waiting=false;
  function lock(value){
   waiting=value;
   for(const node of host.querySelectorAll('button,input'))node.disabled=value
  }
  async function send(op){
   if(waiting)return;
   if(day!==dayNow()){
     rows.replaceChildren();remove.hidden=true;if(form)form.hidden=true;
     status.textContent='A new day has started. Race today’s challenge to enter.';return
   }
   let token=owner(day),body=token?{day,token,lookup:true}:null;
   if(op==='post'){
    const nick=name.value.normalize('NFC').trim().replace(/ +/g,' ');
    if(!valid(nick)){
     status.textContent='Use 2–18 letters or numbers. Spaces, hyphens and underscores are allowed after the first character.';
     name.focus();return
    }
    try{token=seat(day)}catch{token=null}
    if(!token){status.textContent='Enable browser storage so you can remove your entry later.';return}
    body={day,token,name:nick,time:total};
   }else if(op==='remove'){
    if(!token){status.textContent='Use the same browser and game link you posted from.';return}
    body={day,token,remove:true}
   }
   lock(true);status.textContent=op==='post'?'Posting…':op==='remove'?'Removing…':'Loading today’s times…';
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
   try{
    const r=await fetch(endpoint,{credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'strict-origin',cache:'no-store',signal:controller.signal,
     ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{method:'GET'})});
    const data=await r.json();
    if(!r.ok){
      if(r.status<500&&typeof data.error==='string'){status.textContent=data.error;return}
      throw Error()
    }
    if(data.day!==day||day!==dayNow()){
     rows.replaceChildren();remove.hidden=true;if(form)form.hidden=true;
     status.textContent='This challenge has ended. Race today’s challenge to enter.';return
    }
    if(!Array.isArray(data.entries)||data.entries.some(i=>!Number.isSafeInteger(i.time)||i.time<=0||typeof i.name!=='string'))throw Error();
    if(op==='remove'&&owner(day)===token)storage.set(key,null);
    if(!host.isConnected)return;
    const ranked=Number.isSafeInteger(data.rank)&&data.rank>0;
    remove.hidden=!ranked;
    if(form)form.hidden=ranked&&data.best<=total;
    view.textContent='Refresh';
    paint(data);
    status.textContent=ranked?'Your rank · #'+data.rank+(data.best?'  ·  '+clock(data.best):''):
     op==='remove'?'Your entry was removed.':data.entries.length?'Fastest times today':'No times posted yet. Be the first!';
    if(op==='remove'&&name)name.value=''
   }catch{
    status.textContent=op==='view'?'Leaderboard unavailable. You can still race.':'Couldn’t confirm the change. Refresh to check.';
    if(op!=='view'){view.textContent='Refresh';remove.hidden=!owner(day)}
   }finally{clearTimeout(timeout);lock(false)}
  }
  if(form)form.onsubmit=e=>{e.preventDefault();send('post')};
  remove.onclick=()=>send('remove');view.onclick=()=>send('view');
  remove.hidden=!owner(day);
  if(standalone)send('view')
 }
 return {enabled,markup,mount}
})();
