'use strict';
// Shared totals for the two releases. Downloaded games and forks stay offline.
const activity = (() => {
 const host=window.location?.hostname||'';
 const pages=host==='rajarshichakraborti.github.io' && window.location.pathname.startsWith('/blr-highway-rush/');
 const site='ring-rush-india.raj-chakraborti.chatgpt.site';
 const supported=pages||host===site||['127.0.0.1','localhost','terminal.local'].includes(host);
 const endpoint=(pages?'https://'+site:'')+'/api/traffic';
 let recent=null,failed=false,loaded=false;
 const qa=typeof location!=='undefined'&&new URLSearchParams(location.search).get('qa')==='1';
 function ranking(){
  const records=cars.map(c=>({car:c,total:recent['car-'+c.id]||0})).filter(r=>r.total>0).sort((a,b)=>b.total-a.total);
  const count=records.reduce((n,r)=>n+r.total,0);
  const head='<div class="region">Most driven</div>';
  if(!count)return head+'<p class="note">Waiting for the first drive since car tracking began.</p>';
  return head+'<p class="note">'+label(count,'drive')+' with a known car. Earlier drives are excluded.</p>'+
   records.map(({car:c,total:n},i)=>'<div class="usageRow"><span>'+(1+records.findIndex(r=>r.total===n))+'</span><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><div><b>'+c.year+' '+c.name+(c.tile?' · '+c.engine:'')+'</b><div><i style="width:'+100*n/records[0].total+'%"></i></div></div><strong>'+n.toLocaleString('en-IN')+'</strong></div>').join('')
 }
 const label=(n,s)=>n.toLocaleString('en-IN')+' '+s+(n===1?'':'s');
 function cupStats(){
   const n=k=>(recent['cup-'+k]||0).toLocaleString('en-IN');
   return '<div class="region">City Cup</div><p class="note">'+n('starts')+' stage starts · '+n('finishes')+' stage finishes · '+n('retries')+' retries · '+n('cups')+' completed cups</p>'
 }
 function populate(){
   if(!supported)return;
   const b=$('#plays');
   b.hidden=false;
   $('#plays span').textContent=recent?label(recent.visits,'visit'):'Game stats';
   $('#plays b').textContent=recent?label(recent.plays,'play'):'';
   if(panel!=='activity'||!$('#totals'))return;
   $('#totals').innerHTML=recent?'<div class="resultRow">'+
    [['Visits','visits'],['Plays','plays'],['Finishes','finishes']].map(([n,key])=>'<span>'+n+'<strong>'+recent[key].toLocaleString('en-IN')+'</strong></span>').join('')+'</div>'+cupStats()+ranking():'';
   $('#statusText').textContent=failed?(recent?'Showing the last available totals.':'Totals could not be loaded. Try again shortly.'):recent?'Across both public game links since 15 Dec 2026.':'Loading game totals…'
 }
 async function send(event,car,cupEvent){
   if(qa&&event)return;
   if(event&&typeof insights62!=='undefined')insights62.event(event,typeof g==='undefined'?null:g);
   if(!supported)return;
   try {
     const r=await fetch(endpoint+(event?'?event='+event+(cupEvent?'&cup='+cupEvent:'')+(event==='plays'&&car?'&car='+encodeURIComponent(car):''):''),{method:event?'POST':'GET',credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'strict-origin',cache:'no-store',keepalive:!!event});
     if(!r.ok)throw Error('Unavailable');
     const data=await r.json();
     for(const k of ['visits','plays','finishes']){
       if(!Number.isSafeInteger(data[k])||data[k]<0)throw Error('Unexpected response');
       data[k]=Math.max(recent?.[k]||0,data[k])
     }
     for(const key of ['cup-starts','cup-finishes','cup-retries','cup-cups']){
       data[key]=Math.max(recent?.[key]||0,Number.isSafeInteger(data[key])?data[key]:0)
     }
     for(const c of cars){
       const k='car-'+c.id;
       data[k]=Math.max(recent?.[k]||0,Number.isSafeInteger(data[k])?data[k]:0)
     }
     recent=data;failed=false
   }catch{failed=true}
   populate()
 }
 function launch(){
   if(loaded||!supported||document.visibilityState==='hidden'||document.prerendering)return;
   loaded=true;
   if(!qa&&typeof insights62!=='undefined')insights62.visit();
   if(typeof rushCloud!=='undefined'){
     try{
       const login=Number(sessionStorage.getItem('rush-return52'));
       sessionStorage.removeItem('rush-return52');
       if(login&&Math.abs(Date.now()-login)<900000){send();return}
     }catch{}
   }
   send('visits')
 }
 function open(){
   sheet('Game activity',btn('insights62','7-day road report')+'<div id="totals"></div><p id="statusText"></p><p>Visits count page loads, including reloads. Plays count new drives that got moving. Finishes count trips across the finish line.</p><p class="note">A retry starts a stage you’ve already finished in this cup. Repeat plays count. A saved drive counts once, even if you resume it. Only aggregate counts are stored here. Daily leaderboard names are separate and optional.</p>'+btn('leaderboard','Daily leaderboard')+btn('activity','Refresh totals')+btn('close','Back to garage',true));
   $('#modalInner').insertAdjacentHTML('beforeend',btn('sponsor','Sponsor a tech park hoarding'));
   populate();send()
 }
 document.addEventListener('visibilitychange',launch);
 return {launch,send,open}
})();
