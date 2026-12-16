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
