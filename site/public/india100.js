'use strict';
// One destination per city, with a new itinerary every Monday in India.
// The pin is the actual departure picker pin. Only the parking handler awards it.
const india100=(()=>{
 const key='india100',week=()=>events60.weekAt(),mod=(n,k)=>(n%k+k)%k;
 const code=['BLR','CCU','DEL','BOM','HYD','MAA','PNQ'];
 function target(w,i){return {zone:mod(w+i+Math.floor(w/6),2),pin:3+mod(w+i*5,6)}}
 function history(){
   const raw=storage.get(key,{}),rows={};
   for(const id of Object.keys(raw||{}).filter(x=>/^-?\d{1,6}$/.test(x)).sort((a,b)=>a-b).slice(-52)){
     const m=raw[id];if(Number.isInteger(m)&&m>0&&m<=127)rows[id]=m
   }
   return rows
 }
 const tally=mask=>code.reduce((n,_,i)=>n+!!(mask&(1<<i)),0);
 function visit(s,j){
   const w=week(),rows=history(),i=s.i;
   if(!Number.isInteger(i)||i<0||i>=7)return '';
   const p=target(w,i),bit=1<<i;
   if(s.zone!==p.zone||j!==p.pin||(rows[w]&bit))return '';
   rows[w]=(rows[w]||0)|bit;
   const old=Object.keys(rows).sort((a,b)=>a-b);
   while(old.length>52)delete rows[old.shift()];
   storage.set(key,rows);
   const n=tally(rows[w]);
   return n===7?'India After Hours · Tour complete!':code[i]+' · '+n+'/7 cities · Pause for next stop'
 }
 function status(){return tally(history()[week()])+'/7 cities'}
 function plan(){
   const w=week(),mask=history()[w]||0;
   return roam58.cities().map((city,i)=>{
    const t=target(w,i),s=roam58.create(i,t.zone);
    return {...t,i,city,district:s.p.name,stop:s.stops[t.pin].name,done:!!(mask&(1<<i))}
   })
 }
 function open(){
   if(mode!=='home')return;
   const p=plan(),wins=Object.values(history()).filter(m=>m===127).length,d=driverProfile.read();
   const c=night98.cabinet(),season=season97.standings(week(),events60.read());
   panel='india100';
   const next=p.find(x=>!x.done);
   sheet('India After Hours','<section class="hub100">'+
    '<div class="mast100"><div class="id100"><b>RUSH / 100</b><span>Lv '+d.lv+' · '+c.won+' badges · '+(typeof rushCloud!=='undefined'?'Account':'Guest')+'</span></div>'+
    '<h4>'+(next?'Seven city tour':'Tour complete')+'</h4><div class="legs100">'+p.map(x=>'<i class="'+(x.done?'won':'')+'">'+code[x.i]+'</i>').join('')+'</div>'+
    '<p>'+status()+' · '+wins+' completed tour'+(wins===1?'':'s')+' in the last 52 entries</p></div>'+
    '<p>Park at one marked stop per city in any order. Follow the blue arrows and stop in the green ring. Pause to switch cities. New stops every Monday at midnight IST.</p>'+
    (next?btn('tour100-'+next.i,'Next · '+next.city+' → '+next.stop,true):btn('night98','Race the night series',true))+
    '<div class="features100">'+[
      ['night98','Midnight Motor Club','3 night races'],
      ['season97','Championship',season.badge+' · '+season.score+' pts'],
      ['district94','Story districts','160 contracts'],
      ['budget95','₹15 lakh build','3-city challenge'],
      ['collection96','Test garage','15 cars · 75 setups'],
      ['lgWars','City Wars','Choose a team']
    ].map(([cmd,title,tag])=>'<button data-cmd="'+cmd+'"><b>'+title+'</b><small>'+tag+'</small></button>').join('')+'</div>'+
    '<h5>Pick a city</h5><div class="tour100">'+p.map(x=>'<button data-cmd="tour100-'+x.i+'"><b>'+x.city+'</b><small>'+x.district+' · '+x.stop+'</small><em>'+(x.done?'✓':'→')+'</em></button>').join('')+'</div>'+
    btn('driver','Driver profile & saves')+btn('backMenu','Main menu')+'</section>')
 }
 function action(cmd){
   if(cmd==='india100'&&mode==='paused'&&g?.roam){quit();welcome.show();open();return true}
   if(mode!=='home')return false;
   if(cmd==='india100'){open();return true}
   if(panel==='india100'&&/^tour100-[0-6]$/.test(cmd)){
    const t=plan()[+cmd.at(-1)];roam58.open(t.city,t.pin,t.zone);return true
   }
   return false
 }
 return {plan,open,visit,status,action,target,history}
})();
