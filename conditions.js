'use strict';
function replayHour(){return Number.isInteger(prefs.hour)&&prefs.hour>=0&&prefs.hour<24?prefs.hour:null}
function indiaClock(){return prefs.clockZone==='IST'&&replayHour()===null}
function gameHour(){
 return replayHour()??(indiaClock()?roadFeed.clockParts(Date.now(),true).hour:new Date().getHours())
}
function clockText(time,india){
 const t=roadFeed.clockParts(time,india);
 return String(t.hour).padStart(2,'0')+':'+String(t.minute).padStart(2,'0')
}
function localClock(){
 return replayHour()===null?clockText(Date.now(),indiaClock()):fmt(replayHour())+':00'
}
function lighting(){
 if(typeof cityWeather!=='undefined'&&cityWeather.live())return cityWeather.light(cityWeather.cityOf(routes[ri]));
 const h=gameHour();
 return prefs.light==='clock'?h<6||h>=19?'night':h===6||h>=17?'dusk':'day':prefs.light
}
function densityWord(byte){return byte>.61?'Heavy':byte>.36?'Busy':byte>.19?'Steady':'Light'}
function sourceName(data){return data.live?'Bus · Past hour':data.typical?'7-day profile':'Estimate'}
function feedText(data){
 if(!data)return ({empty:'Clear',normal:'Regular',light:'Light',jam:'Stop-go'})[prefs.density]+' traffic';
 return densityWord(data.congestion)+' · '+sourceName(data)
}
function conditionsPanel(inRun){
 const opts=[-1,-2,...Array.from({length:24},(_,i)=>i)];
 const chosen=replayHour()??(indiaClock()?-2:-1),now=Date.now();
 const text=h=>h===-2?'India time · '+clockText(now,true):h===-1?'Device time · '+clockText(now,false):
  fmt(h)+':00 · '+(h%12||12)+' '+(h<12?'am':'pm')+' IST';
 return (inRun?'':'<div class="region">Traffic</div>'+presets('density',missionOf(selectedRoute())?[['live','Adaptive'],['normal','Regular']]:[['live','Adaptive'],['empty','Clear'],['light','Light'],['normal','Regular'],['jam','Jam']],prefs.density))+
  '<label class="hourSelect">Time of day<select id="timeSelect" '+(inRun?'disabled':'')+'>'+opts.map(h=>'<option value="'+h+'" '+(h===chosen?'selected':'')+'>'+text(h)+'</option>').join('')+'</select></label>'+
  '<p id="flowReport" class="note"></p>'+
  '<div class="region">Lighting</div>'+presets('light',[['clock','By time'],['route','Route'],['day','Day'],['dusk','Dusk'],['night','Night']],prefs.light)
}
document.addEventListener('change',e=>{
 if(e.target.id!=='timeSelect'||mode!=='home')return;
 const choice=+e.target.value;
 prefs.weatherMode='manual';prefs.clockZone=choice===-2?'IST':'device';prefs.light='clock';changePref('hour',Math.max(-1,choice))
});
function updateReport(data){
 const el=$('#flowReport');if(!el)return;
 const speed=data?.speed?data.name+' · '+data.speed.toFixed(1)+' km/h by bus. ':'';
 const summary=!data?'Fixed traffic level.':data.live?'Past hour on nearby roads, including bus stops. Updated '+data.age+' min ago.':
   data.typical?'Seven days of nearby bus speeds for this hour, including time at stops.':
   'No usable bus sample here. Traffic follows the hour, weekday and junction.';
 el.innerHTML='<strong>'+localClock()+(indiaClock()||replayHour()!==null?' IST':'')+' · '+feedText(data)+'</strong><br>'+speed+summary+
   ' Vehicles and signals are simulated.'+(data?' '+sourceLink('Reclaim City','https://api.reclaim.city/docs/#traffic'):'')+
   ' '+sourceLink('Signal data','https://data.opencity.in/dataset/bengaluru-city-traffic-signal-data')
}
let garageRead=null,garageQuery=0;
function watchGarage(r){
 const tag=++garageQuery;
 const show=()=>{
  if(tag!==garageQuery||mode!=='home')return;
  garageRead=prefs.density==='live'?roadFeed.read(r,0,replayHour(),indiaClock()):null;
  $('#conditions').textContent=localClock()+'  ·  '+feedText(garageRead);
  $('#conditions').classList.toggle('measured',!!(garageRead?.live||garageRead?.typical));
  if(panel==='settings')updateReport(garageRead)
 };
 show();
 if(prefs.density==='live')roadFeed.load(r,0,replayHour()).then(show)
}
function driveConditions(g,first=false){
 const now=Date.now();
 if(!first&&now-g.readAt<950)return;
 g.readAt=now;
 if(typeof cityWeather!=='undefined')cityWeather.refresh(g);
 if(prefs.density==='live'){
  if(first||g.dist-g.feedZ>220||now-g.loadAt>90000){
    g.loadAt=now;g.feedZ=g.dist;roadFeed.load(g.route,g.dist,replayHour())
  }
  g.reading=roadFeed.read(g.route,g.dist,replayHour(),indiaClock())
 }else g.reading=null;
 if(!first&&prefs.light==='clock'&&g.lightAt!==lighting()){
   g.night=isNight(g.route);g.sky=art(skyName(g.route));prepareWorld(g);g.repaint=true
 }
 g.lightAt=lighting();
 $('#roadTime').textContent=localClock()+(indiaClock()?' IST':'')+' · '+(g.liveWeather&&typeof cityWeather!=='undefined'?(cityWeather.status(cityWeather.cityOf(g.route)))+' · ':'')+(g.daily?(prefs.rain?'Monsoon':'Dry')+' · Set traffic':feedText(g.reading))
}
// Archival Bengaluru Traffic Police timing sheets via OpenCity and the 2025
// B.PAC Inner Ring Road audit. These are compressed game phases, never a live light state.
const signalProfiles={
 // Forum/UCO Bank at the Adugodi edge, Madiwala Check Post and Kudlu Gate.
 'Adugodi':[145,250,210,260,140], 'Madiwala':[110,160,110,160,110], 'Kudlu Gate':[90,110,85,115,76],
 'Frazer Town':[123,183,122,183,121], 'Ulsoor Lake':[180,205,205,205,175],
 'Trinity Circle':[190,190,145,195,140], 'Victoria Layout':[90,170,110,180,110],
 'Ejipura':[160,210,160,180,140], 'Sony World':[145,198,148,214,130],
 'Shivajinagar':[28,43,37,43,36], 'Cubbon Road':[160,190,160,190,160],
 'Lavelle Road':[100,190,175,190,170], 'Kalyan Nagar':[155,180,180,180,146],
 'Kamakya':[110,140,140,140,110], 'Kathriguppe':[140,200,140,205,140],
 'Kuvempu Circle':[130,135,135,140,125], 'Sadahalli Toll':[120,175,135,180,135]
};
function planSignals(g){
 const h=gameHour(),bin=h<7||h>=21?4:h<8?0:h<11?1:h<16?2:3;
 const real=new Date();
 const city=indiaClock()?roadFeed.clockParts(real.getTime(),true):null;
 const tick=h*3600+(replayHour()===null?(city?.minute??real.getMinutes())*60+real.getSeconds():0);
 g.lights=g.route.stops.map((name,i)=>{
   const row=signalProfiles[name];
   if(!row||!i||i===g.route.stops.length-1||g.route.points[i][3]==='flyover'||g.route.points[i][3]==='underpass')return null;
   let seconds=row[bin];
   const sunday=(g.daily?new Date(g.daily.key).getUTCDay():city?.day??real.getDay())===0;
   if(sunday&&name==='Ejipura')seconds=160;
   if(sunday&&name==='Madiwala')seconds=110;
   if(sunday&&name==='Kudlu Gate')seconds=[80,90,85,90,76][bin];
   const period=clamp(seconds/11,9,22);
   // Fictional officers are part of the course, independent of device
   // location, time or public data. Keep a junction consistent in both
   // directions, on a custom segment and after resuming a saved drive.
   const stop=g.route.reverse?g.route.to-i:g.route.from+i;
   const officer=((Math.imul(g.route.i+1,0x85ebca6b)+Math.imul(stop,0x9e3779b9))>>>0)<0x72000000;
   return {period,z:g.route.marks[i],officer,seed:(tick*.08+7.21*i+g.route.from*1.37)%period,
    red:period*(h<6||h>=22?.23:name==='Ejipura'?.31:.4),amber:1.65}
 })
}
function signalState(g,i){
 const a=g.lights?.[i];if(!a)return null;
 const t=(g.time+a.seed)%a.period;
 if(t<a.red)return {z:a.z,color:'red',timeLeft:a.red-t};
 if(t>=a.period-a.amber)return {z:a.z,color:'amber',timeLeft:a.period-t};
 return {z:a.z,color:'green',timeLeft:a.period-a.amber-t}
}
function checkLight(g,prev){
 const i=g.checkpoint+1,s=signalState(g,i);
 if(!s||prev>=s.z||g.dist<s.z)return;
 if(s.color==='red'){
   g.reds++;g.v*=.61;g.boost=false;g.charge=Math.max(0,g.charge-.2);
   const cop=g.lights[i].officer;
   if(!cop)g.unstaffedReds++;
   else if(typeof issueChallan==='function')issueChallan(g,'red');
   message(cop?'Red light  +5 s':'No cop  +15 pts · +5 s','hit',1.15);sound.tick(170,.24,'triangle',.32,78)
 }else if(s.color==='amber'&&s.timeLeft<=1){
   g.lateAmbers++;
   message('Last amber  +50 pts','bonus',1.05);sound.tick(720,.18,'sine',.15,1050)
 }else if(s.color==='green'&&g.signalWait===i){
   g.charge=Math.min(1,g.charge+.26);message('Clean stop  +26%','bonus',1)
 }
}
function signalHUD(g){
 const i=g.checkpoint+1,s=signalState(g,i),el=$('#signalCue');
 el.hidden=!s||s.z-g.dist>235||s.z<=g.dist;
 if(el.hidden)return;
 if(s.color==='red'&&g.v<6&&s.z-g.dist<35)g.signalWait=i;
 const text=(g.lights[i].officer?'★ Cop · ':'')+s.color+' · '+Math.ceil(s.z-g.dist)+' m · '+Math.ceil(s.timeLeft)+' s';
 el.className=s.color;if(el.textContent!==text)el.textContent=text
}
function signalArt(g,i,p,c=ctx){
 const l=signalState(g,i);if(!l)return;
 const s=p.u,lit=l.color;
 for(const side of [-1,1]){
  c.save();c.translate(p.x+side*(g.half+.19)*s,p.y);c.scale(s,s);
  c.fillStyle='#303137';c.fillRect(-.063,-4.12,.126,4.14);
  c.fillStyle='#121519';c.strokeStyle='#dad6b9';c.lineWidth=.032;
  c.beginPath();c.roundRect(-.335,-4.04,.67,1.79,.1);c.fill();c.stroke();
  for(let j=0;j<3;j++){
    const on=lit===['red','amber','green'][j],col=['#ff3927','#ffbf24','#48ff8c'][j];
    c.fillStyle=on?col:'#363738';c.beginPath();c.arc(0,-3.72+j*.565,.214,0,Math.PI*2);c.fill();
    if(on){const y=-3.72+j*.565,b=c.createRadialGradient(0,y,.1,0,y,.61);b.addColorStop(0,col+'99');b.addColorStop(1,col+'00');c.fillStyle=b;c.fillRect(-.61,y-.61,1.22,1.22)}
  }
  if(side===1&&g.lights[i].officer){
    // Small blue shield with a white star, readable before the officer is.
    c.fillStyle='#1872ce';c.strokeStyle='#e5faff';c.lineWidth=.036;
    c.beginPath();c.moveTo(0,-2.27);c.lineTo(.34,-2.16);c.lineTo(.3,-1.81);
    c.lineTo(0,-1.55);c.lineTo(-.3,-1.81);c.lineTo(-.34,-2.16);c.closePath();c.fill();c.stroke();
    c.fillStyle='#fff';c.beginPath();
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,r=j%2?.09:.208;
      c.lineTo(Math.sin(a)*r,-1.94-Math.cos(a)*r)
    }
    c.closePath();c.fill();
    if(s>5)drawSignalOfficer(c)
  }
  c.restore()
 }
}
function drawSignalOfficer(c){
 // Traffic officer on the verge, outside the playable lane.
 c.translate(.59,0);
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 c.fillStyle='#06152c55';c.beginPath();c.ellipse(0,0,.39,.058,0,0,Math.PI*2);c.fill();
 for(const side of [-1,1]){
   c.save();c.scale(side,1);
   box(.018,-.87,.145,.82,'#b29466');box(.104,-.87,.059,.82,'#7f6549');
   box(.012,-.116,.21,.115,'#172033');
   box(.192,-1.38,.112,.43,'#eaf6ff');box(.205,-.96,.086,.133,'#995931');
   c.restore()
 }
 box(-.211,-1.42,.422,.605,'#f5f6f9');box(-.2,-1.389,.4,.45,'#ecff64');
 box(-.033,-1.39,.066,.455,'#143451');box(-.2,-1.105,.4,.063,'#ff8727');
 box(-.211,-.932,.422,.09,'#192334');box(-.056,-.914,.112,.058,'#cdb87b');
 box(-.091,-1.51,.182,.127,'#8c482a');box(-.136,-1.715,.272,.239,'#bb7745');
 box(-.14,-1.66,.28,.065,'#162a44');
 box(-.17,-1.806,.34,.12,'#fff');box(-.182,-1.724,.364,.045,'#17253a');
 box(-.035,-1.798,.07,.06,'#ffba38')
}
