const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const js=fs.readFileSync('public/welcome.js','utf8');
const routes=[{city:'Delhi',id:'ring-del'},{city:'Kolkata',id:'kol-howrah'},{city:'Delhi',id:'outer-del'},{city:'Delhi',id:'job',mission:true}];
let recent;
const quick=vm.runInNewContext(js.replace('return {boot,garage','return {quickRoad,boot,garage')+';welcome.quickRoad',{routes,storage:{get:()=>recent}});
for(const [id,n] of [['unknown',0],['outer-del',2],['kol-howrah',0],['job',0]]){recent={Delhi:id};assert.equal(quick('Delhi'),routes[n]);assert.equal(quick('Kolkata'),routes[1])}
console.log('PASS local route recall by city, stale route and job fallback');
