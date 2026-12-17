'use strict';
// Generate the poster only after it is opened. Use catalogue art and race
// measurements. Never capture the screen, a profile, a custom plate or a room.
const highlight99=(()=>{
 const cityArt={
   Bengaluru:['blr','#ccff48','#0e3644'],
   Kolkata:['kolkata-city','#ffcb55','#472454'],
   Delhi:['del','#71e6ff','#122b56']
 };
 const allowed=new Set(['result','cupResult','arcadeResult','festivalResult']);
 function eligible(run,panel){
   return allowed.has(panel)&&run&&!run.multi&&!run.roam&&!run.tharRun&&run.time>0&&
     Number.isFinite(run.time)&&run.route?.length>0&&run.dist>=run.route.length-.01&&!!run.car
 }
 function summary(run){
   const d=run.daily,r=run.route,car=cars.find(c=>c.id===run.car.id);
   if(!car||!r.stops?.length||!Object.hasOwn(cityArt,r.city))return null;
   const arcade=run.arcade&&d?.arcade?gateRush.result(run):null;
   const cup=!!d?.cup,crew=!!d?.crew,daily=d&&!crew&&!cup&&!d.event&&!arcade;
   const label=arcade?'Gate Rush':crew?'Ghost race':cup?'City Cup':d?.event?'City event':daily?'Beat My Commute':run.mission?'Career':run.rival?'Race':'Solo';
   // The regular results screen has already added the red-light penalty.
   const penalty=d||run.mission?run.hits*3+run.reds*5+(run.arrival?.penalty||0):0;
   let seconds=run.time+penalty,trace='';
   if(daily||cup){
     const raw=ghostTape.encode(run),tape=ghostTape.decode(raw,r.length);
     if(tape){seconds=tape.total;trace=raw}
   }
   const cs=arcade?arcade.drive:Math.round(seconds*100);
   const clock=raceTime(d&&!crew?cs/100+.00001:seconds);
   const score=arcade?.score;
   const metric=arcade?score.toLocaleString('en-IN')+' pts':clock;
   const facts=arcade?[['Gates',run.arcade.hits+'/12'],['Perfect',run.arcade.perfect],['Time',clock]]:
     [['Peak speed',Number.isFinite(run.peak)?Math.round(run.peak)+' km/h':null],['Overtakes',run.passes],['Contacts',run.hits]];
   const [sky,accent,ink]=cityArt[r.city];
   return {clock,cs,score,metric,label,trace,sky,accent,ink,daily,cup,crew,
     name:car.name,art:car.sprite||car.id,city:r.city,road:r.name,
     start:r.stops[0],end:r.stops.at(-1),distance:(r.length/1000).toFixed(2)+' km',
     facts:facts.filter(([,v])=>typeof v==='string'||Number.isFinite(v))}
 }
 function challenge(run,card){
   // Do not retain the current query, fragment, account or invitation fields.
   const base=new URL(location.href);
   if(!/^https?:$/.test(base.protocol))return {};
   const u=new URL(base.origin);u.pathname=base.pathname;
   const d=run.daily,r=run.route;
   if(card.daily){
     // Reuse the game's daily key and current finish, never a received ghost.
     const original=new URL(commute.invite());
     if(original.searchParams.get('daily')!==d.key||Number(original.searchParams.get('beat'))!==card.cs)return {};
     u.searchParams.set('daily',d.key);u.searchParams.set('beat',card.cs);
     const link=u.href;
     if(card.trace&&original.hash==='#ghost='+card.trace)u.hash='ghost='+card.trace;
     return {link,ghost:u.hash?u.href:null}
   }
   if(card.cup){
     const values=[0,0,0],traces=['','',''];
     values[d.k]=card.cs;traces[d.k]=card.trace;
     u.search=new URLSearchParams({play:'cup',week:d.week});
     u.hash='times='+values.join('.');
     const link=u.href;
     if(card.trace&&card.trace.length<=3300)u.hash+='&runs='+traces.join('.');
     return {link,ghost:u.href===link?null:u.href}
   }
   if(card.crew){
     const code=ghostTape.encodeCrew(run,{track:d.i,car:d.car,hour:d.hour,rain:d.rain,reverse:d.reverse});
     if(!ghostTape.decodeCrew(code))return {};
     u.search='?play=crew';u.hash='lap='+code;
     return {ghost:u.href}
   }
   if(card.score!=null){
     const a=new URL(gateRush.shareURL(d,card.score));
     u.search=new URLSearchParams({play:'arcade',city:a.searchParams.get('city'),car:run.car.id,score:card.score});
     return {link:u.href}
   }
   if(d)return {};
   // A story drive or normal race has a playable setup, not a ghost tape.
   const cfg=new URLSearchParams(new URL(setupUrl()).hash.slice(1));
   const options=new URLSearchParams({route:r.id,from:r.from,to:r.to,car:run.car.id,km:r.longDrive?'long':'sprint'});
   for(const key of ['hour','job','tune','drive','traffic','light','view','rain','bots','opponent']){
     if(cfg.has(key))options.set(key,cfg.get(key))
   }
   if(r.reverse)options.set('reverse',1);
   u.hash=options;return {link:u.href,setup:true}
 }
 function paint(canvas,card,sky,car){
   canvas.width=1080;canvas.height=1350;
   const c=canvas.getContext('2d',{alpha:false});
   const white='#f7faff',muted='#bfd0e0',dark='#07121e',accent=card.accent;
   function block(x,y,w,h,colour){c.fillStyle=colour;c.fillRect(x,y,w,h)}
   function text(s,x,y,size,width,colour=white,font='Body',align='left'){
     c.font='700 '+size+'px '+font+', Arial, sans-serif';
     c.fillStyle=colour;c.textAlign=align;c.fillText(String(s),x,y,width)
   }
   function dot(x,y,r,colour){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=colour;c.fill()
   }
   block(0,0,1080,1350,dark);
   const backdrop=c.createLinearGradient(0,0,1080,780);
   backdrop.addColorStop(0,card.ink);backdrop.addColorStop(1,'#526887');
   block(0,0,1080,840,backdrop);
   if(sky){
     const scale=Math.max(1080/sky.width,820/sky.height);
     c.globalAlpha=.82;c.drawImage(sky,(1080-sky.width*scale)/2,0,sky.width*scale,sky.height*scale);c.globalAlpha=1
   }
   const fade=c.createLinearGradient(0,0,0,830);
   for(const [stop,col] of [[0,'#04101aec'],[.35,'#04101a99'],[.62,'#04101a18'],[1,dark]])fade.addColorStop(stop,col);
   block(0,0,1080,841,fade);
   for(let k=0;k<3;k++){
     c.save();c.translate(63+k*25,52);c.transform(1,0,-.32,1,0,0);
     block(0,0,15,38,accent);c.restore()
   }
   text('HIGHWAY RUSH',142,90,48,460,white,'Race');
   text(card.label.toUpperCase(),1020,88,31,440,accent,'Cond','right');
   block(60,120,960,2,'#ffffff4d');
   text(card.metric,53,329,204,960,white,'Race');
   text(card.city.toUpperCase()+'   /   '+card.distance,64,392,39,941,accent,'Body');
   // Draw product art on the street horizon with a grounded contact shadow.
   if(car){
     const scale=Math.min(948/car.width,421/car.height),w=scale*car.width,h=scale*car.height;
     c.save();c.translate(540,791);c.scale(1,.14);
     const s=c.createRadialGradient(0,0,10,0,0,510);
     s.addColorStop(0,'#000000ef');s.addColorStop(1,'#00000000');
     block(-510,-510,1020,1020,s);c.restore();
     c.drawImage(car,(1080-w)/2,835-h,w,h)
   }else text(card.name.toUpperCase(),60,685,124,950,white,'Race');
   text(card.name,60,912,58,950,white,'Cond');
   text(card.road,60,969,37,950,muted);
   block(75,1024,930,5,'#556270');
   dot(75,1026,14,accent);dot(75,1026,6,dark);
   for(let j=0;j<4;j++)for(let k=0;k<4;k++)if((j+k)%2===0)block(983+j*9,1008+k*9,9,9,white);
   text(card.start,60,1095,33,453);text(card.end,1020,1095,33,453,white,'Body','right');
   block(60,1145,960,2,'#ffffff40');
   const width=960/Math.max(1,card.facts.length);
   card.facts.forEach(([title,value],i)=>{
     const x=60+i*width;text(title.toUpperCase(),x,1212,25,width-16,muted);
     text(value,x,1285,62,width-12,accent,'Cond')
   });
   block(0,1338,1080,12,accent)
 }
 function art(name){
   return new Promise(resolve=>{
     if(!/^[a-z0-9-]+$/.test(name))return resolve(null);
     const img=new Image();
     img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src='art/'+name+'.webp'
   })
 }
 async function prepare(box,run){
   const el=selector=>box.querySelector(selector);
   const status=el('output'),canvas=el('canvas');
   try{
     const card=summary(run);
     if(!card)throw Error();
     let links={};
     try{links=challenge(run,card)}catch{}
     const check=el('input'),copy=el('.copy99'),share=el('.share99'),save=el('.save99'),manual=el('textarea');
     const url=()=>check.checked?links.ghost:links.link;
     check.checked=false;check.parentElement.hidden=!links.ghost;
     copy.hidden=!links.link;
     function update(){
       manual.hidden=true;copy.hidden=!url();
       copy.textContent=check.checked?'Copy ghost link':links.setup?'Copy setup link':'Copy challenge';
       status.textContent=check.checked?'The link includes your driving line, speed and time.':
        links.setup?'The link opens the same drive settings.':links.link?'The link shares your result and this challenge.':'Only the card will be shared.'
     }
     check.onchange=update;
     copy.onclick=async()=>{
       const value=url();if(!value)return;
       try{await navigator.clipboard.writeText(value);status.textContent='Link copied.'}
       catch{manual.hidden=false;manual.value=value;manual.focus();manual.select();status.textContent='Copy the selected link.'}
     };
     const [sky,car]=await Promise.all([art(card.sky),art(card.art)]);
     if(!box.isConnected)return;
     paint(canvas,card,sky,car);canvas.hidden=false;
     canvas.setAttribute('aria-label',card.road+' · '+card.name+' · '+card.metric);
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!blob||!box.isConnected)throw Error();
     const name='highway-rush-'+card.city.toLowerCase()+'.png';
     save.onclick=()=>{
       const anchor=document.createElement('a'),href=URL.createObjectURL(blob);
       anchor.href=href;anchor.download=name;anchor.click();
       setTimeout(()=>URL.revokeObjectURL(href),30000);
       status.textContent='PNG download requested.'
     };
     save.hidden=false;update();
     if(typeof File==='function'&&navigator.share&&navigator.canShare){
       const files=[new File([blob],name,{type:'image/png'})];
       let usable=false;
       try{usable=navigator.canShare({files})}catch{}
       if(usable){
         share.hidden=false;
         share.onclick=async()=>{
           const link=url();
           const data={files,title:'Highway Rush',text:card.road+' · '+card.name+' · '+card.metric};
           if(link)data.url=link;
           try{await navigator.share(data);status.textContent='Shared.'}
           catch(e){status.textContent=e.name==='AbortError'?'Sharing cancelled.':'Save the image and copy the link separately.'}
         }
       }
     }
   }catch{
     if(box.isConnected)status.textContent='Card unavailable. Your race result is unchanged.'
   }
 }
 function mount(run,panel){
   if(!eligible(run,panel)||typeof document==='undefined')return;
   const root=document.querySelector?.('#modalInner');
   if(!root||root.querySelector('.card99'))return;
   const score=root.querySelector('.rushReel')||root.querySelector('.bigtime,.cupFinish,.arRecap,.festResult,.finish60');
   if(!score)return;
   const box=document.createElement('details');
   box.className='card99';
   box.innerHTML='<summary>Share race card</summary><canvas hidden role="img"></canvas>'+
    '<label hidden><input type="checkbox"> Include my ghost in the link</label>'+
    '<div><button type="button" class="share99" hidden>Share card</button><button type="button" class="save99" hidden>Save PNG</button><button type="button" class="copy99" hidden>Copy challenge</button></div>'+
    '<textarea readonly hidden aria-label="Race link"></textarea><output role="status">Preparing your card…</output>';
   box.addEventListener('click',e=>e.stopPropagation());
   box.addEventListener('toggle',()=>{if(box.open&&!box.dataset.ready){box.dataset.ready='1';void prepare(box,run)}});
   score.after(box)
 }
 return {mount}
})();
