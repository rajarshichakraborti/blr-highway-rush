'use strict';
// Keep a shared challenge, league link or room invite across top-level login.
// Only the game root can be used as a return destination.
(()=>{
 const target='/'+location.search+location.hash;
 const link=document.getElementById('enterRush');
 if(!link)return;
 link.href='/signin-with-chatgpt?return_to='+encodeURIComponent(target);
 if(new URLSearchParams(location.search).get('qa')==='1')return;
 // A successful return to this tab is part of the same visit.
 link.addEventListener('click',()=>{try{sessionStorage.setItem('rush-return52',String(Date.now()))}catch{}});
 fetch('/api/traffic?event=visits',{method:'POST',referrerPolicy:'same-origin',credentials:'same-origin',keepalive:true,cache:'no-store'}).catch(()=>{});
})();
