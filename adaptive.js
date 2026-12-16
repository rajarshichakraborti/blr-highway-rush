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
