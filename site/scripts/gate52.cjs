'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {build}=require('esbuild');
async function main(){
 const out=await build({entryPoints:['worker/index.ts'],bundle:true,format:'cjs',write:false,
  define:{'import.meta.env.DEV':'false'},plugins:[{name:'fixtures',setup(b){
   b.onResolve({filter:/\.html\?raw$/},m=>({path:path.resolve(m.resolveDir,m.path.split('?')[0]),namespace:'raw'}));
   b.onLoad({filter:/.*/,namespace:'raw'},m=>({contents:fs.readFileSync(m.path,'utf8'),loader:'text'}));
   b.onResolve({filter:/vinext\/server|lib\/connector-context/},m=>({path:m.path,namespace:'unused'}));
   b.onLoad({filter:/.*/,namespace:'unused'},()=>({contents:'export default {};export const runWithConnectorBinding=()=>{};'}));
  }}]});
 const worker=Function('module',out.outputFiles[0].text+';return module.exports.default')({});
 const signed={'oai-authenticated-user-id':'driver-1','oai-authenticated-user-email':'user@example.test'};
 const page=(path,headers={},method='GET')=>worker.fetch(new Request('https://rush.example.test'+path,{headers,method}),{},{});
 for(const url of ['/','/index.html','/?room=abc','/?play=market','/?play=driver','/?play=stories','/?play=webgl&car=a4']){
   const r=await page(url);
   assert.match(r.headers.get('cache-control'),/private, no-store/);
   const guest=await r.text();
   if(url.includes('room=')){assert.match(guest,/signin-with-chatgpt/);
   assert.doesNotMatch(guest,/id="quickDrive"|src="(?:game|account52|rush-road)\.js/);
   }else{
     assert.match(guest,/src="game\.js\?v=/);
     assert.doesNotMatch(guest,/src="account52\.js|driver-1|user@example.test/);
   }
   const game=await (await page(url,signed)).text();
   assert.match(game,/src="account52\.js\?v=/);assert.doesNotMatch(game,/src="game\.js|user@example.test|driver-1/);
   assert.match(game,/src="rush-road\.js/);
 }
 for(const path of ['/api/save','/api/room','/api/leagues','/api/leaderboard']){
   assert.equal((await page(path,{},'POST')).status,401)
 }
 for(const [link,city,asset] of [['/?city=Kolkata&play=roam','Kolkata','kolkata-city'],['/?play=weekly&race=diya','Delhi','del'],['/?city=Unknown','Bengaluru','blr']]){
   const body=await (await page(link+'&league=private')).text();
   assert.ok(body.includes('data-city="'+city+'"')&&body.includes('/art/'+asset+'.webp'));
   assert.ok(body.includes('Sign in or sign up')&&body.includes('same account'));
 }
 const redirects=[];
 const loc={hostname:'rajarshichakraborti.github.io',pathname:'/blr-highway-rush/',search:'?room=hello',hash:'#route=east',replace:v=>redirects.push(v)};
 Function('location','document',fs.readFileSync('public/page52.js','utf8'))(loc,{documentElement:{}});
 assert.deepEqual(redirects,['https://ring-rush-india.raj-chakraborti.chatgpt.site/?room=hello#route=east']);
 console.log('PASS instant guest and protected invites, protected APIs, personal bootstrap, private response headers, invitation redirects and packed HTML')
}
main().catch(e=>{console.error(String(e).slice(0,300));process.exitCode=1});
