/* welcome.js */
'use strict';

// Handling is a personal control. Shared races and ranked runs decide
// separately whether the assist applies.
function selectedAssist(){return welcome.assisted()}
function setAssist(value){welcome.setAssisted(value)}

const welcome=(()=>{
 let screen,backButton,assist;
 const preferences={
  handling:[['easy','Easy'],['standard','Standard']],
  traffic:[['empty','Clear'],['light','Light'],['normal','Regular'],['live','Adaptive'],['jam','Jam']],
  weather:[['clock','Auto'],['dusk','Sunset'],['day','Day'],['night','Night'],['rain','Monsoon']]
 };
 const assisted=()=>assist??=storage.get('assist',true)!==false;
 function setAssisted(value){
  assist=!!value;
  storage.set('assist',assist);
  if(screen)screen.querySelector('#quickHandling').value=assist?'easy':'standard'
 }
 function choice(name,label){
  return '<label>'+(name==='weather'?'<span id="dayLabel">Lighting</span>':label)+'<select id="quick'+label+'" name="'+name+'" aria-label="'+label+'">'+
    preferences[name].map(([id,text])=>'<option value="'+id+'">'+text+'</option>').join('')+
    '</select>'+icon('down')+'</label>'
 }
 function tile(action,symbol,label,caption){
  return '<button type="button" data-launch="'+action+'" aria-label="'+label+'" aria-describedby="start-'+action+'">'+symbol+
   '<span><strong>'+label+'</strong><small id="start-'+action+'">'+caption+'</small></span>'+icon('next')+'</button>'
 }
 function draw(){
  const road=routes.find(r=>r.id==='east');
  const garageIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20V8l10-5 10 5v12M6 19v-4l1.6-4.2h8.8L18 15v4H6zm0-4h12M7 20v1m10-1v1"/></svg>';
  const locateIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/></svg>';
  return '<div class="startStage">'+
   '<div class="startTools">'+
     '<div class="startMark"><i class="stripes"></i>Bengaluru<span lang="kn">ಬೆಂಗಳೂರು</span></div>'+
     '<nav aria-label="Game options">'+
       '<button data-launch="daily" aria-label="Daily challenge">'+icon('timer')+'Daily<span> challenge</span></button>'+
       '<button data-cmd="radio" title="Choose music" aria-label="Choose music">'+icon('radioIcon')+'<span>Radio</span></button>'+
       '<button data-cmd="help" aria-label="How to play" title="How to play">'+icon('gamepad')+'<span>How to play</span></button>'+
       '<button data-cmd="audio" aria-label="Sound"></button>'+
     '</nav>'+
   '</div>'+
   '<h1 id="startTitle" aria-label="BLR Highway Rush"><span>BLR</span> <span>Highway</span> <span>Rush</span></h1>'+
   '<div class="startMotor"><div><img alt="" draggable="false" fetchpriority="high"></div></div>'+
   '<section class="startRun" aria-label="Quick drive setup">'+
     '<button id="quickDrive" data-launch="quick" aria-label="Quick drive" aria-describedby="quickRoute" aria-keyshortcuts="Enter">'+icon('flag')+
       '<span><strong>Quick drive</strong><small id="quickRoute">'+road.stops[0]+' → '+road.stops.at(-1)+' · '+kmLabel(road.km)+'</small></span>'+
       '<svg viewBox="0 0 26 24" aria-hidden="true"><path d="M4 5l7 7-7 7m10-14 7 7-7 7" stroke-width="3"/></svg>'+
     '</button>'+
     '<div class="startOptions">'+choice('handling','Handling')+choice('traffic','Traffic')+choice('weather','Weather')+'</div>'+
   '</section>'+
   '<section class="startModes" aria-label="More ways to play">'+
      tile('jobs',icon('timer'),'Missions',errands.length+' timed challenges')+
      tile('nearby',locateIcon,'Use my location','Weather & nearby routes')+
      tile('garage',garageIcon,'Garage',cars.length+' cars · '+routes.length+' routes · Darshini')+
   '</section>'+
  '</div>'
 }
 function show(focus=false){
  if(mode!=='home'||modal.open)return;
  const car=cars[ci],hero=screen.querySelector('.startMotor img');
  hero.src='art/'+(car.sprite||car.id)+'.webp';
  hero.alt=car.year+' '+car.name+' '+car.engine;
  const quick=storage.get('quickDrive',{});
  for(const name of ['traffic','weather']){
   const input=screen.querySelector('[name='+name+']');
   input.value=preferences[name].some(([id])=>id===quick[name])?quick[name]:name==='traffic'?'live':'clock'
  }
  screen.querySelector('#quickHandling').value=assisted()?'easy':'standard';
  $('#home').hidden=true;
  sound.sync();
  screen.hidden=false;
  if(typeof timeLog!=='undefined')timeLog.welcome(screen);
  paintTime();
  screen.scrollTop=0;
  if(focus)screen.querySelector('#quickDrive').focus({preventScroll:true})
 }
 function paintTime(){
  if(!screen||screen.hidden)return;
  const weather=$('#quickWeather').value,now=new Date(),h=now.getHours();
  const clock=String(h).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
  const tag=$('#dayLabel');
  if(tag)tag.textContent=weather==='clock'?'Sky · '+clock:'Sky';
  screen.dataset.sky=weather==='clock'?(h>=19||h<6?'night':h>=17||h===6?'dusk':'day'):weather
 }
 function garage(){
  screen.hidden=true;
  $('#home').hidden=false;
  revealCar();
  backButton.focus({preventScroll:true})
 }
 function launch(action){
  if(mode!=='home'||modal.open||screen.hidden)return;
  garage();
  if(action==='quick'){
   const weather=$('#quickWeather').value;
   Object.assign(prefs,{job:null,section:null,longDrive:false,reverse:false,opponent:'solo',
    density:$('#quickTraffic').value,hour:-1,clockZone:'device',light:weather==='rain'?'day':weather,rain:Number(weather==='rain')});
   storage.set('prefs',prefs);
   showRoute(routes.findIndex(r=>r.id==='east'));
   command('start')
  }else if(action!=='garage')command(action)
 }
 function keydown(event){
  if(mode!=='home'||modal.open||event.metaKey||event.ctrlKey||event.altKey)return;
  if(screen.hidden){
   if(event.code==='Escape'&&!event.repeat)show(true);
   return
  }
  // Preserve the browser's native keyboard / iOS picker behavior.
  if(event.target?.tagName==='SELECT'){
   event.stopImmediatePropagation();return
  }
  if(event.code==='ArrowLeft'||event.code==='ArrowRight')event.stopImmediatePropagation();
  if(event.code==='Enter'&&event.target?.tagName!=='BUTTON'){
   event.stopImmediatePropagation();event.preventDefault();
   if(!event.repeat)launch('quick')
  }
 }
 function boot(){
  if(screen)return;
  const brand=$('#home .brand');
  backButton=document.createElement('button');
  backButton.id='mainMenu';
  backButton.innerHTML=icon('prev')+'Main menu';
  backButton.addEventListener('click',event=>{event.stopPropagation();show(true)});
  brand.before(backButton);
  screen=document.createElement('main');
  screen.id='welcome';
  screen.hidden=true;
  screen.setAttribute('aria-labelledby','startTitle');
  screen.innerHTML=draw();
  $('#home').after(screen);
  screen.addEventListener('click',event=>{
   const button=event.target.closest('[data-launch]');
   if(button){event.stopPropagation();launch(button.dataset.launch)}
  });
  screen.addEventListener('change',event=>{
   paintTime();
   if(event.target.name==='handling')setAssisted(event.target.value==='easy');
   else storage.set('quickDrive',{traffic:$('#quickTraffic').value,weather:$('#quickWeather').value})
  });
  window.addEventListener('keydown',keydown,true);
  window.addEventListener('hashchange',()=>{
   if(!screen.hidden&&/ghost=|daily=/.test(window.location.hash))garage()
  });
  const refresh=()=>{if(!document.hidden&&mode==='home')paintTime()};
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  if(typeof window.setInterval==='function')window.setInterval(refresh,10000);
  const url=new URL(window.location.href);
  if(!fromSetup&&!['play','car','fm','sponsor','room','daily','race'].some(key=>url.searchParams.has(key))
   &&!/ghost=|daily=|route=/.test(url.hash))show()
 }
 return {boot,assisted,setAssisted}
})();

;
/* rewind.js */
'use strict';

// Recent photo poses only. A drive owns its history through a weak key, so
// replacing the live race releases the whole buffer without a teardown hook.
const driveMemory=(()=>{
 const history=new WeakMap(),limit=80,period=.1;
 // Reserve one slot for a sample at the live instant. Scrubbing one step
 // back must always show a strictly earlier moment.
 const capacity=limit+1;

 const damage=d=>d&&({front:d.front,rear:d.rear,left:d.left,right:d.right,total:d.total});
 const turn=m=>m&&({elapsed:m.elapsed,seconds:m.seconds,home:m.home,to:m.to,hold:m.hold});
 function actor(o){
  if(!o)return o;
  return {
   type:o.type,kind:o.kind,w:o.w,x:o.x,z:o.z,prevX:o.prevX,prevZ:o.prevZ,
   v:o.v,vx:o.vx,speed:o.speed,lean:o.lean,yaw:o.yaw,brake:o.brake,
   side:o.side,elapsed:o.elapsed,phase:o.phase,passed:o.passed,hit:o.hit,
   hidden:o.hidden,hornUntil:o.hornUntil,slot:o.slot,q:o.q,
   rival:o.rival,ghost:o.ghost,car:o.car,art:o.art,road:o.road,finishTime:o.finishTime,
   damage:damage(o.damage),merge:turn(o.merge),pullOut:turn(o.pullOut),
   boarding:o.boarding&&{q:o.boarding.q,left:o.boarding.left}
  }
 }
 function traffic(list,dist){
  // Cover the orbit camera behind us and the furthest classic draw ahead.
  // The traffic solver already flattens jam rows into this list.
  const seen=[];
  for(const o of list){
   if(o.z<dist-120||o.z>dist+270)continue;
   seen.push(actor(o));
   if(seen.length===64)break
  }
  return seen
 }
 function pose(g){
  const m=g.motorState,f=g.fuel;
  return {
   time:g.time,dist:g.dist,v:g.v,x:g.x,vx:g.vx,yaw:g.yaw,steer:g.steer,bodyRoll:g.bodyRoll,
   longG:g.longG,drift:g.drift,boost:g.boost,brake:g.brake,assistBraking:g.assistBraking,
   wall:g.wall,rough:g.rough,flash:g.flash,bump:g.bump,surge:g.surge,lensTime:g.time,
   checkpoint:g.checkpoint,hpIndex:g.hpIndex,checkIndex:g.checkIndex,workIndex:g.workIndex,
   hits:g.hits,passes:g.passes,damage:damage(g.damage),
   motorState:m&&{heat:m.heat,gear:m.gear,rpm:m.rpm,rev:m.rev,cvt:m.cvt},
   fuel:f&&{kind:f.kind,level:f.level,next:f.next,stations:f.stations},
   trafficFlow:g.trafficFlow&&{time:g.trafficFlow.time},
   traffic:traffic(g.traffic||[],g.dist),streetUsers:g.streetUsers?.map(actor),
   pursuit:actor(g.pursuit),rival:actor(g.rival),extraRivals:g.extraRivals?.map(actor),
   skids:g.skids?.map(p=>({x:p.x,z:p.z,strength:p.strength}))
  }
 }
 function step(g){
  if(!g||g.multi||g.awaitThrottle||!Number.isFinite(g.time))return;
  const now=g.time;
  let h=history.get(g);
  if(!h||now<h.last){
   h={frames:new Array(capacity),head:0,count:0,last:now,due:now};
   history.set(g,h)
  }
  h.last=now;
  if(!(g.v>0)||now+1e-7<h.due)return;
  h.frames[h.head]=pose(g);
  h.head=(h.head+1)%capacity;
  if(h.count<capacity)h.count++;
  // Keep fractional steps on cadence, but don't backfill an idle period.
  h.due=(now-h.due>=period?now:h.due)+period
 }
 function skip(h,g){return h.frames[(h.head+limit)%capacity].time>=g.time?1:0}
 function length(g){
  const h=g&&!g.multi&&history.get(g);
  return h?.count?Math.min(limit,h.count-skip(h,g)):0
 }
 function at(g,k){
  const index=Math.min(Math.trunc(k),length(g));
  if(!(index>0))return g;
  const h=history.get(g);
  const saved=h.frames[(h.head-index-skip(h,g)+capacity)%capacity];
  // Give renderers a fresh pose even when revisiting the same frame. Never
  // retain scene data, user input, GPS, network identities or a full game.
  const frame=pose(saved);
  frame.route=g.route;frame.path=g.path;frame.blocks=g.blocks;frame.photo=g.photo;
  frame.car=g.car;frame.stats=g.stats;frame.index=g.index;frame.half=g.half;
  frame.night=g.night;frame.sky=g.sky;frame.sprite=g.sprite;frame.street=g.street;
  frame.views=g.views;frame.districts=g.districts;frame.gates=g.gates;
  frame.lights=g.lights;frame.holes=g.holes;frame.works=g.works;frame.speedChecks=g.speedChecks;
  return frame
 }
 return {step,length,at}
})();

;
/* photo.js */
'use strict';
// Photo mode freezes only a local run. Compositing is synchronous with
// the WebGL draw, so normal driving doesn't need preserveDrawingBuffer.
const drivePhoto=(()=>{
 let sheetNode,gesture,session,redraw=0,playFrame=0;
 function stopReplay(){
   if(playFrame)cancelAnimationFrame(playFrame);
   playFrame=0;
   sheetNode.querySelector('[data-photo=replay]').textContent='Replay'
 }
 function replay(){
   if(playFrame)return stopReplay();
   if(!session?.frames)return;
   if(!session.offset)session.offset=session.frames;
   const button=sheetNode.querySelector('[data-photo=replay]');
   button.textContent='Stop';
   paint();
   let start;
   const next=t=>{
    if(!session)return;
    start??=t;
    if(t-start>=98){
     start=t;session.offset--;paint()
    }
    if(session.offset>0&&!document.hidden)playFrame=requestAnimationFrame(next);
    else stopReplay()
   };
   playFrame=requestAnimationFrame(next)
 }
 function flush(){
   if(!session)return;
   const gl=world.dataset.renderer==='webgl2';
   if(session.gl&&!gl){
     session.gl=false;session.zoom=1;session.cockpit=false;
     sheetNode.querySelector('.orbitOptions').hidden=true;
     sheetNode.querySelector('.classicOptions').hidden=false;
     sheetNode.querySelector('#zoomLens').value='100'
   }
   world.style.transformOrigin=session.cockpit?'50% 50%':'50% 65%';
   world.style.transform=gl?'':'scale('+session.zoom+')';
   sheetNode.querySelector('#scaleText').textContent=session.zoom.toFixed(1)+'×';
   sheetNode.querySelector('.imageStamp').hidden=!session.stamp;
   for(const el of sheetNode.querySelectorAll('[data-angle]'))
     el.setAttribute('aria-pressed',String(Math.abs(session.yaw-Number(el.dataset.angle))<.1));
   for(const el of sheetNode.querySelectorAll('[data-seat]'))
     el.setAttribute('aria-pressed',String(session.cockpit===(el.dataset.seat==='inside')))
 }
 function paint(){
   if(!session||!g)return;
   if(!session.gl)prefs.view=session.cockpit?'cockpit':'chase';
   const pose=session.offset?driveMemory.at(g,session.offset):g;
   session.metres=Math.round(pose.dist);
   session.caption=pose.car.year+' '+pose.car.name+'   /   '+pose.route.name+'   /   '+Math.round(pose.v)+' km/h';
   sheetNode.querySelector('.imageStamp span').textContent=session.caption;
   const stamp=session.offset?'−'+Math.max(.1,g.time-pose.time).toFixed(1)+' s':'Now';
   const slider=sheetNode.querySelector('#reviewLens');
   slider.value=String(session.frames-session.offset);
   slider.setAttribute('aria-valuetext',stamp);
   sheetNode.querySelector('#momentText').textContent=stamp;
   try{drawFrame(pose);flush()}finally{prefs.view=session.oldView}
 }
 function schedule(){
   if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;paint()})
 }
 function close(){
   if(!session)return;
   if(redraw)cancelAnimationFrame(redraw);
   redraw=0;gesture=null;stopReplay();
   sheetNode.close();$('#race').classList.remove('framing');
   prefs.view=session.oldView;
   world.style.transform='';world.style.transformOrigin='';delete g.photo;session=null;
   drawFrame(g);openPage('pause')
 }
 function capture(){
   if(!session)return;
   const notice=sheetNode.querySelector('[role=status]');
   const job=session;
   try{
    stopReplay();paint();
    const filename='BLR-Rush-'+g.route.id+'-'+g.car.id+'-'+job.metres+'m.jpg';
    const photo=makeTile(W,H,c=>{
      if(job.gl){
        c.drawImage($('#horizon3d'),0,0,W,H);c.drawImage($('#track3d'),0,0,W,H)
      }
      const z=job.gl?1:job.zoom;
      c.drawImage(world,(1-z)*W/2,(1-z)*H*(job.cockpit?.5:.65),W*z,H*z);
      if(job.stamp){
       const unit=Math.min(H,W);
       c.fillStyle=ramp(c,0,0,0,unit*.18,['#080e19ad','#080e1900']);c.fillRect(0,0,W,unit*.18);
       c.font='700 '+Math.round(unit*.049)+'px Race, sans-serif';
       c.fillStyle='#c1ff29';c.fillText('BLR HIGHWAY RUSH',unit*.04,unit*.075);
       c.fillStyle='#fff';c.font='700 '+Math.round(unit*.023)+'px Body, sans-serif';
       c.fillText(job.caption,unit*.04,unit*.114,W-unit*.08)
      }
    });
    notice.textContent='Preparing photo…';
    photo.toBlob(blob=>{
      if(session!==job)return;
      if(!blob){notice.textContent='Couldn’t create photo. Try again.';return}
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;a.download=filename;
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      notice.textContent='Photo ready · Check downloads'
    },'image/jpeg',.965)
   }catch{notice.textContent='Your browser could not export this photo.'}
 }
 function controls(){
   const d=document.createElement('dialog');
   d.id='photoStudio';d.setAttribute('aria-label','Photo mode');
   d.innerHTML='<div class="lensFrame" aria-hidden="true"></div>'+
    '<div class="imageStamp"><b>BLR HIGHWAY RUSH</b><span></span></div>'+
    '<button class="photoBack" data-photo="close">Back to pause</button>'+
    '<div class="memoryBar"><button data-photo="replay">Replay</button>'+
    '<input type="range" id="reviewLens" aria-label="Recent drive" min="0" max="80" step="1" value="80">'+
    '<span id="momentText">Now</span></div>'+
    '<div class="lensTools"><div class="orbitOptions"><small>Drag the scene to orbit</small>'+
    '<div><button data-angle="0">Rear</button><button data-angle="90">Side</button><button data-angle="145">Front</button></div></div>'+
    '<div class="classicOptions"><small>Camera</small><div><button data-seat="outside">Chase</button><button data-seat="inside">Cockpit</button></div></div>'+
    '<label class="zoomLine"><span>Zoom <output id="scaleText"></output></span><input type="range" value="100" min="100" max="180" step="5" id="zoomLens"></label>'+
    '<div class="printOptions"><button data-photo="stamp" aria-pressed="true">Caption</button><button data-photo="save">'+icon('camera')+' Save photo</button></div></div>'+
    '<p role="status"></p>';
   document.body.append(d);
   d.addEventListener('cancel',e=>{e.preventDefault();close()});
   d.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!session)return;
    const cmd=b.dataset.photo;
    e.stopPropagation();
    if(cmd==='close')return close();
    if(cmd==='replay')return replay();
    if(cmd==='save')return capture();
    if(cmd==='stamp'){session.stamp=!session.stamp;b.setAttribute('aria-pressed',String(session.stamp))}
    if(b.hasAttribute('data-angle')){session.yaw=Number(b.dataset.angle);session.elevation=.18}
    if(b.hasAttribute('data-seat'))session.cockpit=b.dataset.seat==='inside';
    paint()
   });
   d.addEventListener('input',e=>{
     if(!session)return;
     if(e.target.id==='reviewLens'){
      stopReplay();session.offset=clamp(session.frames-Number(e.target.value),0,session.frames)
     }else session.zoom=Number(e.target.value)/100;
     schedule()
   });
   document.addEventListener('visibilitychange',()=>{if(session&&document.hidden)stopReplay()});
   d.addEventListener('pointerdown',e=>{
    if(!session?.gl||!e.target.closest('.lensFrame'))return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:session.yaw,elevation:session.elevation};
    d.setPointerCapture(e.pointerId)
   });
   d.addEventListener('pointermove',e=>{
    if(!session||gesture?.id!==e.pointerId)return;
    session.yaw=(gesture.yaw+(gesture.x-e.clientX)/innerWidth*310+360)%360;
    session.elevation=clamp(gesture.elevation+(e.clientY-gesture.y)/innerHeight*1.22,-.036,.84);
    schedule()
   });
   d.addEventListener('lostpointercapture',()=>{gesture=null});
   d.addEventListener('keydown',e=>{
    if(!session||e.target.tagName==='INPUT'||!session.gl)return;
    if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault();session.yaw=(session.yaw+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0)+360)%360;
     session.elevation=clamp(session.elevation+(e.key==='ArrowUp'?.03:e.key==='ArrowDown'?-.03:0),-.036,.84);schedule()
    }
   });
   return d
 }
 function open(){
   if(mode!=='paused'||!g||g.multi||session)return;
   dismiss();panel='photo';
   sheetNode??=controls();
   session=g.photo={gl:world.dataset.renderer==='webgl2',yaw:325,elevation:.19,zoom:1,
    cockpit:prefs.view==='cockpit',oldView:prefs.view,stamp:true,
    frames:typeof driveMemory!=='undefined'?driveMemory.length(g):0,offset:0};
   sheetNode.querySelector('.memoryBar').hidden=!session.frames;
   sheetNode.querySelector('#reviewLens').max=String(session.frames);
   sheetNode.querySelector('.orbitOptions').hidden=!session.gl;
   sheetNode.querySelector('.classicOptions').hidden=session.gl;
   sheetNode.querySelector('[data-photo=stamp]').setAttribute('aria-pressed','true');
   sheetNode.querySelector('[role=status]').textContent='';
   sheetNode.querySelector('#zoomLens').value='100';
   $('#race').classList.add('framing');
   sheetNode.showModal();paint()
 }
 return {open,close,paint,active:()=>!!session}
})();

;
/* streak.js */
'use strict';

// A personal challenge on solo drives. Observe the game's resolved distance
// and overtake counters without changing a race, a vehicle or its score.
const cleanRun=(()=>{
 const gates=[100,250,500,1000,2000,3500,5000,7500,10000,15000,20000,30000,50000,75000,100000,150000,200000,250000];
 const next=(metres,length)=>Math.min(length,gates.find(m=>m>metres)??length);
 const distance=m=>m>=1000&&m%100===0?m/1000+' km':m+' m';
 const passes=(n,clean=false)=>n+(clean?' clean':'')+' pass'+(n===1?'':'es');
 const eligible=run=>!!run&&!run.daily&&!run.multi&&!run.mission&&!run.tharRun&&!run.rival;
 let visible,widget,caption,passCount,bar;
 const enabled=()=>visible??=storage.get('cleanChallenge',true)!==false;
 function bestAt(key,length){
  const n=storage.get(key,0);
  return Number.isSafeInteger(n)&&n>0&&n<=length?n:0
 }
 function target(metres,remaining){
  // After a late reset make the finish line itself the last attainable goal.
  return next(metres,Math.max(1,Math.floor(remaining)))
 }

 function start(run){
  if(widget)widget.hidden=true;
  if(!eligible(run)||!enabled())return;
  const key='cleanBest-'+recordKey(run.route);
  const end=run.route.length,prior=bestAt(key,end);
  // A resumed drive starts at the saved odometer and overtake count.
  run.streak={
   key,prior,end,saved:prior,origin:run.dist,offset:run.passes,hits:run.hits,reds:run.reds,holes:run.potholes,
   metres:0,passes:0,lastGate:0,longest:0,bestPasses:0,goal:target(0,end-run.dist),
   notice:'',status:'',ttl:0,drawn:-1
  }
 }
 function save(s){
  // Checkpoints, breaks and summaries only. Never write every frame.
  if(s.longest<=s.saved)return;
  const current=bestAt(s.key,s.end);
  if(current<s.longest)storage.set(s.key,s.longest);
  s.saved=Math.max(current,s.longest)
 }
 function flash(s,text,seconds,status=''){
  s.notice=text;s.ttl=seconds;s.status=status;s.drawn=-1
 }
 function step(run,dt){
  const s=run.streak;
  if(!s||run.awaitThrottle||!eligible(run))return;
  if(s.ttl>0&&(s.ttl-=dt)<=0)flash(s,'',0);
  const end=run.route.length,at=Math.min(end,run.dist);
  if(run.wall||run.hits!==s.hits||run.reds!==s.reds||run.potholes!==s.holes){
   if(s.metres||s.passes){
    const reason=run.reds!==s.reds?'Red light':run.potholes!==s.holes?'Pothole':'Contact';
    save(s);flash(s,reason+' · Reset',1,'reset')
   }
   s.origin=at;s.offset=run.passes;s.metres=s.passes=s.lastGate=0;
   s.hits=run.hits;s.reds=run.reds;s.holes=run.potholes;
   s.goal=target(0,end-at);return
  }
  const count=Math.max(0,run.passes-s.offset);
  const advanced=count>s.passes;
  s.metres=Math.max(0,Math.floor(at-s.origin));
  s.passes=count;
  if(s.metres>s.longest||s.metres===s.longest&&count>s.bestPasses){
   s.longest=s.metres;s.bestPasses=count
  }
  if(s.metres>=s.goal&&s.metres>s.lastGate){
   flash(s,distance(s.goal)+' clean ✓',1.25,'level');
   s.lastGate=s.goal;
   s.goal=target(s.metres,end-s.origin);save(s)
  }else if(advanced&&s.status!=='level')flash(s,passes(count,true),.8,'pass')
 }
 function mount(){
  widget=document.createElement('div');
  widget.id='cleanStreak';
  widget.setAttribute('role','group');
  widget.setAttribute('aria-label','Clean driving streak');
  widget.innerHTML='<span id="streakLabel"></span><b id="streakPasses"></b><i id="streakBar" aria-hidden="true"></i>';
  $('#progress').append(widget);
  caption=$('#streakLabel');passCount=$('#streakPasses');bar=$('#streakBar')
 }
 function hud(run){
  const s=run.streak;
  if(!s||!eligible(run)||run.awaitThrottle){
   if(widget&&!widget.hidden)widget.hidden=true;
   return
  }
  if(!widget)mount();
  if(widget.hidden)widget.hidden=false;
  if(s.drawn===s.metres)return;
  s.drawn=s.metres;
  const km=s.goal>=1000&&s.goal%10===0;
  const goal=km?s.goal/1000+' km':s.goal+' m',value=km?Math.floor(s.metres/10)/100:s.metres;
  caption.textContent=s.notice||'Clean '+value+' / '+goal;
  passCount.textContent=s.passes&&!s.notice?passes(s.passes):'';
  widget.dataset.status=s.status;
  bar.style.transform='scaleX('+Math.min(1,s.metres/s.goal)+')'
 }
 function summary(run){
  const s=run.streak;
  if(!s||!eligible(run))return '';
  save(s);
  const end=run.route.length,finished=run.dist>=end;
  const metres=finished?s.longest:s.metres,count=finished?s.bestPasses:s.passes;
  const goal=finished?next(metres,end):s.goal;
  const title=finished?'Longest clean streak':'Clean streak';
  const best=s.longest>s.prior&&s.longest===s.saved?'New best':'Personal best';
  return '<section class="cleanRecap" aria-label="Clean driving challenge">'+
    '<div><strong>'+title+'</strong><b>'+distance(metres)+' · '+passes(count)+'</b></div>'+
    '<div>'+best+' '+(s.saved?distance(s.saved):'—')+'<span>'+(metres>=end?'Repeat ':finished?'Next run · ':'Next goal · ')+distance(goal)+'</span></div>'+
    '</section>'
 }
 function settings(){
  if(g&&!eligible(g))return '';
  const on=enabled();
  return '<div class="region">Clean streak</div><div class="presets" role="group" aria-label="Clean streak">'+
   '<button data-cmd="streakOn" aria-pressed="'+on+'">On</button>'+
   '<button data-cmd="streakOff" aria-pressed="'+!on+'">Off</button></div>'+
   '<p class="note">Drive solo without hitting traffic, barriers or potholes. Stop at red lights. This device saves your best streak for each route and traffic level.</p>'
 }
 function action(cmd){
  if(cmd!=='streakOn'&&cmd!=='streakOff')return false;
  const on=cmd==='streakOn';
  if(panel!=='settings'||g&&!eligible(g)||on===enabled())return true;
  storage.set('cleanChallenge',on);visible=on;
  if(g){
   if(on)start(g);
   else{delete g.streak;if(widget)widget.hidden=true}
  }
  for(const name of ['streakOn','streakOff'])$('[data-cmd='+name+']')?.setAttribute('aria-pressed',String(cmd===name));
  return true
 }
 return {start,step,hud,summary,settings,action}
})();

;
/* weekend.js */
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

;
/* timelog.js */
'use strict';
// Best times already live in the game save. A log entry, its splits and the
// car setup are kept only on explicit Save. Public posts are handled separately.
const timeLog=(()=>{
 const states=new WeakMap(),book='driveLog',reminder='driveReminder',limit=24;
 const html=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const valid=n=>Number.isSafeInteger(n)&&n>0&&n<86400000;
 const read=()=>{
  const list=storage.get(book,[]);
  return Array.isArray(list)?list.filter(r=>r&&valid(r.cs)&&typeof r.key==='string'&&typeof r.name==='string'&&typeof r.car==='string'&&Number.isFinite(new Date(r.ts).getTime())).slice(0,limit):[]
 };
 const clock=cs=>raceTime((cs+.0001)/100);
 const delta=n=>n===0?'Matched your best':(Math.abs(n)/100).toFixed(2)+' s '+(n<0?'quicker':'off your best');
 const date=n=>new Date(n).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
 const button=(cmd,label)=>'<button type="button" data-cmd="'+cmd+'">'+label+'</button>';
 let offer=null,skipped=null;
 // Interpolate at each junction, including the Adugodi and Madiwala
 // marks. A resumed long drive has no earlier split data, so skip its chart.
 function step(run,prev,dt){
  if(run.multi||run.tharRun)return;
  let s=states.get(run);
  const {dist,route,time,hits,reds}=run;
  if(!s){
   s={next:1,marks:[0],hits:prev>0?hits:0,reds:prev>0?reds:0,resumed:prev>.01};
   states.set(run,s)
  }
  if(reds>s.reds||hits>s.hits){
   const red=reds>s.reds;
   if(!s.event||red&&!s.event.red){
    const i=Math.max(0,lastPassed(route.marks,dist));
    s.event={red,where:i,metres:Math.max(0,Math.round(dist-route.marks[i]))}
   }
  }
  s.hits=hits;s.reds=reds;
  const marks=route.marks;
  while(s.next<marks.length-1&&dist>=marks[s.next]){
   const part=dist>prev?Math.min(1,Math.max(0,(dist-marks[s.next])/(dist-prev))):0;
   s.marks.push(Math.round((time-dt*part)*100));s.next++
  }
 }
 function note(run,s,splits,prior){
  const ev=s?.event,stops=run.route.stops;
  if(ev){
   const penalty=ev.red?5:(run.mission||run.daily?3:0);
   const near=ev.metres<8?'at '+html(stops[ev.where]):ev.metres+' m after '+html(stops[ev.where]);
   return (ev.red?'Red light ':'Contact ')+near+(penalty?' cost '+penalty+' s':'')+'. '+(ev.red?'Brake before the line.':'Leave space before changing lanes.')
  }
  if(run.reds)return 'Keep the next junction clear. Each red adds 5 s.';
  if(run.hits)return 'Look a lane ahead to avoid contact on the next run.';
  if(!splits.length)return '';
  let i=-1,gap=0;
  if(Array.isArray(prior?.splits)&&prior.splits.length===splits.length)
   splits.forEach((v,j)=>{const b=prior.splits[j];if(valid(b)&&v-b>gap){gap=v-b;i=j}});
  if(i>=0&&gap>=10)return 'You lost '+(gap/100).toFixed(2)+' s between '+html(stops[i])+' and '+html(stops[i+1])+'. Try a smoother exit.';
  return 'Clean drive. Use these splits to beat your time.'
 }
 const splitTable=(run,splits,prior)=>{
  if(!splits.length)return '';
  return '<details class="logSplits"><summary>'+splits.length+' sector'+(splits.length===1?'':'s')+' · driving time</summary>'+
   splits.map((v,i)=>{
    const past=prior?.splits?.[i],diff=valid(past)?v-past:0;
    return '<div><span>To '+html(run.route.stops[i+1])+'</span><b>'+clock(v)+'</b>'+
     (diff?'<small class="'+(diff<0?'faster':'slower')+'">'+(diff<0?'−':'+')+(Math.abs(diff)/100).toFixed(2)+' s</small>':'')+'</div>'
   }).join('')+'</details>'
 };
 function prompt(entry,home=false,spot=false){
  const context=home||spot?'<span>'+html(entry.name)+' · '+clock(entry.cs)+'</span>':'';
  const publicOption=home&&entry.daily&&entry.daily===today()&&typeof dailyBoard!=='undefined'&&dailyBoard.enabled;
  // A leaderboard link routes through the garage so a new daily cannot start behind the home screen.
  return '<div class="logAsk" id="'+(spot?'spotLogAsk':home?'homeLogAsk':'raceLogAsk')+'" aria-live="polite">'+
   '<b>Nice drive. Save your time?</b>'+context+
   '<div class="logActions">'+button('timeSave','Save on this device')+button('timeLater','Not now')+'</div>'+
   (publicOption?'<button type="button" data-launch="leaderboard">Daily leaderboard '+icon('next')+'</button>':'')+'</div>'
 }
 const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 function result(run,total,won=true,best=run.record){
  const s=states.get(run),r=run.route,daily=run.daily?.key,job=run.mission?.id;
  const raw=Math.round((run.time-(!job&&!daily?run.reds*5:0))*100);
  const splits=s&&!s.resumed&&s.marks.length===r.marks.length-1?s.marks.map((a,i)=>(s.marks[i+1]??raw)-a):[];
  const name=run.mission?.name||(daily?'Daily · ':'')+(r.custom?r.stops[0]+' → '+r.stops.at(-1):r.name);
  const key=daily?'daily-'+daily:[job||'race',recordKey(r),run.assist?'easy':'standard',prefs.rain?'rain':'dry',run.car.id,tuneName()].join('/');
  const entry={key,name,daily,car:run.car.name,ts:Date.now(),cs:Math.floor(total*100+.000001),splits};
  const prior=read().filter(rec=>rec.key===key).sort((a,b)=>a.cs-b.cs)[0];
  const coach=note(run,s,splits,prior);
  const diff=prior&&won?'<strong>'+delta(entry.cs-prior.cs)+' in your log</strong>':'';
  const detail=coach||diff?'<section class="logCoach">'+diff+coach+splitTable(run,splits,prior)+'</section>':'';
  if(!won||!valid(entry.cs))return detail;
  offer=entry;skipped=null;
  // On return, point to an existing personal best. Never save the time, GPS,
  // split telemetry or a name to the log on an unattended finish.
  const record=job?storage.get('missionTimes',{})[job]===total:best;
  if(record){
   const pointer={ts:entry.ts,key,name,car:entry.car,daily,job};
   if(!job&&!daily)pointer.route=recordKey(r);
   storage.set(reminder,pointer)
  }
  return prompt(entry)+detail
 }
 // Existing saves can predate the reminder feature. Offer one previous
 // result using the old local record, respecting an explicit dismissal.
 function earlier(){
  for(let i=0;i<7;i++){
   const day=new Date(Date.now()+19800000-i*86400000).toISOString().slice(0,10);
   const time=storage.get('daily-'+day,null)?.total;
   if(typeof commute==='undefined'||!Number.isFinite(time))continue;
   const d=commute.calendar(day);
   return {ts:Date.now(),daily:day,key:'daily-'+day,name:'Daily · '+d.route.stops[0]+' → '+d.route.stops.at(-1),car:cars[d.car].name}
  }
  const old=storage.get('records',{});
  for(const k of Object.keys(old).reverse()){
   const r=routes.find(route=>k.startsWith(route.id+'-short-')||k.startsWith(route.id+'-long-'));
   if(r&&Number.isFinite(old[k]?.time))return {ts:Date.now(),key:'classic-'+k,name:r.name,car:old[k].car||'Previous drive',route:k}
  }
  const times=storage.get('missionTimes',{});
  for(const m of errands)if(Number.isFinite(times[m.id]))return {ts:Date.now(),key:'classic-'+m.id,name:m.name,car:'Mission',job:m.id}
 }
 function pending(includeSkipped=false){
  const saved=storage.get(reminder,null),p=saved===null?earlier():saved;
  if(!p||p.skipped&&!includeSkipped||typeof p.key!=='string'||typeof p.name!=='string'||typeof p.car!=='string'||!Number.isSafeInteger(p.ts)||Date.now()-p.ts>7*86400000)return;
  const total=p.daily?storage.get('daily-'+p.daily,null)?.total:p.job?storage.get('missionTimes',{})[p.job]:storage.get('records',{})[p.route]?.time;
  const cs=Math.floor(total*100+.000001);
  if(valid(cs))return {ts:p.ts,key:p.key,name:p.name,car:p.car,daily:p.daily,cs}
 }
 function welcome(screen){
  screen.querySelector('#homeLogAsk')?.remove();
  const target=screen.querySelector('.startRun');
  if(!target)return;
  const saved=pending();
  if(!saved)return;
  if(offer&&(offer.key!==saved.key||offer.cs!==saved.cs))return;
  offer??=saved;
  target.insertAdjacentHTML('afterbegin',prompt(offer,true))
 }
 function darshini(){
  // Reuse the in-memory finish if the player took a detour to the garage.
  offer??=skipped||pending(true);
  if(offer)return prompt(offer,false,true);
  const last=read()[0];
  return '<div class="logAsk" id="spotLogAsk" aria-live="polite">'+(last?
   '<b>Last saved · '+clock(last.cs)+'</b><span>'+html(last.name)+' · '+html(last.car)+'</span>':
   '<b>Bring your time here</b><span>Finish a drive, then save it here or at the finish line.</span>')+'</div>'
 }
 function updateLog(){
  if(panel==='darshini'){
   const list=$('#darshiniHistory'),box=$('#spotLogAsk');
   if(list)list.innerHTML=history();
   if(box)box.outerHTML=darshini();
  }else if(panel==='records')openPage('records')
 }
 function history(){
  const list=read();
  if(!list.length)return '';
  const rows=list.map((e,i)=>{
   const older=list.slice(i+1).filter(r=>r.key===e.key);
   const gain=older.length?Math.min(...older.map(r=>r.cs))-e.cs:0;
   const caption=html(date(e.ts))+' · '+html(e.car)+(gain>0?' · '+(gain/100).toFixed(2)+' s quicker':'');
   return '<div class="lineItem"><span>'+html(e.name)+'<small>'+caption+'</small></span><strong>'+clock(e.cs)+'</strong></div>'
  });
  return '<section id="driveLog"><b>My driving log</b><span>Saved on this device · '+list.length+' of '+limit+' slots used</span>'+
   rows.slice(0,3).join('')+
   (rows.length>3?'<details><summary>Earlier drives ('+(rows.length-3)+')</summary>'+rows.slice(3).join('')+'</details>':'')+
   '<div class="logActions">'+button('timeClear','Clear driving log')+'</div></section>'
 }
 function action(cmd){
  if(cmd==='timeClear'||cmd==='timeConfirm'||cmd==='timeKeep'){
   const host=$('#driveLog');
   if(!host)return true;
   if(cmd==='timeClear')host.querySelector('.logActions').innerHTML=button('timeKeep','Keep drives')+button('timeConfirm','Delete all logged drives');
   else {if(cmd==='timeConfirm')storage.set(book,[]);updateLog()}
   return true
  }
  if(cmd!=='timeSave'&&cmd!=='timeLater')return false;
  const spot=panel==='darshini',home=mode==='home'&&!spot,host=$(spot?'#spotLogAsk':home?'#homeLogAsk':'#raceLogAsk');
  if(!host||!offer)return true;
  if(cmd==='timeSave'){
   const list=read().filter(r=>r.ts!==offer.ts||r.key!==offer.key||r.cs!==offer.cs);
   storage.set(book,[offer,...list].slice(0,limit));
   if(!read().some(r=>r.ts===offer.ts&&r.key===offer.key&&r.cs===offer.cs)){
    host.innerHTML='<span>Can’t save here. Check browser storage and try again.</span><div class="logActions">'+button('timeSave','Retry')+button('timeLater','Dismiss')+'</div>';
    return true
   }
   host.innerHTML='<b>Saved · '+clock(offer.cs)+'</b><span>Open Darshini in your garage to see your log.</span>'
  }else if(!spot)host.remove();
  const lastPrompt=storage.get(reminder,null);
  skipped=cmd==='timeLater'?offer:null;
  if(!lastPrompt||lastPrompt.ts===offer.ts){
   // Retain a link to the prior local best at Darshini, never a second record.
   storage.set(reminder,skipped&&lastPrompt?{...lastPrompt,skipped:true}:false)
  }
  offer=null;
  if(spot){
   $('#homeLogAsk')?.remove();
   if(skipped)host.innerHTML='<b>Time skipped</b><span>You can still add it on your next visit.</span>';
   else updateLog()
  }
  if(home)$('#quickDrive')?.focus({preventScroll:true});
  return true
 }
 return {step,result,welcome,darshini,history,action}
})();
