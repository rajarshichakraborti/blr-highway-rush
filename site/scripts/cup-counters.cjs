'use strict';
const assert=require('node:assert/strict');
const js=require('esbuild').buildSync({entryPoints:['worker/counters.ts'],bundle:true,write:false,format:'cjs',define:{'import.meta.env.DEV':'false'}}).outputFiles[0].text;
const {counters}=Function('module',js+';return module.exports')({});
const counts=new Map();
const read=()=>Array.from(counts,([metric,total])=>({metric,total}));
const DB={
 prepare(sql){
  if(sql.startsWith('SELECT'))return {all:async()=>({results:read()})};
  return {bind:key=>({key})}
 },
 async batch(ops){return ops.map(op=>{
   if(!op.key)return {results:read()};
   counts.set(op.key,(counts.get(op.key)||0)+1);return {}
 })}
};
const origin='https://example.test';
const send=(event='',cup='',car='')=>counters(new Request(origin+'/api/traffic?event='+event+(cup?'&cup='+cup:'')+(car?'&car='+car:''),{method:event?'POST':'GET',headers:{Origin:origin}}),{DB});
(async()=>{
 assert.equal((await send('visits')).status,200);
 assert.equal((await send('plays','','a4')).status,200);
 assert.equal((await send('plays','start','octavia')).status,200);
 assert.equal((await send('finishes','finish')).status,200);
 assert.equal((await send('plays','retry','octavia')).status,200);
 assert.equal((await send('finishes','complete')).status,200);
 assert.equal((await send('plays','complete')).status,400);
 assert.equal((await send('visits','start')).status,400);
 assert.equal((await send('finishes','custom')).status,400);
 assert.deepEqual(await (await send()).json(),{visits:1,plays:3,finishes:2,'car-a4':1,'car-octavia':2,'cup-starts':2,'cup-finishes':2,'cup-retries':1,'cup-cups':1});
 console.log('PASS plain and Cup counts, model attribution and allowed events')
})().catch(e=>{console.error(e);process.exitCode=1})
