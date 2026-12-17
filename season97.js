'use strict';
// Weekly victories and food stamps are already saved. Derive the championship
// from those records so retries, reconnects and two tabs cannot add points.
const season97=(()=>{
 const cities=['Bengaluru','Kolkata','Delhi'];
 const themes=['Monsoon circuit','Market lights','Dawn patrol','Midnight express'];
 const pop=m=>((m&1)>0)+((m&2)>0)+((m&4)>0);
 function standings(w,record){
  const first=4*Math.floor(w/4);
  const rows=Array.from({length:4},(_,i)=>{
   const week=first+i,mask=week>w?0:record.wins[week]&7,food=week>w?0:record.stamps[week]&7;
   return {week,mask,food,points:10*pop(mask)+2*pop(food)+(mask===7?4:0)}
  });
  const score=rows.reduce((n,r)=>n+r.points,0);
  const badge=score>=140?'Platinum':score>=100?'Gold':score>=60?'Silver':score>=30?'Bronze':'Contender';
  return {rows,score,badge,first,name:themes[((first/4)%4+4)%4]}
 }
 function open(){
  const week=events60.weekAt(),history=events60.read(),board=standings(week,history);
  const current=board.rows[week-board.first],old=standings(board.first-1,history);
  panel='season97';
  const until=new Date(Date.UTC(2026,11,14)+604800000*(week+1)-86400000).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
  sheet('Four-week championship','<section class="s97"><div class="mast100"><span>'+board.name+' · Week '+(week-board.first+1)+'</span><strong>'+board.score+' / 160</strong><b>'+board.badge+'</b><progress aria-label="Season points" value="'+board.score+'" max="160"></progress></div>'+
   '<p>Win each weekly race for 10 points. Sweep all three for 4 extra. Each city’s street food stamp is worth 2. The next round opens Monday at midnight IST.</p>'+
   '<div class="weeks97">'+board.rows.map((r,i)=>'<div class="'+(r===current?'now':'')+'">W'+(i+1)+'<b>'+(r.week>week?'—':r.points)+'</b></div>').join('')+'</div>'+
   '<h4>Round ends '+until+'</h4>'+events60.weekly(week).map((e,i)=>'<button class="s97row" data-cmd="s97-'+i+'"><span><small>'+cities[i]+(current.food&(1<<i)?' · Food stamp ✓':'')+'</small>'+e.name+'</span><b>'+(current.mask&(1<<i)?'Won ✓':'Race →')+'</b></button>').join('')+
   '<p>Bronze 30 · Silver 60 · Gold 100 · Platinum 140</p>'+
   (old.score?'<p>Previous season · '+old.name+' · '+old.score+' pts · '+old.badge+'</p>':'')+
   btn('events60','All city runs')+btn('backMenu','Main menu')+'</section>')
 }
 function action(cmd){
   if(mode!=='home')return false;
   if(cmd==='season97'){open();return true}
   if(panel==='season97'&&/^s97-[0-2]$/.test(cmd)){events60.open(events60.weekly(events60.weekAt())[+cmd.at(-1)].id);return true}
   return false
 }
 return {standings,open,action}
})();
