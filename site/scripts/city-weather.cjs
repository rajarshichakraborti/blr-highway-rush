'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const bundle=require('esbuild').buildSync({entryPoints:['worker/weather.ts'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text;
let calls=0,offline=false;
const mock=async url=>{calls++;if(offline)throw Error('offline');assert.equal(new URL(url).hostname,'api.open-meteo.com');assert.equal(new URL(url).searchParams.get('timezone'),'Asia/Kolkata');return Response.json({current:{time:'2026-12-16T16:45',temperature_2m:24,weather_code:61,precipitation:1,cloud_cover:82,is_day:1},daily:{sunrise:['2026-12-16T06:09'],sunset:['2026-12-16T16:57']}})};
const api=Function('fetch','module',bundle+';return module.exports.cityWeather')(mock,{});
const get=city=>api(new Request('https://example.test/api/weather?city='+city));
(async()=>{
 const now=Date.now();let t=now;Date.now=()=>t;
 assert.equal((await get('unknown')).status,400);assert.equal(calls,0);
 const data=await (await get('Kolkata')).json();assert.equal(data.city,'Kolkata');assert.equal(data.rain,1);assert.equal(data.code,61);
 await get('Kolkata');assert.equal(calls,1);
 t+=11*60000;offline=true;assert.equal((await (await get('Kolkata')).json()).stale,true);
 t+=91*60000;assert.equal((await get('Kolkata')).status,503);Date.now=()=>now;
 const prefs={weatherMode:'live',hour:-1,clockZone:'IST',light:'clock',rain:0};
 const weather=Function('prefs','storage','clamp',fs.readFileSync('public/cityweather.js','utf8')+';return cityWeather')(prefs,{get:()=>data,set(){}},(v,a,b)=>Math.max(a,Math.min(v,b)));
 assert.equal(weather.live(),true);assert.equal(weather.wet(data),true);assert.match(weather.label(data),/Rain/);
 const g={route:{city:'Kolkata'}};weather.prepare(g);assert.equal(g.liveWeather,true);assert.equal(g.wetness,1);
 const multi={route:{city:'Kolkata'},multi:true};weather.prepare(multi);assert.equal(multi.liveWeather,undefined);
 prefs.hour=15;assert.equal(weather.live(),false);
 const directWeather=Function('prefs','storage','clamp','fetch',fs.readFileSync('public/cityweather.js','utf8')+';return cityWeather')(prefs,{get:()=>null,set(){}},Math.min,async url=>{
   if(String(url).startsWith('/api/weather'))return new Response('',{status:503});
   assert.equal(new URL(url).hostname,'api.open-meteo.com');
   return Response.json({current:{time:'2026-12-16T16:45',temperature_2m:24,weather_code:61,precipitation:1,cloud_cover:82,is_day:1},daily:{sunrise:['2026-12-16T06:09'],sunset:['2026-12-16T16:57']}});
 });
 assert.equal((await directWeather.load('Kolkata')).temperature,24);
 console.log('PASS city weather: city whitelist, provider response, cache, browser fallback, offline fallback, rain grip and competitive snapshot isolation');
})().catch(e=>{console.error(e);process.exitCode=1});
