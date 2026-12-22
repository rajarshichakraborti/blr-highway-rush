/* adaptive.js */
'use strict';
// Approximate geographic anchors for the diagram in routes.js. These are
// public landmarks, never player coordinates. Format: [latitude, longitude].
// https://api.reclaim.city/docs/#traffic provides public bus medians over
// the past 60 minutes including stops. These are a proxy for local traffic.
// Replay hours use the provider's seven-day median at that local clock
// hour in the city, including bus stops. A 10:00 replay means 10:00 IST.
// Nearby bus corridors can differ from the road and its upper/lower deck.
const roadFeed = (() => {
  const north=[[13.042,77.590],[13.043,77.599],[13.044,77.609],[13.043,77.618],[13.043,77.624],[13.038,77.636],[13.030,77.643],[13.025,77.648],[13.019,77.654],[13.017,77.660],[13.011,77.668],[13.005,77.668],[12.999,77.669],[12.996,77.676]];
  const east=[north.at(-1),[12.991,77.684],[12.978,77.695],[12.957,77.702],[12.941,77.695],[12.931,77.687],[12.925,77.682],[12.924,77.671],[12.921,77.664],[12.919,77.648],[12.918,77.636],[12.917,77.623]];
  const south=[east.at(-1),[12.917,77.610],[12.917,77.600],[12.917,77.589],[12.907,77.584],[12.908,77.573],[12.913,77.563],[12.916,77.556],[12.923,77.553],[12.928,77.545],[12.933,77.533],[12.943,77.526]];
  const west=[south.at(-1),[12.960,77.513],[12.969,77.510],[12.976,77.514],[12.984,77.523],[12.993,77.531],[13.013,77.530],[13.026,77.529],[13.029,77.540],[13.038,77.549],[13.042,77.557],[13.043,77.571],[13.044,77.578],[13.046,77.585],north[0]];
  const airport=[north[0],[13.050,77.593],[13.060,77.594],[13.066,77.594],[13.079,77.593],[13.098,77.596],[13.107,77.600],[13.123,77.608],[13.140,77.618],[13.158,77.625],[13.176,77.639],[13.185,77.647],[13.202,77.654],[13.198,77.687],[13.200,77.711]];
  const cooke=[[13.001,77.620],[12.997,77.613],[12.984,77.620],[12.972,77.620],[12.964,77.619],[12.948,77.628],[12.9382,77.6282],[12.934,77.617]];
  const geo={
    north,east,south,west,airport,cooke,
    // Bengaluru to Mysuru via NH 275. Anchors beyond the bus feed's service
    // area still support on-device route selection and simulated traffic.
    sapa:[south.at(-1),[12.914,77.478],[12.878,77.448],[12.865,77.425],
      [12.8,77.38],[12.739,77.288],[12.666,77.202],[12.6,77.052],
      [12.544,76.897],[12.467,76.76],[12.422,76.685],[12.354,76.666],
      [12.337,76.638],[12.3281,76.6316]],
    hosur:[...cooke,[12.942,77.611],[12.925,77.616],south[0],[12.905,77.630],[12.888,77.640],[12.871,77.651],[12.846,77.665]],
    full:[...north,...east.slice(1),...south.slice(1),...west.slice(1)],
    hebbal:airport.slice(0,7),double:[[12.917,77.590],south[2],south[1],south[0]],
    fly:[south[0],[12.905,77.630],[12.898,77.637],[12.888,77.640],[12.880,77.644],[12.871,77.651],[12.846,77.665]],
    bridge:[[12.993,77.661],north[12],[12.997,77.676],[13.004,77.686],[13.014,77.700]],
    nice:typeof niceRoad!=="undefined"?niceRoad.anchors:[[12.864,77.655],[12.855,77.590],[12.872,77.540],[12.892,77.500],[12.922,77.486],[12.973,77.478],[13.058,77.477]],
    satellite:[[13.229,77.239],[13.237,77.263],[13.238,77.366],[13.291,77.538],[13.296,77.573],[13.282,77.636],[13.248,77.711],[13.238,77.721],[13.203,77.753],[13.160,77.791],[13.090,77.815],[13.074,77.797]],
    'ring-del':[[28.592,77.160],[28.578,77.173],[28.569,77.209],[28.569,77.220],[28.565,77.235],[28.567,77.244],[28.572,77.258],[28.578,77.262],[28.590,77.260]],
    'outer-del':[[28.556,77.176],[28.550,77.174],[28.545,77.193],[28.544,77.209],[28.542,77.227],[28.542,77.242],[28.544,77.251],[28.545,77.260],[28.551,77.270]],
    bsf:[cooke[0],cooke[1],[12.984,77.604],[12.980,77.601],[12.974,77.599],[12.973,77.602]],
    sol55:[[12.972,77.641],[12.959,77.640],[12.950,77.644],cooke[5],cooke[6],[12.9331,77.6308]]
  };
  const cache=new Map(), plans=new WeakMap(), recent=[];
  let limitedUntil=0,revision=0;
  const unit=n=>Math.min(1,Math.max(0,n));
  const near=(a,b)=>Math.hypot((a[0]-b[0])*111200,(a[1]-b[1])*(a[0]>20?97800:108200));
  // Match one device fix to a known game stop entirely in memory. Discard the
  // fix and distance here. Only route indices can reach the traffic loader.
  function nearest(latitude,longitude,allRoutes){
    if(!Number.isFinite(latitude)||!Number.isFinite(longitude))return null;
    let best=12000,anchor=null;
    const matches=[];
    for(const route of allRoutes){
      const points=geo[route.id];
      if(!points||route.loop||points.length!==route.stops.length)continue;
      points.forEach((p,i)=>{
        const d=near(p,[latitude,longitude]);
        if(d<best){
          best=d;anchor=route.stops[i];matches.length=0
        }
        if(d===best&&anchor===route.stops[i]){
          for(const end of [points.length-1,0]){
            if(end===i)continue;
            matches.push({route:route.i,from:Math.min(i,end),to:Math.max(i,end),reverse:end<i,
              destination:route.stops[end]})
          }
        }
      })
    }
    if(!anchor)return null;
    const choices=matches.filter((m,i)=>matches.findIndex(x=>x.destination===m.destination)===i);
    return {anchor,choices:choices.slice(0,5)}
  }
  // Use only the public route catalogue for outbound forecast requests.
  // This works with partial routes and both directions. Return a copy so the
  // stop coordinates cannot be changed through the public API.
  function startPoint(route){
    const point=geo[route.id]?.[route.reverse?route.to:(route.from||0)];
    return point?{lat:point[0],lon:point[1]}:null
  }
  // Group adjacent anchors into small, overlapping queries, independent of
  // sprint compression and custom endpoints. No broad city downloads.
  function plan(route){
    if(plans.has(route))return plans.get(route);
    const points=geo[route.id]?.slice(route.from||0,(route.from||0)+route.stops.length);
    if(route.biecApproach&&points?.length)points.push(points.at(-1));
    if(route.reverse)points?.reverse();
    const marks=route.marks||route.at.map(x=>x*route.km*1000);
    const city=route.city==='Delhi'?'delhi':'bengaluru';
    let distance=0;
    const areas=[],samples=[];
    if(points&&points.length===marks.length){
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],len=near(a,b),steps=Math.max(1,Math.ceil(len/260));
        for(let j=0;j<steps;j++){
          const t=j/steps;
          samples.push({lat:a[0]+(b[0]-a[0])*t,lon:a[1]+(b[1]-a[1])*t,
            z:marks[i-1]+(marks[i]-marks[i-1])*t,d:distance+len*t,dy:b[0]-a[0],dx:b[1]-a[1]});
        }
        distance+=len;
      }
      const end=points.at(-1);
      samples.push({...samples.at(-1),z:marks.at(-1),d:distance,lat:end[0],lon:end[1]});
      const count=Math.max(1,Math.ceil(distance/4800));
      for(const s of samples){
        const k=Math.min(count-1,Math.floor(s.d*count/Math.max(distance,1)));
        (areas[k]||=[]).push(s);
      }
      for(const area of areas){
        const xs=area.map(s=>s.lon),ys=area.map(s=>s.lat);
        const bounds=[Math.min(...xs)-.009,Math.min(...ys)-.009,Math.max(...xs)+.009,Math.max(...ys)+.009];
        const key=city+'/speeds?bbox='+bounds.map(x=>x.toFixed(4)).join(',')+'&min_buses=3&limit=360';
        for(const s of area){s.key=key;s.next=areas.indexOf(area)+1}
      }
    }
    const p={samples,areas,marks,city};plans.set(route,p);return p
  }
  function closest(samples,z){
    let l=0,h=samples.length-1;
    while(l<h){const i=(l+h)>>1;if(samples[i].z<z)l=i+1;else h=i}
    return l&&z-samples[l-1].z<samples[l].z-z?samples[l-1]:samples[l]
  }
  // Null means current observations. Midnight (0) is a valid replay hour.
  const selected=h=>Number.isInteger(h)&&h>=0&&h<=23?h:null;
  const feedKey=(s,h)=>h===null?s.key:s.key.replace('&min_buses=3','&when=typical&profile=1');
  const usable=v=>Number.isFinite(v)&&v>0&&v<=140;
  function valid(data,time){
    return data&&data.updated>time-(data.typical?86400000:1800000)&&data.updated<=time+120000
  }
  function parse(json,city,hour){
    const typical=hour!==null,updated=json?.freshness?.source_updated*1000;
    if(json?.city!==city||json.when!==(typical?'typical':'now')||json.freshness?.ok!==true||
      !valid({updated,typical},Date.now())||!Array.isArray(json.features))return null;
    if(typical&&(json.hour!==hour||json.window_days!==7))return null;
    if(!typical&&json.now_window_min!=null&&json.now_window_min!==60)return null;
    const lines=[];
    for(const f of json.features.slice(0,360)){
      const p=f?.properties,path=f?.geometry?.coordinates;
      if(!p||f?.geometry?.type!=='LineString'||!Array.isArray(path)||path.length<2||
        path.length>1200||!path.every(a=>Number.isFinite(a?.[0])&&Number.isFinite(a?.[1])))continue;
      if(typical){
        // Using a returned 24-hour profile means scrubbing time issues no
        // more requests. Ignore missing observations rather than filling in
        // those hours with current conditions or empty-road assumptions.
        if(!usable(p.free_flow_kmph)||p.congestion_basis!=='typical'||p.typical_hour!==hour)continue;
        const profile=Array.isArray(p.typical_kmph_by_hour)&&p.typical_kmph_by_hour.length===24
          ?p.typical_kmph_by_hour:Array(24).fill(null);
        if(usable(p.speed_kmph_typical))profile[hour]=p.speed_kmph_typical;
        lines.push({path,profile,free:p.free_flow_kmph,weight:1})
      }else{
        if(p.congestion_basis!=='now'||!(p.buses_last_hour>=3)||!Number.isFinite(p.congestion)||
          !usable(p.speed_kmph_now))continue;
        lines.push({path,speed:p.speed_kmph_now,level:unit(p.congestion),weight:Math.sqrt(Math.min(12,p.buses_last_hour))})
      }
    }
    return lines.length?{updated,lines,typical,revision:++revision,links:new WeakMap()}:null
  }
  async function request(s,city,hour){
    const key=feedKey(s,hour),now=Date.now();
    const old=cache.get(key);
    if(old?.pending)return old.pending;
    // A request seeded at midnight may omit routes with no overnight runs.
    // Refresh once on a move back into daytime if the first subset was thin.
    const daytime=hour!==null&&hour>=7&&hour<=20;
    const refill=daytime&&old?.thinNight;
    if(old&&old.retry>now&&!refill)return;
    // STRR and the Mysuru run leave the provider's Bengaluru coverage.
    if(city==='bengaluru'&&(s.lat>13.30||s.lon<77.30||s.lon>77.90))return;
    // Prevent rapid cycling through route previews from hammering the feed.
    while(recent.length&&recent[0]<now-60000)recent.shift();
    if(now<limitedUntil||recent.length>=35)return;
    recent.push(now);
    const state=old||{};
    state.thinNight=false;
    cache.set(key,state);
    state.pending=(async()=>{
      const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),16000);
      try{
        const params=hour===null?'':'&hour='+hour;
        const res=await fetch('https://api.reclaim.city/traffic/v1/'+key+params,
          {signal:stop.signal,credentials:'omit',referrerPolicy:'no-referrer'});
        if(res.ok){
          const data=parse(await res.json(),city,hour);
          state.data=data;
          state.thinNight=hour!==null&&!daytime&&(data?.lines.length||0)<45
        }
        if(res.status===429)limitedUntil=Date.now()+300000;
        state.retry=Date.now()+(res.ok||res.status===429?300000:60000)
      }catch{state.retry=Date.now()+60000}
      finally{clearTimeout(timer)}
    })();
    try{await state.pending}finally{
      state.pending=null;
      for(const [k,v] of cache)if(cache.size>14&&!v.pending&&k!==key)cache.delete(k)
    }
  }
  async function load(route,z=0,hour=null,prefetch=true){
    hour=selected(hour);
    if(!route||typeof fetch!=='function'||typeof AbortController!=='function'||(typeof navigator!=='undefined'&&navigator.onLine===false))return;
    const {samples,areas,city}=plan(route);
    if(!samples.length)return;
    const s=closest(samples,z);
    const jobs=[request(s,city,hour)];
    if(prefetch&&areas[s.next])jobs.push(request(areas[s.next][0],city,hour));
    await Promise.all(jobs)
  }
  // Project onto each stop-to-stop polyline in metres. Prefer matches on
  // streets going the same way and penalise cross streets and opposite lanes.
  function nearby(s,data){
    const saved=data.links.get(s);
    if(saved)return saved;
    const scale=s.lat>20?97800:108200,dx=s.dx*scale,dy=s.dy*111200;
    const matches=[];
    for(const line of data.lines){
      let cost=920;
      const path=line.path;
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],x=(a[0]-s.lon)*scale,y=(a[1]-s.lat)*111200;
        const ux=(b[0]-a[0])*scale,uy=(b[1]-a[1])*111200,l=ux*ux+uy*uy;
        if(l<1)continue;
        const t=unit(-(x*ux+y*uy)/l),d=Math.hypot(x+t*ux,y+t*uy);
        if(d>800||d>=cost)continue;
        const alignment=(dx*ux+dy*uy)/(Math.hypot(dx,dy)*Math.sqrt(l)||1);
        cost=Math.min(cost,d+160*(1-alignment));
      }
      if(cost<920)matches.push({cost,line})
    }
    matches.sort((a,b)=>a.cost-b.cost);
    data.links.set(s,matches);
    return matches
  }
  function measure(s,data,hour){
    if(s.source===data.revision&&s.hour===hour)return s.result;
    let total=0,level=0,speed=0,n=0;
    for(const {line,cost} of nearby(s,data)){
      const v=data.typical?line.profile[hour]:line.speed;
      if(!usable(v))continue;
      const w=line.weight/(105+cost)**2;
      const ratio=data.typical?unit(1-v/line.free):line.level;
      total+=w;speed+=w*v;level+=w*ratio;
      if(++n>=7)break
    }
    s.source=data.revision;s.hour=hour;
    // Combine relative slowdown and absolute speeds in the game. A 12 km/h
    // street feels busier than a 35 km/h expressway at the same slowdown.
    s.result=total?{congestion:unit(.78*level/total+.22*unit((32-speed/total)/24)),
      speed:Math.round(10*speed/total)/10}:null;
    return s.result
  }
  function estimate(route,z,time,name,hour,india){
    const clock=clockParts(time,india);
    const h=hour??(clock.hour+clock.minute/60),day=clock.day,weekend=day===0||day===6;
    const peak=(at,width)=>Math.exp(-(((h-at)/width)**2));
    const rush=weekend?.32*peak(11.8,3.2)+.38*peak(18.4,2.85):
      .46*peak(9.4,2)+.2*peak(13.5,3.8)+.55*peak(18.3,2.45);
    const local=(route.group===3&&[5,6].includes(day))?.23*peak(21.6,2.6):0;
    const busy=/Silk Board|Hebbal|Marathahalli|KR Puram|Sony World|Jayadeva|Ashram/.test(name);
    // On the Mysuru run, allow the approaches to both cities to get busier
    // than the open highway, even with no traffic feed available.
    const builtUp=route.id==='sapa'&&['Nayandahalli','Kengeri','Mysuru','Gokulam','SAPA'].includes(name);
    const base=builtUp?1:route.theme==='country'?.58:route.theme==='airport'?.80:1;
    // Fictional rush-hour profiles for the game only. Keep observations
    // from the feed untouched and report these values as estimates.
    let district=0;
    if(route.city==='Kolkata'){
      if(/Howrah Station|Burrabazar|Esplanade|Gariahat|Baguiati/.test(name))
        district=.09*peak(11.5,3.1)+.13*peak(19.1,2.6);
      else if(/Sector V|Karunamoyee|New Town|Biswa Bangla/.test(name))
        district=weekend?-.08*peak(10,3):.14*peak(10,1.8)+.12*peak(18.8,2.2);
    }else if(route.city==='Delhi'){
      district=(weekend?.06:.11)*peak(19,2.1);
      if(/Dhaula Kuan|AIIMS|Nehru Place|Ashram/.test(name))district+=.09*peak(9.6,2.2);
    }else if(!weekend&&/Manyata|Ecospace|Electronic City|Bellandur/.test(name)){
      district=.11*peak(9.7,1.6)+.10*peak(18,1.6);
    }
    const congestion=unit((.09+rush+local+district+(busy?.07:0)+.032*Math.sin(z/280))*base);
    return {live:false,typical:false,congestion,speed:null,name,age:0}
  }
  // All playable cities share UTC+05:30 year round. UTC accessors avoid
  // applying the player's device offset or a daylight saving transition.
  function clockParts(time,india){
    const d=new Date(time+(india?19800000:0));
    return india?{hour:d.getUTCHours(),minute:d.getUTCMinutes(),day:d.getUTCDay()}:
      {hour:d.getHours(),minute:d.getMinutes(),day:d.getDay()}
  }
  function read(route,z=0,hour=null,india=false){
    hour=selected(hour);
    const {samples,marks}=plan(route),time=Date.now();
    let i=0;
    while(i<marks.length-1&&z>(marks[i]+marks[i+1])*.5)i++;
    const name=route.stops[i],s=samples.length&&closest(samples,z);
    const data=s&&cache.get(feedKey(s,hour))?.data;
    if(valid(data,time)){
      const value=measure(s,data,hour);
      if(value)return {live:!data.typical,typical:data.typical,...value,name,age:Math.max(0,Math.floor((time-data.updated)/60000))}
    }
    return estimate(route,z,time,name,hour,india)
  }
  return {load,read,nearest,startPoint,clockParts}
})();

;
/* cityweather.js */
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

;
/* conditions.js */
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

;
/* missions.js */
'use strict';
const errands=[
 {id:'kolkatafood',route:'kol-north',name:'Kolkata Food Express',venue:'Park Street',district:'Central Kolkata',seconds:240,photo:'kolkata-city',stamp:'Kolkata food',story:'A fictional takeaway delivery from Allen Kitchen to Park Street near Olypub.',goal:'Deliver before the timer runs out.',brief:'Deliver on time',win:'Order delivered!'},
 {id:'kolkataart',route:'kol-south',name:'Art Courier',venue:'Deshapriya Park',district:'South Kolkata',seconds:285,photo:'kolkata-city',stamp:'Kolkata art',story:'Pick up a fictional artwork parcel near Kolkata Centre for Creativity and deliver it across town.',goal:'Finish on time with at least 75% passenger comfort.',comfort:75,brief:'Smooth ride ≥ 75%',win:'Artwork delivered!'},
 {id:'kolkatajazz',route:'kol-south',name:'Jazz Night Drop',venue:'Skinny Mo’s Jazz Club / Deshapriya Park',district:'South Kolkata',seconds:300,photo:'kolkata-city',stamp:'Kolkata jazz',story:'Take a fictional jazz-night passenger via Gariahat and Skinny Mo’s toward Deshapriya Park.',goal:'Finish the ride at 50 km/h or less.',limit:50,brief:'Finish ≤ 50 km/h',win:'Ready for jazz!'},
 {id:'courier',route:'east',name:'First Delivery',venue:'Silk Board',district:'Silk Board',seconds:280,photo:'canopy',stamp:'Courier',story:'Your first courier job. Deliver the parcel from the flyover pickup to Silk Board.',goal:'Reach the finish before the deadline.',brief:'Deliver on time',win:'First delivery complete!'},
 {id:'documents',route:'cooke',name:'Office Express',venue:'Koramangala',district:'Koramangala',seconds:265,photo:'city',stamp:'Office',story:'A local office needs an urgent document. Drop it at reception.',goal:'Reach the destination before the deadline.',brief:'Deliver on time',win:'Documents delivered!'},
 {id:'breakfast',route:'cooke',name:'Breakfast Run',venue:'Koramangala 5th Block',district:'Koramangala',seconds:214,photo:'canopy',stamp:'Breakfast',pickups:true,
  story:'Collect pastries at Thom’s and coffee at Lucid Dreams.',goal:'Slow to 30 km/h in each pickup zone. Spills cost 4 s.',brief:'2 pickups ≤ 30 km/h',win:'Breakfast is here!'},
 {id:'bar',route:'bsf',name:'Bar Pickup',venue:'Bar Spirit Forward',district:'Lavelle Road',seconds:144,photo:'night',stamp:'Lavelle',side:-1,hold:2,
  story:'“I’m outside. Can you see my phone?”',goal:'Stop in the left pickup bay for two seconds before the line.',brief:'Stop left for 2 s',win:'Found your friend!'},
 {id:'friend',route:'cooke',name:'Friend Drop',venue:'Gate 2 · Cooke Town',district:'Cooke Town',seconds:222,photo:'villa',stamp:'Cooke',side:1,hold:1,comfort:80,reverse:true,
  story:'Your friend dozed off. Keep comfort at 80% or higher.',goal:'Stop at Gate 2 on the right for one second.',brief:'80% comfort · Stop right',win:'Home safe!'},
 {id:'concert',route:'nice',name:'First Song',venue:'BIEC · Concert parking',district:'Madavara',seconds:262,photo:'nightsky',stamp:'First Song',side:-1,hold:1,
  story:'Take NICE Road to a gig near BIEC before the opening song.',goal:'Keep left at the exit to skip the queue. Park left for one second.',brief:'Exit left · Park left',win:'You made the opening song!'},
 {id:'drop',route:'airport',name:'Airport Drop',venue:'KIA Terminal 2',district:'Departures',seconds:215,limit:50,
  story:'Your friend’s flight is boarding. Get from Hebbal to the departures lane.',goal:'Beat the clock and finish at 50 km/h or less.',brief:'Finish ≤ 50 km/h',win:'Made the flight!'},
 {id:'pickup',route:'airport',reverse:true,name:'Airport Pickup',venue:'Hebbal',district:'Hebbal',seconds:270,comfort:75,
  story:'Your passenger is asleep. Hard braking, skids and bumps cost comfort. A steady ride earns it back.',goal:'Finish on time with at least 75% comfort.',brief:'Comfort ≥ 75%',win:'Smooth ride!'},
 {id:'sapa',name:'SAPA Run',venue:'SAPA Sourdough & Pastry',district:'Gokulam, Mysuru',seconds:310,passes:8,
  story:'Get to Mysuru before the last tray of pastries sells out.',goal:'Beat the clock with eight clean overtakes.',brief:'8 clean overtakes',win:'Just in time for brunch!',link:'https://www.sapabakery.com/' },
 {id:'bsf',limit:60,brief:'Finish ≤ 60 km/h',name:'Guest list',venue:'Bar Spirit Forward',district:'Lavelle Road',seconds:96,story:'Pick up the guest list in Cooke Town and deliver it to the host at BSF.',goal:'Beat the clock. Cross the last line at 60 km/h or less.',link:'https://barspiritforward.com/'},
 {id:'cooke',brief:'Max 2 contacts',name:'Vinyl express',venue:'The Reservoire',district:'Koramangala 5th Block',seconds:139,story:'The DJ left the record case in Cooke Town. Get it to the booth before the first set.',goal:'Make it on time with no more than two contacts.',link:'https://www.thereservoire.com/'},
 {id:'sol55',passes:5,brief:'5 clean overtakes',name:'Opening set',venue:'SOL55',district:'Koramangala 4th Block',seconds:110,story:'Carry the replacement mixer from Indiranagar across Domlur Flyover to SOL55.',goal:'Beat the timer and make five clean overtakes.',link:'https://unsobered.com/cocktail-bars-you-must-visit-in-bengaluru'}
];
// These contracts have a separate shelf and stamp page. The original job list
// and its progress count stay stable for returning drivers.
const cityStories=(()=>{
 const jobs=[
  {id:'airportpanic',route:'airport',name:'Airport Panic',venue:'KIA Terminal 2',seconds:240,hour:6,limit:40,photo:'departures',
   story:'The boarding call came early. Your passenger still has a suitcase and a very optimistic ETA.',
   goal:'Slow to 55 km/h at Sadahalli, then enter departures at 40 km/h or less.',brief:'Toll 55 · Arrive ≤ 40',win:'Check-in made!',
   zones:[[11,'Sadahalli toll',55]],language:'kn',radio:'ಬೇಗ ಬನ್ನಿ, ಫ್ಲೈಟ್ ಹೊರಡುತ್ತೆ!',translation:'Hurry, the plane is leaving!',reply:'FASTag, don’t fail me now.',news:'Toll ahead. Keep the change ready.'},
  {id:'silksurvivor',route:'double',name:'Silk Board Survivor',venue:'Silk Board',seconds:170,hour:18,maxHits:1,photo:'blr',
   story:'Your passenger has a bus to catch on the far side of the double-decker.',
   goal:'Take the right lane at Jayadeva and the left at BTM. One contact allowed.',brief:'Max 1 hit',win:'Beat the bottleneck!',
   zones:[[1,'Jayadeva',0,1],[2,'BTM Layout',0,-1]],language:'kn',radio:'ಸಿಲ್ಕ್ ಬೋರ್ಡ್ ದಾಟಿದ್ರಾ?',translation:'Made it past Silk Board yet?',reply:'Left it is. Hold on to that ticket.',news:'BTM exit open on the left.'},
  {id:'pujorush',route:'kol-south',name:'Kolkata Pujo Rush',venue:'Deshapriya Park',seconds:280,hour:20,photo:'kolkata-city',
   story:'The dhaak players are on the way to the pandal. Volunteers are directing traffic through two diversions.',
   goal:'Pass Ruby on the left and Gariahat on the right, both at 40 km/h or less.',brief:'Two diversions ≤ 40',win:'Just in time for the dhaak!',
   zones:[[2,'Ruby',40,-1],[4,'Gariahat',40,1]],language:'bn',radio:'দাদা, পুজোর ভিড়! আস্তে চলুন।',translation:'Pujo crowds ahead. Go slowly!',reply:'Right at Gariahat. Got it.',news:'Gariahat diversion. Keep right.'},
  {id:'wedding',route:'ring-del',name:'Wedding Pickup',venue:'Sarai Kale Khan',seconds:275,hour:19,comfort:70,photo:'del',
   story:'The baraat is waiting. Collect the groom at South Extension and bring him to the venue.',
   goal:'Stop on the left for two seconds at South Extension. Keep passenger comfort at 70% or higher.',brief:'Left pickup · 70% comfort',win:'The groom has arrived!',
   zones:[[3,'South Extension',0,-1,2]],language:'hi',radio:'बारात आ गई, दूल्हा कहाँ है?',translation:'The procession is here. Where’s the groom?',reply:'Tell them to play one more.',news:'The band is on its third encore.'},
  {id:'friday',route:'sol55',name:'Friday Night Indiranagar',venue:'SOL55',seconds:240,hour:22,photo:'night',
   story:'You’re the designated driver. Two friends are waiting between Indiranagar and Koramangala.',
   goal:'Stop on the left for one second each at Domlur and Ejipura.',brief:'Pick up both friends',win:'Everyone made it!',
   zones:[[1,'Domlur',0,-1,1],[3,'Ejipura',0,-1,1]],language:'kn',radio:'ಮಗಾ, ಎಲ್ಲಿ ಇದ್ದೀಯ?',translation:'Maga, where are you?',reply:'Hope they’re at the kerb this time.',news:'One more friend is waiting in Ejipura.'},
  {id:'standup',route:'fly',name:'9 AM Stand-up',venue:'Electronic City',seconds:180,hour:8,redFree:true,photo:'blr',
   story:'Your daily meeting starts in three minutes. Your manager is already in the call.',
   goal:'Reach Electronic City within three minutes without running a red light.',brief:'No red lights',win:'You’re off mute!',
   zones:[],language:'kn',radio:'ಮೀಟಿಂಗ್ ಶುರುವಾಯ್ತಾ?',translation:'Has the meeting started?',reply:'Keep my camera off for a minute.',news:'The first agenda item is punctuality.'},
  {id:'mayhem',route:'kol-saltlake',name:'Monsoon Mayhem',venue:'Salt Lake Sector V',seconds:260,hour:17,rain:1,comfort:75,photo:'monsoon',
   story:'A fragile cake is going from the stadium to Sector V in a downpour.',
   goal:'Cross two flooded stretches at 35 km/h or less. Keep the cake at 75% comfort.',brief:'Floods ≤ 35 · 75% comfort',win:'Cake delivered intact!',
   zones:[[1,'Broadway',35],[3,'Central Park',35]],language:'bn',radio:'কেকটা সামলে, দাদা!',translation:'Mind the cake, dada!',reply:'Slow and steady. Save the icing.',news:'Water on the road at Central Park.'}
 ].map(m=>({...m,special:true,stamp:m.name}));
 const byId=id=>jobs.find(m=>m.id===id);
 let original=null;
 const stampCount=best=>jobs.filter(m=>best[m.id]).length;
 function shelf(){
   const n=stampCount(storage.get('missionTimes',{})||{});
   return '<button class="storyShelf51" data-cmd="stories"><span><b>City stories</b><small>'+jobs.length+' missions · 3 cities</small></span><strong>'+n+' / '+jobs.length+'  ›</strong></button>'
 }
 function open(){
   if(mode!=='home')return;
   const best=storage.get('missionTimes',{})||{};
   panel='stories';
   const cards=jobs.map(m=>{
     const r=routes.find(r=>r.id===m.route);
     return '<button class="venueCard photoCard tourCard story51" style="--view:url(art/'+m.photo+'.webp)" data-job="'+m.id+'">'+
      '<span class="venueLine"><b>'+r.city+' · '+String(m.hour).padStart(2,'0')+':00'+(m.rain?' · Rain':'')+'</b><em>'+raceTime(m.seconds).slice(0,5)+'</em></span>'+
      '<strong>'+m.name+'</strong><span>'+r.stops[0]+' → '+m.venue+' · '+kmLabel(r.km)+'</span><small>'+m.story+'</small>'+
      '<small class="storyGoal51">'+m.goal+'</small>'+
      (typeof career==='undefined'?'':'<b class="careerJobPay">'+career.money(career.payout(m))+' game credits'+(!career.read().jobs[m.id]?' · ₹1,000 first win':'')+'</b>')+
      (best[m.id]?'<b class="missionBest">✓ Best time '+raceTime(best[m.id])+'</b>':'')+'</button>'
   });
   sheet('City stories','<div class="progressText"><span>Story stamps</span><strong>'+stampCount(best)+' / '+jobs.length+'</strong></div>'+
     '<p class="note">Choose a story and take an owned car. Each contact adds 3 seconds and each red adds 5. The game sets the time, traffic and weather.</p>'+
     cards.join('')+btn('jobs','All Story missions')+btn('events','Browse events'))
 }
 function action(cmd){
   if(typeof campaign94!=='undefined'&&campaign94.action(cmd))return true;
   if(cmd==='stories'){open();return true}
   if(cmd==='nextStory'&&mode==='done'&&g?.mission?.special){quit();open();return true}
   return false
 }
 // The garage stores the player's weather preferences, never a mission's.
 function prepare(m){
   if(!m?.special)return;
   const fixed={weatherMode:'manual',light:'clock',hour:m.hour,density:'normal',rain:m.rain||0,weatherCycle:'off'};
   if(!original)original=Object.fromEntries(Object.keys(fixed).map(k=>[k,prefs[k]]));
   Object.assign(prefs,fixed)
 }
 function saved(v){return original?{...v,...original}:v}
 function restore(){
   if(!original)return;
   for(const [key,value] of Object.entries(original)){
     if(value===undefined)delete prefs[key];else prefs[key]=value
   }
   original=null
 }
 function zones(r,m){
   return m.zones.map(([i,name,speed,side=0,hold=0])=>{
     const at=r.marks[i];
     const instruction=(side<0?'Left':side>0?'Right':'')+
       (hold?' · Stop '+hold+' s':speed?(side?' · ':'')+'≤ '+speed+' km/h':'');
     return {name,speed,side,hold,start:at-70,end:at+50,instruction}
   })
 }
 function step(run,dt){
   const m=run.mission;
   if(!run.arrival){
     const list=zones(run.route,m);
     run.arrival={items:0,penalty:0,hold:0,list,zone:list[0]}
   }
   const s=run.arrival,z=s.zone;
   if(!z)return false;
   const left=z.start-run.dist;
   if(left<=250&&!z.warned){
     z.warned=true;message(z.name+' · '+z.instruction,'bonus',1.8)
   }
   if(left>0)return false;
   if(run.dist>=z.end){
     s.missed='Missed '+z.name+'. '+z.instruction+' inside the marked zone.';
     return true
   }
   if(!z.entered){z.entered=true;message(z.instruction,'bonus',1.35)}
   const aligned=!z.side||run.x*z.side>=.35;
   let done=aligned&&(!z.speed||run.v<=z.speed);
   if(z.hold){
     s.hold=aligned&&run.v<=.15?s.hold+dt:0;
     done=s.hold+1e-7>=z.hold
   }
   if(done){
     s.zone=s.list[++s.items];s.hold=0;
     message(z.hold&&!m.campaign?'Passenger aboard':z.name+' clear','bonus',1.35)
   }
   return false
 }
 function issue(run){
   const m=run.mission,s=run.arrival;
   if(m.budget&&!run.series95)return 'Select the saved build in the ₹15 lakh garage.';
   if(s?.missed)return s.missed;
   if((s?.items||0)<m.zones.length)return 'Complete every marked stop.';
   if(m.maxHits!=null&&run.hits>m.maxHits)return m.campaign||m.budget?(m.maxHits?'Only one contact allowed.':'Keep this run contact-free.'):'More than one contact at Silk Board.';
   if(m.redFree&&run.reds)return 'Wait for green at every signal.';
   return ''
 }
 function goal(run){
   const m=run.mission,s=run.arrival,z=s?.zone;
   if(z){
     if(s.hold>0)return 'Hold '+(z.hold-s.hold).toFixed(1)+' s';
     return z.instruction+(run.dist<z.start?' · '+Math.ceil(z.start-run.dist)+' m':'')
   }
   if(m.passes&&run.passes<m.passes)return run.passes+' / '+m.passes+' passes';
   if(m.comfort)return (run.ride?.value??100)+'% · Need '+m.comfort+'%';
   if(m.redFree)return run.reds?'Red light missed':'No reds';
   if(m.maxHits!=null)return run.hits+' / '+m.maxHits+' hits';
   return m.limit?'Finish ≤ '+m.limit:'Finish'
 }
 return {open,shelf,byId,action,prepare,saved,restore,step,zones,issue,goal,jobs}
})();

const findJob=id=>errands.find(m=>m.id===id)||cityStories.byId(id)||(typeof campaign94==='undefined'?undefined:campaign94.byId(id));
const jobForRoute=(id,route)=>{
 const m=findJob(id);return m&&(m.route||m.id)===route?m:undefined
};
function missionOf(r){
 if(!r||r.custom||r.longDrive)return null;
 const m=jobForRoute(prefs.job,r.id);
 return m&&!!r.reverse===!!m.reverse?m:null
}
const missionKm=(m,r)=>r.km+(m.id==='concert'?.35:0);
function openJobs(){
 const best=storage.get('missionTimes',{}),cleared=errands.filter(m=>best[m.id]).length;
 const progress=errands.map(m=>'<i class="'+(best[m.id]?'earned':'')+'"></i>').join('');
 const duel=typeof career!=='undefined'&&career.opponent?.({seconds:1});
 sheet('Story Mode',(typeof career==='undefined'?'':career.banner()+btn('rivals93',duel?'Rival · '+duel.name+' · '+duel.rule:'Choose a time rival'))+(typeof campaign94==='undefined'?'':campaign94.shelf())+cityStories.shelf()+'<p>Start with the Audi A4, Jeep Compass diesel and Škoda Octavia. Complete contracts to buy more with game credits.</p><div class="aux">'+btn('careerGarage','Open Story garage')+btn('market','Used-car market')+'</div>'+'<div class="progressText"><span>City stamps</span><strong>'+cleared+' / '+errands.length+' earned</strong></div><div class="stampProgress" aria-hidden="true">'+progress+'</div>'+
 errands.map((m,i)=>{
  const r=routes.find(r=>r.id===(m.route||m.id));
  const picture=m.photo||{drop:'departures',pickup:'arrivals',sapa:'mysuru',bsf:'court',cooke:'sky0',sol55:'city'}[m.id];
  return (i===3?'<div class="region">Bengaluru missions</div>':'')+
  '<button class="venueCard photoCard tourCard '+picture+'" data-job="'+m.id+'"><span class="venueLine"><b>'+m.name+'</b><em>'+raceTime(m.seconds).slice(0,5)+'</em></span><strong>'+m.venue+'</strong><span>'+(m.reverse?r.stops.at(-1):r.stops[0])+' → '+m.district+' · '+kmLabel(missionKm(m,r))+'</span><small>'+m.story+' '+m.goal+'</small>'+(typeof career==='undefined'?'':'<b class="careerJobPay">+'+career.money(career.payout(m))+' · '+(!career.read().jobs[m.id]?'₹1,000 first-clear bonus':'Replayable')+'</b>')+(best[m.id]?'<b class="missionBest">✓ Stamp earned · '+raceTime(best[m.id])+'</b>':'')+'</button>'
 }).join('')+
 '<p class="note">Choose a mission, then pick your car. Each contact adds 3 seconds. Passing a red light adds 5. Stops and distances are simplified. All events are fictional.</p>'+
 (prefs.job?btn('free','Return to free drive'):'')+btn('close','Back to garage',true))
}
function missionStamps(r,box){
 const best=storage.get('missionTimes',{});
 const won=errands.concat(cityStories.jobs).filter(m=>(m.route||m.id)===r.id&&best[m.id]);
 const line=box.querySelector?.('.mapWords');
 if(!line||!won.length)return;
 const tray=document.createElement('div');tray.className='routeStamps';
 tray.innerHTML=won.map(m=>'<button data-job="'+m.id+'" title="Replay '+m.name+'">✓ '+(m.stamp||m.name)+'</button>').join('');
 line.after(tray)
}
// Keep catalogue indices and shared setup links unchanged. Only the active
// sprint gets the café pickups, home gate or simulated BIEC approach.
function prepareMissionRoute(r){
 const m=missionOf(r);
 cityStories.prepare(m);
 if(!m||(!m.pickups&&!m.hold))return;
 r.stops=r.stops.slice();r.points=r.points.map(p=>p.slice());
 const rename=(i,name)=>{r.stops[i]=name;r.points[i][0]=name};
 if(m.pickups){
   rename(1,'Thom’s Bakery');rename(r.stops.length-2,'Lucid Dreams');
 }else if(m.id==='concert'){
   r.name='NICE Road to BIEC';r.biecApproach=true;
   r.length+=350;r.km=r.length/1000;
   r.marks=r.marks.concat(r.length);r.at=r.marks.map(z=>z/r.length);
   r.stops.push('BIEC parking');r.points.push(['BIEC parking',-12.63,-8.48,'','city']);
   r.finishLabel='PARK LEFT';
 }else if(m.id==='friend'){
   rename(r.stops.length-1,'Gate 2 · Cooke Town');r.finishLabel='GATE 2  →';
 }else r.finishLabel='←  PICKUP';
}
function setJob(id){
 const m=findJob(id);if(!m)return;
 const i=routes.findIndex(r=>r.id===(m.route||m.id));if(i<0)return;
 Object.assign(prefs,{job:id,reverse:!!m.reverse,longDrive:false,section:null});
 if(m.special&&typeof document!=='undefined'){
   const screen=$('#welcome');if(screen)screen.hidden=true;
   const home=$('#home');if(home)home.hidden=false
 }
 if(!m.special&&['empty','light','jam'].includes(prefs.density))prefs.density='live';
 if(typeof career!=='undefined')career.setBrowse(true);storage.set('prefs',prefs);dismiss();showRoute(i)
}
function jobClock(){
 return g.time+g.reds*5+g.hits*3+(g.arrival?.penalty||0)
}
// Passenger comfort uses elapsed simulation time. One continuous braking
// or skid event must not charge once per frame. Smooth distance restores it.
function monitorRide(g,dt,progress){
 const ride=g.ride??={value:100,hits:0,rough:0,stable:0,latched:false,recovery:0};
 const impact=g.hits>ride.hits;
 const skid=g.v>65&&g.slip>.32;
 const abrupt=g.brake&&g.v>50&&g.longG<-.84;
 let reason='';
 if(impact){
   ride.value-=8*(g.hits-ride.hits);ride.hits=g.hits;reason='Contact  −8%';ride.latched=true
 }
 if(abrupt||skid||impact){
   ride.rough+=dt;ride.stable=0;ride.recovery=0;
   if(ride.rough>=.50&&!ride.latched){
     ride.value-=4;ride.latched=true;reason=skid?'Skid  −4%':'Hard braking  −4%'
   }
 }else{
   ride.stable+=dt;
   if(ride.stable>.12)ride.rough=0;
   if(ride.stable>.65)ride.latched=false;
   if(ride.stable>2&&ride.value<100){
     ride.recovery+=progress;
     if(ride.recovery>=300){ride.value++;ride.recovery-=300}
   }
 }
 ride.value=Math.max(0,ride.value);
 if(reason)message(reason,'hit',1.1)
}
// Distances are measured in game metres. A stop must be continuous in
// simulation time. The pause menu, frame rate and button repeats cannot
// advance a pickup. Total comfort still comes from the passenger model.
function nextZone(g,state){
 const r=g.route;
 if(g.mission.pickups){
   if(state.items===2)return null;
   const i=state.items?r.stops.length-2:1;
   return {start:r.marks[i]-48,end:r.marks[i]+44,side:0,name:r.stops[i]}
 }
 return {start:r.length-65,end:r.length,side:g.mission.side,name:g.mission.side>0?'Gate 2':'Left bay'}
}
function missionStep(g,dt,prev){
 const m=g.mission;
 if(m.special)return cityStories.step(g,dt);
 if(!m.hold&&!m.pickups)return false;
 if(!g.arrival){
   g.arrival={items:0,hold:0,penalty:0,spills:0};
   g.arrival.zone=nextZone(g,g.arrival)
 }
 const s=g.arrival,z=s.zone;
 if(m.id==='concert'){
   const exit=g.route.length-350;
   if(!s.approach&&g.dist>=exit-190){
     s.approach=true;message('BIEC exit · Keep left','bonus',1.7)
   }
   if(prev<exit&&g.dist>=exit){
     s.queue=g.x>=0;
     if(s.queue)s.penalty+=8;
     message(s.queue?'Queue  +8 s · Park left':'BIEC · Left parking',s.queue?'hit':'bonus',1.7)
   }
 }
 if(m.pickups&&s.items===2){
   const impact=g.hits>s.hits;
   s.hits=g.hits;
   const abrupt=g.brake&&g.longG<-.82&&g.v>40;
   s.rough=abrupt?s.rough+dt:0;
   if((impact||s.rough>=.27)&&!s.spilling){
     s.spills++;s.penalty+=4;s.spilling=true;
     message('Coffee spill  +4 s','hit',1.25)
   }
   if(!g.brake&&!impact)s.spilling=false
 }
 if(!z)return false;
 const before=z.start-g.dist;
 if(before<185&&!z.warned){
   z.warned=true;
   message(m.pickups?z.name+' · Slow to 30':m.id==='friend'?'Gate 2 · Keep right':m.id==='bar'?'Phone light · Left bay':'Parking · Keep left','bonus',1.55)
 }
 if(before>0)return false;
 if(g.dist>=z.end){
   s.missed=m.pickups?'Missed '+z.name+'. Slow to 30 km/h inside the marked zone.':'Passed the bay. Stop in the '+(z.side>0?'right':'left')+' lane before the line.';
   return true
 }
 if(!z.entered){
   z.entered=true;
   message(m.pickups?'Pickup zone · 30 km/h':(z.side>0?'Stop right':'Stop left')+' · Hold '+m.hold+' s','bonus',1.3)
 }
 if(m.pickups){
   if(g.v<=30){
     s.items++;s.hits=g.hits;s.rough=0;
     message(s.items===1?'Pastries collected':'Coffee onboard · Brake gently','bonus',1.65);
     s.zone=nextZone(g,s)
   }
 }else{
   const aligned=g.x*z.side>=.35;
   s.hold=aligned&&g.v<=.15?s.hold+dt:0;
   if(s.hold+1e-7>=m.hold){
     s.parked=true;
     return true
   }
 }
 return false
}
// The same world-space bounds drive both parking paint and stop detection.
function missionRoadPaint(g,a,b,seq){
 const z=g.arrival.zone;
 if(!z||a.z<z.start||a.z>=z.end)return;
 const l=z.side>0?.20:-3.38,r=z.side<0?-.20:3.38;
 const edge=z.side?'#cdff5a':'#ffe195';
 strip(a,b,l,r,z.side?'#abef3828':'#febe442b');
 strip(a,b,l,l+.11,edge);strip(a,b,r-.11,r,edge);
 if(a.z<z.start+2||b.z>=z.end)strip(a,b,l,r,edge);
 else if(seq%3===0){strip(a,b,l,l+.4,edge);strip(a,b,r-.4,r,edge)}
}
function jobGoal(g){
 const m=g.mission;
 if(m.special)return cityStories.goal(g);
 const s=g.arrival,z=s?.zone;
 if(z&&g.dist>=z.start-185){
   if(g.dist<z.start)return (m.pickups?'30 km/h':z.side>0?'Right':'Left')+' · '+Math.ceil(z.start-g.dist)+' m';
   if(m.pickups)return 'Slow to 30';
   if(s.hold>0)return 'Hold '+Math.max(0,m.hold-s.hold).toFixed(1)+' s';
   return z.side>0?'Stop right':'Stop left'
 }
 if(m.pickups)return s?.items===2?(s.spills?'Spills · '+s.spills:'No spills'):(s?.items||0)+' / 2 pickups';
 if(m.id==='concert')return s?.approach?'Keep left':'Exit left';
 if(m.id==='bar')return 'Stop left · 2 s';
 if(m.id==='cooke')return g.hits+' / 2 contacts';
 if(m.passes)return Math.min(m.passes,g.passes)+' / '+m.passes+' passes';
 if(m.comfort)return (g.ride?.value??100)+'% · Need '+m.comfort+'%';
 return m.brief
}
function missionHUD(){
 const m=g.mission;
 if(!m)return;
 const left=m.seconds-jobClock();
 const badge=$('#position');badge.hidden=false;
 badge.classList.toggle('leading',left>15&&(!m.comfort||g.ride?.value>=m.comfort));
 $('#position strong').textContent=left<=0?'Time up':raceTime(left).slice(0,5);
 $('#position span').textContent=g.clock93?g.clock93.name+' · '+(g.clock93.seconds-jobClock()).toFixed(1)+' s':m.name;
 $('#position b').textContent=jobGoal(g);
 if(m.limit&&g.route.length-g.dist<255&&!g.curbCue&&g.v>m.limit){
    g.curbCue=true;message('Brake · '+m.limit+' km/h','bonus',1.5)
 }
}
function finishMission(){
 const m=g.mission,t=jobClock(),best=storage.get('missionTimes',{});
 const trip=g.arrival;
 const missed=m.special?cityStories.issue(g):trip?.missed||(m.pickups&&trip?.items!==2?'Collect both orders':m.hold&&!trip?.parked?'Stop inside the marked bay':'');
 const issue=t>m.seconds?'Over time by '+(t-m.seconds).toFixed(1)+' s':missed?missed:m.limit&&g.v>m.limit?'Arrival speed exceeded '+m.limit+' km/h':m.comfort&&(g.ride?.value??100)<m.comfort?'You needed '+m.comfort+'% comfort':m.id==='cooke'&&g.hits>2?'Too many contacts':m.passes&&g.passes<m.passes?'You needed '+m.passes+' clean passes':'';
 const earned=!issue&&!best[m.id];
 if(!issue){
   best[m.id]=Math.min(t,best[m.id]||Infinity);storage.set('missionTimes',best);
   if(typeof rushRadio!=='undefined'&&(earned||m.id==='concert'))rushRadio.stinger?.(m.id==='concert'?'concert':'stamp')
 }
 const extras=trip?.penalty?' · '+(m.pickups?'Spills':'Queue')+' +'+trip.penalty+' s':'';
 sheet(issue?'Try again':m.win||'Delivered!', '<div class="region">'+m.name+' · '+m.venue+'</div><div class="bigtime">'+raceTime(t)+'</div>'+
  '<p>'+(issue||'On time · '+(m.seconds-t).toFixed(1)+' seconds to spare')+'</p>'+
  (typeof career==='undefined'?'':career.award(g,m,!issue))+(earned?'<span class="missionStamp">✓ New stamp · '+(m.stamp||m.name)+'</span>':'')+
  (!issue&&m.pickups&&!trip?.spills?'<span class="missionStamp">Perfect delivery</span>':'')+
  (!issue&&m.id==='concert'&&!g.hits&&!g.reds&&!trip?.queue?'<span class="missionStamp">Clean arrival</span>':'')+
  (typeof timeLog==='undefined'?'':timeLog.result(g,t,!issue))+
  '<p class="note">Driving '+raceTime(g.time)+' · Contacts +'+g.hits*3+' s · Signals +'+g.reds*5+' s'+extras+'</p>'+
  '<div class="resultRow"><span>Arrival<strong>'+Math.round(g.v)+' km/h</strong></span><span>Passes<strong>'+g.passes+'</strong></span><span>Contacts<strong>'+g.hits+'</strong></span></div>'+
  (m.comfort?'<p>Passenger comfort · '+(g.ride?.value??100)+'% / '+m.comfort+'% needed</p>':'')+
  surfaceResult()+btn('start','Run again',true)+(typeof pitStop==='undefined'?'':btn('darshini','Darshini · Coffee &amp; times'))+(m.budget?btn('resume95','Continue budget series'):m.campaign?btn('continue94','Continue district'):m.special?btn('nextStory','More city stories'):btn('otherJobs','Continue story'))+btn('share','Copy mission link')+btn('quit','Back to garage'),false)
}
function annotateJobRoute(r){
 const m=missionOf(r);
 $('#jobStart').hidden=!m;
 $('#home').classList.toggle('onJob',!!m);
 if(!m)return;
 const duel=typeof career!=='undefined'&&career.opponent?.(m);
 $('#jobStart').textContent=m.name+' · '+raceTime(m.seconds).slice(0,5)+' · '+m.brief+(duel?' · '+duel.name+' '+duel.seconds+' s · '+duel.rule:'');
 $('#raceoptions .primary').innerHTML=icon('flag')+'Start mission';
 $('#route .routeText strong').textContent=m.venue;
 $('#route .routeText small').textContent=kmLabel(missionKm(m,r))+' · '+raceTime(m.seconds).slice(0,5)+' target'
}
function clearJob(){
 prefs.job=null;if(typeof career!=='undefined')career.setBrowse(false);storage.set('prefs',prefs);dismiss();showRoute(ri)
}

// Roadside clues use local artwork on the same scene list as the traffic.
// Cache the two phone-light frames instead of uploading a texture each tick.
const missionSigns=(()=>{
 const art=new Map();
 function board(title,sub,accent){
   return makeTile(460,386,c=>{
     for(const x of [63,378]){
       c.fillStyle='#384044';c.fillRect(x,86,17,300);c.fillStyle='#8b938d';c.fillRect(x,86,5,300);
       c.fillStyle='#191f2c';c.fillRect(x-10,351,37,35)
     }
     c.fillStyle='#10181e';c.fillRect(0,8,460,202);
     c.fillStyle=accent;c.fillRect(0,154,460,49);c.fillRect(0,2,460,7);
     c.strokeStyle='#f7f3df';c.lineWidth=2;c.strokeRect(8,17,444,129);
     c.textAlign='center';c.fillStyle='#fff8e4';
     c.font='bold 77px Cond,Arial';c.fillText(title,230,107,421);
     c.fillStyle='#10181e';c.font='bold 33px Body,Arial';c.fillText(sub,230,192,440)
   })
 }
 function phone(lit){
   return makeTile(180,252,c=>{
     const stroke=(color,w,...pts)=>{
       c.beginPath();c.lineCap='round';c.strokeStyle=color;c.lineWidth=w;c.moveTo(pts[0],pts[1]);
       for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
     };
     stroke('#282e45',18,64,133,58,230);stroke('#192239',18,77,133,89,229);
     for(const offset of [0,30])stroke('#e7e1d4',11,53+offset,238,66+offset,238);
     c.fillStyle='#bd7f55';c.beginPath();c.ellipse(69,57,16,22,0,0,Math.PI*2);c.fill();
     stroke('#20181a',12,54,55,57,39,75,36,85,48);
     stroke('#b77853',10,48,99,40,122,44,146);stroke('#bf8054',10,87,97,107,106,124,59);
     stroke('#dfad47',18,55,89,47,106);stroke('#cd8833',18,84,90,99,100);
     stroke('#e0a13e',43,69,101,69,121);stroke('#f1c166',3,65,80,68,138);
     c.fillStyle='#1c253d';c.fillRect(117,39,17,30);c.fillStyle=lit?'#fff':'#55bacc';c.fillRect(119,42,13,23);
     if(lit){
       const glow=c.createRadialGradient(126,49,3,126,49,47);
       glow.addColorStop(0,'#fff');glow.addColorStop(.2,'#d6ffffda');glow.addColorStop(1,'#56eaff00');
       c.fillStyle=glow;c.fillRect(78,2,97,95)
     }
   })
 }
 return function(g,items,near,far){
   const m=g.mission;
   if(!m.special&&!m.pickups&&!m.hold)return;
   const end=g.route.length,R=g.half;
   function add(z,x,w,title,sub,lamp=false){
     if(z<=near||z>=far)return;
     const key=lamp?'phone-'+title:title+'|'+sub;
     if(!art.has(key))art.set(key,lamp?phone(title):board(title,sub,m.pickups?'#ffca6b':'#c7fa53'));
     items.push({z,x,w,road:true,rise:.15,art:art.get(key)})
   }
   if(m.special){
     for(const z of g.arrival?.list||[]){
       const side=z.side||-1;
       add(z.start,side*(R+2.1),4,z.name.toUpperCase(),z.instruction.toUpperCase());
       add(z.start-120,side*(R+2.1),4,z.name.toUpperCase(),'120 M · '+z.instruction.toUpperCase());
       if(z.hold)add(z.start+50,side*(R+1.1),1.52,Math.cos(g.time*5)>.1,'',true)
     }
   }else if(m.pickups){
     add(g.route.marks[1]-38,-R-1.96,3.8,'THOM’S','PASTRIES   /   30 km/h');
     add(g.route.marks.at(-2)-38,-R-1.96,3.8,'LUCID DREAMS','COFFEE   /   30 km/h')
   }else if(m.id==='concert'){
     add(end-396,-R-2.23,4.4,'BIEC','LEFT    /    FAST ENTRY');
     add(end-56,-R-1.91,3.7,'FIRST SONG','PARK LEFT   /   1 s')
   }else if(m.id==='friend'){
     add(end-88,-R-1.9,3.7,'GATE 1','VISITORS');
     add(end-55,R+1.91,3.7,'GATE 2','STOP RIGHT   /   1 s')
   }else{
     add(end-58,-R-1.91,3.7,'PICKUP','STOP LEFT   /   2 s');
     add(end-36,-R-.94,1.52,Math.cos(g.time*5)>.1,'',true)
   }
 }
})();

;
/* cityart.js */
'use strict';
// Hand-painted city sprites, cached per light palette. All placements are in
// metres relative to the road, so the street scrolls with the driving surface.
const cityArt = (() => {
  let cache;
  function prepare(g){
    const kol=g.route.city==='Kolkata';
    if(!cache||cache.night!==g.night||cache.kol!==kol)cache=paletteFor(g.night,kol);
    const venue=g.mission?.venue;
    g.street={...cache,signs:new Map(),venue:venue?cache.stage(String(venue).toUpperCase(),true):null,
      marquee:venue?cache.marquee(String(venue).toUpperCase()):null};
    if(g.route.id==='hosur'){
      // A selected stretch can start anywhere along Hosur Road, or end
      // before we join it. Use the section's own marks, not the full course.
      const {stops,marks}=g.route;
      const first=stops.indexOf('Koramangala 5th Block');
      const after=['Adugodi','Madiwala','Silk Board','Bommanahalli','Kudlu Gate','Hosa Road','Electronic City'];
      if(after.includes(stops[0])||after.includes(stops.at(-1))){
        g.street.hosur=first>=0&&!g.route.reverse?marks[first]:-Infinity;
        g.street.hosurEnd=first>=0&&g.route.reverse?marks[first]:Infinity;
        if(!cache.opposing){
          cache.opposing=cache.fleet();
          cache.shade=cache.dapple()
        }
        g.street.opposing=cache.opposing;g.street.shade=cache.shade
      }
    }
    art('scooter');art('villa');
  }
  function paletteFor(night,kol=false){
    let c,random;
    const tone=(day,dark)=>night?dark:day;
    function tile(w,h,seed,paint){
      return makeTile(w,h,ctx=>{c=ctx;random=generator(seed);paint()})
    }
    function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
    function path(pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])}
    function line(col,w,...pts){path(pts);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    function poly(col,...pts){path(pts);c.fillStyle=col;c.closePath();c.fill()}
    function ellipse(x,y,w,h,fill,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
    function halo(x,y,w,h,col,alpha){
      c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=alpha;
      const glow=c.createRadialGradient(0,0,.02,0,0,1);
      glow.addColorStop(0,col);glow.addColorStop(1,col+'00');rect(-1,-1,2,2,glow);c.restore()
    }
    function text(label,x,y,size,width,fill='#fff6db',font='Cond,Arial,sans-serif'){
      c.font='700 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill;
      c.fillText(label,x,y,width)
    }
    function gradient(y,h,...stops){return ramp(c,0,y,0,y+h,stops)}
    function pot(x,y,size){
      c.save();c.translate(x,y);c.scale(size,size);
      poly('#462c22',-13,-21,13,-21,10,0,-9,0);poly(tone('#bd683e','#8c4231'),-11,-21,4,-21,3,0,-9,0);
      rect(-14,-23,28,5,tone('#d69868','#82523b'));
      for(let i=0;i<22;i++){
        const t=(random()-.5)*2.9,h=7+random()*19;
        ellipse(Math.sin(t)*h,-20-Math.cos(t)*h,1.7+random()*2.5,h,i%3?tone('#476b34','#183730'):tone('#859544','#397354'),t)
      }
      c.restore()
    }
    function ivy(x,y,w){
      for(let i=0;i<w;i+=3){
        const h=5+11*Math.pow(Math.sin(i*.04)+1,2)*random()+random()*10;
        line('#233929',1.3,x+i,y,x+i-3,y+h);
        for(let j=0;j<h;j+=4){
          const u=x+i+random()*7-4,v=y+j;
          ellipse(u,v,2.9,5,random()<.68?tone('#345b31','#173e32'):tone('#749542','#38704b'),(random()-.5)*2.7)
        }
      }
    }
    function cottage(id){
      return tile(460,322,140+id,()=>{
        const wall=['#e8b966','#d89673','#e3dabc'][id],trim='#f3e2c0',dark='#593724';
        const gableX=[138,306,219][id];
        // Tiled hipped roof, porch with cream arches and a small dormer.
        rect(38,99,384,221,gradient(99,203,wall,'#bd8d68',wall));
        rect(50,116,367,108,'#1710174a');
        for(let j=0;j<7;j++){
          const yy=43+j*12,left=87-j*9,right=368+j*10;
          poly('#883927',left,yy,right,yy,right+11,yy+13,left-10,yy+13);
          for(let x=left;x<right;x+=9){
            line(random()>.5?'#b74a2f':'#c05e3e',7,x,yy,x-5,yy+10);
            line('#e28b66',1,x+2,yy,x-3,yy+10)
          }
        }
        rect(22,127,416,8,trim);rect(22,135,416,5,dark);
        poly(wall,gableX-78,141,gableX-78,83,gableX,20,gableX+78,83,gableX+78,141);
        line(dark,13,gableX-91,90,gableX,13,gableX+91,90);
        line(trim,7,gableX-91,91,gableX,15,gableX+91,91);
        ellipse(gableX,83,26,26,trim);ellipse(gableX,83,20,20,'#354043');
        for(let i=-2;i<=2;i++)rect(gableX-14,81+i*6,28,2.5,'#787564');
        for(let i=0;i<4;i++){
          const x=95+i*90;
          c.beginPath();c.arc(x,199,38,Math.PI,Math.PI*2);c.lineTo(x+38,275);c.lineTo(x-38,275);c.closePath();
          c.fillStyle=gradient(165,110,'#231e24','#886450','#453534');c.fill();c.lineWidth=8;c.strokeStyle=trim;c.stroke();
          rect(x-22,194,44,72,dark);rect(x-19,197,38,52,i%2?'#58646b':'#cea273');
          for(let j=0;j<7;j++)rect(x-19,199+7*j,38,1.5,'#332521');
          rect(x-2,194,4,55,'#231718');
          for(const u of [-42,36]){rect(x+u,196,9,79,trim);rect(x+u-3,195,15,6,'#fceacf')}
          if(i%2===0)pot(x+24,263,.76)
        }
        rect(5,257,450,65,gradient(257,66,trim,'#bda789','#8a7968'));
        rect(0,254,460,8,trim);rect(0,262,460,4,'#57452e88');
        for(let x=12;x<452;x+=95){rect(x,239,20,83,wall);rect(x-2,236,24,7,trim)}
        rect(123,241,142,81,'#312623');
        for(let i=0;i<14;i++)rect(127+10*i,244,6,77,'#81503b');
        rect(192,240,5,82,'#1b191e');rect(330,271,54,28,'#653d27');
        text(['19','112','65'][id],357,286,23,45);
        if(night){c.globalCompositeOperation='source-atop';rect(0,0,460,322,'#06162eb0');c.globalCompositeOperation='source-over'}
        for(const x of [95,275]){
          if(night){
            rect(x-19,197,38,52,gradient(197,52,'#ffe4a9','#e99248'));
            for(let j=1;j<4;j++)rect(x-19,197+13*j,38,2,dark);
            rect(x-2,194,4,55,dark);halo(x,218,83,84,'#fac558',.34);
          }
        }
        ivy(34,133,104);ivy(340,130,79);
        for(const x of [118,275]){
          rect(x-5,221,12,16,'#292c29');rect(x-3,224,8,9,'#fff7bc');
          if(night)halo(x,227,37,45,'#ffe9a3',.65)
        }
      })
    }
    function festoon(){
      return tile(560,441,18,()=>{
        for(const x of [6,552]){
          rect(x-3,6,7,435,'#2e343c');rect(x-1,6,1,435,'#817c72');
          rect(x-6,342,12,99,'#21232e');
        }
        for(let n=0;n<2;n++){
          const ypos=t=>12+Math.sin(t*Math.PI)*(n?74:38);
          for(let j=1;j<=26;j++){
            const t=j/26,x=6+546*t,y=ypos(t),color=n?'#ffbe65':'#ffe6a3';
            line('#191920',1.6,x-21,ypos(t-1/26),x,y,x,y+5);
            if(night)halo(x,y+8,17,18,color,.72);
            ellipse(x,y+8,2.8,3.8,night?'#ffffe3':color)
          }
        }
      })
    }
    function stage(title,special=false,variant=0){
      return tile(600,395,45+variant,()=>{
        const neon=special?'#bfff30':variant?'#4ce9fd':'#ff5286',warm=special?'#ffaceb':variant?'#fee795':'#6de2ff';
        const base=tone('#363338','#151325');
        // Layered music venue with warm glazing and a backlit marquee.
        rect(14,81,572,314,base);rect(40,44,520,52,tone('#655550','#292334'));
        for(let x=41;x<555;x+=9)rect(x,46,4,48,'#1e20297a');
        rect(73,17,15,36,'#3a3439');rect(509,17,15,36,'#3a3439');
        rect(60,11,480,40,'#131222');
        text(special?'TONIGHT   •   GUEST LIST':variant?'VINYL   /   LIVE SETS':'LIVE MUSIC   •   ROOFTOP',300,32,25,422,warm);
        for(let x=22;x<580;x+=9)rect(x,83,3,298,tone('#534641','#32243b'));
        for(let j=0;j<8;j++){
          const x=34+j*67;
          rect(x,91,62,113,gradient(91,110,'#532338',night?'#df8054':'#a57759','#2c2532'));
          for(let u=0;u<5;u++){
            rect(x+4+u*12,93,3,111,'#18162349');
            rect(x+5+u*12,97,1,91,'#efc89329')
          }
          line('#1d1821',2,x+31,89,x+31,118);
          poly('#472538',x+21,130,x+41,130,x+35,117,x+27,117);
          ellipse(x+31,130,10,2,'#ffe7ad');halo(x+31,134,30,36,'#ffbc69',.45);
          rect(x+1,143,60,4,'#1e1620');rect(x+47,92,3,112,'#191825')
        }
        rect(8,83,584,8,base);rect(8,84,584,3,warm);rect(13,136,574,8,'#191620');
        for(let x=17;x<583;x+=11)rect(x,137,3,51,'#292032');
        for(let j=0;j<5;j++){
          const x=37+108*j;
          rect(x,228,98,151,gradient(228,150,'#321a2e',j%2?'#462a42':'#aa5b42','#201523'));
          for(let i=0;i<5;i++){
            const y=256+i*21;
            if(j===2)break;
            for(let k=0;k<10;k++){
              const a=x+4+k*9,h=6+Math.floor(random()*12);
              rect(a,y-h,6,h,random()>.5?'#f3bf8155':'#e5858d88');
              rect(a+1,y-h-4,3,6,'#d98a7b9e')
            }
            rect(x,y,98,3,'#392934')
          }
          rect(x,230,98,143,gradient(230,143,'#1c2d4385','#af75af2a','#170b2b62'));
          rect(x+47,230,5,151,'#24182b');rect(x+44,302,3,25,warm);
          if(j===2){rect(x-4,232,4,145,neon);rect(x+99,232,4,145,neon)}
        }
        rect(7,164,586,74,'#090f20');rect(9,169,582,3,neon);rect(9,231,582,2,neon);
        if(night)halo(300,202,265,61,neon,.23);
        c.save();if(night){c.shadowBlur=12;c.shadowColor=neon}
        text(title,300,201,53,442,night?'#fff7df':neon);
        for(const x of [46,548])for(let i=0;i<5;i++){
          const half=[8,15,20,10,6][i];rect(x+(i-2)*6,201-half,3.7,half*2,neon)
        }
        c.restore();rect(7,381,586,14,'#241d27');rect(16,378,568,4,warm);
        for(const x of [22,127,463,571])pot(x,381,1.72);
        ivy(28,85,109);ivy(372,84,194);
        if(night){
          halo(292,345,142,54,warm,.24);
          for(const x of [94,510])halo(x,256,139,166,neon,.14)
        }
      })
    }
    function shelter(){
      return tile(415,234,31,()=>{
        const steel=ramp(c,30,0,355,0,['#444350','#dce0dc','#606671','#788891','#939999','#31333e']);
        rect(20,63,375,156,gradient(63,168,tone('#426a7fd4','#15233bea'),tone('#4d64739b','#4d4b6789')));
        for(const x of [21,90,200,276,387]){
          rect(x,51,8,183,'#353742');rect(x+1,53,3,181,'#949692')
        }
        rect(24,92,249,8,steel);rect(24,143,249,5,steel);
        for(const x of [39,114,189]){
          rect(x,176,64,8,'#8a999e');rect(x+9,183,5,50,steel);rect(x+55,183,5,50,steel)
        }
        rect(283,64,103,152,gradient(64,136,'#176183','#468fa4','#eeac70'));
        ellipse(333,153,31,31,'#ffcd83');
        for(let i=0;i<12;i++)rect(284+i*8,164-random()*21,10,46,'#203754');
        rect(283,189,103,27,'#0f2338');
        text(kol?'CITY':'NAMMA',335,92,24,87);text(kol?'KOL':'BLR',335,118,33,88);text(kol?'KOLKATA':'ಬೆಂಗಳೂರು',335,202,16,88,'white',kol?'Arial':'Kannada,Arial');
        rect(4,4,408,58,'#0d273d');rect(0,1,415,9,steel);rect(1,54,413,6,'#b6b8bd');
        rect(17,16,78,33,'#bc3e2c');text(kol?'KOL':'BMTC',56,33,25,70);
        text('BUS STOP',223,33,37,204,'#fffcef');text(kol?'CITY':'201',367,33,28,47,'#ffc355');
        if(night){rect(21,61,372,5,'#fff5dc');halo(219,67,206,91,'#9ddeff',.35)}
      })
    }
    // Roadside show bill doubles as a 200-metre arrival cue on longer missions.
    function marquee(title){
      return tile(520,342,104,()=>{
        for(const x of [68,440]){
          rect(x,141,13,201,'#232530');rect(x+2,142,3,200,'#646478');
          rect(x-5,301,23,41,'#171924')
        }
        rect(3,3,514,170,'#222932');rect(8,8,504,158,gradient(8,158,'#251535','#1f2044','#0e1a2a'));
        rect(12,12,495,3,'#baef64');rect(12,157,495,3,'#baef64');
        for(let x=23;x<500;x+=8){
          const y=(Math.sin(x*.097)+Math.cos(x*.055))*7+24*random()+17;
          rect(x,123-y,5,y*1.28,'#b3c0ff1f')
        }
        text('NEXT STOP',140,46,27,217,'#bfff30','Body,Arial');
        rect(328,28,148,36,'#bfff30');text('200 m',402,47,31,130,'#172738');
        text(title,260,108,50,454,'#fffaf1');
        if(night)halo(270,94,230,96,'#fa7efd',.13)
      })
    }
    function sign(name){
      return tile(410,365,8,()=>{
        rect(196,100,15,265,'#354047');rect(199,101,5,264,tone('#ded8d1','#7e8490'));
        rect(4,6,402,120,'#131a24');rect(6,5,398,114,'#173c77');
        c.strokeStyle='#e4efee';c.lineWidth=4;c.strokeRect(11,10,388,104);
        const kan=kannada[name]||{'Cooke Town':'ಕುಕ್ ಟೌನ್','Koramangala':'ಕೋರಮಂಗಲ','Frazer Town':'ಫ್ರೇಜರ್ ಟೌನ್','Ulsoor':'ಹಲಸೂರು','Indiranagar':'ಇಂದಿರಾನಗರ','MG Road':'ಎಂ ಜಿ ರಸ್ತೆ'}[name];
        text(kol?'KOLKATA':kan||'BENGALURU',205,38,kan&&!kol?30:25,363,'#c1e0ff',kan&&!kol?'Kannada,Arial':'Body,Arial');
        text(name.toUpperCase(),205,82,50,367,'#ffffff');
        if(night)halo(214,24,245,135,'#86c6ff',.22);
      })
    }
    // Front views for the opposite carriageway. None enter the player's lanes.
    function opposing(truck,colour){
      return tile(300,truck?360:203,17,()=>{
        const dark='#101521',chrome=gradient(128,60,'#e6ecff','#86949e','#20272e');
        function pair(draw){
          draw();c.save();c.translate(300,0);c.scale(-1,1);draw();c.restore()
        }
        const y=truck?300:146;
        pair(()=>{
          rect(39,y+6,truck?46:35,truck?53:49,'#11121a');
          rect(43,y+4,6,truck?50:46,'#292931');
          line(dark,6,40,y-57,13,y-65,13,y-78);
          rect(4,y-85,truck?16:27,truck?32:14,dark)
        });
        if(truck){
          rect(23,1,254,320,'#233945');
          rect(27,3,246,45,gradient(3,45,'#2c4f6b','#101d2e'));
          for(let x=29;x<277;x+=14)rect(x,3,3,45,'#ffffff19');
          rect(18,39,264,276,colour);
          rect(16,38,268,43,'#004a5f');rect(17,39,266,5,'#ffd14e');
          text('GOODS   •   CARRIER',150,61,24,212,'#ffe7a6');
          rect(25,82,250,108,dark);rect(32,91,236,91,gradient(90,92,'#7697aa','#34434a','#07141f'));
          poly('#edf7ff33',33,91,149,91,69,153,33,162);
          rect(145,88,10,96,dark);
          pair(()=>{
            line('#0b101d',3,58,186,87,162,127,158);
            rect(27,210,27,16,'#eb8f26');rect(25,235,32,4,'#eacd7a');
            rect(29,249,27,17,dark)
          });
          rect(17,195,266,5,'#ffe38d');rect(67,206,166,76,dark);
          for(let i=0;i<5;i++)rect(70,210+i*13,160,4,'#83969c');
          rect(123,215,54,18,'#131a25');text('KA',150,224,15,40);
          rect(15,283,270,43,'#202630');rect(19,284,262,5,'#efd482');
          for(let i=0;i<12;i++)poly(i%2?'#c37033':'#1d2934',20+i*21,330,30+i*21,320,51+i*21,320,41+i*21,330)
        }else{
          poly(colour,22,160,26,99,43,78,75,19,97,10,209,10,228,19,255,78,274,99,278,160,263,178,35,178);
          poly(dark,49,80,78,20,98,14,205,14,224,20,251,80);
          poly(gradient(16,60,'#899fae','#485363','#192330'),56,75,83,23,106,18,201,18,218,23,243,75);
          poly('#f7ffff36',60,74,84,23,177,20,100,70);
          poly('#fcfffc55',42,87,258,87,231,96,76,106);
          poly(dark,81,117,219,117,203,143,96,143);
          line('#d0dee1',4,78,118,152,132,222,118);
          poly(dark,34,148,265,148,261,166,40,166);
          pair(()=>{
            poly(dark,25,106,84,118,95,136,31,128);
            poly('#e4f4ff',29,110,80,121,86,128,35,124);
            rect(46,152,22,8,chrome)
          })
        }
        if(night){c.globalCompositeOperation='source-atop';rect(0,0,300,360,'#0910249b');c.globalCompositeOperation='source-over'}
        rect(119,y+4,62,15,truck?'#ffc53c':'#edf1ef');
        text(truck?'KA 01 BLR':'KA 05 BLR',150,y+12,12,51,dark);
        pair(()=>{
          const h=truck?300:121,x=truck?47:54;
          rect(x-14,h-4,29,truck?16:8,night?'#fffedb':'#e8eff6');
          if(night)halo(x,h,48,36,'#ffefb4',.84)
        })
      })
    }
    const fleet=()=>[opposing(false,'#ece4d9'),opposing(false,'#65798b'),opposing(true,'#c75829'),opposing(true,'#197589')];
    function dapple(){
      return tile(512,80,718,()=>{
        halo(256,40,251,39,'#091425',.64);
        for(let i=0;i<400;i++){
          const angle=random()*Math.PI*2,d=Math.sqrt(random());
          ellipse(256+Math.cos(angle)*d*224,40+Math.sin(angle)*d*31,5+random()*24,1+random()*5,'#040e1a13')
        }
        c.globalCompositeOperation='destination-out';
        for(let j=0;j<260;j++)ellipse(random()*512,random()*80,2+random()*4,1.5,'#00000085')
      })
    }
    return {night,kol,cottages:[0,1,2].map(cottage),stage,marquee,venues:[stage('BLUE HOUR'),stage('STEREO',false,1)],string:festoon(),stop:shelter(),sign,fleet,dapple}
  }
  // Props are planted only while building a 120 m world block, on both
  // rendering paths. Reuse the two small food-cart canvases for the city.
  function verge(g,k,list){
    const r=g.route;
    if(typeof scenery==='undefined'||!scenery?.carts||k<0||k%3===2||
       r.theme==='country'||r.theme==='airport'||r.deck==='double'||r.deck==='elevated')return;
    const n=Math.floor(k/3)*2+k%3;
    for(const offset of (k%2?[95,62,34]:[34,62,95])){
      const z=120*k+offset;
      if(z>r.length-52||Math.abs(g.path.elev[z]||0)>.14)continue;
      if(r.marks.some(m=>Math.abs(m-z)<21)||g.path.features.some(f=>z>f.from-5&&z<f.to+5))continue;
      const theme=themeAt(g,z);
      if(theme==='lake'||theme==='country'||theme==='airport')continue;
      const side=onHosur(g,z)||n%4===0||n%4===3?-1:1;
      if(g.service?.stations?.some(at=>Math.abs(z-at)<44)||
        list.some(it=>it.road&&it.x*side>0&&Math.abs(it.z-z)<7))continue;
      // Leave the service lane free beyond the 3.52 m verge. On narrower
      // urban roads the cart can sit farther back among the shop fronts.
      const serviceRoad=!r.urban&&theme!=='local';
      const w=serviceRoad?2.38:3.65,offsetX=serviceRoad?2.27:3.3;
      list.push({art:scenery.carts[n%2],z,x:side*(g.half+offsetX),w,road:true,roadDetail:true,rise:.13});
      return
    }
  }
  return {prepare,verge};
})();
function prepareCity(g){cityArt.prepare(g)}
function onHosur(g,z){return z>=g.street?.hosur&&z<g.street.hosurEnd}

function cityPavement(a,b,R,seq,night){
  const tile=night?seq&1?'#464352':'#454250':seq&1?'#a47c68':'#aa816e';
  for(const side of [-1,1]){
    const x=side*R;
    strip(a,b,x,x+side*7.2,night?'#343340':'#8c7a72',.12);
    strip(a,b,x+side*.21,x+side*3.55,tile,.13);
    strip(a,b,x+side*2.66,x+side*2.86,night?'#686054':'#d8ab5a',.14);
    if(b.u>10){
      strip(a,b,x+side*.27,x+side*.38,'#24222a52',.143);
      if(seq%9===3)strip(a,b,x-side*.29,x-side*.05,night?'#151823':'#292927');
      if(b.u>27){
        // Stagger the joints in the bigger footpath slabs nearest the camera.
        strip(a,b,x+side*1.36,x+side*1.38,'#19191c38',.145);
        strip(a,b,x+side*2.02,x+side*2.04,'#19191c38',.145);
        const q={x:a.x*.98+b.x*.02,u:a.u*.98+b.u*.02,y:a.y*.98+b.y*.02};
        strip(a,q,x+side*.38,x+side*3.55,'#20172947',.145)
      }
    }
  }
  // One narrow crosswalk at a time. Its paint follows the bends.
  if((seq+35)%91===0){
    const r=R-.66;
    for(let i=-r;i<r-.48;i+=.84)strip(a,b,i,i+.42,night?'#b6bfce91':'#f4f0d7bf')
  }
}

// Both carriageways share the same projection and road profile. The painted
// wall sits behind the footpath, while the median hides oncoming tyres.
function hosurSurface(a,b,R,seq,night,street,road,paint){
  strip(a,b,R,R+8.35,road);
  if(a.u>4){
    if(seq%5<2)strip(a,b,R+4.37,R+4.48,paint);
    strip(a,b,R+7.96,R+8.09,paint);
    strip(a,b,R+.82,R+.93,paint)
  }
  if(!street)return;
  strip(a,b,R+8.35,R+12.5,night?'#3a3846':'#a49d8b',.13);
  strip(a,b,-R-3.4,-R,night?'#4a4853':seq%2?'#cbc9bd':'#d3d0c4',.14);
  if(a.u>14){
    strip(a,b,-R-2.8,-R-2.72,'#34364073',.14);
    strip(a,b,-R-.31,-R-.24,'#31283370',.14)
  }
}
function hosurRails(a,b,R,seq,night,street){
  const black=night?'#151b27':'#252727',gold=night?'#b88a42':'#f1bc36';
  strip(a,b,R,R+.56,night?'#6d6c68':'#b0aca2',.88);
  side(a,b,R,0,.86,seq%2?black:gold);
  side(a,b,R,0,.12,'#222128');
  side(a,b,R,.77,.85,'#161b2435');
  const photo=typeof visualStyle!=='undefined'&&visualStyle==='cinematic';
  if(photo&&a.u>10)kerbWear(a,b,R,.86,seq);
  if(a.u>8&&seq%4===0){
    ctx.fillStyle='#fff1a2';
    ctx.fillRect(a.x+(R-.05)*a.u,a.y-.69*a.u,.09*a.u,.09*a.u)
  }
  if(!street){
    for(const x of [-R,R+8.35])side(a,b,x,0,.83,seq%2?black:gold);
    return
  }
  side(a,b,-R,0,.2,night?'#929098':'#f5f3e7');
  side(a,b,R+8.35,0,.2,'#928e88');
  const x=-R-3.16;
  const blue=night?'#284678':seq%3?'#26689e':'#295e90';
  const white=night?'#888fa6':photo?seq%5?'#d6d6ce':'#c8c9c4':seq%5?'#ecebdc':'#dcded8';
  side(a,b,x,0,2.13,blue);
  if(a.u<3)return;
  const ax=a.x+x*a.u,bx=b.x+x*b.u,mx=(ax+bx)*.5,my=(a.y+b.y)*.5;
  quad(ax,a.y-1.87*a.u,bx,b.y-1.87*b.u,mx,my-.175*(a.u+b.u),mx,my-.175*(a.u+b.u),white);
  side(a,b,x,.2,.31,white);
  side(a,b,x,1.84,2.04,white);
  side(a,b,x,.12,.2,'#242433a5');
  if(a.u>11){
    strip(a,b,x-.15,x,night?'#6e7380':'#b9b5a0',2.13);
    if(photo){
      side(a,b,x,.24,.43,'#58443448');
      side(a,b,x,1.98,2.1,'#2117082c');
      const u=a.u;
      ctx.fillStyle='#433b3441';
      ctx.fillRect(ax-.09*u,a.y-2.04*u,.12*u,(seq%3*.17+.42)*u);
      ctx.fillStyle='#413d3430';
      ctx.fillRect(ax+.05*u,a.y-1.97*u,.08*u,(seq%4*.12+.25)*u);
      if(seq%7===0){
        const end={x:a.x*.67+b.x*.33,y:a.y*.67+b.y*.33,u:a.u*.67+b.u*.33};
        strip(a,end,-R-.51,-R-.08,'#4d4943',.149);
        for(let k=0;k<4;k++)strip(a,end,-R-.46+k*.09,-R-.414+k*.09,'#131620',.151)
      }
    }
    if(seq%3===0){
      ctx.fillStyle=night?'#363e4f':'#90938d';
      ctx.fillRect(ax-.025*a.u,a.y-2.17*a.u,.07*a.u,2.05*a.u)
    }
  }
}
function hosurTraffic(g,near,far,items){
  if(prefs.density==='empty')return;
  const light=prefs.density==='light',start=Math.max(near,g.street.hosur);
  far=Math.min(far,g.street.hosurEnd);
  for(let lane=0;lane<2;lane++){
    const gap=(lane?89:66)*(light?1.8:1);
    const offset=(lane?17:35)-(lane?11.4:15.2)*g.time;
    for(let slot=Math.ceil((start-offset)/gap);slot*gap+offset<far;slot++){
      const rnd=generator(521321+lane*9367+slot*74531),z=slot*gap+offset;
      const truck=rnd()<(lane?.54:.22);
      const image=g.street.opposing[(truck?2:0)+(rnd()<.5?0:1)];
      items.push({art:image,z,x:g.half+(lane?6.25:2.64),w:truck?2.7:2.02,road:true,opposing:true})
    }
  }
}

function cityBlock(g,k){
  const street=g.street,route=g.route,R=g.half,list=[];
  const rnd=generator((k+159)*33149+g.index*4701);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  function add(img,z,x,w,road=false,rise=.12){list.push({art:img,z,x,w,road,rise})}
  function sign(name,z,side){
    if(!street.signs.has(name))street.signs.set(name,street.sign(name));
    add(street.signs.get(name),z,onHosur(g,z)?-R-1.87:side*(R+2.02),3.4,true)
  }
  const base=120*k;
  const club=!!street.venue,goal=route.length;
  const inside=z=>z>=base&&z<base+120;
  if(club){
    if(inside(goal+4))add(street.venue,goal+4,-R-8.3,15.2,true);
    if(inside(goal-11))add(street.string,goal-11,0,2*(R+.87),true,0);
    if(goal>310&&inside(goal-200))add(street.marquee,goal-200,R+4.3,7.2,true)
  }
  for(let i=0;i<route.stops.length;i++){
    const z=i===0?21:route.marks[i]-9;
    if(inside(z))sign(route.stops[i],z,i===0||i===route.stops.length-1||i%2?1:-1)
  }
  for(let j=0;j<10;j++){
    const z=base+12*j,b=k*10+j;
    if(onHosur(g,z)){
      const level=Math.abs(g.path.elev[z]||0)<.24;
      // Long, low crowns of rain trees on both sides reach across the lanes.
      const tree=(at,x,w,lean)=>{
        // On ramps the road climbs through canopy height. Keep the trees
        // planted at street level and outside the full width of the deck.
        const lift=Math.min(1,Math.abs(g.path.elev[at]||0)*.58);
        const cinemaMode=typeof visualStyle!=='undefined'&&visualStyle==='cinematic';
        const salt=(at*37)%23,shape=cinemaMode?.59+salt*.0045:.61;
        const scale=cinemaMode&&x>0&&salt<15?1.13:1;
        const tilt=cinemaMode?lean*(1.1+salt*.014):lean;
        list.push({art:scenery.trees[pick([0,0,0,1,3])],z:at,x:x+Math.sign(x)*lift*8,
          w:w*(1-lift*.28)*scale,lean:tilt*(1-lift),squash:shape,rise:x<0&&!lift?.87:0})
      };
      if(b%7!==5)tree(z+7,-R-4.5-rnd(),22+rnd()*6,.3+rnd()*.21);
      if(b%3!==2)tree(z+3,R+10+rnd(),23+rnd()*8,-.36);
      if(b%3===0){
        add(pick(scenery.tech),z+6,R+23,21);
        add(pick(scenery.housing),z+10,-R-17,18)
      }
      if(b%2===1)add(pick(scenery.shrubs),z+6,R+12.1,7);
      if(b%13===3)add(pick(scenery.billboards),z+2,R+13.4,9.5);
      if(b%19===4)add(pick(scenery.billboards),z+5,-R-8,9);
      if(b%4===0)add(lamps[1],z+1,R-.56,2.45,true,0);
      if(!level)continue;
      // Keep the back of the verge green where large crowns give way to
      // the building banners. This planting uses a separate fixed sequence.
      if(typeof visualStyle!=='undefined'&&visualStyle==='cinematic'&&Math.abs(g.path.elev[z+6]||0)<.24){
        add(scenery.shrubs[b%3],z+5,-R-10.9,10.3);
        add(scenery.shrubs[(b+1)%3],z+4,R+14.3,12.6);
        if(b%4===1)add(scenery.trees[b%3===2?3:1],z+1,R+17,13.6)
      }
      if(b%5===0)add(lamps[0],z+3,-R-1.24,2.2,true,0);
      if(b%17===7)add(art('scooter'),z+4,-R-1.34,1.18,true,.14);
      continue
    }
    const idx=lastPassed(route.marks,z);
    const name=route.stops[idx],next=route.stops[idx+1];
    const district=z>(route.marks[idx]+route.marks[idx+1])*.5?next:name;
    const leafy=/cooke|fraser|frazer|richard|langford|defence|hutchins|wheeler|cox town|richmond town/i.test(district);
    const leisure=(club&&z>goal-275)||/koramangala|indiranagar|church street|brigade|12th main|80 feet|100 feet/i.test(district);
    const lake=/lake|ulsoor|halasuru|garden|park/i.test(district);
    const elev=g.path.elev[z]||0,level=Math.abs(elev)<.24;
    const special=club&&z>goal-48&&z<goal+19;
    if(level&&leisure&&!special&&b%10===5&&(g.night||club)){
      add(street.string,z+9,0,2*(R+.87),true,0)
    }
    for(const n of [-1,1]){
      const slot=b+(n>0?3:0);
      const tucked=(special&&n<0)||(club&&goal>310&&n>0&&z>goal-231&&z<goal-198);
      const shop=slot%2===0;
      if(!tucked&&(!lake||n>0)&&shop){
        let img,w;
        if(leafy){
          img=slot%8===2?art('villa'):pick(street.cottages);
          w=14+rnd()*4;
        }else if(leisure&&slot%6===2){
          img=pick(street.venues);w=13.5;
        }else if(slot%8===4){
          img=pick(scenery.housing);w=16;
        }else{
          img=pick(scenery.shops);w=18.5;
        }
        add(img,z+1+rnd()*2,n*(R+w*.5+(leisure?2.1:leafy?3.6:2.9)+rnd()*1.5),w)
      }
      if(!leafy&&!lake&&slot%7===3){
        const w=18+rnd()*6;
        add(pick(scenery.tech),z+4,n*(R+w*.5+9+rnd()*6),w)
      }
      if(!tucked&&!special&&(!shop||leafy||lake)&&rnd()<(leafy?.84:lake?.88:.68)){
        const tree=lake&&slot%4===0?2:pick([0,0,1,3]);
        const w=tree===2?8:leafy?12+rnd()*4:9+rnd()*3;
        // The low trunks stay on the pavement while the crowns hang overhead.
        add(scenery.trees[tree],z+6+rnd()*3,n*(R+(leafy?2.5:3.7)+rnd()*1.1),w)
      }
      if(!tucked&&(leafy||lake)&&rnd()<.82)add(pick(scenery.shrubs),z+3,n*(R+6.7),7.6);
      if(!level||tucked)continue;
      if(slot%17===6&&n<0)add(street.stop,z+4,n*(R+3.51),5.5,true);
      else if(slot%6===5){
        // Only parked vehicles. No traffic collision object occupies this lane.
        const parked=pick(['scooter','scooter','auto','cab']);
        const w=parked==='scooter'?1.28:parked==='auto'?1.48:1.79;
        add(parked==='scooter'?art('scooter'):trafficArt[parked],z+7,n*(R+w*.5+.42),w,true)
      }
      if(slot%4===0)add(lamps[n>0?1:0],z+2,n*(R+1.04),2.2,true,0)
    }
  }
  return list
}

;
/* hazards.js */
'use strict';
// Seed the course, never the frame. A replay, rematch and resumed trip get the
// same patches. Arcade points stay separate from the timed classification.
function surfacePlan(g,saved){
 const r=g.route,rand=generator(91327*r.i+71*r.from+2026);
 g.works=[];g.holes=[];g.rough=false;g.bump=0;
 g.dodges=saved?.dodges||0;g.potholes=saved?.potholes||0;
 g.lateAmbers=saved?.lateAmbers||0;g.unstaffedReds=saved?.unstaffedReds||0;
 const city=r.urban||r.theme==='local',space=city?435:r.theme==='country'?1560:905;
 for(let z=city?334:615;z<r.length-147;z+=Math.floor((city?1510:2450)+rand()*880)){
   let start=z,clash;
   do{
     clash=r.marks.find(m=>m>start-70&&m<start+145);
     if(clash!==undefined)start=clash+89;
   }while(clash!==undefined);
   if(start<r.length-150)g.works.push({start,end:start+86,side:r.id==='hosur'?-1:rand()>.5?1:-1})
 }
 for(let z=city?165:369;z<r.length-60;z+=Math.floor(space*(.78+rand()*.48))){
   if(r.marks.some(m=>Math.abs(m-z)<84)||g.works.some(a=>z>a.start-100&&z<a.end+64))continue;
   const lane=Math.floor(rand()*r.lanes);
   const x=(lane-(r.lanes-1)*.5)*3.65+(rand()-.5)*.4;
   g.holes.push({z,x,lane,hole:true,seed:Math.floor(rand()*1000)})
 }
 g.hpIndex=g.holes.findIndex(p=>p.z>g.dist);if(g.hpIndex<0)g.hpIndex=g.holes.length;
 g.workIndex=g.works.findIndex(w=>w.end>g.dist);if(g.workIndex<0)g.workIndex=g.works.length;
 planChallans(g,saved)
}
// Fictional arcade fines. No connection to real enforcement, payments,
// location data, ranking, the race timer or the points tally.
const ticketTypes={
 red:['Staffed red light',500],speed:['Speeding',1000],
 repeat:['Repeat speeding',1500],pedestrian:['Pedestrian contact',2000]
};
const rupees=n=>'₹'+n.toLocaleString('en-IN');
function planChallans(g,saved){
 g.challans={};g.challanNotice=null;g.speedChecks=[];g.checkIndex=0;
 if(g.daily)return;
 for(const key of Object.keys(ticketTypes)){
   const n=saved?.challans?.[key];
   g.challans[key]=Number.isSafeInteger(n)&&n>0?n:0
 }
 const r=g.route;
 const limit=(r.urban||r.theme==='local')?80:r.theme==='country'||r.deck?120:100;
 // Keep the sign clear of road works, junctions and pothole warnings.
 for(let z=480;z<r.length-90;z+=r.theme==='country'?1850:1150){
   while(z<r.length-90&&(r.marks.some(m=>Math.abs(m-z)<65)||
     g.works.some(w=>z>=w.start-60&&z<=w.end+60)||
     g.holes.some(p=>Math.abs(p.z-z)<65)))z+=25;
   if(z<r.length-90&&z>g.dist)g.speedChecks.push({z,limit,speedCheck:true,x:0})
 }
}
function issueChallan(g,kind){
 if(g.daily||!g.challans||!Object.hasOwn(ticketTypes,kind))return;
 if(kind==='speed'&&g.challans.speed)kind='repeat';
 g.challans[kind]++;
 const label=kind==='red'?'Signal':kind==='pedestrian'?'Crossing':'Speed';
 g.challanNotice={text:label+' challan · '+rupees(ticketTypes[kind][1]),until:g.time+2.4}
}
function ticketBill(g){
 if(g.daily||!g.challans)return '';
 let total=0;
 const lines=[];
 for(const [kind,[label,rate]] of Object.entries(ticketTypes)){
   const count=g.challans[kind];
   if(!count)continue;
   total+=count*rate;
   lines.push(label+' × '+count+' · '+rupees(count*rate))
 }
 return total?'<p class="note roadResult"><b>Game challans · '+rupees(total)+'</b><br>'+
   lines.join('<br>')+'<br>Fictional fines only. No extra time or points penalty.</p>':''
}
function speedCheckItems(g,near,far,items){
 const check=g.speedChecks?.[g.checkIndex];
 if(check&&check.z>near&&check.z<far)items.push(check)
}
function speedCheckArt(g,check,p,c=ctx){
 for(const side of [-1,1]){
   c.save();c.translate(p.x+side*(g.half+.68)*p.u,p.y);c.scale(p.u/100,p.u/100);
   c.fillStyle='#626b74';c.fillRect(-5.5,-298,11,298);
   c.fillStyle='#fff';c.strokeStyle='#dd2f39';c.lineWidth=12;
   c.beginPath();c.arc(0,-304,62,0,Math.PI*2);c.fill();c.stroke();
   c.textAlign='center';c.textBaseline='middle';
   c.fillStyle='#111726';c.font='700 51px Cond, sans-serif';c.fillText(check.limit,0,-300,94);
   c.fillStyle='#ffcf48';c.fillRect(-75,-228,150,47);
   c.fillStyle='#0e1221';c.font='700 32px Cond, sans-serif';c.fillText('CHECK',0,-203,136);
   c.restore()
 }
}
const portraitHUD=typeof matchMedia==='function'?matchMedia('(max-aspect-ratio:1/1)'):null;
function challanHUD(g){
 const check=g.speedChecks?.[g.checkIndex],left=check?Math.ceil(check.z-g.dist):Infinity;
 const ticket=g.challanNotice?.until>g.time;
 const active=ticket||(left>0&&left<=360);
 // Attach to the speedometer so the sign never hides a signal or bend cue.
 let badge=$('#challanTag');
 if(!badge&&active){
   badge=document.createElement('span');badge.id='challanTag';$('#rush').append(badge);
   badge.style.cssText='position:absolute;right:0;pointer-events:none;text-shadow:none;font:700 clamp(12px,1vw,16px)/1.15 Cond,Arial,sans-serif;padding:.38em .58em;border-radius:5px';
 }
 if(!badge)return;
 badge.hidden=!active;if(!active)return;
 const portrait=portraitHUD?.matches;
 const fast=ticket||Math.round(g.v)>check.limit;
 const text=ticket?g.challanNotice.text:'Check '+check.limit+' km/h · '+left+' m';
 if(badge.style){
   badge.style.bottom=portrait?'auto':'calc(100% + 5px)';
   badge.style.top=portrait?'calc(100% + 4px)':'auto';
   badge.style.color=fast?'#fff':'#111927';
   badge.style.background=ticket?'#ac2633':fast?'#bd391e':'#ffda68';
 }
 if(badge.textContent!==text)badge.textContent=text;
 return portrait
}
// The crew leaves a graded path on the far side. Only casual traffic
// uses the detour. Standard event and multiplayer surface timings stay fixed.
function detourWidth(g,w){
 if(!g.trafficFlow?.casual||g.route.lanes<2)return 0;
 const boundary=(g.route.lanes-2)*1.825;
 return clamp(.5+(boundary-g.x*w.side)/Math.max(.6,g.car.width),0,1)
}
function worksAdvice(g,w){
 const label=w.side<0?'Keep right':'Keep left';
 const ahead=g.dist<w.start,remaining=Math.ceil((ahead?w.start:w.end)-g.dist);
 if(!g.trafficFlow?.casual||g.route.lanes<2)return ahead?'Roadworks · '+remaining+' m':'Rough road · Low grip';
 if(detourWidth(g,w)>.96)return ahead?'Works · '+remaining+' m':'Detour · '+remaining+' m';
 // Don't recommend a lane change into approaching traffic. Include the
 // adjacent car's one-second projection as well as its current position.
 const blocked=t=>{
   if(!t||t.hidden||t.ghost||t.finishTime||!Number.isFinite(t.z)||Math.abs(t.x-g.x)>5.6||
      w.side*(t.x-g.x)>-1.25)return false;
   const gap=t.z-g.dist,soon=gap+(t.speed??(t.v||0)/3.6)-g.v/3.6;
   return Math.min(gap,soon)<12&&Math.max(gap,soon)>-10
 };
 if(g.traffic?.some(blocked)||blocked(g.rival)||g.extraRivals?.some(blocked))return 'Works · Wait for gap';
 return (ahead?'Works · ':'')+label+' · '+remaining+' m'
}
function surfaceTick(g,prev,dt){
 const check=g.speedChecks?.[g.checkIndex];
 if(check&&g.dist>=check.z){
   g.checkIndex++;
   if(prev<check.z&&Math.round(g.v)>check.limit)issueChallan(g,'speed')
 }
 const work=g.works[g.workIndex];
 if(work&&g.dist>=work.end)g.workIndex++;
 g.rough=!!work&&g.dist>=work.start&&g.dist<work.end;
 g.bump=Math.max(0,g.bump-dt*2.4);
 if(g.rough){
   const drag=1-.79*detourWidth(g,work);
   g.v=Math.max(0,g.v-dt*drag*(Math.max(0,g.v-73)*.19+g.v*.024));
   g.bump=Math.max(g.bump,drag*Math.min(.32,g.v/440))
 }
 const p=g.holes[g.hpIndex];
 if(!p||g.dist<p.z)return;
 g.hpIndex++;
 if(prev>=p.z)return;
 if(Math.abs(g.x-p.x)<g.car.width*.5+.34){
   g.potholes++;g.bump=1;
   g.v*=g.v>95?.81:.91;g.vx+=Math.sign(g.x-p.x)*Math.min(1.8,g.v/94);
   g.charge=Math.max(0,g.charge-.07);
   message('Pothole','hit',.58);sound.tick(86,.18,'triangle',.4,34)
 }else{
   g.dodges++;message('Pothole dodged  +25 pts','bonus',.75)
 }
}
// Reuse the road cue, yielding to nearer hazards and the signal HUD.
function incidentAdvice(g){
 const f=g.trafficFlow;
 if(!f?.casual||!f.street)return '';
 for(const t of g.traffic||[]){
   const gap=t.z-g.dist;
   if(gap<-.5||gap>73||t.hidden||t.ghost||!(t.incidentUntil>f.time))continue;
   const lane=t.x<-1?'left':t.x>1?'right':'centre';
   return gap<9?'Crash · Give space':'Crash '+lane+' · '+Math.ceil(gap)+' m'
 }
 return ''
}
function surfaceHUD(g){
 const w=g.works[g.workIndex],p=g.holes[g.hpIndex],cue=$('#damageCue');
 let msg='';
 if(w&&g.dist>w.start-Math.max(145,Math.min(235,g.v*.94))&&g.dist<w.end)msg=worksAdvice(g,w);
 if(p&&p.z-g.dist<125)msg='Pothole '+(p.lane===0?'left':p.lane===g.route.lanes-1?'right':'centre')+' · '+Math.ceil(p.z-g.dist)+' m';
 if(!msg)msg=incidentAdvice(g);
 cue.hidden=!msg||!$('#signalCue').hidden||!$('#gripCue').hidden;
 if(cue.textContent!==msg)cue.textContent=msg
 const total=$('#potholePoints'),points=gamePoints(g);
 total.hidden=points===0;total.textContent=points+' pts';
 const offset=challanHUD(g);
 if(total.style)total.style.right=offset?'148px':''
}
function gamePoints(g){
 return (g.dodges||0)*25+(g.lateAmbers||0)*50+(g.unstaffedReds||0)*15+(g.multi?(g.passes||0)*10:0)
}
function surfaceResult(){
 const rows=[];
 if(g.dodges||g.potholes)rows.push('Potholes · '+g.dodges+' avoided · '+g.potholes+' hit');
 if(g.lateAmbers)rows.push('Last-second amber · '+g.lateAmbers+' × 50');
 if(g.unstaffedReds)rows.push('Red without a cop · '+g.unstaffedReds+' × 15');
 if(g.multi&&g.passes)rows.push('Clean overtakes · '+g.passes+' × 10');
 return (rows.length?'<p class="note roadResult">'+rows.join('<br>')+'<br><b>Total · '+gamePoints(g)+' pts</b></p>':'')+ticketBill(g)
}
function gravel(c,a,b,R,seq,night){
 strip(a,b,-R,R,night?(seq&1?'#524335':'#544636'):(seq&1?'#a28768':'#a98d6c'));
 const rand=generator(seq*3147);
 if(a.u<5)return;
 for(let i=0;i<54;i++){
   const t=rand(),u=a.u+(b.u-a.u)*t;
   c.fillStyle=i%3?'#412e2755':'#ffe8c757';
   c.fillRect(a.x+(b.x-a.x)*t+u*(rand()*2-1)*R,a.y+(b.y-a.y)*t,Math.max(.8,u*rand()*.105),Math.max(.7,u*rand()*.036))
 }
 for(let j=-R+1.85;j<R;j+=3.65)for(const n of [-.78,.78])strip(a,b,j+n-.15,j+n+.15,'#3a291921')
}
function paintHole(c,p,o){
 const rand=generator(o.seed),x=p.x+p.u*o.x;
 c.save();c.translate(x,p.y);c.scale(p.u,p.u*clamp(p.u*.005,.19,.7));
 const points=Array.from({length:19},(_,i)=>[Math.cos(i*.3307)*(.61+rand()*.26),Math.sin(i*.3307)*(.91+rand()*.36)]);
 function ring(k,col,dy=0){
  c.fillStyle=col;c.beginPath();for(const [a,b] of points)c.lineTo(a*k,b*k+dy);c.closePath();c.fill()
 }
 ring(1.22,'#c5ab80');ring(1.1,'#3e3633');ring(.91,'#171922');ring(.69,prefs.rain?'#778d9f':'#292726',.13);
 for(let i=0;i<22;i++){c.fillStyle=i%2?'#c8b597':'#25221f';const [a,b]=points[i%19];c.fillRect(a*1.35,b*1.4,.055+rand()*.1,.09)}
 c.restore()
}

;
/* works.js */
'use strict';
// Paint once per lighting palette. Block positions and the visible traffic
// control line use the same metres as the simulated roadworks.
const worksItems=(()=>{
 let cache;
 function workshop(night){
  let c;
  const ink='#161b21',yellow='#ffbb17',pale='#fff2c5',amber='#e67716';
  function box(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  function path(p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
  function line(col,width,...p){path(p);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  function poly(col,...p){path(p);c.closePath();c.fillStyle=col;c.fill()}
  function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=col;c.fill()}
  function word(t,x,y,size,width,col){
   c.fillStyle=col;c.font='900 '+size+'px Cond,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,width)
  }
  function gleam(x,y){
   if(night){
    const g=c.createRadialGradient(x,y,2,x,y,36);
    g.addColorStop(0,'#ffb713ea');g.addColorStop(1,'#ff7d0e00');box(x-36,y-36,72,72,g)
   }
   oval(x,y,7,7,'#ff9e0b');oval(x,y,4,4,'#fffcbb')
  }
  function tile(w,h,paint,tint=true){
   return makeTile(w,h,s=>{
    c=s;c.lineJoin='round';paint();
    if(night&&tint){c.globalCompositeOperation='source-atop';box(0,0,w,h,'#07152a61')}
   })
  }
  const loader=tile(632,417,()=>{
   function wheel(x,y,r){
    oval(x,y,r,r,'#101219');oval(x,y,r*.84,r*.84,'#282b2e');
    c.save();c.translate(x,y);
    for(let j=0;j<23;j++){c.rotate(Math.PI*2/23);box(-5,-r-2,10,11,'#303238')}
    c.restore();
    oval(x,y,.61*r,.61*r,'#101119');oval(x,y,r*.54,r*.54,yellow);
    oval(x,y,.42*r,.42*r,'#bc7119');oval(x,y,.34*r,.34*r,'#e89a13');
    for(let k=0;k<6;k++)oval(x+.245*r*Math.cos(k*1.047),y+.245*r*Math.sin(k*1.047),3,3,ink);
    oval(x,y,.15*r,.15*r,'#633e1d')
   }
   // Raised rear digging arm, pinned hydraulic ram and hanging steel bucket.
   line(ink,22,183,308,110,64,41,225);
   poly('#bc6c15',158,303,76,67,110,31,139,58,182,235,206,272,187,310);
   poly(yellow,168,278,88,68,112,40,132,61,180,257);
   line('#53514b',11,156,129,181,229);line('#cbc7b7',5,130,50,161,152);
   poly(yellow,109,43,123,57,49,232,26,226,72,68);
   line('#c3c4b8',5,60,72,18,192);line('#4f4a42',9,30,158,15,219);
   for(const [x,y] of [[108,55],[43,214],[177,267]]){oval(x,y,9,9,ink);oval(x,y,5,5,'#c1bba7')}
   poly(ink,3,221,52,214,68,261,105,285,19,279,7,262);
   poly('#555456',11,228,49,222,52,248,84,278,24,270);
   c.save();c.translate(136,156);c.rotate(1.30);box(-43,-14,86,28,ink);word('JCB',0,0,30,72,pale);c.restore();
   // Cab, sloping windscreen, steps, counterweight and engine grille.
   poly(ink,199,244,210,104,344,104,392,252);
   poly(ramp(c,220,110,290,245,['#b3d8dd','#547789','#182734']),211,235,221,117,338,117,378,238);
   poly('#b9dce13f',215,175,226,117,303,117,222,208);
   box(272,114,9,127,ink);box(202,97,154,15,ink);box(196,91,164,9,yellow);
   box(230,70,17,21,'#d97312');box(222,87,33,4,ink);gleam(238,76);
   line(ink,9,365,166,389,133,403,132);box(399,126,13,36,ink);
   box(410,156,11,85,ink);box(407,144,17,35,'#46494c');
   box(158,244,245,88,'#373431');box(295,304,78,40,ink);
   for(let j=0;j<3;j++)box(302,316+j*12,67,4,'#b8ac92');
   poly(yellow,149,268,190,228,350,230,480,247,505,283,469,311,297,297,252,257);
   line(ink,11,151,279,202,241,256,243,297,285);
   box(293,243,104,45,ink);word('JCB',345,266,48,87,'#fff9db');
   for(let j=0;j<6;j++)box(439+j*7,253,4,26,ink);
   line(ink,13,373,306,566,349);line('#bcb9ab',6,451,323,562,345);
   line('#c47411',35,402,252,477,293,545,379);
   line(yellow,22,400,247,476,287,554,373);
   poly(ink,517,326,542,303,580,374,627,402,521,402,505,380);
   poly('#524f4a',519,333,539,316,574,377,606,392,531,392,515,377);
   wheel(221,341,72);wheel(429,360,53);
   box(477,239,21,12,ink);box(481,241,15,8,'#fffbe0');
   line('#e4a027',13,175,301,137,389);box(112,386,44,10,ink)
  });
  const pillar=tile(270,490,()=>{
   const concrete=ramp(c,85,0,184,0,['#757776','#c8c3b8','#9b978f','#686966']);
   for(let i=0;i<15;i++){const x=74+i*9;box(x,8+i%3*8,4,134,'#6c3f2f')}
   for(let y=40;y<117;y+=16)box(71,y,136,4,'#744635');
   poly(concrete,76,490,76,235,33,184,33,108,237,108,237,184,194,235,194,490);
   box(44,135,181,5,'#55545380');
   for(let y=215;y<490;y+=52){
    box(77,y,117,2,'#63666b91');
    for(let x=87;x<194;x+=42)oval(x,y+6,2,2,'#545458')
   }
   for(const x of [10,226]){
    for(let y=94;y<491;y+=78){
     line('#90432d',4,x,y,x+32,y+78);line('#a66c40',4,x+32,y,x,y+78);
     box(x,y,32,4,'#613726')
    }
    box(x,67,5,427,'#a65a3c');box(x+30,67,5,427,'#854329')
   }
   for(const y of [65,91,180])box(5,y,261,y===91?11:4,'#c96c29');
   box(4,177,263,11,'#723a26');box(0,173,270,4,'#efbe76')
  });
  const board=tile(378,263,()=>{
   for(const x of [25,340]){box(x,29,12,234,'#3d4146');box(x-17,248,46,15,ink)}
   box(4,21,370,166,ink);box(9,26,360,156,'#ffad18');box(19,98,340,73,ink);
   word('FLYOVER WORK',189,61,57,324,ink);word('SLOW',189,134,73,227,pale);
   gleam(31,17);gleam(346,17)
  },false);
  // Illuminated arrow board faces away from the work shoulder. Both
  // frames retain the full outline, so no phase obscures the direction.
  const arrow=lit=>tile(310,225,()=>{
   for(const x of [34,263]){box(x,91,14,134,ink);box(x-18,209,50,16,amber)}
   box(3,8,304,148,yellow);box(9,14,292,136,ink);
   for(let i=0;i<3;i++){
     const x=38+i*81;
     line(i===lit?pale:yellow,19,x,34,x+49,82,x,129)
   }
   gleam(15,10);gleam(295,10)
  },false);
  const barricade=tile(290,163,()=>{
   for(const x of [20,250]){box(x,28,15,132,ink);box(x-13,148,41,14,'#302f32')}
   box(4,22,282,98,'#282732');box(9,27,272,88,'#ffc124');
   for(let i=0;i<5;i++){
    const x=16+i*51;poly(ink,x,31,x+24,31,x+48,70,x+24,111,x,111,x+23,70)
   }
   gleam(23,18);gleam(260,18)
  },false);
  const cone=tile(84,143,()=>{
   box(0,127,84,16,ink);poly('#ff5818',5,129,36,5,48,5,79,129);
   poly('#f9f5df',27,42,57,42,62,64,22,64);poly('#fff8db',16,87,68,87,73,108,11,108);
   poly('#5c260938',48,6,79,129,53,129)
  },false);
  const burger=tile(640,497,()=>{
   for(const x of [112,511]){box(x,253,23,244,ink);box(x,253,6,244,'#565658')}
   box(3,6,634,294,ink);box(10,12,620,280,'#fbdd9f');box(16,18,608,268,'#9f2a18');
   word('BURGER',436,102,95,305,'#fff2ce');word('KING',436,192,106,261,'#fff2ce');
   box(306,249,260,5,'#ef9a36');
   oval(151,223,112,26,'#d07726');box(39,202,224,25,'#f2a435');
   oval(151,195,121,30,'#4a2013');oval(151,183,121,21,'#762819');
   poly('#fec930',36,166,271,161,193,205,121,169,56,183);
   for(let i=0;i<9;i++)oval(47+i*26,156+(i%2)*6,24,13,'#77a127');
   oval(151,137,121,19,'#e34f1d');
   c.beginPath();c.ellipse(151,121,118,82,0,Math.PI,Math.PI*2);c.fillStyle=ramp(c,0,39,0,121,['#ffbf53','#de7721']);c.fill();
   for(let j=0;j<17;j++)oval(91+j*73%133,60+j*41%45,4,2,'#ffe09b')
  },false);
  return {night,loader,pillar,board,barricade,cone,burger,arrow0:arrow(0),arrow1:arrow(1),arrow2:arrow(2)}
 }
 return function worksItems(g,near,far,items){
  const R=g.half;
  function add(key,z,x,w,flip=false){
   if(z<=near||z>=far)return;
   if(!cache||cache.night!==g.night)cache=workshop(g.night);
   let art=cache[key];
   if(flip){
    const k=key+'Back';
    if(!cache[k])cache[k]=makeTile(art.width,art.height,c=>{c.translate(art.width,0);c.scale(-1,1);c.drawImage(art,0,0)});
    art=cache[k]
   }
   items.push({art,z,x,w,road:true})
  }
  for(const {start,end,side} of g.works||[]){
   const detour=g.trafficFlow?.casual&&g.route.lanes>1;
   if(end+5<=near||start-(detour?63:24)>=far)continue;
   if(detour){
    const frame=typeof rushFeel!=='undefined'&&rushFeel.calm()?1:Math.floor((g.time||0)*3)%3;
    for(const z of [start-63,start-7])add('arrow'+frame,z,side*(R+1.81),3.48,side>0);
    // Mark a gradual taper without introducing collision objects.
    for(let i=5;i>=1;i--)add('cone',start-6*i,side*(R-.84+.14*i),.53)
   }
   add('board',start-24,side*(R+2.1),4.55);
   for(let z=start+6;z<end;z+=31)add('pillar',z,side*(R+5.1),5.8);
   add('loader',start+26,side*(R+3.39),7);
   add('loader',end-8,side*(R+3.51),6.8);
   for(let z=start;z<end;z+=6){
    const inset=detour?.28+.56*Math.min(1,(end-z)/21):.58;
    add('cone',z,side*(R-inset),.53)
   }
   for(const z of [start+1,start+43,end])add('barricade',z,side*(R+.9),2.54,side>0)
  }
  if(!g.route.urban&&g.route.theme!=='local'&&g.route.group!==4){
   const first=280,period=2350;
   for(let z=first+Math.max(0,Math.ceil((near-first)/period))*period;z<far&&z<g.route.length;z+=period){
    const work=g.works?.find(area=>z>=area.start-75&&z<area.end+32);
    const side=work?-work.side:g.route.deck==='elevated'?1:-1;
    add('burger',z,side*(R+5.36),9.8)
   }
  }
 }
})();

;
/* ghost.js */
'use strict';
// A replay is a visual reference. It carries no driver identity or account data.
// The checksum detects broken links. Scores in a shared link are untrusted.
const ghostTape=(()=>{
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const period=400, limit=20*60*1000, maxLength=18+4*Math.ceil(limit/period);
  const recordings=new WeakMap();

  function word(n){
    return alphabet[(n>>>18)&63]+alphabet[(n>>>12)&63]+alphabet[(n>>>6)&63]+alphabet[n&63]
  }
  function read(s,i){
    let n=0;
    for(let j=i;j<i+4;j++)n=(n<<6)|alphabet.indexOf(s[j]);
    return n
  }
  function checksum(s){
    // CRC-24 over the URL-safe ASCII payload.
    let crc=0xb704ce;
    for(let i=0;i<s.length;i++){
      crc^=s.charCodeAt(i)<<16;
      for(let j=0;j<8;j++)crc=(crc<<1)^((crc&0x800000)?0x1864cfb:0)
    }
    return word(crc)
  }
  // A 24-bit sample holds 9 bits of distance delta (0.1 m), 7 bits of
  // signed lateral position (0.08 m) and 8 bits of speed (1.5 km/h).
  function sample(z,x,v){
    return {d:Math.round(z*10),lane:Math.round(x*12.5)+64,speed:Math.round(v/1.5)}
  }
  function record(g){
    if(!g)return;
    const ms=g.time*1000,z=g.dist,x=g.x,v=g.v;
    let r=recordings.get(g);
    if(!Number.isFinite(ms)||ms<0||ms>limit||!Number.isFinite(z)||z<0||z>400000||
       !Number.isFinite(x)||Math.abs(x)>(g.multi||g.daily?.crew?8:5)||!Number.isFinite(v)||v<0||v>382.5){
      recordings.delete(g);return
    }
    if(ms===0){
      if(z===0)recordings.set(g,{ms,z,x,v,frames:[sample(z,x,v)]});
      else recordings.delete(g);
      return
    }
    if(!r)return;
    if(ms<r.ms||z<r.z-1e-6){recordings.delete(g);return}
    // Sample at exact, regular instants even on variable-rate mobile frames.
    if(ms>r.ms){
      for(let t=r.frames.length*period;t<=ms;t+=period){
        const a=(t-r.ms)/(ms-r.ms);
        r.frames.push(sample(r.z+(z-r.z)*a,r.x+(x-r.x)*a,r.v+(v-r.v)*a))
      }
    }
    r.ms=ms;r.z=z;r.x=x;r.v=v
  }
  function validScore(ms,hits,reds){
    return ms>0&&ms<=limit&&Number.isInteger(hits)&&hits>=0&&hits<=Math.ceil(ms/400)&&
           Number.isInteger(reds)&&reds>=0&&reds<=255
  }
  function encode(g){
    const r=recordings.get(g);
    if(!r)return '';
    const ms=Math.round(r.ms),hits=g.hits??0,reds=g.reds??0;
    if(!validScore(ms,hits,reds)||r.z<.1||
       (g.route?.length!=null&&Math.abs(r.z-g.route.length)>.001))return '';
    const end=sample(r.z,r.x,r.v),last=Math.ceil(ms/period);
    let body='G1'+word(ms)+word((hits<<12)|reds),prev=0;
    for(let i=0;i<=last;i++){
      const f=i===last?end:r.frames[i];
      // The last sample may be a fraction of a frame after the previous one.
      // Reserve the finish coordinate for that final sample only.
      const d=i===last?end.d:Math.min(f.d,end.d-1);
      const delta=d-prev;
      if(delta<0||delta>511)return '';
      body+=word((delta<<15)|(f.lane<<8)|f.speed);
      prev=d
    }
    return body+checksum(body)
  }
  function decode(s,routeLength){
    if(typeof s!=='string'||s.length<22||s.length>maxLength||!s.startsWith('G1')||
       !Number.isFinite(routeLength)||routeLength<.1||routeLength>400000||
       /[^A-Za-z0-9_-]/.test(s))return null;
    const ms=read(s,2),score=read(s,6),hits=score>>>12,reds=score&4095;
    const last=Math.ceil(ms/period),end=Math.round(routeLength*10);
    if(!validScore(ms,hits,reds)||s.length!==18+4*last||
       checksum(s.slice(0,-4))!==s.slice(-4))return null;
    const frames=[];
    let d=0;
    for(let i=0;i<=last;i++){
      const bits=read(s,10+i*4),dz=bits>>>15;
      const x=(((bits>>>8)&127)-64)/12.5,v=(bits&255)*1.5;
      const t=i===last?ms:i*period,dt=i?t-(i-1)*period:0;
      d+=dz;
      // Allow one quantization step at either end of the last short frame.
      if((!i&&d!==0)||Math.abs(x)>5.04||dz>dt*1.07+2||
         (i&&Math.abs(x-frames[i-1].x)>dt*.011+.12)||
         (i===last?d!==end:d>=end))return null;
      frames.push({t:t/1000,z:i===last?routeLength:d/10,x,v})
    }
    return {time:ms/1000,hits,reds,total:ms/1000+hits*3+reds*5,frames}
  }
  // G2 is a compact driving-line challenge. Keep under 1,250 characters,
  // including long courses. No identity, plate, room or credential fields.
  // 12 bits of decimetres, 6 bits of lane position and 6 bits of speed.
  function encodeCrew(g,d){
    const r=recordings.get(g);if(!r||Math.abs(r.z-g.route.length)>.001)return '';
    const ms=Math.round(r.ms),hits=g.hits||0,reds=g.reds||0;
    if(!validScore(ms,hits,reds))return '';
    const stride=Math.ceil(ms/(period*300)),last=Math.ceil(ms/(period*stride));
    let body='G2'+word(ms)+word((hits<<12)|reds)+word((d.track<<16)|(d.car<<8)|(d.hour<<2)|(+!!d.rain<<1)|+!!d.reverse);
    let before=0;
    for(let i=0;i<=last;i++){
      const f=i===last?sample(r.z,r.x,r.v):r.frames[i*stride];
      if(!f)return '';
      const next=i===last?f.d:Math.min(f.d,Math.round(r.z*10)-1);
      const delta=next-before;
      if(delta<0||delta>4095)return '';
      const lane=Math.min(63,Math.max(0,Math.round((f.lane-64)*.32)+32));
      body+=word((delta<<12)|(lane<<6)|Math.min(63,Math.round(f.speed/4)));
      before=next
    }
    return body+checksum(body)
  }
  function decodeCrew(code){
    if(typeof code!=='string'||code.length<26||code.length>1222||!/^G2[A-Za-z0-9_-]+$/.test(code)||
       checksum(code.slice(0,-4))!==code.slice(-4))return null;
    const ms=read(code,2),score=read(code,6),hits=score>>>12,reds=score&4095;
    const meta=read(code,10),track=meta>>>16,car=meta>>>8&255,hour=meta>>>2&63;
    const rain=!!(meta&2),reverse=!!(meta&1);
    if(!validScore(ms,hits,reds)||!routes[track]||!cars[car]||hour>23)return null;
    const spacing=period*Math.ceil(ms/(period*300)),last=Math.ceil(ms/spacing);
    if(code.length!==22+4*last)return null;
    const route=runRoute(track,false,null,reverse),frames=[];
    let z=0;
    for(let i=0;i<=last;i++){
      const w=read(code,14+i*4),delta=w>>>12,x=((w>>>6&63)-32)*.25,v=(w&63)*6;
      const t=i===last?ms:i*spacing;
      const elapsed=i?t-(i-1)*spacing:0;
      z+=delta;
      if((!i&&z!==0)||delta>elapsed*1.07+2||(i===last?z!==route.length*10:z>=route.length*10))return null;
      frames.push({t:t/1000,z:z/10,x,v})
    }
    const tape={period:spacing,time:ms/1000,hits,reds,total:ms/1000+hits*3+reds*5,frames};
    return {track,car,hour,rain,reverse,route,tape}
  }
  function pose(tape,time){
    if(!tape?.frames?.length||!Number.isFinite(time))return null;
    const frames=tape.frames,t=Math.min(tape.time,Math.max(0,time));
    const i=Math.min(frames.length-2,Math.floor(t*1000/(tape.period||period)));
    const a=frames[i],b=frames[i+1];
    if(!a||!b)return null;
    const f=(t-a.t)/(b.t-a.t);
    return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,v:a.v+(b.v-a.v)*f}
  }
  function step(g){
    const o=g?.rival,tape=g?.tape;
    if(!o||!tape||!Number.isFinite(g.time))return;
    const done=g.time+1e-9>=tape.time;
    const p=pose(tape,done?tape.time:g.time);
    if(!p)return;
    o.x=p.x;o.z=p.z;o.v=done?0:p.v;o.finishTime=done?tape.time:0
  }
  return {record,encode,decode,pose,step,encodeCrew,decodeCrew}
})();

;
/* leaderboard.js */
'use strict';
// The daily grid is identical for all drivers. Public sharing is a separate,
// explicit action. Ghosts, the rest of the garage and location stay local.
const dailyBoard=(()=>{
 const site='ring-rush-india.raj-chakraborti.chatgpt.site';
 const {hostname,pathname}=window.location||{};
 const pages=hostname==='rajarshichakraborti.github.io'&&pathname?.startsWith('/blr-highway-rush/');
 const enabled=pages||[site,'127.0.0.1','localhost','terminal.local'].includes(hostname);
 const endpoint=(pages?'https://'+site:'')+'/api/leaderboard';
 const key='dailyBoardSeat';
 const dayNow=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 const clock=t=>raceTime(t/100+.000001);
 function valid(name){
  return [...name].length>=2&&[...name].length<=18&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _-]*$/u.test(name)
 }
 function owner(day){
  const saved=storage.get(key,null);
  return saved?.day===day&&/^[0-9a-f]{32}$/.test(saved.token)?saved.token:null
 }
 function seat(day){
  const existing=owner(day);
  if(existing)return existing;
  const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  storage.set(key,{day,token});
  return owner(day)
 }
 function markup(total,standalone){
  if(typeof guest63!=='undefined'&&guest63.enabled())return guest63.panelLink('rank63','Sign in for the daily leaderboard');
  if(!enabled)return standalone?'<p>The daily leaderboard is available on the official game links.</p>':'';
  return '<section class="rushRanks" id="rushRanks" aria-label="Daily leaderboard">'+
    '<div class="rankHead"><b>'+icon('trophy')+(standalone?'Top 20 today':'Daily leaderboard')+'</b>'+
      '<button type="button" id="viewRanks">'+(standalone?'Refresh':'View top 20')+'</button></div>'+
    (total?'<form id="postTime" autocomplete="off"><label for="rankName">Optional · Post '+clock(total)+' with a nickname</label>'+
       '<div><input id="rankName" type="text" placeholder="Nickname" maxlength="36" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" aria-describedby="rankPrivacy" required>'+
       '<button type="submit">Post time</button></div></form>':'')+
    '<p id="rankPrivacy">Nicknames and best times are public until midnight in Bengaluru.</p>'+
    '<div id="rankStatus" role="status"></div><button type="button" id="removeRank" hidden>Remove my time</button>'+
    '<ol id="rankEntries" aria-label="Fastest times"></ol></section>'
 }
 function mount(day,total,standalone=false){
  if(!enabled)return;
  const host=$('#rushRanks');
  if(!host)return;
  const el=s=>host.querySelector(s),view=el('#viewRanks'),form=el('#postTime'),name=el('#rankName');
  const status=el('#rankStatus'),rows=el('#rankEntries'),remove=el('#removeRank');
  function paint(data){
   const list=data.entries.slice(0,20).map(({name,time},i)=>{
    const row=document.createElement('li');
    if(data.rank===i+1)row.className='myRank';
    const label=document.createElement('span'),pos=document.createElement('b'),value=document.createElement('strong');
    label.textContent=name;pos.textContent='#'+(i+1);value.textContent=clock(time);
    row.append(pos,label,value);return row
   });
   rows.replaceChildren(...list)
  }
  let waiting=false;
  function lock(value){
   waiting=value;
   for(const node of host.querySelectorAll('button,input'))node.disabled=value
  }
  async function send(op){
   if(waiting)return;
   if(day!==dayNow()){
     rows.replaceChildren();remove.hidden=true;if(form)form.hidden=true;
     status.textContent='A new day has started. Race today’s challenge to enter.';return
   }
   let token=owner(day),body=token?{day,token,lookup:true}:null;
   if(op==='post'){
    const nick=name.value.normalize('NFC').trim().replace(/ +/g,' ');
    if(!valid(nick)){
     status.textContent='Use 2–18 letters or numbers. Spaces, hyphens and underscores are allowed after the first character.';
     name.focus();return
    }
    try{token=seat(day)}catch{token=null}
    if(!token){status.textContent='Enable browser storage so you can remove your entry later.';return}
    body={day,token,name:nick,time:total};
   }else if(op==='remove'){
    if(!token){status.textContent='Use the same browser and game link you posted from.';return}
    body={day,token,remove:true}
   }
   lock(true);status.textContent=op==='post'?'Posting…':op==='remove'?'Removing…':'Loading today’s times…';
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
   try{
    const r=await fetch(endpoint,{credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'strict-origin',cache:'no-store',signal:controller.signal,
     ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{method:'GET'})});
    const data=await r.json();
    if(!r.ok){
      if(r.status<500&&typeof data.error==='string'){status.textContent=data.error;return}
      throw Error()
    }
    if(data.day!==day||day!==dayNow()){
     rows.replaceChildren();remove.hidden=true;if(form)form.hidden=true;
     status.textContent='This challenge has ended. Race today’s challenge to enter.';return
    }
    if(!Array.isArray(data.entries)||data.entries.some(i=>!Number.isSafeInteger(i.time)||i.time<=0||typeof i.name!=='string'))throw Error();
    if(op==='remove'&&owner(day)===token)storage.set(key,null);
    if(!host.isConnected)return;
    const ranked=Number.isSafeInteger(data.rank)&&data.rank>0;
    remove.hidden=!ranked;
    if(form)form.hidden=ranked&&data.best<=total;
    view.textContent='Refresh';
    paint(data);
    status.textContent=ranked?'Your rank · #'+data.rank+(data.best?'  ·  '+clock(data.best):''):
     op==='remove'?'Your entry was removed.':data.entries.length?'Fastest times today':'No times posted yet. Be the first!';
    if(op==='remove'&&name)name.value=''
   }catch{
    status.textContent=op==='view'?'Leaderboard unavailable. You can still race.':'Couldn’t confirm the change. Refresh to check.';
    if(op!=='view'){view.textContent='Refresh';remove.hidden=!owner(day)}
   }finally{clearTimeout(timeout);lock(false)}
  }
  if(form)form.onsubmit=e=>{e.preventDefault();send('post')};
  remove.onclick=()=>send('remove');view.onclick=()=>send('view');
  remove.hidden=!owner(day);
  if(standalone)send('view')
 }
 return {enabled,markup,mount}
})();

;
/* daily.js */
'use strict';
// One fixed grid per Bengaluru calendar day. Old links keep the original grid.
// The ghost is a position trace in the fragment, so no replay server is needed.
const commute=(()=>{
 // A controller ran the public car through both junctions without a penalty.
 const paceCar='G1AOPkAAAAACkAAykHCKwODjIUFD0bGckiIU4vLU89OM5LQ85XTU5gTs9dS9BbTFFcT1NhUtRkVFVlVNVmVVRlU9NkUdNhUFJfTFJTPc9CNcVANzdEPbJQRzFZRjBPOq8-M649Mi48MS47Mq49My4-NC4_NK9ANjRCOD5FOslIPk5OPk9KPtFJOtFCNVE7NNFCO09NQs5QQU9NQNBOQUxOQUBPQ7NUTDBhVjBtX7B4ZjF8aLJ-aTJ_aTp-Zsh3YM5xWs9qVU9jT09bSdBURNFRQ1JRRNNVSFVYTFZbS1RaS0paS7pcTbNbSbFWRrBTRq9WSC5YSy1cTiteTytfT6xeSqxXRS1OPyxHOSxDNS0-NqxENas6LCwuIS0jF60WDS0JBC0FAy0FA60EAy0EAy0EAy0DAy0DCC0RFK0fH60tLC07N61KQy1WRi5RQbpNQMlQRE9USFJbUNRlWNRvYNN4ZdN8aNN-adJ_aVJ_ZlBmVUZlU7tjUrRlWTFwYbF4ZjF8aLF-abB-aLF7YzxzXctsV09kUc9fS89XRc5QQU5MPk5JPk5LPsxNQr5TR7JYRq9TQS9MPi9MQ7FUQzFNNbFNJu0M';
 const week=[
  ['hosur',7,10,0,4,10,0,61],['airport',9,14,7,6,6,0,67],
  ['double',0,3,1,2,18,1,60],['satellite',3,6,9,7,15,0,66],
  ['cooke',0,3,6,0,20,0,55],['east',3,9,8,5,17,1,61],['fly',3,6,2,3,23,0,64]
 ];
 let briefing=null,active=null,original=null,result=null;
 const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 const calendar=key=>{
   if(!/^20\d\d-\d\d-\d\d$/.test(key)||!Number.isFinite(Date.parse(key))||new Date(key).toISOString().slice(0,10)!==key)key=today();
   const n=Math.round((Date.parse(key)-Date.UTC(2026,11,15))/86400000);
   const [id,from,to,car,map,hour,rain,goal]=week[(n%7+7)%7];
   const i=routes.findIndex(r=>r.id===id);
   const section={route:i,from,to},route=runRoute(i,false,section);
   return {key,i,section,route,car,map,hour,rain,goal}
 };
 const title=d=>d.route.stops[0]+' → '+d.route.stops.at(-1);
 const bestKey=d=>'daily-'+d.key;
 const time=t=>raceTime(Math.round(t*100)/100+.00001);
 const previous=d=>storage.get(bestKey(d),null);
 const score=t=>Math.round(t*100)/100;
 function open(key,code='',fallback=0,link=false,pace=false){
   if(mode!=='home')return;
   const d=calendar(key||today()),saved=previous(d),friend=ghostTape.decode(code,d.route.length);
   const self=!link&&saved&&ghostTape.decode(saved.code,d.route.length);
   const validTime=Number.isFinite(fallback)&&fallback>=d.route.length/106&&fallback<=2400;
   d.tape=friend||self||null;
   const demo=friend&&pace;d.demo=!!demo;
   d.friend=!!friend&&!demo;d.sharedCode=friend?code:self?saved.code:'';
   d.target=score(d.tape?.total||(validTime?fallback:d.goal));
   d.label=demo?'Pace car':friend?'Friend’s ghost':self?'Personal best':validTime?'Friend’s time':'Daily target';
   briefing=d;panel='daily';
   const car=cars[d.car],build=car.builds[d.map],tuned=build.stage?'Stage '+build.stage+' · '+build.brand+(['code6','wolf'].includes(build.kind)?' sim':''):'Stock';
   const heading=demo?'Silk Board challenge':friend?'A friend challenged you':self?'Race your best run':validTime?'Beat your friend’s time':'Daily challenge';
   const context=demo?'Beat the ghost car to Silk Board. You can drive through the ghost.':friend?'Beat your friend’s time. Their ghost car can’t hit you.':self?'Race the ghost of your best run. Can you shave off a second?':link&&(code||validTime)?'The replay is missing. You can still race the clock.':'Set a time, then send your run to a friend to race.';
   const controls=typeof matchMedia!=='undefined'&&(matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:600px)').matches)?
     'Hold Accelerator. Drag the joystick to steer and brake before turns. Tap Speed Mode to boost.':'Hold ↑ or W to accelerate. Steer with ← →, brake with ↓ and boost with Space.';
   const hasBoard=typeof dailyBoard!=='undefined'&&dailyBoard.enabled&&d.key===today();
   const stamp=demo?'Ghost race':d.key===today()?'Today':d.key;
   sheet('Beat '+time(d.target),
     (typeof cityPassport!=='undefined'?cityPassport.summary():'')+'<div class="dailyMeta"><span>'+heading+'</span>'+(hasBoard?'<button data-cmd="leaderboard">'+icon('trophy')+' Leaderboard</button>':'<b>'+stamp+'</b>')+'</div>'+
     '<div class="dailyPhoto" style="background-image:linear-gradient(90deg,#06101bad,#06101b25),url(art/'+(d.hour>=19?'night':'sky0')+'.webp)"><img src="art/'+(car.sprite||car.id)+'.webp" alt="'+car.name+'"></div>'+
     '<div class="commuteRoute">'+title(d)+'</div>'+
     '<div class="dailySub">'+kmLabel(d.route.length/1000)+' · '+fmt(d.hour)+':00 · '+(d.rain?'Monsoon':'Dry')+' · '+car.year+' '+car.name+' · '+tuned+'</div>'+
     '<p class="intro">'+context+' <b>Each hit adds 3s. Running a red adds 5s.</b> Dodge potholes for 25 bonus points.</p>'+
     '<p class="howDaily">'+controls+'</p>'+
     btn('goDaily',icon('flag')+(demo?'Race the ghost':friend?'Race your friend':self?'Race your ghost':'Race now'),true)+
     '<div class="dailyExtras">'+btn('dailyCopy','Copy challenge link')+btn('freeCar','Change car · Free drive')+'</div>'+btn('online','Multiplayer · 1 vs 1 or 2 vs 2'))
 }
 function leaderboard(){
   if(mode!=='home'||typeof dailyBoard==='undefined')return;
   const d=calendar(today()),saved=previous(d);
   const time=saved&&Number.isFinite(saved.total)?Math.round(saved.total*100):0;
   const same=panel==='daily'&&briefing?.key===d.key;
   panel='leaderboard';
   sheet('Daily leaderboard','<div class="commuteRoute">'+title(d)+'</div>'+
    '<div class="dailySub">'+cars[d.car].name+' · '+kmLabel(d.route.length/1000)+' · '+(d.rain?'Monsoon':'Dry')+'</div>'+
    btn(same?'goDaily':'daily',icon('flag')+(same?'Race now':'Play today’s challenge'),true)+
    dailyBoard.markup(time,true));
   dailyBoard.mount(d.key,time,true)
 }
 function boot(fromSetup){
   if(!window.location?.href)return;
   const u=new URL(window.location.href),params=u.searchParams,hash=new URLSearchParams(u.hash.slice(1));
   if(params.get('play')==='leaderboard'){leaderboard();return}
   if(params.get('race')==='silk-board'){open('2026-12-15',paceCar,58.34,true,true);return}
   if(params.has('daily')||hash.has('daily')||hash.has('ghost')){
     const code=hash.get('ghost')||'',key=params.get('daily')||hash.get('daily');
     open(key,code,Number(params.get('beat'))/100,!!(code||params.has('beat')));
     return
   }
   if(!fromSetup&&!storage.get('welcomed',false)){
     storage.set('welcomed',true);open()
   }
 }
 function go(){
   if(!briefing||mode!=='home')return;
   original={ci,ri,tune,prefs:{...prefs},dealerPref};active=briefing;
   const d=active;
   ci=d.car;ri=d.i;tune=cars[ci].builds[d.map].stage;
   Object.assign(prefs,{hour:d.hour,density:'normal',light:'clock',section:d.section,rain:d.rain,
     longDrive:false,reverse:d.crew?d.reverse:false,opponent:'solo',drive:1,autoGas:0,tuner:cars[ci].builds[d.map].kind,job:null,view:'chase'});
   if(d.monsoon)Object.assign(prefs,{longDrive:d.longDrive,reverse:d.reverse});
   if(d.event)prefs.density=d.density||'normal';
   if(d.monsoon||d.quick||d.cup||d.event||d.arcade||d.crew)Object.assign(prefs,{weatherCycle:'off',weatherMode:'manual',clockZone:'IST',gearbox:'auto'});
   start()
 }
 function bind(g){
   $('#driveMode').hidden=!!active;
   if(!active)return;
   g.daily=active;
   if(active.quick||active.monsoon){g.quickStart=true;g.wait=.72}
   if(active.monsoon){
     g.wait=.86;g.v=64;g.peak=64;g.awaitThrottle=false;
     g.rainCruise=true
   }
   if(active.event&&active.fog){g.wetness=0;g.liveWeather=true;g.cityWeather={code:45,cloud:95,rain:0}}
   g.tape=active.tape;ghostTape.record(g)
 }
 function restore(){
   if(!original)return;
   ci=original.ci;ri=original.ri;tune=original.tune;dealerPref=original.dealerPref;
   if(active?.quick||active?.monsoon)for(const key of Object.keys(prefs))if(!(key in original.prefs))delete prefs[key];
   if(active?.cup||active?.event||active?.arcade||active?.crew)for(const key of ['weatherCycle','gearbox'])if(!(key in original.prefs))delete prefs[key];
   delete prefs.reverse;delete prefs.section;Object.assign(prefs,original.prefs);
   original=active=result=null;$('#driveMode').hidden=false;
   storage.set('welcomed',true);
   try{history.replaceState(null,'',window.location.pathname)}catch{}
 }
 function hud(g){
   const d=g.daily,tag=$('#position'),marker=$('#rivalMark'),delta=d.target-jobClock();
   if(d.monsoon){
     marker.hidden=true;tag.hidden=!g.rainCruise;tag.classList.remove('leading');
     $('#trackName').textContent='Monsoon · '+g.route.city;
     if(g.rainCruise){
       $('#position strong').textContent='Cruise';
       $('#position span').textContent='Auto throttle';
       $('#position b').textContent=window.matchMedia?.('(pointer:coarse)').matches?'Tap pedal to drive':'W to take over'
     }
     return
   }
   tag.hidden=false;marker.hidden=!g.rival;
   tag.classList.toggle('leading',delta>0);
   $('#position strong').textContent=time(d.target);
   $('#position span').textContent=d.quick||d.cup||g.rival?d.label:'Daily';
   const gap=g.rival?g.dist-g.rival.z:0;
   $('#position b').textContent=g.rival&&!g.awaitThrottle?(g.rival.finishTime?'Ghost finished':Math.abs(gap)<1?'Level':formatDistance(Math.abs(gap))+(gap>0?' ahead':' behind')):'Time to beat';
   if(g.rival)marker.style.left=g.rival.z/g.route.length*100+'%';
   $('#trackName').textContent=d.quick?'Sprint '+(d.slot+1)+'/3 · '+d.route.city:d.crew?'Ghost · '+d.route.name:d.cup?'City Cup · '+d.route.city:'Daily challenge'
 }
 function finish(g){
   if(g.daily?.monsoon)return quick1000.wetFinish(g);
   if(g.daily?.quick)return quick1000.finish(g);
   if(g.daily?.crew)return crew59.finish(g);
   if(g.daily?.arcade)return gateRush.finish(g);
   if(g.daily?.event)return festival.finish(g);
   if(g.daily?.cup)return cityCup.finish(g);
   const d=g.daily,code=ghostTape.encode(g),record=ghostTape.decode(code,g.route.length);
   const total=score(record?.total??jobClock()),diff=score(total-d.target);
   const saved=previous(d),best=!saved||total<saved.total;
   result={code:record?code:'',total};
   if(best)storage.set(bestKey(d),result);
   const showBoard=typeof dailyBoard!=='undefined'&&dailyBoard.enabled&&d.key===today();
   const centis=Math.round(total*100);
   const canRaceBest=best?!!record:!!ghostTape.decode(saved?.code,g.route.length);
   const verdict=diff===0?'Dead heat':diff<0?'You beat '+(d.demo?'the ghost':d.friend?'your friend':d.tape?'your ghost':'the target')+' by '+Math.abs(diff).toFixed(2)+'s':'Missed by '+diff.toFixed(2)+'s';
   sheet(diff<0?'You did it!':diff===0?'Photo finish':'Go again?',
     '<div class="region">'+title(d)+'</div><div class="bigtime">'+time(total)+'</div>'+
     '<p class="outcome">'+verdict+'</p>'+
     (typeof timeLog==='undefined'?'':timeLog.result(g,total,true,best))+
     (canRaceBest?btn('raceBest',icon('timer')+'Race my best ghost',true):'')+
     '<div class="resultRow"><span>Drive<strong>'+time(g.time)+'</strong></span><span>'+g.hits+' hit'+(g.hits===1?'':'s')+'<strong>+'+3*g.hits+'s</strong></span><span>'+g.reds+' red light'+(g.reds===1?'':'s')+'<strong>+'+5*g.reds+'s</strong></span></div>'+
     surfaceResult()+'<p class="note">'+(best?'New personal best':'Best '+time(saved.total))+' · '+d.label+' '+time(d.target)+'<br>'+(record?'Share your ghost. Friends get your car, route, traffic and weather.':'Share your time. This run has no replay.')+'</p>'+
     (showBoard?dailyBoard.markup(centis,false):'')+
     btn('dailySend',icon('linkIcon')+'Challenge a friend',!canRaceBest)+
     '<div class="dailyExtras">'+btn('start','Retry')+btn('dailyCopy','Copy link')+'</div>'+(typeof pitStop==='undefined'?'':btn('darshini','Darshini · Coffee & times'))+btn('quit','Back to garage'),false);
   if(showBoard)dailyBoard.mount(d.key,centis)
 }
 function invite(){
   const d=active||briefing,u=new URL(window.location.href);
   u.search='';u.hash='';u.searchParams.set('daily',d.key);
   const sent=active?result:null;
   if(!sent&&d.demo){u.search='?race=silk-board';return u.href}
   if(sent||d.tape||d.label==='Friend’s time'){
     u.searchParams.set('beat',Math.round((sent?sent.total:d.target)*100));
     const code=sent?sent.code:d.sharedCode;
     if(code)u.hash='ghost='+code
   }
   return u.href
 }
 async function share(native){
   const d=active||briefing,url=invite(),b=$('[data-cmd='+(native?'dailySend':'dailyCopy')+']');
   if(native&&typeof navigator.share==='function'){
    try{await navigator.share({title:'BLR Highway Rush',text:'Can you beat my '+time(result.total)+' from '+title(d)+'? Race my run in your browser.',url});return}
    catch(e){if(e.name==='AbortError')return}
   }
   try{await navigator.clipboard.writeText(url);b.textContent=native?'Link copied · send it to a friend':'Link copied!'}
   catch{
     let field=$('#manualCopy');
     if(!field){field=document.createElement('input');field.id='manualCopy';field.readOnly=true;field.setAttribute('aria-label','Copy challenge link');b.parentNode.after(field)}
     field.value=url;field.focus();field.select();b.textContent='Copy the selected link'
   }
 }
 function action(cmd){
   if(typeof quick1000!=='undefined'&&quick1000.action(cmd))return true;
   if(cmd==='leaderboard')leaderboard();
   else if(cmd==='daily')open();
   else if(cmd==='close'&&panel==='daily'){
     try{history.replaceState(null,'',window.location.pathname)}catch{}
     storage.set('welcomed',true);dismiss()
   }
   else if(cmd==='freeCar'&&panel==='daily'){
     action('close');
     Object.assign(prefs,{section:briefing.section,reverse:false,job:null,longDrive:false,density:'live'});
     showRoute(briefing.i);grid.pick()
   }
   else if(cmd==='goDaily')go();
   else if(cmd==='raceBest'&&active&&mode==='done'){
     const saved=previous(active),candidate=saved&&saved.total<=result.total?saved:result;
     const tape=ghostTape.decode(candidate?.code,active.route.length);
     // Keep the fixed daily grid and the player's pre-challenge garage intact.
     if(tape)active={...active,tape,sharedCode:candidate.code,target:score(tape.total),demo:false,friend:false,label:'Personal best'};
     start()
   }
   else if(cmd==='dailyCopy'||cmd==='dailySend')share(cmd==='dailySend');
   else if(cmd==='driveMode'&&g?.daily)message('Auto · fixed for this race','bonus',.9);
   else return false;
   return true
 }
 return {open,boot,action,bind,hud,finish,restore,calendar,invite,arcade:()=>!!active?.arcade,eventRoute:()=>active?.event?active.route:null,goCup:d=>{briefing=d;go()},loaner:()=>!!active}
})();

;
/* city-cup.js */
'use strict';
// Three independent weekly sprints. No account, wallet or room is required.
// A shared replay/time is a friendly target, never a trusted public score.
const cityCup=(()=>{
 const day=86400000,epoch=Date.UTC(2026,11,14),offset=19800000;
 const weekAt=(ms=Date.now())=>Math.floor((ms+offset-epoch)/(7*day));
 const dateOf=w=>new Date(epoch+7*day*w).toISOString().slice(0,10);
 const catalog=[
  [['double',1,3,'a4',17,0,55],['nice',2,4,'bmw',6,0,48],['bridge',0,3,'octavia',18,0,52]],
  [['kol-howrah',0,2,'octavia',8,1,50],['kol-saltlake',3,5,'compass',16,1,57],['kol-north',4,6,'merc',21,0,49]],
  [['ring-del',0,2,'bmw',21,0,46],['outer-del',2,4,'macan',20,0,50],['ring-del',4,7,'a6',7,1,55]]
 ];
 const medals=['','Bronze','Silver','Gold'];
 const fmtTime=cs=>raceTime(cs/100+.00001);
 const grade=(cs,s)=>!cs?0:cs<=s.gold?3:cs<=s.silver?2:1;
 const cleanTime=(v,s)=>Number.isSafeInteger(v)&&v>=Math.ceil(s.route.length/106*100)&&v<=240000?v:0;
 const total=rows=>rows.every(r=>r.cs)?rows.reduce((n,r)=>n+r.cs,0):0;
 const count=rows=>rows.filter(r=>r.cs).length;
 function build(w){
  // Pin all settings to the Monday, including replays opened in a later week.
  return catalog.map((choices,k)=>{
   const n=((w%27)+27)%27;
   const [id,from,to,model,hour,rain,goal]=choices[(n+Math.floor(n/[27,3,9][k]))%3];
   const i=routes.findIndex(r=>r.id===id),car=cars.findIndex(c=>c.id===model);
   const section={route:i,from,to},route=runRoute(i,false,section);
   return {key:dateOf(w),cup:true,week:w,k,section,i,route,car,map:0,hour,rain,gold:goal*100,silver:(goal+14)*100}
  })
 }
 const recordKey=w=>'cup-v1-'+dateOf(w);
 const memory=new Map();
 function read(w,stages){
  const data=memory.get(w)||storage.get(recordKey(w),[]);
  return stages.map((s,k)=>{
   const row=data?.[k],cs=cleanTime(row?.cs,s);
   return {cs,code:cs&&typeof row.code==='string'&&row.code.length<=12018?row.code:''}
  })
 }
 function replay(row,s){
  if(!row?.cs||!row.code)return null;
  const tape=ghostTape.decode(row.code,s.route.length);
  return tape&&Math.round(tape.total*100)===row.cs?tape:null
 }
 function parseLink(url){
  const u=new URL(url),current=weekAt(),weekParam=u.searchParams.get('week');
  const n=Number(weekParam);
  const w=weekParam!==null&&/^-?\d{1,5}$/.test(weekParam)&&Number.isSafeInteger(n)&&n<=current+1&&n>=current-104?n:current;
  const stages=build(w),p=new URLSearchParams(u.hash.slice(1,4300));
  const times=(p.get('times')||'').split('.'),traces=(p.get('runs')||'').split('.');
  const valid=String(w)===weekParam&&times.length===3;
  const rivals=stages.map((s,k)=>{
    const v=times[k],cs=valid&&/^\d{1,6}$/.test(v)?cleanTime(+v,s):0;
    const row={cs,code:traces[k]||''};
    if(!replay(row,s))row.code='';
    return row
  });
  return {w,stages,rivals}
 }
 let cup=null;
 function load(url){
  const {w,stages,rivals}=parseLink(url);
  cup={w,stages,rivals,bests:read(w,stages),saved:true,selected:0};
  cup.selected=nextIndex();
 }
 function nextIndex(){
   const friend=cup.bests.findIndex((r,k)=>!r.cs&&cup.rivals[k].cs);
   if(friend>=0)return friend;
   const next=cup.bests.findIndex(r=>!r.cs);
   if(next>=0)return next;
   // Recommend the largest opportunity to improve, without locking stages.
   const gaps=cup.bests.map((r,k)=>r.cs-(cup.rivals[k].cs||cup.stages[k].gold));
   return gaps.indexOf(Math.max(...gaps))
 }
 function sync(){
  const el=$('#start-cup');if(!el)return;
  const w=weekAt(),stages=build(w),best=read(w,stages),done=count(best);
  el.textContent=done===3?'Best · '+fmtTime(total(best)):done?done+' of 3 cities complete':'3 weekly sprints';
  el.closest('button').dataset.medal=award(best,stages)
 }
 const award=(rows,stages)=>medals[Math.min(...rows.map((r,i)=>grade(r.cs,stages[i])))];
 const label=s=>s.route.stops[0]+' → '+s.route.stops.at(-1);
 const gap=d=>d===0?'Tied':(Math.abs(d)/100).toFixed(2)+'s '+(d<0?'ahead':'behind');
 function chart(){
   const {bests,stages,rivals,w}=cup,cs=total(bests),other=total(rivals),done=count(bests);
   const trophy=award(bests,stages);
   const week=new Date(epoch+w*7*day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
   return '<div class="cupScore" data-medal="'+trophy+'"><div>'+icon('trophy')+
     '<b>'+(cs?trophy+' Cup · '+fmtTime(cs):done+' / 3 cities')+'</b></div><span>'+
     (other?(cs?gap(cs-other)+' · ':'')+'Friend '+fmtTime(other):'Week of '+week+' · IST')+'</span></div>'+
     '<div class="cupProgress">'+stages.map((s,k)=>'<i data-medal="'+medals[grade(bests[k].cs,s)]+'"></i>').join('')+'</div>'
 }
 function target(s){
   const theirs=cup.rivals[s.k],own=cup.bests[s.k];
   if(theirs.cs&&(!own.cs||own.cs>=theirs.cs))return {row:theirs,label:'Friend'};
   if(own.cs)return {row:own,label:'Best'};
   return {row:{cs:s.gold,code:''},label:'Gold'}
 }
 function archive(){
   const rows=[];
   for(let n=1;n<=8;n++){
     const w=weekAt()-n;
     if(w===cup.w||(!memory.has(w)&&!storage.get(recordKey(w),null)))continue;
     const stages=build(w),bests=read(w,stages);
     if(!count(bests))continue;
     const stamp=new Date(epoch+w*7*day).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
     const trophy=award(bests,stages);
     rows.push('<button data-cmd="cupPast'+n+'" data-medal="'+trophy+'"><b>'+stamp+'</b><span>'+(trophy?trophy+' · '+fmtTime(total(bests)):count(bests)+' / 3 cities')+'</span>'+icon('next')+'</button>')
   }
   return rows.length?'<details class="cupArchive"><summary>Previous cups · '+rows.length+'</summary>'+rows.join('')+'</details>':''
 }
 function choose(k){
   if(!cup||mode!=='home'||!cup.stages[k])return;
   cup.selected=k;
   const {w,stages,bests,rivals}=cup,s=stages[k],t=target(s),complete=total(bests);
   const cards=stages.map((a,i)=>{
    const car=cars[a.car],r=bests[i],earned=medals[grade(r.cs,a)];
    return '<button class="cupStage" data-cmd="cupPick'+i+'" aria-pressed="'+(k===i)+'"><span class="cupArt" data-city="'+i+'"><img alt="" src="art/'+(car.sprite||car.id)+'.webp"></span>'+
     '<span class="cupRoad"><b>'+a.route.city+'</b><span>'+label(a)+'</span><small>'+car.name+' · '+kmLabel(a.route.length/1000)+' · '+(a.rain?'Rain':a.hour>=19?'Night':a.hour>=17?'Dusk':'Day')+'</small></span>'+
     '<span class="cupBest" data-medal="'+earned+'">'+(earned||'Gold target')+'<b>'+fmtTime(r.cs||a.gold)+'</b></span></button>'
   }).join('');
   panel='cityCup';
   sheet('City Cup',chart()+'<div class="cupCards">'+cards+'</div>'+
    '<p class="cupAim">'+(t.label!=='Gold'?'<b>'+t.label+(replay(t.row,s)?' ghost':' time')+' '+fmtTime(t.row.cs)+'</b> · ':'')+'Gold '+fmtTime(s.gold)+' · Silver '+fmtTime(s.silver)+'</p>'+
    btn('cupGo',icon('flag')+(bests[k].cs?'Retry ':'Race ')+s.route.city,true)+
    '<div class="cupActions">'+btn('cupShare',icon('linkIcon')+(count(bests)?'Challenge a friend':'Share this cup'))+
    (w!==weekAt()?btn('cupCurrent','This week’s cup'):'')+'</div>'+
    '<p class="cupNote">'+(complete?'Improve any city to lower your total. Your lowest medal sets the cup colour.':'Finish all three for a trophy. Your best time in each city counts. A new cup starts Monday, 00:00 IST.')+' Each hit adds 3s and each red light adds 5s.</p>'+
    (count(rivals)?'<p class="cupNote">Friend targets come from the link. Race at your own pace, even if your friend has left.</p>':'')+
    archive()+'<p class="cupNote">Your best times are saved automatically. Shared links include times and available replays.</p>');
 }
 function open(link=false){
   if(mode!=='home')return;
   load(link?location.href:new URL(location.pathname,location.href).href);
   choose(cup.selected)
 }
 function race(k){
   if(!cup||!cup.stages[k])return;
   if(mode==='done'&&g?.daily?.cup)quit();
   if(mode!=='home')return;
   cup.selected=k;
   const s=cup.stages[k],t=target(s),tape=replay(t.row,s);
   $('#welcome').hidden=true;
   const retry=!!cup.bests[k].cs,clincher=!retry&&count(cup.bests)===2;
   commute.goCup({...s,label:t.label,target:t.row.cs/100,tape,retry,clincher})
 }
 function finish(run){
   const s=run.daily,k=s.k,code=ghostTape.encode(run),decoded=ghostTape.decode(code,s.route.length);
   const cs=Math.round((decoded?.total??jobClock())*100);
   const prior=cup.bests[k].cs;
   const debrief=typeof timeLog!=='undefined'?timeLog.cupDebrief(run,replay(cup.bests[k],s)):'';
   const better=!prior||cs<prior;
   if(better){
    cup.bests[k]={cs,code:decoded?code:''};
    memory.set(cup.w,cup.bests);
    storage.set(recordKey(cup.w),cup.bests);
    cup.saved=storage.get(recordKey(cup.w),null)?.[k]?.cs===cs;
   }
   const medal=medals[grade(cs,s)],next=nextIndex(),full=total(cup.bests),newCup=full&&!prior;
   const friend=cup.rivals[k].cs,ref=friend||prior;
   const improvement=ref?gap(cs-ref)+(friend?' vs friend':' vs best'):cs<=s.gold?'Gold target beaten':((cs-s.gold)/100).toFixed(2)+'s to gold';
   const penalties=run.hits*3+run.reds*5;
   const aim=cs>s.silver?s.silver:s.gold;
   const coach=cs>aim&&cs-penalties*100<=aim?'A clean run at this pace earns '+(aim===s.gold?'gold':'silver')+'.':
     cs>aim?'Trim '+((cs-aim)/100).toFixed(2)+'s to reach '+(aim===s.gold?'gold':'silver')+'.':
     (better?'New city best saved for this cup.':'Your faster time still counts.');
   panel='cupResult';
   sheet(newCup?'Cup complete':s.route.city+' finish',chart()+
     '<div class="cupFinish" data-medal="'+medal+'"><b>'+medal+' · '+fmtTime(cs)+'</b><span>'+improvement+'</span></div>'+
     '<div class="cupPenalties"><span>Drive <b>'+fmtTime(Math.round(run.time*100))+'</b></span><span>Hits <b>+'+3*run.hits+'s</b></span><span>Reds <b>+'+5*run.reds+'s</b></span></div>'+
     '<p class="cupAim">'+coach+'</p>'+
     (full?btn('cupShare',icon('linkIcon')+'Challenge a friend',true):btn('cupNext',icon('flag')+'Race '+cup.stages[next].route.city,true))+
     '<div class="cupActions">'+btn('cupRetry','Retry '+s.route.city)+btn('cupView','All cities')+'</div>'+
     (!full?btn('cupShare',icon('linkIcon')+'Share my run'):'')+
     (typeof officeLeague==='undefined'?'':officeLeague.result())+debrief+
     '<p class="cupNote">'+(cup.saved?'Your best times are saved automatically.':'Storage unavailable. Keep this tab open to preserve your results.')+' Shared links include times and available replays.</p>'+btn('cupHome','Main menu'),false)
 }
 function challenge(){
   const url=new URL(location.pathname,location.href);
   url.searchParams.set('play','cup');url.searchParams.set('week',cup.w);
   const rows=cup.bests;
   if(count(rows)){
     const params=new URLSearchParams({times:rows.map(r=>r.cs).join('.')});
     const codes=rows.map((r,k)=>replay(r,cup.stages[k])?r.code:'');
     while(codes.join('.').length>3300)codes[codes.indexOf(codes.reduce((a,b)=>b.length>a.length?b:a,''))]='';
     if(codes.some(Boolean))params.set('runs',codes.join('.'));
     url.hash=params
   }
   return url.href
 }
 async function share(){
   const url=challenge(),cs=total(cup.bests),button=$('[data-cmd=cupShare]');
   if(navigator.share)try{
     await navigator.share({title:'Highway Rush · City Cup',text:cs?'My three-city time is '+fmtTime(cs)+'. Can you beat it?':'Race the same three cities as me in Highway Rush.',url});return
   }catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);button.textContent='Challenge link copied'}
   catch{
     if(!button.isConnected)return;
     let field=$('#cupLink');
     if(!field){field=document.createElement('input');field.id='cupLink';field.readOnly=true;field.setAttribute('aria-label','Copy cup link');button.parentElement.after(field)}
     field.value=url;field.focus();field.select();button.textContent='Copy selected link'
   }
 }
 function home(){
   if(g?.daily?.cup)quit();else dismiss();
   if(new URL(location.href).searchParams.get('play')==='cup')history.replaceState(null,'',location.pathname);
   welcome.show(true)
 }
 function action(cmd){
   if(cmd==='cup'){open();return true}
   if(cmd==='cupExit'&&g?.daily?.cup&&mode==='paused'){quit();choose(cup.selected);return true}
   if(!cup||!['cityCup','cupResult'].includes(panel))return false;
   if(/^cupPick[0-2]$/.test(cmd)){choose(+cmd.at(-1));$('[data-cmd='+cmd+']')?.focus({preventScroll:true})}
   else if(cmd==='cupGo'||cmd==='cupRetry')race(cup.selected);
   else if(cmd==='cupNext')race(nextIndex());
   else if(cmd==='cupView'){quit();choose(nextIndex())}
   else if(cmd==='cupCurrent')open();
   else if(/^cupPast[1-8]$/.test(cmd)){
     const url=new URL(location.pathname,location.href);
     url.searchParams.set('week',weekAt()-Number(cmd.at(-1)));load(url.href);choose(cup.selected)
   }
   else if(cmd==='cupShare')void share();
   else if(cmd==='close'||cmd==='cupHome')home();
   else return false;
   return true
 }
 return {open,action,finish,sync,home,weekAt,build,parseLink,challenge}
})();

;
/* nearby.js */
'use strict';
// Current weather is a snapshot for the start of a drive. Only predefined
// game stops can reach the forecast service. There is no GPS polling.
const routeWeather=(()=>{
  const cache=new Map();
  let retryAt=0;
  const fresh=reading=>reading&&reading.time>Date.now()-30*60000&&reading.time<=Date.now()+120000;
  // Open-Meteo WMO codes. The game has two road surfaces. Cloud and fog
  // alone do not make the road wet. Never treat missing data as dry weather.
  function parse(json){
    const c=json?.current;
    if(!c||!Number.isFinite(c.time)||!Number.isFinite(c.temperature_2m)||
       c.temperature_2m< -30||c.temperature_2m>65||!Number.isFinite(c.precipitation)||
       c.precipitation<0||!Number.isInteger(c.weather_code))return null;
    const code=c.weather_code;
    let label=({0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog'})[code];
    if([51,53,55,56,57].includes(code))label='Drizzle';
    if([61,63,65,66,67].includes(code))label=code===65?'Heavy rain':'Rain';
    if([71,73,75,77,85,86].includes(code))label='Snow';
    if([80,81,82].includes(code))label='Showers';
    if([95,96,97,99].includes(code))label='Thunderstorm';
    if(!label)return null;
    const rain=Number(c.precipitation>0||code>=51);
    if(rain&&code<51)label='Rain';
    const value={time:c.time*1000,temp:Math.round(c.temperature_2m),label,rain};
    return fresh(value)?value:null
  }
  async function load(route){
    const point=roadFeed.startPoint(route);
    if(!point)return null;
    const key='latitude='+point.lat.toFixed(3)+'&longitude='+point.lon.toFixed(3);
    const last=cache.get(key),now=Date.now();
    if(last?.pending)return last.pending;
    if(last?.expires>now)return fresh(last.value)?last.value:null;
    if(now<retryAt||typeof fetch!=='function'||typeof AbortController!=='function'||
      (typeof navigator!=='undefined'&&navigator.onLine===false))return null;
    const stop=new AbortController(),state={};
    const url='https://api.open-meteo.com/v1/forecast?'+key+
      '&current=temperature_2m,precipitation,weather_code&timeformat=unixtime&forecast_days=1';
    const timeout=setTimeout(()=>stop.abort(),4500);
    state.pending=(async()=>{
      try{
        const res=await fetch(url,{signal:stop.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
        if(res.status===429)retryAt=Date.now()+300000;
        return res.ok?parse(await res.json()):null
      }catch{return null}
      finally{clearTimeout(timeout)}
    })();
    cache.set(key,state);
    state.value=await state.pending;
    state.pending=null;
    state.expires=Date.now()+(state.value?300000:30000);
    return state.value
  }
  return {load,fresh}
})();

function nearbySheet(){
  if(mode!=='home')return;
  panel='nearby';
  const manual=btn('routes','Choose a route manually');
  const source='<a target="_blank" rel="noopener noreferrer" href="https://open-meteo.com/">Open-Meteo</a>';
  const busSource='<a target="_blank" rel="noopener noreferrer" href="https://api.reclaim.city/docs/#traffic">Reclaim City</a>';
  const picked=typeof selectedRoute==='function'?selectedRoute():null;
  // Even outside GPS coverage a player can try the current route's weather.
  // A fictional track has no geographic anchor, so offer ORR East instead.
  const alternate=picked&&roadFeed.startPoint(picked)?picked:runRoute(routes.find(r=>r.id==='east').i,prefs.longDrive);
  const withoutGPS='<button id="nearManual" class="secondary">Start at '+alternate.stops[0]+' without GPS</button>';
  const weatherChoice='<label class="nearToggle"><input id="matchWeather" type="checkbox" checked>'+
    '<span><strong>Match local weather</strong><small>Rain turns on wet roads and reduces grip.</small></span></label>';
  const privacy='<p class="note">Your GPS fix stays on this device. '+busSource+' gets public road areas. '+
    'With weather on, '+source+' gets the game stop’s coordinates. Both services can see your IP address.</p>';
  const active=el=>mode==='home'&&panel==='nearby'&&modal.open&&el.isConnected;
  function bindManual(){
    const button=$('#nearManual');
    button.onclick=()=>{
      if(!active(button))return;
      const {i:route,from,to,reverse,stops}=alternate;
      showChoices({anchor:stops[0],choices:[{route,from,to,reverse,destination:stops.at(-1)}]},
        $('#matchWeather').checked,false)
    }
  }
  sheet('Drive near me',
    '<p>Use GPS once to find the closest game stop within 12 km. The game uses Indian Standard Time and local bus speeds.</p>'+
    weatherChoice+'<button id="locateNow" class="primary"></button>'+withoutGPS+manual+privacy);
  bindManual();
  const button=$('#locateNow'),toggle=$('#matchWeather');
  const label=()=>{button.innerHTML=icon('pin')+(toggle.checked?'Use GPS + weather':'Use GPS once')};
  toggle.onchange=label;label();
  let timer;
  const fallback=reason=>{
    clearTimeout(timer);
    if(!active(button))return;
    sheet('Drive without GPS','<p role="status">'+reason+' You can still use local conditions on a game route.</p>'+
      weatherChoice+withoutGPS+manual+btn('nearby','Try location again')+privacy);
    $('#matchWeather').checked=!!toggle.checked;
    bindManual()
  };
  button.onclick=()=>{
    if(button.disabled||!active(button))return;
    button.disabled=toggle.disabled=true;
    button.textContent='Finding nearby stops…';
    try{
      if(!navigator.geolocation)return fallback('This browser does not support location here.');
      // Some browsers exclude the time spent waiting for permission from
      // their built-in timeout. Always leave a working path to manual play.
      timer=setTimeout(()=>fallback('Location took too long.'),12000);
      navigator.geolocation.getCurrentPosition(({coords})=>{
        clearTimeout(timer);
        if(!active(button))return;
        if(coords.accuracy>12000)return fallback('The location estimate covers too large an area.');
        const match=roadFeed.nearest(coords.latitude,coords.longitude,routes);
        if(!match)return fallback('No supported game stop within 12 km.');
        showChoices(match,toggle.checked,true);
      },error=>fallback(error.code===1?'Location access is off.':error.code===3?'Location took too long.':'Location is unavailable.'),
      {enableHighAccuracy:false,timeout:9000,maximumAge:60000})
    }catch{fallback('Location is unavailable here.')}
  };
  function showChoices({anchor,choices},weather,located){
    const runs=choices.map(c=>runRoute(c.route,prefs.longDrive,c,c.reverse));
    const origin=runs[0],point=roadFeed.startPoint(origin);
    const region=origin.id==='sapa'?'NH 275':origin.city;
    const baseWeather=prefs.rain?'Monsoon':'Dry';
    const attribution=weather?'<small>Adapted from the '+source+' model · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>':'';
    sheet(located?'Which direction?':'Route conditions',
      '<div class="nearOrigin">'+icon('pin')+'<div><small>'+(located?'Closest game stop':'Selected start')+' · '+region+
      '</small><strong>'+anchor+'</strong><small>'+point.lat.toFixed(3)+'° N · '+point.lon.toFixed(3)+'° E</small></div></div>'+
      '<div class="nearWeather"><small>'+clockText(Date.now(),true)+' IST · Weather at the start</small>'+
      '<strong id="nearReport" role="status"></strong>'+attribution+
      (weather?'<button id="nearSkip">Keep '+baseWeather+' instead</button>':'')+'</div>'+
      runs.map((r,k)=>{
        const dest=r.loop?'Loop via '+r.stops[1]:'To '+r.stops.at(-1);
        const road=r.name.includes(' to ')?'City drive':r.name;
        return '<button class="nearOption" id="nearStop'+k+'"><span><strong>'+dest+'</strong>'+
          '<small>'+road+(!r.loop&&r.stops.length>2?' · via '+r.stops[1]:'')+'</small><small class="nearFlow" role="status"></small></span>'+icon('next')+'</button>'
      }).join('')+
      '<p class="note">Traffic uses the past hour’s bus speeds from '+busSource+', including time at stops. Missing readings use a time-of-day estimate. Vehicles and signals are simulated.</p>'+manual);
    const report=$('#nearReport'),skip=$('#nearSkip');
    const buttons=runs.map((_,k)=>$('#nearStop'+k));
    let reading=null,loading=!!weather;
    function settle(value,skipped=false){
      if(!active(report)||!loading)return;
      loading=false;
      reading=value;
      skip.hidden=true;
      report.textContent=value?value.label+' · '+value.temp+' °C · '+(value.rain?'Wet roads':'Dry roads')+' · '+clockText(value.time,true)+' IST':
        (skipped?'Weather skipped':'Weather unavailable')+' · Using '+baseWeather;
      for(const b of buttons)b.disabled=false
    }
    if(weather){
      report.textContent='Checking weather at '+anchor+'…';
      skip.onclick=()=>settle(null,true);
      routeWeather.load(origin).then(settle,()=>settle(null))
    }else report.textContent='Weather off · Using '+baseWeather;
    runs.forEach((r,k)=>{
      const {route,from,to,reverse}=choices[k],section={route,from,to,reverse};
      const item=buttons[k];
      item.disabled=loading;
      item.onclick=()=>{
        if(loading||!active(item))return;
        if(reading&&!routeWeather.fresh(reading)){
          reading=null;
          report.textContent='Weather expired · Tap again to use '+baseWeather;
          return
        }
        Object.assign(prefs,{density:'live',hour:-1,clockZone:'IST',light:'clock',job:null,
          section:r.custom?{route,from,to}:null,reverse,rain:reading?.rain??(prefs.rain?1:0)});
        if(typeof grid==='undefined')return pickRoute(route,section);
        showRoute(route);grid.show()
      };
      const status=item.querySelector('.nearFlow');
      const update=()=>{
        if(!active(item))return;
        const data=roadFeed.read(r,0,null,true);
        status.textContent=feedText(data)+(data.live?' · '+data.speed.toFixed(1)+' km/h':'');
        status.classList.toggle('measured',data.live)
      };
      update();
      roadFeed.load(r,0,null,false).then(update,update)
    })
  }
}
