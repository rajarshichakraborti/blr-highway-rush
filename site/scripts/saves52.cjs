'use strict';
// Local D1 only. Run with node scripts/saves52.cjs, no live account required.
const origin='https://rush.example.test',uid='oai-authenticated-user-id',email='oai-authenticated-user-email';
const alice={[uid]:'user-private-id-1',[email]:'first@example.test','oai-authenticated-user-full-name':'Private Identity'};
const bob={[uid]:'user-private-id-2',[email]:'second@example.test'};
function request(method='GET',user=alice,body,additional={}){
  const headers=new Headers(user);
  if(method==='POST'){headers.set('origin',origin);headers.set('content-type','application/json; charset=utf-8')}
  for(const [key,value] of Object.entries(additional)){
    if(value===null)headers.delete(key);else headers.set(key,value)
  }
  return new Request(origin+'/api/save',{method,headers,body:typeof body==='string'?body:JSON.stringify(body)})
}
let mf;
async function run(){
  const [fs,path,assert,{createHash},{Miniflare},{buildSync}]=await Promise.all([
    import('node:fs'),import('node:path'),import('node:assert/strict'),
    import('node:crypto'),import('miniflare'),import('esbuild')
  ]);
  const root=path.join(__dirname,'..'),dir=path.join(root,'drizzle');
  const code=buildSync({
    entryPoints:[path.join(root,'worker/saves.ts')],bundle:true,format:'cjs',write:false,
    define:{'import.meta.env.DEV':'false'}
  }).outputFiles[0].text;
  const {saves,playerId}=Function('module',code+';return module.exports')({});
  mf=new Miniflare({modules:true,script:"export default {fetch(){return new Response('ready')}}",
    d1Databases:['DB'],compatibilityDate:'2026-05-15'});
  const DB=await mf.getD1Database('DB');
  for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.sql')).sort()){
    for(const sql of fs.readFileSync(path.join(dir,file),'utf8').split('--> statement-breakpoint')){
      if(sql.trim())await DB.prepare(sql.trim()).run()
    }
  }
  async function call(req,status=200,env={DB}){
    const response=await saves(req,env);
    assert.match(response.headers.get('cache-control'),/private, no-store/);
    assert.equal(response.headers.get('cross-origin-resource-policy'),'same-origin');
    assert.equal(response.headers.get('access-control-allow-origin'),null);
    const text=await response.text();
    for(const field of [...Object.values(alice),...Object.values(bob)])
      assert.ok(!text.includes(field),'identity metadata leaked');
    const payload=JSON.parse(text);
    if(status!==null)assert.equal(response.status,status,payload.error);
    return status===null?{status:response.status,payload}:payload
  }
  const get=(user=alice)=>call(request('GET',user));
  const post=(value,status=200,user=alice,headers={})=>call(request('POST',user,value,headers),status);
  for(const user of [{},{[uid]:alice[uid]},{[email]:alice[email]},{...alice,[uid]:'   '},{...alice,[uid]:'one, two'}]){
    const req=request('GET',user);
    assert.equal(playerId(req),null);await call(req,401);
    await post({},401,user)
  }
  assert.equal(playerId(request()),alice[uid]);
  await call(request('GET',alice,undefined,{Origin:'https://other.test'}),403);
  await call(request('GET',alice,undefined,{'Sec-Fetch-Site':'cross-site'}),403);
  await call(request('DELETE'),405);
  await call(request(),503,{});
  const a=await get(),b=await get(bob);
  const hash=createHash('sha256').update('highway-rush/player-save/v1/'+alice[uid]).digest('hex');
  assert.deepEqual(a,{account:hash,revision:0,data:{}});
  assert.notEqual(a.account,b.account);
  assert.deepEqual(await get({...alice,[email]:bob[email]}),a,'email change does not change identity');
  await post(a,403,alice,{Origin:null});
  await post(a,403,alice,{Origin:'https://other.test'});
  await post(a,415,alice,{'Content-Type':'text/plain'});
  await post(a,409,bob);
  await post({...a,revision:1},409);
  for(const payload of ['{',[],null,{...a,token:'unexpected'},{...a,revision:-1},{...a,revision:.5},
    {...a,revision:'0'},{...a,data:null},{...a,data:[]},{...a,data:{careerV1:'{}'}}])await post(payload,400);
  const invalid=[
    {officeLeague1:{token:'private'}},{prefs:{}},{roomAlias:'x'},{'daily-2026-02-29':{}},
    {'cup-v1-invalid':[]},{'daily-2026-12-17/extra':{}},{'arcade-v1-3-bmw':4},
    {'cleanBest-../../foo':0},{'cleanBest-foo-short-live@24':3},{car:-1},{route:'2'},
    {'driver-v1':{name:'<img>'}},{records:{constructor:{}}},{trip:{prefs:{prototype:{}}}},
    {driveLog:[JSON.parse('{"__proto__":{"bad":1}}')]},{trip:'bad'}
  ];
  let deep={};for(let n=0;n<25;n++)deep={nested:deep};
  for(const data of [...invalid,{records:deep}])await post({...a,data},400);
  await post(JSON.stringify({...a,data:{records:{number:'bad'}}}).replace('"bad"','1e500'),400);
  const days=Object.fromEntries(Array.from({length:301},(_,i)=>['daily-'+new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10),{}]));
  await post({...a,data:days},400);
  await post(a,413,alice,{'Content-Length':String(128*1024+1)});
  await post({...a,data:{records:{oversize:'অ'.repeat(48000)}}},400);
  assert.deepEqual(await get(),a,'validation failures must never allocate a save');
  const data={careerV1:{cash:10000,owned:['a4','compass','octavia']},records:{'nice-short-live@8':{time:100}},
    missionTimes:{pujorush:72.4},wins:{'nice-short-live@8':'Pro'},trip:null,'driver-v1':{xp:100,name:'পথিক'},
    'rush-passport-1':{rep:22},'solo-clean-v1':4,'rush-events-v1':{ribbons:[0,1]},driveLog:[],
    cleanChallenge:true,car:2,stage:0,route:17,'arcade-v1-2-a4':400,
    'daily-2026-12-17':{code:'sample',total:104},'cup-v1-2026-12-14':[{cs:1700,code:''}],
    'cleanBest-kol-newtown_1_2_reverse-long-live@23':412};
  async function race(revision){
    const attempts=await Promise.all([1,2].map(car=>post({account:a.account,revision,data:{...data,car}},null)));
    assert.deepEqual(attempts.map(r=>r.status).sort(),[200,409]);
    const winner=attempts.findIndex(r=>r.status===200);
    assert.deepEqual(attempts[winner].payload,{account:a.account,revision:revision+1});
    assert.deepEqual(await get(),{account:a.account,revision:revision+1,data:{...data,car:winner+1}})
  }
  await race(0);await race(1);
  await post(a,409);
  assert.deepEqual(await get(bob),b);
  const near={...b,data:{records:{sample:''}}};
  near.data.records.sample='x'.repeat(128*1024-Buffer.byteLength(JSON.stringify(near)));
  assert.equal(Buffer.byteLength(JSON.stringify(near)),128*1024);
  delete days[Object.keys(days)[0]];
  await post(near,200,bob);
  await post({...b,revision:1,data:days},200,bob);
  assert.deepEqual((await get(bob)).data,days);
  const stored=await DB.prepare('SELECT * FROM player_saves').all();
  assert.equal(stored.results.length,2);
  for(const field of [...Object.values(alice),...Object.values(bob)])assert.ok(!JSON.stringify(stored.results).includes(field));
  console.log('PASS save authentication, account isolation, origin checks, key and byte limits, schema, private metadata, concurrent create and compare-and-swap')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>mf?.dispose());
