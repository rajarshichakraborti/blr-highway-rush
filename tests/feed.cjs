'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(process.argv[2]||'.','boards.js'),'utf8');
const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'../billboards.json'),'utf8'));
const load=Function('window','fetch','Date','storage',src.replace('return {add,inRange,refresh}', 'return {add,inRange,refresh,parse,get:()=>posts}')+';return cityPosts');
async function main(){
 const t={now:()=>1797314400000}, initial=load({},null,t,null);
 const parsed=initial.parse(rows);
 assert.equal(parsed?.length,rows.length);
 assert.equal(new Set(rows.map(x=>x.handle)).size,2);
 for(const row of rows)if(row.id)assert.match(row.id,/^\d+$/);
 assert.equal(initial.parse([{handle:'other',text:'spoof'},...rows]),null);
 assert.equal(initial.parse([...rows,{handle:'sahilk',text:'<b>unsafe</b>'}]),null);
 assert.equal(initial.parse([...rows,{handle:'sahilk',text:'word '.repeat(35)}]),null);
 assert.equal(initial.parse(rows.concat(rows)).length,rows.length);
 const initialCount=initial.get().length;
 for(const hostname of ['ring-rush-india.raj-chakraborti.chatgpt.site','rajarshichakraborti.github.io']){
  let request,count=0,clock=t.now(),response='bad';
  const fetch=async(url,options)=>{request={url,options};count++;return {ok:true,text:async()=>response}};
  const api=load({location:{hostname}},fetch,{now:()=>clock},{get:()=>null,set:()=>{}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(api.get().length,initialCount);
  assert.equal(request.options.credentials,'omit');
  assert.match(request.url,/github\.io\/blr-highway-rush\/billboards\.json/);
  let drive={route:{city:'Bengaluru',theme:'city',id:'cooke',group:3,length:4200},works:[]};const spots=g=>api.inRange(g,0,4200);
  assert.equal(new Set(spots(drive).map(x=>x.index)).size,initialCount);
  assert.equal(spots({...drive,route:{...drive.route,city:'Kolkata'}}).length,0);
  assert.equal(spots({...drive,route:{...drive.route,city:'Delhi'}}).length,0);
  response=JSON.stringify([{handle:'sahilk',text:'Sample in test only'},...rows]);
  await api.refresh();assert.equal(count,1);clock+=86400000;
  await api.refresh();assert.equal(api.get().length,rows.length+1);
  assert.equal(new Set(spots(drive).map(x=>x.index)).size,initialCount);
  assert.equal(new Set(spots({...drive}).map(x=>x.index)).size,Math.min(26,rows.length+1));
  response='[]';clock+=86400000;await api.refresh();assert.equal(api.get().length,rows.length+1);
 }
 console.log('PASS both hosts, current JSON, public feed refresh between drives, no mid-drive edits, rejects unsafe, malformed or empty replacements');
}
main().catch(e=>{console.error(e);process.exit(1)});
