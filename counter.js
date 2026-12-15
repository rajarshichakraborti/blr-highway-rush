'use strict';
// Shared totals for the two releases. Downloaded games and forks stay offline.
const activity = (() => {
 const host=window.location?.hostname||'';
 const pages=host==='rajarshichakraborti.github.io' && window.location.pathname.startsWith('/blr-highway-rush/');
 const site='ring-rush-india.raj-chakraborti.chatgpt.site';
 const supported=pages||host===site||['127.0.0.1','localhost','terminal.local'].includes(host);
 const endpoint=(pages?'https://'+site:'')+'/api/traffic';
 let recent=null,failed=false,loaded=false;
 const label=(n,s)=>n.toLocaleString('en-IN')+' '+s+(n===1?'':'s');
 function populate(){
   if(!supported)return;
   const b=$('#plays');
   b.hidden=false;
   $('#plays span').textContent=recent?label(recent.visits,'visit'):'Game stats';
   $('#plays b').textContent=recent?label(recent.plays,'play'):'';
   if(panel!=='activity'||!$('#totals'))return;
   $('#totals').innerHTML=recent?'<div class="resultRow">'+
    [['Visits','visits'],['Plays','plays'],['Finishes','finishes']].map(([n,key])=>'<span>'+n+'<strong>'+recent[key].toLocaleString('en-IN')+'</strong></span>').join('')+'</div>':'';
   $('#statusText').textContent=failed?(recent?'Showing the last available totals.':'Totals could not be loaded. Try again shortly.'):recent?'Across both public game links since 15 Dec 2026.':'Loading game totals…'
 }
 async function send(event){
   if(!supported)return;
   try {
     const r=await fetch(endpoint+(event?'?event='+event:''),{method:event?'POST':'GET',credentials:'omit',referrerPolicy:'strict-origin',cache:'no-store',keepalive:!!event});
     if(!r.ok)throw Error('Unavailable');
     const data=await r.json();
     for(const k of ['visits','plays','finishes']){
       if(!Number.isSafeInteger(data[k])||data[k]<0)throw Error('Unexpected response');
       data[k]=Math.max(recent?.[k]||0,data[k])
     }
     recent=data;failed=false
   }catch{failed=true}
   populate()
 }
 function launch(){
   if(loaded||!supported||document.visibilityState==='hidden'||document.prerendering)return;
   loaded=true;send('visits')
 }
 function open(){
   sheet('Game activity','<div id="totals"></div><p id="statusText"></p><p>Visits count page loads, including reloads. Plays count new drives that got moving. Finishes count trips across the finish line.</p><p class="note">Repeat plays count. A saved drive counts once, even if you resume it. The counter stores totals only.</p>'+btn('activity','Refresh totals')+btn('close','Back to garage',true));
   $('#modalInner').insertAdjacentHTML('beforeend',btn('sponsor','Sponsor a tech park hoarding'));
   populate();send()
 }
 document.addEventListener('visibilitychange',launch);
 return {launch,send,open}
})();
