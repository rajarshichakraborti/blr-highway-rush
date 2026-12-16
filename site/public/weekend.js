'use strict';

// A charge bonus belongs to solo arcade runs. A daily event, online match
// or passenger job should play identically with or without these assists.
const passChain=(()=>{
 function step(run){
   if(run.multi||run.mission||run.daily||run.tharRun||run.rival)return;
   const p=run.chain??={passes:run.passes,hits:run.hits,reds:run.reds,count:0,rewards:0};
   if(run.hits!==p.hits||run.reds!==p.reds){
     p.count=0;p.hits=run.hits;p.reds=run.reds;p.passes=run.passes;
   }
   if(run.passes<=p.passes)return;
   p.count+=run.passes-p.passes;p.passes=run.passes;
   if(p.count<3)return;
   p.count%=3;p.rewards++;
   const full=run.charge>=.999;
   run.charge=Math.min(1,run.charge+.35);
   // Preserve the button-release requirement and heat lockout on a spent boost.
   if(!run.inv&&run.flash<=0){
     message(full?'3 clean passes · Boost full':'3 clean passes · Boost topped up','bonus',1.15);
     sound.tick(530,.16,'triangle',.15,840)
   }
 }
 return {step}
})();

const pitStop=(()=>{
 function boot(){
   const garage=document.querySelector('#home header [data-cmd=darshini]');
   if(garage){
     garage.classList.add('coffeeTab');
     garage.innerHTML=icon('kaapi')+'<span>Darshini</span>';
   }
 }
 function open(){
   if(mode==='done')quit();
   if(mode!=='home')return;
   panel='darshini';
   const now=new Date(),hour=now.getHours();
   const line=hour<5?'One last coffee?':hour<12?'Good morning, Bengaluru.':hour<17?'Time for a coffee break.':'Evening filter coffee.';
   sheet('Darshini','<div class="coffeeWindow"><div><small lang="kn">ದರ್ಶಿನಿ</small><h4>'+line+'</h4><span>Filter coffee · Driving log</span></div>'+
     '<svg viewBox="0 0 105 102" aria-hidden="true"><defs><linearGradient id="steel"><stop stop-color="#784328"/><stop offset=".25" stop-color="#fcb96b"/><stop offset=".32" stop-color="#ffe7ab"/><stop offset=".6" stop-color="#a85c2c"/><stop offset=".88" stop-color="#ffdb8f"/><stop offset="1" stop-color="#8c3b19"/></linearGradient></defs>'+
     '<ellipse cx="54" cy="92" rx="50" ry="6" fill="#190f11" opacity=".6"/><path d="M5 70Q10 99 92 88L99 70" fill="url(#steel)"/><ellipse cx="52" cy="70" rx="47" ry="10" fill="#733f24" stroke="#ffdc93" stroke-width="2"/><path d="M20 32L26 73Q52 81 78 73L85 32Z" fill="url(#steel)"/><ellipse cx="52.5" cy="32" rx="32.5" ry="7" fill="#411c11" stroke="#ffe3a4" stroke-width="2.5"/><ellipse cx="52" cy="34" rx="27" ry="4" fill="#e29542"/><path d="M43 23Q48 20 43 14T45 3M55 20Q63 16 57 11T60 2M65 25Q70 21 66 14" stroke="#ffe7bd" stroke-linecap="round" opacity=".75" fill="none" stroke-width="2"/></svg></div>'+
     (typeof timeLog==='undefined'?'':timeLog.darshini())+
     '<div class="coffeeLinks">'+btn('records',icon('trophy')+' Best times')+btn('coffeeDrive',icon('pin')+' Food run')+'</div>'+
     '<div id="darshiniHistory">'+(typeof timeLog==='undefined'?'':timeLog.history())+'</div>'+
     btn('close','Return to garage',true))
 }
 function action(cmd){
   if(cmd==='darshini'){open();return true}
   if(cmd==='coffeeDrive'){setJob('breakfast');return true}
   return false
 }
 return {open,action,boot}
})();

// Keep real directions outside the racing map. Only catalogue
// landmarks are sent to Maps. The player's location never goes in this URL.
const routeCheck=(()=>{
 let active;
 function directions(r){
   if(!r||r.concept||r.id==='square'||r.stops.length<2)return null;
   const road=r.id==='nice',city=r.city==='Delhi'?'Delhi':'Bengaluru';
   const place=name=>{
     if(/^-?[0-9.]+,-?[0-9.]+$/.test(name))return name;
     if(name==='SAPA')return 'SAPA Sourdough and Pastry, Gokulam, Mysuru';
     if(name==='BIEC parking')return 'Bangalore International Exhibition Centre, Madavara, Bengaluru';
     return (road?'NICE Road, ':'')+name+', '+city+', India'
   };
   const stops=r.stops.map((name,i)=>{
     if(road&&typeof niceRoad!=='undefined')
       return niceRoad.anchors[r.reverse?(r.to??niceRoad.anchors.length-1)-i:(r.from??0)+i]?.join(',')||name;
     if(name==='SAPA'||typeof roadFeed==='undefined')return name;
     const index=r.reverse?(r.to??r.stops.length-1)-i:(r.from??0)+i;
     const point=roadFeed.startPoint({...r,reverse:false,from:index});
     return point?point.lat+','+point.lon:name
   }),link=new URL('https://www.google.com/maps/dir/');
   link.searchParams.set('api','1');
   link.searchParams.set('origin',place(stops[0]));
   link.searchParams.set('destination',place(stops.at(-1)));
   link.searchParams.set('travelmode','driving');
   const n=stops.length-1;
   const points=[...new Set([.25,.5,.75].map(x=>Math.round(x*n)))].filter(i=>i>0&&i<n&&!/cloverleaf/i.test(stops[i]));
   if(points.length)link.searchParams.set('waypoints',points.map(i=>place(stops[i])).join('|'));
   return link.href
 }
 function attach(r,box){
   const url=directions(r);
   if(!url||!box.insertAdjacentHTML)return;
   active={url,nice:r.id==='nice'&&!r.reverse&&!r.custom};
   if(r.id==='nice')box.insertAdjacentHTML('beforeend','<p class="mapCredit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a> · <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">OSRM</a> · <a href="nice-road.json" target="_blank" rel="noopener noreferrer">Road data (ODbL)</a></p>');
   box.insertAdjacentHTML('beforeend','<button type="button" data-cmd="routeInfo" class="realTrip">'+icon('mapIcon')+' Check real-world directions '+icon('next')+'</button>')
 }
 async function open(){
   if(!active||panel!=='routes')return;
   const {url,nice}=active;
   panel='routeInfo';
   sheet('Real-world drive','<p>Check the road and current traffic in Google Maps. The game uses shorter distances, simulated vehicles and timed signals.</p>'+
     '<a class="tripOut" target="_blank" rel="noopener noreferrer" href="'+url.replaceAll('&','&amp;')+'">Open Google Maps ↗</a>'+
     (nice?'<div id="tripReadout" role="status"></div>':'')+
     '<p class="note">This opens approximate checkpoints without sharing your GPS position. Directions may vary.</p>'+btn('backToMap','Back to routes'));
   if(!nice)return;
   const slot=$('#tripReadout');
   const host=location.hostname==='rajarshichakraborti.github.io'?'https://ring-rush-india.raj-chakraborti.chatgpt.site':'';
   const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),5500);
   try{
     const response=await fetch(host+'/api/nice-preview',{method:'POST',body:'NICE',cache:'no-store',signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
     if(!response.ok||response.status===204)return;
     const data=await response.json();
     if(panel!=='routeInfo'||!slot.isConnected||!Number.isFinite(data.minutes)||!Number.isFinite(data.km)||!Array.isArray(data.legs))return;
     const labels={NORMAL:'Normal',SLOW:'Slow',TRAFFIC_JAM:'Traffic jam',UNKNOWN:'No reading'};
     const names=['Hosur Rd to Kanakapura Rd','Kanakapura Rd to Magadi Rd','Magadi Rd to Tumakuru Rd'];
     slot.innerHTML='<article><small>Google Maps</small><h4>'+data.minutes+' min · '+data.km+' km</h4>'+
       data.legs.slice(0,names.length).map((x,i)=>'<p>'+names[i]+' · <b>'+(Object.hasOwn(labels,x)?labels[x]:labels.UNKNOWN)+'</b></p>').join('')+
       '<p>Slowest reported traffic by section at '+clockText(Date.now(),true)+' IST</p></article>';
   }catch{}finally{clearTimeout(limit)}
 }
 return {attach,directions,open}
})();
