'use strict';
// Only coarse counters leave the page. Device dates are never uploaded.
const insights62=(()=>{
 const endpoint='/api/insights',day=()=>Math.floor((Date.now()+19800000)/86400000);
 function send(metric){
  if(!location.hostname.endsWith('.chatgpt.site')||new URLSearchParams(location.search).get('qa')==='1')return;
  fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',referrerPolicy:'no-referrer',body:JSON.stringify({metric}),keepalive:true}).catch(()=>{})
 }
 function visit(){
  send('visit');
  try{
   const d=day(),key='hr-day62',first=localStorage.getItem(key);
   if(!first){localStorage.setItem(key,''+d);send('first')}
   else if(d-Number(first)===7&&!localStorage.getItem('hr-week62')){localStorage.setItem('hr-week62','1');send('d7')}
  }catch{}
  let error=false;
  function flag(){if(!error){error=true;send('error')}}
  window.addEventListener('error',flag);window.addEventListener('unhandledrejection',flag)
 }
 function event(e,r){
  if(e==='plays'&&r){send(r.roam?'roam'+r.roam.i:'road-'+r.route.id);if(r.multi)send('online');r.tracked62=true}
  if(e==='finishes'&&r){send('finish');r.done62=true}
  if(e==='impact'&&r?.tracked62&&!r.contact62){r.contact62=true;send('contact')}
  if(e==='exit'&&r?.tracked62&&!r.done62&&!r.roam){r.done62=true;send('abandon')}
 }
 function view({rows,day:d}){
  const last=rows.filter(r=>r.day>d-7);
  const count=(test,group)=>group.filter(r=>test(r)).reduce((x,r)=>x+r.total,0);
  const n=m=>count(r=>r.metric===m,last),drive=r=>/^(road-|roam)/.test(r.metric);
  const trips=count(drive,last),guest=count(r=>drive(r)&&r.channel==='guest',last);
  const cohort=count(r=>r.metric==='first'&&r.day<=d-7,rows);
  const tile=(k,x)=>'<span>'+k+'<b>'+x+'</b></span>';
  const ranked=[...new Set(last.filter(drive).map(r=>r.metric))].map(m=>[m,n(m)]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  const label=m=>m.startsWith('roam')?['Cooke Town','Salt Lake','South Delhi','Bandra','Jubilee Hills','Mylapore','Shivajinagar'][+m.slice(-1)]:routes.find(r=>r.id===m.slice(5))?.name;
  return '<section class="stats62"><b>Last 7 days · IST</b><div>'+tile('Visits',n('visit'))+tile('Drives',trips)+tile('Finishes',n('finish'))+tile('Guest starts',guest)+tile('Signed in',trips-guest)+tile('Online starts',n('online'))+tile('Drives with contact',n('contact'))+tile('Early exits',n('abandon'))+tile('Page errors',n('error'))+'</div><b>Most driven</b>'+
    (ranked.map(([m,x])=>'<p>'+label(m)+'<strong>'+x+'</strong><i style="width:'+x*100/ranked[0][1]+'%"></i></p>').join('')||'<p>No drives recorded this week.</p>')+
    '<p>Day 7 returns · '+(cohort?n('d7')+' of '+cohort+' new browsers from the previous week':'Waiting for the first seven days')+'</p><small>Counts include repeats. Return estimates use a date saved in this browser. Early exits count unfinished races left via the menu. Page errors count visits with a script error.</small></section>'
 }
 async function open(){
  panel='insights62';sheet('Road report','<div id="stats62">Loading activity…</div>'+btn('activity','Lifetime totals')+btn('insights62','Refresh')+btn('close','Close',true));
  const box=$('#stats62');
  try{const r=await fetch(endpoint,{cache:'no-store'});if(!r.ok)throw Error();box.innerHTML=view(await r.json())}
  catch{box.textContent='The report is offline. Try again in a moment.'}
 }
 return {visit,event,open,view}
})();
