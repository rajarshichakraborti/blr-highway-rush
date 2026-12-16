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
