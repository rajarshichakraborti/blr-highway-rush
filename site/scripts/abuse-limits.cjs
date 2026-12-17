'use strict';
const assert=require('node:assert/strict');
const code=require('esbuild').buildSync({entryPoints:['worker/protection.ts'],bundle:true,write:false,format:'cjs',define:{'import.meta.env.DEV':'false','Date.now':'clock'}}).outputFiles[0].text;
let now=1800000000000;
const {inBudget,readObject}=Function('clock','module',code+';return module.exports')(()=>now,{});
const req=(ip='192.0.2.3')=>new Request('https://example.test/api/room',{headers:{'CF-Connecting-IP':ip}});
(async()=>{
 // 12 drivers, one shared IP, polling each ~280ms: about 215 calls in 5s.
 for(let i=0;i<250;i++){assert.equal(await inBudget(req(),'api'),true);assert.equal(await inBudget(req(),'roomIngress'),true);assert.equal(await inBudget(req(),'updates'),true)}
 for(let i=250;i<320;i++)assert.equal(await inBudget(req(),'updates'),true);
 assert.equal(await inBudget(req(),'updates'),false);assert.equal(await inBudget(req('192.0.2.4'),'updates'),true);
 now+=5001;assert.equal(await inBudget(req(),'updates'),true);
 for(let i=0;i<4;i++)assert.equal(await inBudget(req(),'directions'),true);assert.equal(await inBudget(req(),'directions'),false);
 now+=60000;assert.equal(await inBudget(req(),'directions'),true);
 assert.equal(await readObject(new Request('https://example.test',{method:'POST',body:'x'.repeat(2050)}),2048),null);
 assert.deepEqual(await readObject(new Request('https://example.test',{method:'POST',body:'{"op":"watch"}'}),2048),{op:'watch'});
 console.log('PASS twelve-player shared IP polling, burst ceilings, isolated budgets, other IP access, resets and bounded request bodies');
})().catch(e=>{console.error(e);process.exitCode=1})
