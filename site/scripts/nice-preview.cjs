'use strict';
const assert=require('node:assert/strict');
const bundle=require('esbuild').buildSync({entryPoints:['worker/nice.ts'],bundle:true,write:false,format:'cjs',define:{'import.meta.env.DEV':'false'}}).outputFiles[0].text;
let calls=0;
async function mock(url,opt){
 calls++;
 assert.equal(new URL(url).host,'routes.googleapis.com');assert.equal(opt.method,'POST');
 const req=JSON.parse(opt.body);assert.equal(req.intermediates.length,2);
 return Response.json({routes:[{distanceMeters:40130,duration:'2401s',legs:[['NORMAL'],['SLOW','NORMAL'],['NORMAL','TRAFFIC_JAM']].map(list=>({travelAdvisory:{speedReadingIntervals:list.map(speed=>({speed}))}}))}]})
}
const api=Function('fetch','module',bundle+';return module.exports.nicePreview')(mock,{});
const app='https://ring-rush-india.raj-chakraborti.chatgpt.site',pages='https://rajarshichakraborti.github.io';
const check=(body='NICE',origin=pages,key=true)=>api(new Request(app+'/api/nice-preview',{method:'POST',body,headers:{Origin:origin,'Content-Length':String(body.length),'CF-Connecting-IP':'192.0.2.45'}}),key?{GOOGLE_ROUTES_API_KEY:'test'}:{});
(async()=>{
 Date.now=()=>1800000000000;
 assert.equal((await check('NICE',app,false)).status,204);
 assert.equal((await check('NICE','https://example.org')).status,403);
 assert.equal((await check('none')).status,400);assert.equal(calls,0);
 for(const host of [app,pages,pages,app]){
 const out=await check('NICE',host);assert.equal(out.headers.get('Access-Control-Allow-Origin'),host);
 assert.deepEqual(await out.json(),{km:40.1,minutes:41,legs:['NORMAL','SLOW','TRAFFIC_JAM']})}
 assert.equal((await check()).status,429);assert.equal(calls,4);
 console.log('PASS disabled, origin limits, fixed route, mocked traffic summary, request budget');
})().catch(e=>{console.error(e);process.exitCode=1});
