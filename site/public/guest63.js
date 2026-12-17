'use strict';
const guest63=(()=>{
 const enabled=()=>typeof rushCloud==='undefined'&&typeof location!=='undefined'&&location.hostname?.endsWith('.chatgpt.site');
 const targets={league:'league',online:'online',cloud63:'driver',rank63:'daily',crew63:'crew'};
 function panelLink(action='cloud63',label='Sign in to save'){
  return '<a class="login63" target="_top" href="/signin-with-chatgpt?return_to='+encodeURIComponent('/?play='+(targets[action]||'driver'))+'">'+label+'</a>'
 }
 function prompt(action){
  if(!enabled()||!Object.hasOwn(targets,action))return false;
  panel='guest63';
  sheet(action==='cloud63'?'Keep your progress':'Race with an account',
   '<p class="dpCopy">Sign in once to sync your garage, join a private grid and compete on the leaderboard. Your first time here, you can copy this browser’s progress into an empty account.</p>'+
   panelLink(action,'Sign in or sign up')+btn('backMenu','Keep playing as guest'));
  return true
 }
 return {enabled,prompt,panelLink}
})();
