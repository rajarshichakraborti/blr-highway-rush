// Real Chrome WebGL smoke test. Runs in CI if a browser is installed.
// This validates the renderer and input wiring, not photorealism or GPU fps.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const {spawn,spawnSync}=require('node:child_process');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const base=path.resolve(process.argv[2]||'.');
const chrome=[process.env.CHROME_BIN,'google-chrome-stable','google-chrome','chromium','chromium-browser'].filter(Boolean)
  .find(x=>spawnSync(x,['--version'],{stdio:'ignore'}).status===0);
if(!chrome){console.log('SKIP real WebGL browser smoke: Chrome/Chromium unavailable');process.exit(0)}
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff':'font/woff','.wav':'audio/wav','.mp3':'audio/mpeg'};
async function until(fn,description,ms=30000){
 const deadline=Date.now()+ms;
 let last;
 while(Date.now()<deadline){try{last=await fn();if(last)return last}catch(e){last=e}await pause(150)}
 throw Error(description+' timed out; last result: '+String(last))
}
async function main(){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'rush-webgl-'));
 const server=http.createServer((req,res)=>{
  const rel=new URL(req.url,'http://localhost').pathname;
  const file=path.resolve(base,'.'+(rel==='/'?'/index.html':rel));
  if(!file.startsWith(base+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)
 });
 let browser,socket,seq=0;const pending=new Map(),errors=[];
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  const address='http://127.0.0.1:'+server.address().port;
  browser=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
  browser.on('error',e=>errors.push(String(e)));
  const port=await until(()=>{const f=path.join(profile,'DevToolsActivePort');return fs.existsSync(f)&&fs.readFileSync(f,'utf8').split('\n')[0]},'DevTools');
  const page=await until(async()=>{const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();return pages.find(p=>p.type==='page')},'browser page');
  socket=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
  socket.addEventListener('message',e=>{
   const data=JSON.parse(e.data);
   if(data.id&&pending.has(data.id)){const [resolve,reject]=pending.get(data.id);pending.delete(data.id);data.error?reject(Error(data.error.message)):resolve(data.result)}
   else if(data.method==='Runtime.exceptionThrown')errors.push(data.params.exceptionDetails.exception?.description||data.params.exceptionDetails.text)
  });
  const send=(method,params={})=>new Promise((resolve,reject)=>{
   const id=++seq;pending.set(id,[resolve,reject]);socket.send(JSON.stringify({id,method,params}))
  });
  const evaluate=async expression=>{
   const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
   return r.result.value
  };
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['https://api.reclaim.city/*','https://api.open-meteo.com/*','https://rajarshichakraborti.github.io/*','https://ring-rush-india.raj-chakraborti.chatgpt.site/*']});
  await send('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true,screenWidth:844,screenHeight:390,screenOrientation:{type:'landscapePrimary',angle:90}});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
  await send('Page.navigate',{url:address+'/?play=webgl&car=a4&qa=1'});
  await until(()=>evaluate("document.querySelector('[data-cmd=gridGo]')!==null"),'A4 starting grid');
  assert.equal(await evaluate('cars.length'),15);assert.equal(await evaluate('cars[ci].id'),'a4');
  assert.equal(await evaluate('prefs.view'),'cockpit');assert.equal(await evaluate('prefs.carLook'),'detail');
  assert.equal(await evaluate('hudStyle'),'immersive');
  await evaluate("document.querySelector('[data-cmd=gridGo]').click()");
  await until(()=>evaluate("typeof mode!=='undefined'&&mode==='drive'"),'race countdown',45000);
  await until(()=>evaluate("document.querySelector('#world')?.dataset.renderer==='webgl2'"),'actual WebGL 2 renderer',45000);
  assert.equal(await evaluate('g.a4Sim'),true);
  assert.equal(await evaluate('g.stats.map.stage'),1);
  const key=(type,code,key,windowsVirtualKeyCode)=>send('Input.dispatchKeyEvent',{type,code,key,windowsVirtualKeyCode});
  await key('rawKeyDown','KeyW','w',87);
  await until(()=>evaluate('g.v>12&&g.dist>2'), 'Audi keyboard acceleration',45000);
  // Candidate frame evidence: only the public game, no account or user data.
  // Chunk the compressed image into CI log lines so remote QA can inspect it.
  assert.ok(await evaluate('Math.abs(g.time*100-Math.round(g.time*100))<1e-6&&!!g.a4Ride'), 'fixed 100 Hz A4 ride state');
  const evidence=async label=>{
   if(process.env.GITHUB_HEAD_REF!=='a4-road-engine-v23')return;
   const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:56});
   for(let i=0;i<shot.data.length;i+=10000)console.log('RUSH_FRAME_'+label+' '+shot.data.slice(i,i+10000));
  };
  await evidence('cockpit');
  await key('keyUp','KeyW','w',87);
  await key('rawKeyDown','KeyD','d',68);
  await until(()=>evaluate('g.steer>.1'),'keyboard steering');
  await key('keyUp','KeyD','d',68);
  await evaluate("command('camera')");
  assert.equal(await evaluate('prefs.view'),'chase');
  const carshot=await send('Page.captureScreenshot',{format:'png'});
  await evidence('chase');
  assert.ok(carshot.data.length>10000,'chase frame should not be empty');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true,screenWidth:390,screenHeight:844,screenOrientation:{type:'portraitPrimary',angle:0}});
  await pause(800);
  await until(()=>evaluate("document.querySelector('#track3d')?.height>document.querySelector('#track3d')?.width"),'portrait canvas resize');
  const button=await evaluate("(()=>{const r=document.querySelector('[data-control=gas]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()");
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...button,id:1}]});
  await until(()=>evaluate("held('gas')"),'touch accelerator');
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await until(()=>evaluate("!held('gas')"),'touch release');
  await evaluate("command('settings')");
  assert.equal(await evaluate("!!document.querySelector('[data-cmd=gyroEnable]')"),true);
  assert.equal(await evaluate("document.querySelectorAll('[data-pref=gyroSensitivity]').length"),3);
  await evaluate("changePref('hudStyle','full')");assert.equal(await evaluate("document.querySelector('#race').classList.contains('immersive')"),false);
  await evaluate("changePref('hudStyle','immersive')");assert.equal(await evaluate("document.querySelector('#race').classList.contains('immersive')"),true);
  assert.deepEqual(errors,[],'Uncaught browser exceptions');
  console.log('PASS real Chrome WebGL 2, A4 Stage 1 cockpit/chase, 15 cars, keyboard drive, portrait/landscape, touch input, tilt settings; screenshot encoded '+carshot.data.length+' chars');
 }finally{
  if(socket)socket.close();
  if(browser&&!browser.killed)browser.kill('SIGTERM');
  server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));
  await pause(200);fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});
 }
}
main().catch(err=>{console.error(err);process.exitCode=1});
