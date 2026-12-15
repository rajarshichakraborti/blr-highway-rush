'use strict';
// Run from the published static folder. The device and bus feed are simulated.
// No actual location, server or network is used.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const base=process.argv[2]||path.resolve('.');
const code=['routes','adaptive','conditions','nearby'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const mode='home',modal={open:true},prefs={longDrive:false,density:'empty',hour:22};
let panel='',html='',elements={},picked=null,gps=null,calls=0,requests=[];
const navigator={onLine:true,geolocation:{getCurrentPosition(success,failure,opts){calls++;gps={success,failure,opts}}}};
const document={addEventListener(){}};
const $=key=>elements[key],icon=k=>k,btn=(k,s)=>'<button data-cmd="'+k+'">'+s+'</button>';
function sheet(title,body){
  for(const old of Object.values(elements))old.isConnected=false;
  elements={};html=title+' '+body;
  for(const [,id] of html.matchAll(/id="(\w+)"/g)){
    const line={textContent:'',classList:{toggle(){}}};
    elements['#'+id]={isConnected:true,querySelector:()=>line}
  }
}
function pickRoute(i,section){picked={i,section}}
async function fetch(url,opts){
  requests.push({url,opts});
  return {ok:true,status:200,json:async()=>({
    city:'bengaluru',when:'now',freshness:{source_updated:Date.now()/1000,ok:true},
    features:[{geometry:{type:'LineString',coordinates:[[77.620,13.001],[77.613,12.997]]},
      properties:{speed_kmph_now:11.1,congestion:.71,congestion_basis:'now',buses_last_hour:12}}]})}
}
const {routes,runRoute,roadFeed,nearbySheet}=eval(code+'\n;({routes,runRoute,roadFeed,nearbySheet})');
const fix={coords:{latitude:13.001234567,longitude:77.620876543,accuracy:60}};
async function test(){
  assert.equal(roadFeed.nearest(0,0,routes),null);
  assert.equal(roadFeed.nearest(NaN,77.62,routes),null);
  const near=roadFeed.nearest(fix.coords.latitude,fix.coords.longitude,routes);
  assert.equal(near.anchor,'Cooke Town');
  assert(!JSON.stringify(near).includes(String(fix.coords.longitude)));
  for(const coords of [[13.042,77.59],[12.917,77.623],[13.001,77.62],[28.569,77.209],[13.20,77.711]]){
    const result=roadFeed.nearest(...coords,routes);
    assert(result?.choices.length>0);
    for(const choice of result.choices){
      const r=runRoute(choice.route,false,choice,choice.reverse);
      assert.equal(r.stops[0],result.anchor);
      assert.equal(r.stops.at(-1),choice.destination);
      assert.equal(r.city,coords[0]>20?'Delhi':'Bengaluru')
    }
  }
  nearbySheet();assert.equal(calls,0);assert.equal(requests.length,0);
  $('#locateNow').onclick();$('#locateNow').onclick();
  assert.equal(calls,1);assert(gps.opts.timeout<12000);
  gps.failure({code:1});assert.match(html,/Location access is off/);assert.match(html,/data-cmd="routes"/);
  nearbySheet();$('#locateNow').onclick();gps.success({coords:{latitude:0,longitude:0}});
  assert.match(html,/12 km/);
  nearbySheet();$('#locateNow').onclick();gps.success({coords:{...fix.coords,accuracy:50000}});
  assert.match(html,/too large/);
  nearbySheet();$('#locateNow').onclick();const stale=gps;nearbySheet();stale.success(fix);
  assert.equal(requests.length,0);
  $('#locateNow').onclick();gps.success(fix);await new Promise(resolve=>setImmediate(resolve));
  assert.match(html,/Cooke Town/);assert.match(html,/Which direction/);
  assert.match($('#nearStop0').querySelector().textContent,/Past hour.*11.1/);
  assert(requests.length>0);
  for(const {url,opts} of requests){
    assert.equal(opts.credentials,'omit');
    assert.equal(opts.referrerPolicy,'no-referrer');
    assert(!url.includes('13.001234567')&&!url.includes('77.620876543'));
    assert.match(url,/^https:\/\/api\.reclaim\.city\/traffic\/v1\/bengaluru\/speeds\?bbox=/)
  }
  requests=[];
  const airport=routes.find(r=>r.id==='airport');
  const outbound=runRoute(airport.i,false,null,false),inbound=runRoute(airport.i,false,null,true);
  await roadFeed.load(inbound,0,null,false);
  assert(requests[0].url.includes('bbox=77.6'));
  const bounds=new URL(requests[0].url).searchParams.get('bbox').split(',').map(Number);
  assert(bounds[1]>13.15&&bounds[3]>13.20);
  assert.equal(roadFeed.read(inbound,0).live,false);
  await roadFeed.load(outbound,0,null,false);
  assert(new URL(requests[1].url).searchParams.get('bbox').split(',')[1]<13.05);
  nearbySheet();$('#locateNow').onclick();gps.success({coords:{latitude:13.20,longitude:77.711}});
  $('#nearStop0').onclick();
  assert.equal(picked.i,airport.i);assert.equal(picked.section.reverse,true);
  assert.equal(prefs.density,'live');assert.equal(prefs.hour,-1);
  assert(!JSON.stringify(prefs).includes('77.711'));
  console.log('Nearby passed. GPS opt-in, duplicate click, denied, distant, imprecise, stale fix, route privacy, direction, measured data and fallback.');
}
test().catch(err=>{console.error(err);process.exitCode=1});
