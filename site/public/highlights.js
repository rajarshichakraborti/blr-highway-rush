'use strict';
// Save a single short moment per local drive. Use the photo history, never
// capture pixels during the race and never record multiplayer participants.
const rushHighlights=(()=>{
 const runs=new WeakMap();
 let active=null;
 function state(run){
   let s=runs.get(run);
   if(!s){
     s={hits:run.hits,passes:run.passes,last:run.time,dist:run.dist};
     runs.set(run,s)
   }
   return s
 }
 function offer(run,s,label,score,side){
   if(run.inv||run.v<50||run.dist<36||score<=(s.best?.score||0)||score<=(s.pending?.score||0))return;
   s.pending={label,score,time:run.time,hits:run.hits,side:Math.sign(side)||1,speed:run.v}
 }
 function pass(run,other,clearance){
   if(run.multi||other.hit||run.v<65)return;
   offer(run,state(run),'Close pass',400+run.v-Math.max(0,clearance)*60,other.x-run.x)
 }
 function save(run,s,end){
   const p=s.pending;
   s.pending=null;
   if(!p||p.hits!==run.hits)return;
   const clip=driveMemory.clip(run,p.time-1.9,Math.min(end,p.time+1.05));
   if(clip)s.best={...p,clip}
 }
 function step(run){
   if(!run||run.multi||run.awaitThrottle||typeof driveMemory==='undefined')return;
   const s=state(run);
   if(s.pending?.hits!==run.hits)s.pending=null;
   if(run.hits>s.hits&&run.dist>36&&run.crashFX&&run.time-run.crashFX.t<.4){
     const score=720+run.crashFX.force*90;
     if(score>(s.best?.score||0))s.pending={label:'Impact replay',score,time:run.time,hits:run.hits,side:run.crashFX.zone==='left'?-1:1,speed:run.v}
   }
   s.hits=run.hits;
   if(run.passes>s.passes&&run.v>=80)offer(run,s,'Fast overtake',run.v,run.x>0?-1:1);
   if(run.rival&&!run.rival.ghost){
     const crossed=r=>!r.hidden&&!r.finishTime&&r.prevZ>s.dist&&r.z<=run.dist;
     const other=crossed(run.rival)?run.rival:run.extraRivals?.find(crossed);
     if(other)offer(run,s,'Rival overtake',280+run.v,other.x-run.x)
   }
   if(s.pending&&run.time>=s.pending.time+1.05)save(run,s,run.time);
   s.passes=run.passes;s.last=run.time;s.dist=run.dist
 }
 function select(run){
   if(!run||run.multi||typeof driveMemory==='undefined')return null;
   const s=runs.get(run);if(!s)return null;
   if(s.pending)save(run,s,s.last);
   if(run.dist<run.route.length-.01)return s.best;
   // Compare crossing positions, not adjusted finishing order. Red-light
   // penalties are applied to the score only, after the physical finish.
   const close=r=>r&&!r.hidden&&(r.finishTime?Math.abs(r.finishTime-s.last)<=.65:
     r.z>=run.route.length-12&&r.v>25);
   const rival=close(run.rival)?run.rival:run.extraRivals?.find(close);
   const delta=Number.isFinite(run.daily?.target)?Math.abs(s.last+run.hits*3+run.reds*5-run.daily.target):Infinity;
   if(!rival&&delta>.75&&s.best)return s.best;
   const clip=driveMemory.clip(run,s.last-2.75,s.last);
   if(!clip)return s.best;
   return {clip,label:rival?'Photo finish':delta<=.75?'Against the clock':'Finish line',
     speed:run.v,side:rival?Math.sign(rival.x-run.x)||1:1}
 }
 // Replay after the race using the existing renderer, with no second scene
 // or GPU context. Only the small results canvas is visible during playback.
 function paint(session,index){
   const {run,moment,canvas,bar}=session,source=moment.clip;
   const frame=source.at(run,index),p=index/(source.length-1);
   const gl=world.dataset.renderer==='webgl2',view=prefs.view;
   const ease=p*p*(3-2*p);
   frame.photo={gl,yaw:moment.side*(8+42*ease),elevation:.24-.11*ease,zoom:.81+.05*ease};
   try{
     prefs.view='chase';
     drawFrame(frame);
     const w=world.width,h=world.height,ctx=canvas.getContext('2d');
     const ratio=canvas.width/canvas.height;
     const orbit=world.dataset.renderer==='webgl2';
     const scale=orbit||session.calm?1:1+.08*ease;
     const sw=Math.min(w,h*ratio)/scale,sh=sw/ratio;
     // Keep the car and the lane alongside it visible in a portrait replay.
     const sx=(w-sw)*.5,sy=Math.min(h-sh,Math.max(0,h*(orbit?.52:.60)-sh/2));
     const copy=c=>ctx.drawImage(c,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
     if(orbit){copy($('#horizon3d'));copy($('#track3d'))}
     copy(world);
     bar.style.transform='scaleX('+p+')';
     session.index=index
   }finally{prefs.view=view}
 }
 function pause(s){
   if(s.id)cancelAnimationFrame(s.id);
   s.id=0;
   s.control.textContent=s.index===s.moment.clip.length-1?'Replay':s.index?'Resume':'Play';
   s.node.setAttribute('aria-label',s.control.textContent+' highlight · '+s.moment.label)
 }
 function stop(){
   if(typeof reel1000!=='undefined')reel1000.stop();
   const s=active;if(!s)return;
   active=null;pause(s);
   modal.classList.remove('showingReel');
   document.removeEventListener('visibilitychange',s.visibility);
   if(s.index>=0&&mode==='done'&&g===s.run&&!s.run.photo){
     // Put the finished view back for photo mode without stepping physics.
     try{drawFrame({...s.run})}catch{}
   }
 }
 function play(s){
   if(active!==s||s.id||document.hidden)return;
   const count=s.moment.clip.length;
   const offset=s.index<0||s.index===count-1?0:s.index;
   s.control.textContent='Pause';s.node.setAttribute('aria-label','Pause highlight · '+s.moment.label);
   let start;
   const next=now=>{
     if(active!==s)return;
     if(!s.node.isConnected||!modal.open||mode!=='done'||g!==s.run)return stop();
     if(document.hidden)return pause(s);
     start??=now;
     const index=Math.min(count-1,offset+Math.floor((now-start)/100));
     try{
       if(index!==s.index)paint(s,index)
     }catch{
       s.node.remove();stop();return
     }
     if(index===count-1)pause(s);
     else s.id=requestAnimationFrame(next)
   };
   s.id=requestAnimationFrame(next)
 }
 function mount(run,panel){
   stop();
   if(!/result$/i.test(panel)||!run||run.multi||typeof document==='undefined')return;
   const moment=select(run);if(!moment)return;
   const root=$('#modalInner'),score=root.querySelector('.cupFinish,.bigtime,.festResult,.arRecap')||root.querySelector('.sheet-head');
   if(!score)return;
   const node=document.createElement('button');
   node.className='rushReel';node.type='button';
   node.innerHTML='<canvas aria-hidden="true"></canvas><span class="reelTitle"></span><span class="reelSpeed"></span><span class="reelControl"></span><i></i>';
   // Race time and medal stay above the replay. Never steal keyboard focus.
   score.after(node);
   const canvas=node.querySelector('canvas');
   canvas.width=Math.min(900,Math.max(320,Math.round(node.clientWidth*1.65)));
   canvas.height=Math.max(140,Math.round(node.clientHeight*canvas.width/Math.max(1,node.clientWidth)));
   node.querySelector('.reelTitle').textContent=moment.label;
   node.querySelector('.reelSpeed').textContent=Math.round(moment.speed)+' km/h';
   const calm=typeof rushFeel!=='undefined'?rushFeel.calm():!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
   const s=active={run,node,canvas,moment,calm,index:-1,control:node.querySelector('.reelControl'),bar:node.querySelector('i'),id:0};
   modal.classList.add('showingReel');
   if(typeof reel1000!=='undefined')reel1000.mount(run,node,()=>pause(s));
   node.addEventListener('click',e=>{e.stopPropagation();if(s.id)pause(s);else play(s)});
   s.visibility=()=>{if(document.hidden)pause(s)};
   document.addEventListener('visibilitychange',s.visibility);
   if(calm||document.hidden){
     try{paint(s,0);pause(s)}catch{node.remove();stop()}
   }else play(s)
 }
 return {pass,step,mount,stop,select}
})();
