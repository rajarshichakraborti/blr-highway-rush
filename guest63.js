'use strict';
const guest63=(()=>{
 const enabled=()=>typeof rushCloud==='undefined'&&typeof location!=='undefined'&&location.hostname?.endsWith('.chatgpt.site');
 const targets={careerOnline:'online',lgWars:'wars',league:'league',online:'online',cloud63:'driver',rank63:'leaderboard',newRoom:'online',repeatRoom:'online',crew63:'crew'};
 function panelLink(action='cloud63',label='Sign in to save'){
  const ok=device64.local();
  return (ok?'':'<p role="alert">Some progress is only in this tab. Keep it open. A new tab can only import data already saved to this browser.</p>')+
   '<a class="login63" rel="noopener" target="'+(ok?'_top':'_blank')+'" href="/signin-with-chatgpt?return_to='+encodeURIComponent('/?play='+(targets[action]||'driver'))+'">'+label+'</a>'
 }
 function prompt(action){
  if(!enabled()||!Object.hasOwn(targets,action))return false;
  panel='guest63';
  sheet(action==='cloud63'?'Keep your progress':'Race with an account',
   '<p class="dpCopy">Sign in once to sync your garage, join a private grid and compete on the leaderboard. Your first time here, you can copy this browser’s progress into an empty account.</p>'+
   panelLink(action,'Sign in or sign up')+btn('backMenu','Keep playing as guest'));
  return true
 }
 if(typeof document!=='undefined')document.addEventListener?.('click',e=>{
  if(e.target.closest?.('a.login63[target="_top"]'))try{sessionStorage.setItem('rush-return52',String(Date.now()))}catch{}
 },true);
 return {enabled,prompt,panelLink}
})();
// Storage can disappear mid-session on a full or private device. Read the
// unsaved value back until that same key is written successfully.
const device64=(()=>{
 const dirty=new Map(),key=k=>'blrhr1-'+k;
 const get=(k,d)=>{
   try{return JSON.parse(dirty.has(k)?dirty.get(k):localStorage.getItem(key(k)))??d}catch{return d}
 };
 function set(k,v){
   const value=JSON.stringify(k==='prefs'&&typeof cityStories!=='undefined'?cityStories.saved(v):v);
   try{localStorage.setItem(key(k),value);dirty.delete(k)}
   catch{dirty.set(k,value)}
   if(typeof document!=='undefined'){
    const label=document.getElementById?.('save64');
    if(label)label.textContent=state();
    const profile=document.querySelector?.('.driverEntry.guest64');
    if(profile)profile.dataset.failed=String(dirty.size>0)
   }
 }
 const state=()=>dirty.size?'Unsaved · keep tab open':'Device save · Sign in';
 return {get,set,state,local:()=>dirty.size===0}
})();
