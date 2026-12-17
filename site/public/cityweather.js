'use strict';
// Live city weather is a forecast-model observation, not a street-level sensor.
// City samples are cached and refreshed; multiplayer/ranked use a fixed snapshot.
const cityWeather=(()=>{
 const coordinates={Bengaluru:[12.9716,77.5946],Kolkata:[22.5726,88.3639],Delhi:[28.6139,77.2090],Mumbai:[19.076,72.8777],Hyderabad:[17.385,78.4867],Chennai:[13.0827,80.2707],Pune:[18.5204,73.8567]},cities=new Set(Object.keys(coordinates)),samples=new Map(),pending=new Map(),attempts=new Map();
 let activeGame=null;
 const refreshMs=10*60*1000,staleMs=90*60*1000;
 const cityOf=r=>cities.has(r?.city)?r.city:'Bengaluru';
 function valid(s,city,now=Date.now()){return s?.city===city&&Number.isFinite(s.fetched)&&s.fetched<=now+60000&&now-s.fetched<staleMs&&Number.isFinite(s.temperature)&&Number.isFinite(s.code)&&Number.isFinite(s.rain)&&Number.isFinite(s.cloud)&&typeof s.day==='boolean'}
 function read(city,now=Date.now()){
  let sample=samples.get(city);
  if(!sample){sample=storage.get('cityWeather:'+city,null);if(valid(sample,city,now))samples.set(city,sample)}
  return valid(sample,city,now)?sample:null
 }
 function live(){return prefs.weatherMode==='live'&&prefs.hour===-1&&prefs.clockZone==='IST'&&prefs.light==='clock'}
 function wet(s){return !!s&&(s.rain>.01||[51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99].includes(s.code))}
 function label(s){
  if(!s)return 'Weather unavailable';
  const name=s.code>=95?'Thunderstorms':wet(s)?(s.rain>2||[65,82].includes(s.code)?'Heavy rain':'Rain'):s.code===45||s.code===48?'Fog':s.cloud>=75?'Overcast':s.cloud>=40?'Cloudy':s.cloud>=15?'Partly cloudy':'Clear';
  return name+' · '+Math.round(s.temperature)+'°C'
 }
 function status(city){
  const s=read(city);
  if(!live())return 'Manual weather';
  if(!s)return pending.has(city)?'Updating city weather…':'Weather unavailable · local time';
  const cached=s.stale||Date.now()-s.fetched>refreshMs*1.2;
  return label(s)+(cached?' · cached':' · city weather')
 }
 async function direct(city){
  if(!cities.has(city))return null;
  const [latitude,longitude]=coordinates[city];
  const url='https://api.open-meteo.com/v1/forecast?'+new URLSearchParams({latitude:String(latitude),longitude:String(longitude),current:'temperature_2m,weather_code,precipitation,cloud_cover,is_day',daily:'sunrise,sunset',timezone:'Asia/Kolkata',forecast_days:'1'});
  const res=await fetch(url,{signal:AbortSignal.timeout(6500),credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)return null;
  const {current:c,daily:d}=await res.json();
  if(!c||!Number.isFinite(c.temperature_2m)||!Number.isFinite(c.weather_code)||!Number.isFinite(c.precipitation)||!Number.isFinite(c.cloud_cover)||![0,1].includes(c.is_day)||typeof c.time!=='string'||!d?.sunrise?.[0]||!d?.sunset?.[0])return null;
  return {city,observed:c.time,fetched:Date.now(),temperature:c.temperature_2m,code:c.weather_code,rain:c.precipitation,cloud:c.cloud_cover,day:!!c.is_day,sunrise:d.sunrise[0],sunset:d.sunset[0]};
 }
 function load(city,force=false){
  if(!cities.has(city))return Promise.resolve(null);
  const now=Date.now(),s=read(city);
  if(pending.has(city))return pending.get(city);
  if(!force&&now-(attempts.get(city)||0)<refreshMs)return Promise.resolve(s);
  attempts.set(city,now);
  // Most visitors use our cached server endpoint. If its upstream call
  // fails, use the provider's public CORS-enabled browser API directly.
  // Static GitHub Pages has no server route. Skip the failed request there.
  const pages=typeof location!=='undefined'&&location.hostname==='rajarshichakraborti.github.io';
  const work=(pages?Promise.resolve(null):fetch('/api/weather?city='+encodeURIComponent(city),{signal:AbortSignal.timeout(5500)}))
   .then(r=>r?.ok?r.json():null).catch(()=>null).then(async data=>{
    if(valid(data,city)&&!data.stale)return data;
    return await direct(city).catch(()=>null)||data;
   }).then(data=>{
    if(valid(data,city)){samples.set(city,data);storage.set('cityWeather:'+city,data);return data}
    return read(city)
   }).catch(()=>read(city)).finally(()=>pending.delete(city));
  pending.set(city,work);return work
 }
 function syncHome(r){
  if(!live())return;
  const city=cityOf(r),apply=()=>{
   if(mode!=='home'||!live()||city!==cityOf(routes[ri]))return;
   prefs.rain=Number(wet(read(city)));
   if(typeof welcome!=='undefined')welcome.syncOptions();
   const e=$('#cityWeatherStatus');if(e)e.textContent=status(city);
   const detail=$('#weatherInfo');if(detail)detail.textContent=status(city);
  };
  const promise=load(city);apply();promise.then(apply)
 }
 function setMode(value){
  prefs.weatherMode=value==='live'?'live':'manual';
  if(value==='live')Object.assign(prefs,{clockZone:'IST',hour:-1,light:'clock',weatherCycle:'off'});
  if(value==='live')prefs.rain=Number(wet(read(cityOf(routes[ri]))));
  storage.set('prefs',prefs);
 }
 function prepare(g,challenge=false){
  activeGame=g;
  if(!live()||g.daily||g.multi||g.tharRun||challenge)return;
  const city=cityOf(g.route),s=read(city);
  g.cityWeather=s;g.liveWeather=true;prefs.rain=Number(wet(s));g.wetness=prefs.rain?1:0;
  if(s){prefs.rain=Number(wet(s));g.wetness=prefs.rain?1:0}
  g.weatherAt=0
 }
 function refresh(g){
  if(!g?.liveWeather||!live()||g.daily||g.multi||g.tharRun)return;
  const city=cityOf(g.route),now=Date.now(),apply=s=>{
   if(g!==activeGame||!g.liveWeather||!live()||g.daily||g.multi||g.tharRun)return;
   if(!s){g.cityWeather=null;return}
   if(s){g.cityWeather=s;const next=Number(wet(s));
    if(prefs.rain!==next){prefs.rain=next;g.repaint=true;if(g.time>0&&typeof message==='function')message(next?'City weather · rain arriving':'City weather · rain clearing','bonus',2)}
   }
  };
  apply(read(city));if(now-g.weatherAt>refreshMs){g.weatherAt=now;load(city).then(s=>{if(typeof mode!=='undefined'&&mode==='drive')apply(s)})}
 }
 function stop(){activeGame=null}
 function step(g,dt){if(g?.liveWeather)g.wetness+=(Number(!!prefs.rain)-g.wetness)*(1-Math.exp(-dt*.12))}
 // Sunrise and sunset are taken from the city's weather model. Use IST,
 // not the browser's timezone, and a bounded clock-based fallback.
 function light(city,now=Date.now()){
  const s=read(city,now),m=((Math.floor(now/60000)+330)%1440+1440)%1440;
  const minutes=t=>typeof t==='string'&&/T\d\d:\d\d/.test(t)?Number(t.slice(11,13))*60+Number(t.slice(14,16)):null;
  const rise=minutes(s?.sunrise)??360,set=minutes(s?.sunset)??1080;
  if(m<rise-25||m>set+30)return 'night';
  if(m<rise+25||m>set-35)return 'dusk';
  return 'day'
 }
 function atmosphere(c,g,w,h,hor){
  const s=g.cityWeather;if(!s||g.night||wet(s))return;
  const fog=s.code===45||s.code===48;
  const k=fog?.38:Math.max(0,(s.cloud-44)/56)*.23;
  if(!k)return;
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'rgba(171,184,194,'+k+')');
  grad.addColorStop(clamp(hor/h,0,.95),'rgba(191,202,209,'+(k*(fog?1.6:.75))+')');
  grad.addColorStop(1,'rgba(150,168,176,0)');
  c.save();c.fillStyle=grad;c.fillRect(0,0,w,h);c.restore()
 }
 return {cityOf,valid,read,live,wet,label,status,load,direct,syncHome,setMode,prepare,refresh,step,stop,light,atmosphere}
})();
