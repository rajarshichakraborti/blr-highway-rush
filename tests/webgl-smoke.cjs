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
// Inspect actual browser hit areas after layout, including scrollable menus.
function layout45(home){
 const root=document.querySelector(home?'#welcome':'#race'),issues=[];
 const stage=home?root.querySelector('.startStage'):root;
 for(const node of new Set([document.documentElement,root,stage])){
  if(node.scrollWidth>node.clientWidth+1)issues.push((node.id||node.className||'page')+' overflows by '+(node.scrollWidth-node.clientWidth)+'px')
 }
 const all=home&&root.dataset.menu==='all';
 const required=all?['#back101','#startSettings']:home?['#quickDrive','[data-launch=online]','#startSettings','#modes101','[data-launch=story101]','[data-launch=explore101]']:
  ['#steering','[data-control=gas]','[data-control=brake]','[data-control=boost]','#display101','[data-cmd=pause]'];
 const controls=home?[...root.querySelectorAll('button,select')]:required.map(sel=>root.querySelector(sel));
 const visible=[];
 for(const sel of required){
  const el=root.querySelector(sel),r=el?.getBoundingClientRect();
  if(!r||r.width<1||r.height<1||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5){
   issues.push(sel+' outside viewport '+JSON.stringify(r));continue
  }
  const hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
  if(!home&&el.dataset.control==='boost'&&innerWidth>=480&&innerHeight<=630&&innerWidth/innerHeight>=1.2){
   if(r.left<innerWidth*.60)issues.push('boost covers the chase camera');
   const sim=document.querySelector('#simControls').getBoundingClientRect();
   if(r.bottom>sim.top&&r.left<sim.right)issues.push('boost touches the gear controls')
  }
  if(el.disabled||!el.contains(hit))issues.push(sel+' obscured by '+(hit?.id||hit?.tagName))
 }
 for(const el of controls){
  if(!el||getComputedStyle(el).visibility==='hidden')continue;
  const r=el.getBoundingClientRect();
  if(!r.width||!r.height)continue;
  const name=el.id||el.dataset.launch||el.dataset.cmd||el.dataset.control||el.tagName;
  if(r.left<-.5||r.right>innerWidth+.5)issues.push(name+' exceeds width');
  for(const [other,b] of visible){
   const dx=Math.min(r.right,b.right)-Math.max(r.left,b.left),dy=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
   if(dx>1&&dy>1)issues.push(name+' overlaps '+other+' by '+Math.round(dx)+'x'+Math.round(dy))
  }
  visible.push([name,r])
 }
 if(home&&!all){
  for(const sel of ['.startModes','.driveBar','.startBottom','.streets60']){
   if(root.querySelector(sel)?.getClientRects().length)issues.push(sel+' on main menu')
  }
  const car=root.querySelector('.startMotor img'),r=car.getBoundingClientRect();
  if(!car.naturalWidth||r.width<1||r.height<1||r.bottom<=0||r.top>=innerHeight)issues.push('car not visible');
 }
 if(all){
  if(root.querySelector('.launchGrid').getClientRects().length)issues.push('car panel in catalogue');
  const last=root.querySelector('.startModes button:last-child');
  if(!last?.getClientRects().length)issues.push('missing mode buttons');
  else if(last.getBoundingClientRect().bottom>innerHeight+1){
   last.scrollIntoView({block:'center',behavior:'instant'});
   const b=last.getBoundingClientRect();
   if(b.top<0||b.bottom>innerHeight+1)issues.push('last mode unreachable');
   root.scrollTop=0;stage.scrollTop=0;last.closest('.startModes').scrollTop=0
  }
 }
 return {size:[innerWidth,innerHeight],issues}
}
async function main(){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'rush-webgl-'));
 // A synthetic local account checks the real async game entry and browser
 // storage adapter. Production identity and SQL are tested separately.
 let cloud={account:'a'.repeat(64),revision:1,data:{'driver-v1':{name:'Driver Test',xp:400}}};
 const server=http.createServer((req,res)=>{
  const rel=new URL(req.url,'http://localhost').pathname;
  if(rel==='/api/save'){
    res.setHeader('Content-Type','application/json');
    if(req.method==='GET')return res.end(JSON.stringify(cloud));
    let body='';req.on('data',b=>body+=b);req.on('end',()=>{
      const value=JSON.parse(body);
      if(value.account!==cloud.account||value.revision!==cloud.revision||
         req.headers.origin!=='http://'+req.headers.host){res.writeHead(409);res.end('{}');return}
      cloud={...value,revision:value.revision+1};res.end(JSON.stringify(cloud))
    });return
  }
  if(rel==='/'&&new URL(req.url,'http://localhost').searchParams.has('accountCheck')){
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(fs.readFileSync(path.resolve(base,'index.html'),'utf8').replace('src="game.js?', 'src="account52.js?'));return
  }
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
  const key=(type,code,key,windowsVirtualKeyCode)=>send('Input.dispatchKeyEvent',{type,code,key,windowsVirtualKeyCode});
  async function size(width,height){
   const mobile=width<1000,portrait=height>width;
   await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile,screenWidth:width,screenHeight:height,
    screenOrientation:{type:portrait?'portraitPrimary':'landscapePrimary',angle:portrait?0:90}});
   await send('Emulation.setTouchEmulationEnabled',mobile?{enabled:true,maxTouchPoints:2}:{enabled:false})
  }
  async function open(query){
   const url=address+'/?qa=1&'+query;
   await send('Page.navigate',{url});
   await until(()=>evaluate('location.href==='+JSON.stringify(url.split('#')[0])+'&&document.readyState==="complete"&&typeof mode!=="undefined"'),'load '+query);
   await evaluate('document.fonts.ready.then(()=>true)')
  }
  async function press(selector,mobile){
   const pt=await evaluate('(()=>{const el=document.querySelector('+JSON.stringify(selector)+');'+
    'el.scrollIntoView({block:"nearest",behavior:"instant"});const b=el.getBoundingClientRect();'+
    'const x=b.left+b.width/2,y=b.top+b.height/2;return el.contains(document.elementFromPoint(x,y))?{x,y}:null})()');
   assert.ok(pt,selector+' must be clickable');
   if(mobile){
    await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...pt,id:1}]});
    await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }else{
    for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{...pt,type,button:'left',clickCount:1})
   }
  }
  // Capture only the public game in a temporary profile on the loopback server.
  async function frame45(label){
   if(process.env.GITHUB_ACTIONS!=='true')return;
   assert.equal(await evaluate('location.origin'),address);
   const [width,height]=await evaluate('[innerWidth,innerHeight]');
   const clip={x:0,y:0,width,height,scale:Math.min(1,800/Math.max(width,height))};
   const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:55,clip,captureBeyondViewport:false});
   assert.ok(shot.data.startsWith('/9j/')&&shot.data.length>3000,label+' JPEG missing');
   for(let i=0;i<shot.data.length;i+=8000)console.log('RUSH45_'+label+' '+shot.data.slice(i,i+8000))
  }
  const detail=async()=>assert.deepEqual(await evaluate('[visualStyle,prefs.carLook,activeCarLook()]'),['3d','detail','detail']);
  await size(390,844);
  async function menu101(all,mobile){
   await press(all?'#modes101':'#back101',mobile);
   await until(async()=>await evaluate("document.querySelector('#welcome').dataset.menu")===(all?'all':'main'),'change menu')
  }
  await open('hub100=1');
  await menu101(true,true);
  await press('#india100',true);
  await until(()=>evaluate("panel==='india100'&&modal.open"),'After Hours touch menu');
  await frame45('HUB100');
  assert.ok(await evaluate("document.querySelector('.hub100 .mast100').getBoundingClientRect().top>=document.querySelector('#modalTitle').getBoundingClientRect().bottom"),'Tour banner below title');
  assert.deepEqual(await evaluate("[document.querySelectorAll('.tour100 button').length,modal.scrollWidth<=modal.clientWidth+1]"),[7,true]);
  await press('.tour100 [data-cmd=tour100-3]',true);
  await until(()=>evaluate("panel==='roam58'&&document.querySelector('.pick58 [aria-pressed=true]')?.textContent==='Mumbai'"),'Mumbai tour pin');
  for(const [query,target] of [['campaign','district94'],['collection','collection96'],['club','night98'],['season','season97'],['budget','garage95']]){
   await open('play='+query);
   if(await evaluate("modal.scrollWidth>modal.clientWidth+1"))await frame45('CHECK_'+query);
   assert.deepEqual(await evaluate("[panel,modal.open,modal.scrollWidth<=modal.clientWidth+1]"),[target,true,true],query+' phone layout');
  }
  console.log('PASS V100 phone tour hub, Mumbai picker, campaign, build selection, club events, season and budget');
  for(const [width,height] of [[1360,900],[1280,720],[390,844],[360,740],[844,390]]){
   const label=width+'x'+height,mobile=width<1000;
   await size(width,height);
   await open('viewport='+label);
   await until(()=>evaluate("!document.querySelector('#welcome').hidden&&document.querySelector('#welcome .startMotor img')?.naturalWidth>0"),label+' home');
   await pause(550); // Let the entrance animation settle before measuring.
   if(width===1360||width===390)await frame45(width===1360?'HOME_DESKTOP':'HOME_PORTRAIT');
   const checkLayout=async home=>{
    const report=await evaluate('('+layout45.toString()+')('+home+')');
    assert.deepEqual(report.size,[width,height],label+' actual CSS viewport');
    assert.deepEqual(report.issues,[],label+(home?' home':' drive'))
   };
   await checkLayout(true);await detail();
   await menu101(true,mobile);
   if(width===390||width===1360)await frame45('MODES_'+width);
   await checkLayout(true);
   assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('#welcome .post51')).map(p=>[p.querySelector('b').textContent,p.scrollWidth<=p.clientWidth+1])"),
     [['@sahilk',true],['@lightroastguy',true]],label+' legible food banner');
   if(width===390){
     await evaluate("document.querySelector('#welcome .headlines51').scrollIntoView({block:'center',behavior:'instant'})");
     await frame45('MOBILE_POSTS');
     await evaluate("document.querySelector('#welcome').scrollTop=0")
   }
   await menu101(false,mobile);
   await checkLayout(true);
   // Observe the countdown inside the real click event, before the first
   // animation frame. Wall-clock assertions would depend on GPU speed.
   await evaluate("document.querySelector('#welcome').addEventListener('click',()=>{window.__film51=[!document.querySelector('#film51').hidden,!!g.rushRide,g.time,g.dist];window.__rushReady=[mode,g?.quickStart,g?.wait,document.querySelector('#callout').textContent]},{once:true})");
   await press('#quickDrive',mobile);
   const ready=await until(()=>evaluate('window.__rushReady'),label+' Quick drive');
   assert.deepEqual(ready,['count',true,.72,'Ready'],label+' short countdown');
   assert.deepEqual(await evaluate('window.__film51'),[true,true,0,0],label+' intro and solo driving');
   if(width===1360)await frame45('INTRO');
   if(width===360)await evaluate("document.querySelector('#filmSkip').click()");
   await until(()=>evaluate("mode==='drive'&&g.awaitThrottle&&document.querySelector('#world').dataset.renderer==='webgl2'"),label+' WebGL 2 launch',45000);
   assert.deepEqual(await evaluate('[g.time,g.dist,prefs.view]'),[0,0,'chase']);
   assert.equal(await evaluate("!g.photo&&document.querySelector('#film51').hidden"),true);
   await checkLayout(false);
   const instruments=()=>evaluate(`[hudStyle,document.querySelector('#display101').getAttribute('aria-pressed'),
      !!document.querySelector('#simControls').getClientRects().length]`);
   assert.deepEqual(await instruments(),['immersive','false',false],label+' focus');
   await press('#display101',mobile);
   await until(()=>evaluate("hudStyle==='full'"),label+' toolbar');
   assert.deepEqual(await instruments(),['full','true',true],label+' full controls');
   await checkLayout(false);
   await key('rawKeyDown','KeyI','i',73);
   await key('keyUp','KeyI','i',73);
   assert.deepEqual(await instruments(),['immersive','false',false],label+' keyboard');
   console.log('PASS V101 home, All modes, Back, Focus and full controls '+label);
   await key('rawKeyDown','KeyW','w',87);
   await until(()=>evaluate('g.time>0&&g.v>6&&g.dist>.25'),label+' movement',45000);
   if(width===1360||width===390){
     await evaluate("framePace.set('on',g)");
     await until(()=>evaluate("framePace.read(g)?.ms>=5000"),label+' driving frame sample',45000);
     const sample=await evaluate("({...framePace.read(g),scale:renderScale,driver:document.querySelector('#world').dataset.renderer})");
     assert.ok(sample.frames>0&&sample.average>0);
     assert.equal(sample.driver,'webgl2');
     assert.ok(await evaluate("document.querySelector('#pace53').textContent.includes('avg FPS')"));
     console.log('PACE53 '+label+' headless SwiftShader '+JSON.stringify(sample));
     await frame45('DRIVE_53_'+width);
     await evaluate("framePace.set('off',g)")
   }
   await key('keyUp','KeyW','w',87);
   await press('#race [data-cmd=pause]',mobile);
   await until(()=>evaluate("mode==='paused'&&panel==='pause'&&modal.open"),label+' pause');
   await press('#modal [data-cmd=home45]',mobile);
   await until(()=>evaluate("mode==='home'&&!modal.open&&!document.querySelector('#welcome').hidden&&g===null"),label+' main menu');
   assert.deepEqual(errors,[],label+' uncaught exceptions');
   console.log('PASS Quick drive, movement, pause and main menu '+label);
   if(width===1360)await evaluate("storage.set('visualStyle','standard');storage.set('carLook','legacy')")
  }
  // Old bookmarks may still choose a car, but cannot restore a retired skin.
  for(const query of ['play=cinematic&look=legacy','play=sunset&look=original','play=3d&car=city&look=original']){
   await open(query);
   await until(()=>evaluate("!!document.querySelector('[data-cmd=gridGo]')"),query+' grid');
   await detail();
   await evaluate("changePref('visualStyle','cinematic');changePref('carLook','original')");
   await detail()
  }
  for(const [play,panelName,selector,count] of [
    ['bites','food','.tips51 a',2],['market','market','.mkStock .mkCar',4],
    ['stories','stories','button.story51',7],['passport','passport','.pass51City',3]
  ]){
    await open('play='+play);
    assert.deepEqual(await evaluate("[(modal.open&&panel),modal.querySelectorAll("+JSON.stringify(selector)+").length]"),[panelName,count],play+' panel')
  }
  await size(390,844);
  await send('Page.navigate',{url:address+'/site/signin.html?qa=1&play=driver#car=a4'});
  await until(()=>evaluate("!!document.querySelector('#enterRush')&&document.readyState==='complete'"),'sign-in gate');
  assert.deepEqual(await evaluate("[typeof mode,document.querySelector('#enterRush').target,new URL(document.querySelector('#enterRush').href).searchParams.get('return_to'),document.documentElement.scrollWidth<=innerWidth+1]"),['undefined','_top','/?qa=1&play=driver#car=a4',true]);
  await frame45('SIGNIN');
  await open('accountCheck=1&play=driver');
  assert.deepEqual(await evaluate("[driverProfile.read().name,driverProfile.read().xp,document.querySelector('#logout52').target]"),['Driver Test',400,'_top']);
  await evaluate("storage.set('driver-v1',{name:'After Save',xp:500});rushCloud.flush()");
  await until(()=>cloud.data['driver-v1'].xp===500,'save write');
  await open('accountCheck=2&play=driver');
  assert.equal(await evaluate('driverProfile.read().name'),'After Save');
  await until(()=>evaluate("document.querySelector('#syncBadge60')?.dataset.state==='saved'&&document.querySelector('#saveState52')?.textContent==='Saved to your account'"),'signed-in profile save indicator');
  assert.ok(await evaluate("modal.scrollWidth<=modal.clientWidth+1"),'driver profile at phone width');
  console.log('PASS mandatory sign-in layout, shared return path and cloud save round trip');
  await size(1360,900);
  await open('play=webgl&car=a4&look=original');
  await detail();
  await until(()=>evaluate("document.querySelector('[data-cmd=gridGo]')!==null"),'A4 starting grid');
  assert.equal(await evaluate('cars.length'),15);assert.equal(await evaluate('cars[ci].id'),'a4');
  assert.equal(await evaluate('prefs.view'),'cockpit');assert.equal(await evaluate('prefs.carLook'),'detail');
  assert.equal(await evaluate('hudStyle'),'immersive');
  await evaluate("document.querySelector('[data-cmd=gridGo]').click()");
  await until(()=>evaluate("typeof mode!=='undefined'&&mode==='drive'"),'race countdown',45000);
  await until(()=>evaluate("document.querySelector('#world')?.dataset.renderer==='webgl2'"),'actual WebGL 2 renderer',45000);
  assert.equal(await evaluate('g.a4Sim'),true);
  assert.equal(await evaluate('g.stats.map.stage'),1);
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
  await evidence('chase');await frame45('CHASE');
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
  assert.equal(await evaluate("document.querySelectorAll('#modal [data-pref=visualStyle],#modal [data-pref=carLook]').length"),0);
  assert.equal(await evaluate("!!document.querySelector('[data-cmd=gyroEnable]')"),true);
  assert.equal(await evaluate("document.querySelectorAll('[data-pref=gyroSensitivity]').length"),3);
  await evaluate("changePref('hudStyle','full')");assert.equal(await evaluate("document.querySelector('#race').classList.contains('immersive')"),false);
  await evaluate("changePref('hudStyle','immersive')");assert.equal(await evaluate("document.querySelector('#race').classList.contains('immersive')"),true);
  // Exercise the same shared setup URL as the release guide. The app removes
  // the hash when it consumes the shared setup.
  await size(1280,720);
  await open('release=rain45&play=drive#route=kol-saltlake&car=a4&view=chase&rain=1&light=night&hour=20&traffic=normal&opponent=solo');
  await until(()=>evaluate("!!document.querySelector('[data-cmd=gridGo]')"),'Salt Lake setup');
  await evaluate("document.querySelector('[data-cmd=gridGo]').click()");
  await until(()=>evaluate("mode==='drive'&&document.querySelector('#world')?.dataset.renderer==='webgl2'"),'Kolkata rain in WebGL',45000);
  assert.deepEqual(await evaluate('[g.route.id,g.car.id,!!prefs.rain,!!g.night,prefs.view]'),['kol-saltlake','a4',true,true,'chase']);
  await detail();
  await key('rawKeyDown','KeyW','w',87);
  await until(()=>evaluate('g.v>18&&g.dist>5'),'wet road start',45000);
  await frame45('SALT_LAKE');
  await key('keyUp','KeyW','w',87);
  console.log('PASS Salt Lake night drive, rain, chase camera and shared setup');
  // Visit each new hub from the actual mobile menu. Keep real input and
  // animation timing, and use a local synthetic account only.
  await size(390,844);
  for(const [name,expected] of [['garage57','garage57'],['crew59','crew59'],['events60','festival'],['roam58','roam58']]){
   await open('menu60='+name);
   await until(()=>evaluate("!document.querySelector('#welcome').hidden"),'menu '+name);
   await menu101(true,true);
   await press('[data-launch="'+name+'"]',true);
   await until(()=>evaluate('modal.open&&panel==='+JSON.stringify(expected)),name+' on phone',12000);
   assert.ok(await evaluate('modal.scrollWidth<=modal.clientWidth+1'),name+' horizontal overflow');
   await frame45('MENU_'+name);
  }
  await press('[data-cmd=district1]',true);
  await until(()=>evaluate("document.querySelector('.district58 h4')?.textContent==='Salt Lake'"),'district selection');
  await press('[data-cmd=preview61-3]',true);
  await until(()=>evaluate("document.querySelector('[data-cmd=preview61-3]')?.getAttribute('aria-pressed')==='true'"),'touch a destination pin');
  await frame45('PLAN61');
  await press('[data-cmd=preview61-0]',true);
  await until(()=>evaluate("document.querySelector('.next61 b')?.textContent.includes('Chai')"),'preview a different stop');
  await press('[data-cmd=explore58]',true);
  await until(()=>evaluate("mode==='drive'&&g?.roam?.i===1&&document.querySelector('#world').dataset.renderer==='webgl2'"),'Salt Lake free roam',45000);
  await key('rawKeyDown','KeyW','w',87);
  await until(()=>evaluate('g.roam.z<72&&g.v>5'),'free roam movement',40000);
  await key('keyUp','KeyW','w',87);
  await frame45('ROAM58');
  await press('#nav58',true);
  await until(()=>evaluate("panel==='choose58'&&modal.open"),'map chooser');
  await press('[data-cmd=stop58-1]',true);
  await until(()=>evaluate("mode==='drive'&&g.roam.goal===1"),'pump navigation');
  await press('#race [data-cmd=pause]',true);
  await until(()=>evaluate("panel==='pause'&&modal.open"),'pause free roam');
  await press('#modal [data-cmd=home45]',true);
  await until(()=>evaluate("mode==='home'&&!modal.open&&!document.querySelector('#welcome').hidden"),'leave free roam');
  await until(()=>evaluate("!document.querySelector('#continue61')?.hidden&&document.querySelector('#continue61')?.textContent.includes('Petrol pump')"),'saved destination shortcut');
  const previous=await evaluate("storage.get('district58')[1].km");
  await press('#continue61',true);
  await until(()=>evaluate("mode==='drive'&&g?.roam?.i===1&&g.roam.goal===1"),'one tap resume',45000);
  assert.ok(await evaluate('g.roam.km')>=previous,'resume lost mileage');
  console.log('PASS V61 map pin preview, direct routing, resume at saved stop and restored distance');
  console.log('PASS V60 workshop, crew, weekly events, real WebGL district, mobile map target and save on exit');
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
