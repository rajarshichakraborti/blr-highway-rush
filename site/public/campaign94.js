'use strict';
// Every chapter follows one authored route. Two crews can unlock the main
// ending independently. Complete both jobs to see the district's encore.
const campaign94=(()=>{
 const chapters=[
   ['cooke','Cooke Town','Bakery relay','bread baskets','the night baker','The ovens failed during the first batch. Three cafés need their breakfast orders before opening.'],
   ['east','Bellandur','Lake watch','water samples','the field researcher','A lake survey needs samples from both banks before the next shower.'],
   ['north','Manyata','Prototype day','sensor boards','the lab technician','The demo unit stopped responding just as the guests arrived.'],
   ['south','JP Nagar','Curtain call','costume trunks','the stage manager','A touring company left half its wardrobe on the wrong side of town.'],
   ['west','Kanteerava','Second take','camera lenses','the focus puller','The film crew has one evening of street permits left.'],
   ['fly','Electronic City','Server rescue','backup drives','the network engineer','A failed power supply has taken the ticket desk offline.'],
   ['bridge','KR Puram','Signal check','radio sets','the sound engineer','The bridge broadcast has gone silent. Help the mobile studio get back on air.'],
   ['hebbal','Jakkur','Flight school','headsets','the instructor','The new trainees have arrived early for their first lesson.'],
   ['airport','Devanahalli','Lost luggage','tagged suitcases','the baggage clerk','Two families have identical suitcases and a flight to catch.'],
   ['nice','NICE Road','Pit lane','wheel sets','the rally mechanic','The service truck missed the exit. Your crew has one chance to finish scrutineering.'],
   ['bsf','Lavelle Road','Vinyl night','vinyl crates','the guest DJ','Tonight’s DJ brought a record player but the records went to the old venue.'],
   ['sapa','Mysuru','Sourdough club','starter jars','the pastry chef','A school baking workshop needs live starter from a kitchen across town.'],
   ['kol-saltlake','Salt Lake','Under floodlights','team jerseys','the kit manager','The stadium lockers are empty and the team bus is already outside.'],
   ['kol-vip','Baguiati','Paper skies','kite frames','the kite maker','A gust scattered the workshop’s display just before the festival.'],
   ['kol-howrah','Howrah','Platform seven','film reels','the projectionist','The last train brought a restored film. The projector is waiting downtown.'],
   ['kol-north','Shobhabazar','Print run','fresh proofs','the illustrator','An old press has a single slot for the neighbourhood magazine.'],
   ['kol-newtown','New Town','Garden show','orchid trays','the horticulturist','The fair opens this evening and a burst pipe flooded the main exhibit.'],
   ['kol-south','Gariahat','Sound check','brass instruments','the bandleader','The second set starts soon. Half the band’s equipment is still in rehearsal.'],
   ['ring-del','Lajpat Nagar','Marigold trail','flower garlands','the decorator','A wedding party has moved venues after a sudden change of weather.'],
   ['outer-del','Nehru Place','Open circuit','robot kits','the team captain','The college robotics final starts tonight. The team needs a new controller.']
 ];
 const voices={
   Kolkata:['bn','দাদা, সময় আছে তো?','Do we have enough time?'],
   Bengaluru:['kn','ಸಮಯಕ್ಕೆ ತಲುಪುತ್ತೇವಾ?','Will we make it on time?'],
   Delhi:['hi','समय पर पहुँचेंगे?','Will we be there on time?']
 };
 const edges=[[],[0],[0],[1],[2],[3,4],[5],[3,4,6]];
 const captions=['First call','Local · Passenger','Express · Sprint','Local · Collection','Express · Detour','Last handoff','Final shift','Encore'];
 function chain([route,district,title,cargo,contact,intro],i){
   const r=routes.find(r=>r.id===route);
   if(!r)return null;
   const n=r.stops.length-1,a=Math.max(1,Math.round(n*.28)),b=Math.min(n-1,Math.round(n*.72)),middle=Math.round(n*.50);
   const side=i%2?-1:1,slow=30+i%4*5,limit=35+i%5*5,comfort=70+i%4*5;
   const passes=Math.max(1,Math.floor(r.km*.75)),city=r.city;
   const zone=(j,speed,side=0,hold=0)=>[j,r.stops[j],speed,side,hold];
   const [language,radio,translation]=voices[city]||voices.Bengaluru;
   const scenes=[
     [6,57,'Start at '+r.stops[0]+' and collect the first '+cargo+'.',[zone(middle,slow+15)],{limit:limit+15}],
     [10,68,'Pick up '+contact+' and keep the ride smooth.',[zone(a,0,-1,1+i%2)],{comfort}],
     [13,46,'Bring the spare keys. The second van leaves soon.',[zone(b,0,side)],{passes}],
     [16,70,'Collect the rest of the '+cargo+' from two stops in the rain.',[zone(a,0,-1,1),zone(b,0,-1,2)],{limit,rain:1}],
     [18,53,'Road works ahead. Follow the lane markers without clipping traffic.',[zone(a,0,side),zone(b,slow+15,-side)],{maxHits:i%2}],
     [19,61,'Meet '+contact+' at '+r.stops[middle]+'. Keep the delivery dry.',[zone(middle,0,side,2),zone(b,slow,-side)],{rain:1,comfort:comfort-5}],
     [22,52,'Take the last '+cargo+' through the night shift.',[zone(a,slow,side),zone(b,slow+10,-side)],{redFree:true,limit, maxHits:1}],
     [5,50,'Both crews are on board. Make one last run before sunrise.',[zone(a,0,-1,1),zone(middle,slow,1),zone(b,0,-1)],{comfort,passes,maxHits:1,rain:i%2}]
   ];
   const jobs=scenes.map(([hour,pace,story,zones,rules],j)=>{
     // A short route may place two tasks at the same mark. Keep one physical
     // stop per mark and order by the direction of travel.
     zones=zones.filter(([mark],k)=>!k||mark>zones[k-1][0]);
     const steps=zones.map(([,name,v,side,hold])=>name+' · '+(side===1?'right ':side===-1?'left ':'')+
       (hold?'stop '+hold+' s':v?'≤ '+v+' km/h':'lane'));
     const tests=[rules.passes&&rules.passes+' clean passes',rules.comfort&&rules.comfort+'% comfort',
       rules.maxHits!=null&&(rules.maxHits?'max 1 hit':'no contact'),rules.redFree&&'no red lights',
       rules.limit&&'finish ≤ '+rules.limit+' km/h'].filter(Boolean);
     const name=title+' · '+(j+1),seconds=Math.ceil(r.km*pace+zones.length*7+12);
     return {id:'chapter'+i+'x'+j,chapter:i,index:j,name,special:true,campaign:true,stamp:name,route,
       district,venue:r.stops[n],seconds,hour,story,zones,...rules,language,radio,translation,
       goal:steps.concat(tests).join(' · '),brief:tests.join(' · '),win:j===7?district+' mastered':j===6?title+' complete':'Shift complete',
       news:district+' dispatch · '+title,reply:'Heading to '+r.stops[n]+'.',
       pay:2600+Math.round(r.km*4)*100+j*350+(j===6?1500:j===7?2800:0)}
   });
   return {route,district,title,intro,city,jobs,i}
 }
 const districts=chapters.map(chain).filter(Boolean),jobs=districts.flatMap(c=>c.jobs);
 const table=new Map(jobs.map(m=>[m.id,m]));
 function available(m,d){
   const done=j=>!!d.jobs['chapter'+m.chapter+'x'+j];
   return m.index===5?edges[m.index].some(done):edges[m.index].every(done)
 }
 function byId(id){
   const m=table.get(id);
   return m&&available(m,career.read())?m:undefined
 }
 const count=(list,d)=>list.filter(m=>d.jobs[m.id]).length;
 function shelf(){
   const d=career.read();
   return '<button class="storyShelf51" data-cmd="district94"><span><b>District campaign</b><small>'+districts.length+' stories · Local or Express</small></span><strong>'+count(jobs,d)+' / '+jobs.length+' ›</strong></button>'
 }
 function open(){
   panel='district94';
   const d=career.read(),cleared=count(jobs,d);
   const cities=[...new Set(districts.map(c=>c.city))];
   sheet('District campaign','<div class="progressText"><span>Contracts cleared</span><strong>'+cleared+' / '+jobs.length+'</strong></div>'+
    '<progress class="progress94" max="'+jobs.length+'" value="'+cleared+'"></progress>'+
    '<p>Choose a district. Take the Local or Express path to the finale. Complete both to play the encore.</p>'+
    cities.map(city=>'<div class="region">'+city+'</div><div class="grid94">'+
      districts.filter(c=>c.city===city).map(c=>{
        const n=count(c.jobs,d);
        return '<button data-cmd="story94-'+c.i+'"><small>'+c.district+' · '+n+' / 8</small><b>'+c.title+'</b><span>'+
          (n===8?'★ Mastered':d.jobs[c.jobs[6].id]?'Finale complete':n?'Continue ›':'Start ›')+'</span></button>'
      }).join('')+'</div>').join('')+btn('jobs','Back to Story'))
 }
 function chapter(i){
   const c=districts.find(x=>x.i===i);if(!c)return open();
   panel='chapter94';
   const d=career.read(),best=storage.get('missionTimes',{}),cleared=count(c.jobs,d);
   const rows=c.jobs.map((m,k)=>{
     const enabled=available(m,d),done=d.jobs[m.id];
     const need=k===5?'Complete 4 or 5':k===7?'Complete both paths and the finale':'Complete '+(edges[k][0]+1);
     return '<button class="job94" '+(enabled?'data-job="'+m.id+'"':'disabled')+'>'+
      '<b>'+(k+1)+' · '+captions[k]+'</b><small>'+(done?'✓ '+(best[m.id]?raceTime(best[m.id]):'Cleared'):enabled?career.money(m.pay+1000)+' first clear':need)+'</small>'+
      (enabled?'<span>'+m.story+'</span><small>'+String(m.hour).padStart(2,'0')+':00'+(m.rain?' · Rain':'')+' · '+raceTime(m.seconds).slice(0,5)+' · '+m.goal+'</small>':'')+'</button>'
   });
   sheet(c.title,'<div class="region">'+c.district+' · '+cleared+' / 8</div><p>'+c.intro+'</p>'+
    '<p class="note">Each contact adds 3 s and each red adds 5 s. Tap an open shift to choose a car.</p>'+
    rows[0]+'<div class="grid94">'+[1,2,3,4].map(k=>rows[k]).join('')+'</div>'+rows.slice(5).join('')+btn('district94','All districts')+btn('jobs','Back to Story'))
 }
 function action(cmd){
   if(cmd==='continue94'&&mode==='done'&&g?.mission?.campaign){
     const i=g.mission.chapter;quit();chapter(i);return true
   }
   if(mode!=='home')return false;
   if(cmd==='district94'){open();return true}
   if(/^story94-\d+$/.test(cmd)){chapter(+cmd.slice(8));return true}
   return false
 }
 return {districts,jobs,available,byId,shelf,open,chapter,action}
})();
