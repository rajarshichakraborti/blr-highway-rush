'use strict';
// No real location, browser, storage or network. Exercise production catalogue,
// one-time location, weather fetch, cached traffic, permissions and clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const scripts=['data','routes','drive','adaptive','conditions','missions','nearby','grid'].map(n=>
  fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
const assemble=new Function('env',`
  const {navigator,fetch,Date,document,modal,prefs,sheet,$,setTimeout,clearTimeout}=env;
  let mode='home',panel='',ri,ci=0,g,tune=0;
  const window={location:{href:'https://game.test/'}};
  const storage={set(k,v){env.stored[k]=JSON.parse(JSON.stringify(v))}};
  const icon=id=>id,btn=cmd=>'<button data-cmd="'+cmd+'"></button>';
  function showRoute(i){ri=i}
  function drawRouteMap(canvas,route){env.opened=route}
  function start(){env.started=selectedRoute()}
  ${scripts}
  ri=routes.find(r=>r.id==='east').i;
  return {routes,runRoute,nearbySheet,clockText,localClock,lighting,gameHour,roadFeed,
          routeWeather,conditionsPanel,selectedRoute,grid,setupUrl};
`);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const fix={coords:{latitude:13.001234567,longitude:77.620876543,accuracy:65}};
function setup(){
  let now=Date.parse('2026-12-18T18:37:00Z');
  class Clock extends Date{
    constructor(...a){super(...(a.length?a:[now]))}
    static now(){return now}
  }
  let elements={},timers=new Map(),callbacks={},nextTimer=0;
  const env={
    stored:{},navigator:{onLine:true,geolocation:{getCurrentPosition(ok,fail){env.gps={ok,fail}}}},
    document:{addEventListener(n,fn){callbacks[n]=fn}},modal:{open:true},
    prefs:{hour:8,rain:0,light:'day',density:'normal',longDrive:false,job:null},
    Date:Clock,now:()=>now,advance(ms){now+=ms},
    setTimeout(fn,ms){const id=++nextTimer;timers.set(id,{fn,ms});return id},
    clearTimeout(id){timers.delete(id)},
    timeout(ms){const item=[...timers.values()].find(x=>x.ms===ms);assert(item);item.fn()},
    change(n){callbacks.change({target:{id:'timeSelect',value:String(n)}})},
    sheet(title,body){
      for(const el of Object.values(elements))el.isConnected=false;
      env.html=title+body;
      elements={};
      for(const [,id,attrs] of body.matchAll(/id="(\w+)"([^>]*)>/g)){
        const line={classList:{toggle(){}}};
        elements['#'+id]={isConnected:true,checked:/\bchecked\b/.test(attrs),querySelector:()=>line};
      }
    },
    $:name=>elements[name],
    requests:[],weather:[],current:{time:now/1000-420,temperature_2m:24.5,weather_code:61,precipitation:.1},
    async fetch(url,opts){
      const u=new URL(url);
      env.requests.push({url,opts});
      if(u.hostname==='api.reclaim.city')return {ok:true,json:async()=>env.feed||{}};
      env.weather.push(u);
      if(env.mock)return env.mock(opts);
      return {ok:true,json:async()=>({current:env.current})}
    }
  };
  Object.assign(env,assemble(env));
  env.choose=()=>{
    env.nearbySheet();
    env.$('#locateNow').onclick();
    env.gps.ok(fix)
  };
  return env
}
async function run(){
  const b=setup(),$=b.$;
  b.prefs.job='drop';
  assert.equal(b.grid.action('nearby'),true);
  assert.equal(b.gps,undefined);assert.equal(b.requests.length,0);
  assert.match(b.html,/Open-Meteo/);assert.match(b.html,/Reclaim City/);
  assert.match($('#locateNow').innerHTML,/GPS \+ weather/);
  $('#locateNow').onclick();assert.equal(b.requests.length,0);
  b.gps.ok(fix);
  assert.equal($('#nearStop0').disabled,true);
  await flush();
  assert.match(b.html,/Cooke Town/);assert.match(b.html,/13.001° N · 77.620° E/);
  assert.match(b.html,/CC BY 4.0/);
  assert.equal(b.weather.length,1);
  const url=b.weather[0];
  assert.equal(url.origin+url.pathname,'https://api.open-meteo.com/v1/forecast');
  assert.equal(url.searchParams.get('latitude'),'13.001');
  assert.equal(url.searchParams.get('longitude'),'77.620');
  assert.equal(url.searchParams.get('timeformat'),'unixtime');
  assert.match($('#nearReport').textContent,/Rain · 25 °C · Wet roads · 00:00 IST/);
  assert.equal($('#nearStop0').disabled,false);
  assert.match($('#nearStop0').querySelector().textContent,/Estimate/);
  assert.equal(b.prefs.rain,0);
  $('#nearStop0').onclick();
  assert.equal(b.opened.stops[0],'Cooke Town');
  assert.equal(b.grid.action('gridGo'),true);
  assert.equal(b.started.stops[0],'Cooke Town');
  assert.equal(b.stored.prefs.rain,1);assert.equal(b.stored.prefs.clockZone,'IST');
  assert.doesNotMatch(JSON.stringify([b.stored,b.setupUrl()]),/13\.001|77\.620|latitude|longitude/);
  assert.equal(b.prefs.rain,1);assert.equal(b.prefs.job,null);assert.equal(b.prefs.density,'live');
  assert.equal(b.localClock(),'00:07');assert.equal(b.gameHour(),0);assert.equal(b.lighting(),'night');
  assert.equal(b.roadFeed.clockParts(b.now(),true).day,6);
  assert.match(b.conditionsPanel(true),/India time · 00:07/);
  b.change(8);assert.equal(b.localClock(),'08:00');assert.equal(b.lighting(),'day');
  b.change(-1);assert.equal(b.localClock(),b.clockText(b.now(),false));
  b.change(-2);assert.equal(b.localClock(),'00:07');
  b.choose();await flush();assert.equal(b.weather.length,1);
  b.advance(300001);
  b.current.weather_code=3;b.current.precipitation=0;b.choose();await flush();
  assert.match($('#nearReport').textContent,/Overcast.*Dry roads/);
  $('#nearStop0').onclick();assert.equal(b.prefs.rain,0);assert.equal(b.weather.length,2);
  for(const {opts} of b.requests){
    assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer')
  }
  assert.doesNotMatch(JSON.stringify([b.html,b.prefs,b.requests]),/13\.001234567|77\.620876543/);

  const midway=setup();
  midway.nearbySheet();midway.$('#locateNow').onclick();
  midway.gps.ok({coords:{latitude:12.9570234,longitude:77.70200345,accuracy:20}});
  await flush();midway.$('#nearStop1').onclick();
  assert.equal(midway.opened.stops[0],'Marathahalli');
  assert.equal(midway.opened.stops.at(-1),'KR Puram');
  assert.equal(midway.opened.reverse,true);
  midway.grid.action('gridGo');
  assert.equal(midway.started.stops[0],'Marathahalli');
  assert.equal(midway.stored.prefs.rain,1);
  const manual=setup();
  manual.nearbySheet();manual.$('#nearManual').onclick();await flush();
  assert.equal(manual.gps,undefined);assert.equal(manual.weather.length,1);
  manual.$('#nearStop0').onclick();
  assert.equal(manual.opened.id,'east');assert.equal(manual.prefs.rain,1);
  const denied=setup();
  denied.nearbySheet();denied.$('#locateNow').onclick();denied.gps.fail({code:1});
  assert.match(denied.html,/Location access is off/);assert.equal(denied.requests.length,0);
  denied.$('#matchWeather').checked=false;denied.$('#nearManual').onclick();await flush();
  assert.equal(denied.weather.length,0);assert.match(denied.$('#nearReport').textContent,/Weather off/);
  const late=setup();
  late.nearbySheet();late.$('#locateNow').onclick();late.timeout(12000);late.gps.ok(fix);
  assert.match(late.html,/took too long/);assert.equal(late.requests.length,0);
  const offline=setup();offline.navigator.onLine=false;offline.choose();await flush();
  assert.equal(offline.requests.length,0);assert.match(offline.$('#nearReport').textContent,/unavailable.*Dry/);
  offline.$('#nearStop0').onclick();assert.equal(offline.opened.stops[0],'Cooke Town');
  const off=setup();
  off.nearbySheet();off.$('#matchWeather').checked=false;off.$('#matchWeather').onchange();
  assert.match(off.$('#locateNow').innerHTML,/Use GPS once/);
  off.$('#locateNow').onclick();off.gps.ok(fix);await flush();
  assert.equal(off.weather.length,0);assert(off.requests.length>0);

  // A valid bus response may arrive independently of a weather failure.
  for(const valid of [true,false]){
    const city=setup();
    city.feed={city:'bengaluru',when:'now',now_window_min:valid?60:240,
      freshness:{source_updated:city.now()/1000-180,ok:true},
      features:[{geometry:{type:'LineString',coordinates:[[77.620,13.001],[77.613,12.997]]},
        properties:{speed_kmph_now:14.5,congestion:.44,congestion_basis:'now',buses_last_hour:4}}]};
    city.mock=()=>({ok:false,status:503});
    city.choose();await flush();
    assert.match(city.$('#nearReport').textContent,/Weather unavailable/);
    const traffic=city.$('#nearStop0').querySelector().textContent;
    assert.match(traffic,valid?/Past hour.*14.5/:/Estimate/);
    city.$('#nearStop0').onclick();
    assert.equal(city.roadFeed.read(city.opened).live,valid);
    city.advance(1800000);
    assert.equal(city.roadFeed.read(city.opened).live,false);
  }
  const expired=setup();
  expired.choose();await flush();expired.advance(31*60000);
  expired.$('#nearStop0').onclick();
  assert.match(expired.$('#nearReport').textContent,/Weather expired/);
  assert.equal(expired.opened,undefined);
  expired.$('#nearStop0').onclick();
  assert.equal(expired.opened.stops[0],'Cooke Town');
  assert.equal(expired.prefs.rain,0);
  const slow=setup();
  slow.mock=({signal})=>new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(new Error('abort'))));
  slow.choose();slow.timeout(4500);await flush();
  assert.match(slow.$('#nearReport').textContent,/Weather unavailable/);
  assert.equal(slow.$('#nearStop0').disabled,false);
  for(const skip of [true,false]){
    const waiting=setup();
    let done;
    waiting.mock=()=>new Promise(resolve=>{done=resolve});
    waiting.choose();
    if(skip){waiting.$('#nearSkip').onclick();waiting.$('#nearStop0').onclick()}
    else waiting.nearbySheet();
    done({ok:true,json:async()=>({current:waiting.current})});await flush();
    assert.equal(waiting.prefs.rain,0);
    assert.equal(!!waiting.opened,skip)
  }
  for(const bad of [{time:0},{time:Date.parse('2045-01-01')/1000},{temperature_2m:null},{precipitation:null},{weather_code:42}]){
    const test=setup();Object.assign(test.current,bad);test.prefs.rain=1;test.choose();await flush();
    assert.match(test.$('#nearReport').textContent,/Weather unavailable.*Monsoon/);
    test.$('#nearStop0').onclick();assert.equal(test.prefs.rain,1)
  }
  const reverse=setup(),airport=reverse.routes.find(r=>r.id==='airport');
  const section={route:airport.i,from:1,to:6};
  const inbound=reverse.runRoute(airport.i,false,section,true);
  const outbound=reverse.runRoute(airport.i,false,section,false);
  assert.deepEqual(reverse.roadFeed.startPoint(inbound),{lat:13.107,lon:77.6});
  assert.deepEqual(reverse.roadFeed.startPoint(outbound),{lat:13.05,lon:77.593});
  const square=reverse.routes.find(r=>r.id==='square');
  assert.equal(await reverse.routeWeather.load(square),null);
  reverse.mock=()=>({ok:false,status:429});
  assert.equal(await reverse.routeWeather.load(inbound),null);
  assert.equal(await reverse.routeWeather.load(outbound),null);
  assert.equal(reverse.weather.length,1);
  console.log('PASS opt-in route weather, GPS privacy, fallback, skip, late updates, UTC rollover, India clock, hourly replay, cache, route direction and throttling')
}
run().catch(err=>{console.error(err);process.exitCode=1});
