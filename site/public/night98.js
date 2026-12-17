'use strict';
const night98=(()=>{
 const emblems=[
  ['Flyover','Bengaluru',0x142955,0x54ebfb,0x7788aa],
  ['Tramline','Kolkata',0x6b122c,0xffb944,0xdca66d],
  ['Sundial','Delhi',0x22232b,0xd6ff40,0xbfcade]
 ];
 function cabinet(){
   const r=events60.read(),p=driverProfile.read(),book=roam58.passport();
   const awards=[
    ['First flag','Finish a drive',p.finishes>0],
    ['Feather touch','Complete three clean runs',p.clean>=3],
    ['Night shift','Win all three club races',series().every(e=>r.times[e.id])],
    ['Tiffin trail','Find food in three cities in a week',Object.values(r.stamps).includes(7)],
    ['Hat trick','Sweep a weekly round',Object.values(r.wins).includes(7)],
    ['City explorer','Park at a stop in every city',book.every(b=>b.visited)],
    ['Valet','Earn 30 parking stars',book.reduce((n,b)=>n+b.stars,0)>=30],
    ['Collector','Earn all 14 district stamps',book.every(b=>b.stamps===2)]
   ];
   return {awards,won:awards.filter(a=>a[2]).length}
 }
 const series=()=>events60.runs.filter(e=>e.night98);
 const pick=()=>storage.get('night98',{})?.skin;
 function paint(style){
   const i=pick(),e=series()[i],c=emblems[i];
   if(!Number.isInteger(i)||!e||!c||!events60.read().times[e.id])return style;
   return {...style,paint:c[2],stripe:c[3],rims:c[4]}
 }
 function open(){
   const list=series(),{awards,won}=cabinet(),t=events60.read().times;
   panel='night98';
   sheet('Midnight Motor Club','<section class="s97"><div class="mast100"><span>Night series · Three cities</span><strong>'+list.filter(e=>t[e.id]).length+' / 3</strong>Win a race to unlock its club colours.</div>'+
    list.map((e,i)=>'<button class="s97row" data-cmd="race98-'+i+'"><span><small>'+emblems[i][1]+' · '+e.hour+':00</small>'+e.name+'</span><b>'+(t[e.id]?raceTime(t[e.id]/100):'Race →')+'</b></button>'+
     (t[e.id]?'<button class="swatch98" aria-pressed="'+(pick()===i)+'" data-cmd="kit98-'+i+'"><i style="background:#'+emblems[i][3].toString(16).padStart(6,'0')+'"></i>'+(pick()===i?'Equipped · ':'Apply · ')+emblems[i][0]+'</button>':'')).join('')+
    (Number.isInteger(pick())?btn('stock98','Restore workshop colours'):'')+
    '<p>Club paint follows you across stock cars. A selected test build keeps its own finish.</p><h4>Driver badges · '+won+' / '+awards.length+'</h4>'+
    awards.map(([label,goal,ok])=>'<div class="medal98"><b>'+(ok?'★ ':'○ ')+label+'</b><small>'+goal+'</small></div>').join('')+btn('backMenu','Main menu')+'</section>')
 }
 function action(cmd){
   if(cmd==='night98'&&panel==='festivalResult'){quit();open();return true}
   if(mode!=='home')return false;
   if(cmd==='night98'){open();return true}
   if(panel!=='night98')return false;
   const i=+cmd.at(-1),e=series()[i];
   if(/^race98-[012]$/.test(cmd))events60.open(e.id);
   else if(cmd==='stock98'||(/^kit98-[012]$/.test(cmd)&&events60.read().times[e.id])){
     storage.set('night98',cmd==='stock98'?{}:{skin:i});open()
   }else return false;
   return true
 }
 return {action,cabinet,open,paint}
})();
