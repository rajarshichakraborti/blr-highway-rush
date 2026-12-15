'use strict';
// Location is optional. The only traffic requests use predefined route
// boundaries. No player position is written to game state, URLs or storage.
function nearbySheet(){
  if(mode!=='home')return;
  panel='nearby';
  const manual=btn('routes','Choose a route manually');
  sheet('Find a nearby start',
    '<p>Use your location once to find the closest game stop in Bengaluru or Delhi. Your coordinates stay on this device.</p>'+
    '<p class="note">The game checks public road sections with Reclaim City. Recent bus speeds help set traffic. Vehicles and signals are simulated.</p>'+
    '<button id="locateNow" class="primary">'+icon('pin')+'Use GPS once</button>'+manual);
  const button=$('#locateNow');
  const pending=()=>panel==='nearby'&&modal.open&&button.isConnected;
  const fallback=reason=>{
    if(!pending())return;
    sheet('Choose your route','<p role="status">'+reason+'</p>'+
      '<p>Choose any road to play with its traffic settings.</p>'+
      btn('routes','Browse routes',true)+btn('close','Back to garage'))
  };
  button.onclick=()=>{
    if(button.disabled)return;
    button.disabled=true;
    button.textContent='Finding nearby stops…';
    try{
      if(!navigator.geolocation)return fallback('This browser does not support location here.');
      navigator.geolocation.getCurrentPosition(({coords})=>{
        if(!pending())return;
        if(coords.accuracy>12000)return fallback('The location estimate covers too large an area.');
        const match=roadFeed.nearest(coords.latitude,coords.longitude,routes);
        if(!match)return fallback('No supported game stop within 12 km.');
        showChoices(match);
      },error=>fallback(error.code===1?'Location access is off.':error.code===3?'Location took too long.':'Location is unavailable.'),
      {enableHighAccuracy:false,timeout:9000,maximumAge:60000})
    }catch{fallback('Location is unavailable here.')}
  };
  function showChoices({anchor,choices}){
    const city=routes[choices[0].route].city;
    sheet('Which direction?',
      '<div class="nearOrigin">'+icon('pin')+'<div><small>Closest game stop · '+city+'</small><strong>'+anchor+'</strong></div></div>'+
      choices.map((c,k)=>{
        const route=routes[c.route];
        const next=route.stops[c.reverse?c.to-1:c.from+1];
        const road=route.name.includes(' to ')?'City drive':route.name;
        return '<button class="nearOption" id="nearStop'+k+'"><span><strong>To '+c.destination+'</strong>'+
          '<small>'+road+(next!==c.destination?' · via '+next:'')+'</small><small class="nearFlow" role="status"></small></span>'+icon('next')+'</button>'
      }).join('')+
      '<p class="note">Pick a destination to preview the drive with adaptive traffic at your device time. Past hour readings use nearby bus speeds. Estimates use the time of day.</p>'+manual);
    choices.forEach(({route,from,to,reverse},k)=>{
      const section={route,from,to,reverse};
      const item=$('#nearStop'+k);
      item.onclick=()=>{
        Object.assign(prefs,{density:'live',hour:-1});
        pickRoute(route,section)
      };
      const r=runRoute(route,prefs.longDrive,section,reverse);
      const status=item.querySelector('.nearFlow');
      const update=()=>{
        if(!item.isConnected||panel!=='nearby')return;
        const data=roadFeed.read(r,0,null);
        status.textContent=feedText(data)+(data.live?' · '+data.speed.toFixed(1)+' km/h by bus':'');
        status.classList.toggle('measured',data.live)
      };
      update();
      roadFeed.load(r,0,null,false).then(update,update)
    })
  }
}
