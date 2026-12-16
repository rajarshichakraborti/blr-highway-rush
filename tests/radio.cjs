// Run with node tests/radio.cjs [path/to/public]. No network, no browser, no dependencies.
// These are the game's real synthesized PCM buffers. A virtual clock models the
// Web Audio graph for scheduling, gain, looping, context pause and source cleanup.
// Local files go through a test media-element adapter. No codecs are checked.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2]||path.resolve('.');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const raw=read('music.js');
const music=process.env.TEST_TAIL_FIX?raw.replace('if (k===size) k=0;','if (k===size) break;'):raw;
const source=read('bengaluru-lofi.js')+'\n;\n'+music+'\n;\n'+read('radio.js');
const sig=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,10);
const rate=24000;
const studio=['Hooghly After Hours','NICE Night Run','Airport Express'];
const settle=()=>new Promise(done=>setImmediate(done));
console.log('Using',root,'source',sig(source));
class UI{
  constructor(opts={}){this.children=[];this.elements=new Map;this.handlers={};this.dataset={};this.attrs={};this.isConnected=true;this.classList={toggle:(k,v)=>this.attrs[k]=!!v};Object.assign(this,opts)}
  querySelector(k){if(!this.elements.has(k))this.elements.set(k,new UI);return this.elements.get(k)}
  querySelectorAll(k){if(k==='[data-fm-track]')return this.children.concat(this.querySelector('.fm-files').children);throw Error(k)}
  append(it){this.children.push(it)}
  replaceChildren(){this.children=[]}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,f){this.handlers[k]=f}
  emit(k,t=this,extras={}){assert(this.handlers[k]);this.handlers[k]({target:t,preventDefault(){},stopPropagation(){},...extras})}
  closest(k){return this.tag===k||(k==='[data-fm]'&&this.dataset.fm)?this:null}
}
class GainParam{
  constructor(){this.value=1}
  setValueAtTime(v){this.value=v}
  setTargetAtTime(v){this.value=v} // settled target, not the transient envelope
  cancelScheduledValues(){}
  linearRampToValueAtTime(v,end){this.value=v;this.rampEnd=end}
}
class Link{
  connect(to){this.to=to}
  disconnect(){this.to=null}
  gainTo(out){let v=1,ptr=this;while(ptr&&ptr!==out){if(ptr.gain)v*=ptr.gain.value;ptr=ptr.to}return ptr?v:0}
}
class BufferData{
  constructor(n,len,r){this.numberOfChannels=n;this.length=len;this.sampleRate=r;this.duration=len/r;this.channels=Array.from({length:n},()=>new Float32Array(len))}
  getChannelData(i){return this.channels[i]}
}
class Clip extends Link {
  constructor(c){super();this.c=c;this.until=Infinity}
  start(when,off=0){assert.ok(when>=this.c.currentTime);this.open=when;this.offset=off;this.c.tracks.push(this)}
  stop(t){this.until=t}
  active(t){return this.open<=t&&this.until>t}
  idx(t){return Math.round((t-this.open+this.offset)*this.buffer.sampleRate)%this.buffer.length}
}
function build({supported=true,wire=true,vol,store=new Map,offline=false}={}){
 const requests=[];
 // Read only local masters. Test their identity, isolation and scheduling.
 // The decoder below is a test double, not an MP3 codec.
 async function fetch(file){
  requests.push(file);
  if(offline)return {ok:false};
  const bytes=fs.readFileSync(path.join(root,file));
  return {ok:true,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length)}
 }
 const doc=new UI,tasks=new Map,ctxs=[],elements=[],urls=new Map,nav=[new UI,new UI];
 const document={getElementById:id=>doc.querySelector(id),querySelectorAll:()=>nav,createElement:tag=>new UI({tag})};
 const localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k)};
 if(vol!==undefined)localStorage.setItem('blr-fm-volume',String(vol));
 let tick=0,wall=0,counter=0,html='',deck;
 const queue=(fn,ms)=>{tasks.set(++tick,{fn,at:wall+ms});return tick};
 const cancel=id=>tasks.delete(id);
 class URL extends globalThis.URL {
  static createObjectURL(file){const url='blob:fake:'+ ++counter;urls.set(url,file);return url}
  static revokeObjectURL(u){assert.ok(urls.delete(u))}
 }
 class Ctx{
  constructor(){ctxs.push(this);this.currentTime=0;this.state='suspended';this.tracks=[];this.destination={};this.media=[];if(!wire)this.createMediaElementSource=undefined}
  async decodeAudioData(data){
   const bytes=Buffer.from(data);
   if(bytes.length<500000||bytes.toString('ascii',0,3)!=='ID3')throw Error('Invalid studio audio');
   const buffer=new BufferData(2,rate*48,rate);
   buffer.signature=sig(bytes);
   for(let i=0;i<2;i++)buffer.channels[i].fill(.16);
   return buffer
  }
  createBufferSource(){return new Clip(this)}
  createBuffer(ch,len,r){return new BufferData(ch,len,r)}
  createGain(){return Object.assign(new Link,{gain:new GainParam()})}
  createMediaElementSource(a){assert.ok(!this.media.find(m=>m.audio===a));const link=Object.assign(new Link,{audio:a});this.media.push(link);return link}
  async resume(){this.state='running'}
  async suspend(){this.state='suspended'}
  async close(){this.state='closed'}
  forward(sec){
   if(this.state!=='running')return;
   this.currentTime+=sec;
   for(const s of this.tracks)if(s.until<=this.currentTime&&!s.done){s.done=true;s.onended?.()}
  }
  active(){return this.tracks.filter(s=>s.active(this.currentTime)&&s.gainTo(this.destination))}
  rms(n=.12){ // signal near the current audio clock position
   if(this.state!=='running')return 0;
   const len=Math.floor(n*rate);let power=0;
   for(const clip of this.active()){
    const idx=clip.idx(this.currentTime),ch=clip.buffer.getChannelData(0),level=clip.gainTo(this.destination);
    for(let i=0;i<len;i++)power+=(level*ch[(i+idx)%ch.length])**2;
   }
   return Math.sqrt(power/len)
  }
 }
 class Player extends UI{
  constructor(){super();elements.push(this);this.volume=1;this.load()}
  load(){this.readyState=0;this.ended=false;this.currentTime=0;this.error=null;this.paused=true}
  removeAttribute(k){delete this[k]}
  pause(){this.paused=true}
  play(){const song=urls.get(this.src);assert.ok(song);if(song.reject)return Promise.reject(Object.assign(Error('no autoplay'),{name:'NotAllowedError'}));this.readyState=4;this.ended=false;this.paused=false;return Promise.resolve()}
  complete(){this.ended=true;this.emit('ended')}
 }
 const window=new UI({AudioContext:supported?Ctx:undefined});
 const sheet=(title,txt)=>{assert.equal(title,'Highway radio');html=txt;if(deck)deck.isConnected=false;deck=new UI;doc.elements.set('fmDeck',deck);
 for(const [,id] of txt.matchAll(/data-fm-track="(\d+)"/g))deck.append(new UI({tag:'button',dataset:{fmTrack:id}}))};
 const a=new Function('fetch','window','document','Audio','URL','localStorage','sheet','setTimeout','clearTimeout',source+'\n;return {radioSheet,radioNext,nowPlaying,drive:rushRadio.drive,control:rushRadio.control,duck:rushRadio.duck,sting:rushRadio.stinger}')(fetch,window,document,Player,URL,localStorage,sheet,queue,cancel);
 a.radioSheet();
 const el=k=>deck.querySelector(k);
 function advance(ms){
  const limit=wall+ms;
  function inc(dest){const sec=(dest-wall)/1000;for(const c of ctxs)c.forward(sec);for(const e of elements)if(!e.paused)e.currentTime+=sec;wall=dest}
  while(tasks.size){const [id,task]=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(task.at>limit)break;tasks.delete(id);inc(task.at);task.fn()}
  inc(limit)
 }
 const click=fm=>deck.emit('click',new UI({tag:'button',dataset:{fm}}));
 const dash=doc.querySelector('fmDash');
 function tap(fm,pointerType='mouse',legacyClick=false){
  const b=new UI({tag:'button',dataset:{fm}});
  const event={pointerType,detail:1,button:0};
  dash.emit('pointerdown',b,event);dash.emit('click',b,legacyClick?{detail:1}:event);
 }
 const save=url=>{el('.fm-url').value=url;el('.fm-save').emit('submit')};
 const external=service=>deck.emit('click',new UI({tag:'a',dataset:{service}}));
 const select=i=>deck.emit('click',deck.querySelectorAll('[data-fm-track]')[i]);
 const files=(...items)=>{const input=el('input[type="file"]');input.files=items;input.emit('change')};
 const level=v=>{const input=el('input[type="range"]');input.value=String(v);input.emit('input')};
 const state=()=>el('.fm-status').textContent;
 const hide=p=>window.handlers.pagehide({persisted:p});
 const installed=()=>({ctx:ctxs[0],audio:elements[0]});
 return {...a,requests,click,select,dash,tap,save,external,files,level,advance,el,state,hide,installed,doc,ctxs,elements,urls,nav,store,tasks,get deck(){return deck},get html(){return html}};
}
function measure(buffer,name){
 assert.equal(buffer.numberOfChannels,2);assert.equal(buffer.sampleRate,rate);
 let peak=0,min=Infinity,sum=0,diff=0,seam=0,mean=0;
 const [a,b]=buffer.channels;
 for(let j=0;j<a.length;j+=rate/4){
  let win=0;const n=Math.min(rate/4,a.length-j);
  for(let i=j;i<j+n;i++){const l=a[i],r=b[i];peak=Math.max(peak,Math.abs(l),Math.abs(r));diff+=(l-r)**2;mean+=l+r;win+=l*l+r*r}
  sum+=win;if(n>rate*.2)min=Math.min(min,Math.sqrt(win/(n*2)))
 }
 const rms=Math.sqrt(sum/(a.length*2));seam=Math.max(Math.abs(a[0]-a.at(-1)),Math.abs(b[0]-b.at(-1)));
 const stereo=Math.sqrt(diff/a.length),dc=Math.abs(mean/(a.length*2));
 assert(rms>.045&&rms<.65&&min>.001&&stereo>.001&&dc<.03&&peak<1&&seam<.012,JSON.stringify({name,peak,rms,min,stereo,dc,seam}));
 console.log(name,{s:+buffer.duration.toFixed(3),rms:+rms.toFixed(4),min250ms:+min.toFixed(4),peak:+peak.toFixed(4),stereo:+stereo.toFixed(4),edge:+seam.toFixed(6),hash:sig(a)});
 return sig(a)
}
(async()=>{
 const app=build({vol:56}),titles=['ಮಲ್ಲಿಗೆ · Mallige','Filter Coffee','ಮಳೆ ಹನಿ · Male Hani','Silk Board Sunset','Ulsoor After Dark','Runway 09','Dhol on 100 Feet','Indiranagar 2 AM'],signatures=new Set;
 assert.equal(app.state(),'Ready');assert.equal(app.nowPlaying(),'');assert.equal(app.ctxs.length,0);
 assert.equal(app.deck.children.length,titles.length+studio.length);
 app.click('order-repeat'); // isolate the PCM and loop checks before testing automatic changes
 for(let i=0;i<titles.length;i++){
  const title=titles[i],start=performance.now();
  if(i===0)app.select(studio.length);else if(i===1)app.click('next');else app.radioNext();
  const initMs=performance.now()-start,ctx=app.installed().ctx;
  assert.equal(app.state(),'On air');assert.equal(app.nowPlaying(),title);assert.equal(app.doc.querySelector('onAir').textContent,title);
  assert.equal(app.deck.children[studio.length+i].attrs['aria-pressed'],'true');assert(app.nav.every(b=>b.attrs.playing));
  const intro=ctx.tracks.at(-1);assert(intro.loop);assert.equal(app.tasks.size,1);
  app.advance(17);assert(ctx.rms()>.01);
  app.click('play');const paused=ctx.currentTime;
  assert.equal(app.state(),'Paused');assert.equal(app.nowPlaying(),'');assert.equal(ctx.rms(),0);
  app.advance(30000);assert.equal(ctx.currentTime,paused);assert.equal(app.tasks.size,0);
  const main=ctx.tracks.at(-1);assert.notEqual(main,intro);assert(main.loop);assert.equal(main.offset,intro.buffer.duration);assert.equal(main.open,intro.until);
  assert.equal(main.buffer.length,16*intro.buffer.length);
  for(let j=0;j<2;j++){
   const prefix=main.buffer.getChannelData(j).subarray(0,intro.buffer.length),start=intro.buffer.getChannelData(j);
   let maxDiff=0,changed=0;
   for(let k=0;k<prefix.length;k++){maxDiff=Math.max(maxDiff,Math.abs(prefix[k]-start[k])); if(prefix[k]!==start[k])changed++}
   if(maxDiff>0)console.log('intro/main differences',i,j,changed,maxDiff);
   assert.equal(prefix.at(-1),start.at(-1));assert.equal(maxDiff,0,"opening pickup altered by a wrapped drum tail");
  }
  app.click('play');assert.equal(ctx.currentTime,paused);assert(ctx.rms()>.01);app.advance(3400);assert.equal(ctx.active().length,1);assert.equal(ctx.active()[0],main);assert(intro.done);
  signatures.add(measure(main.buffer,title));console.log('pickup ms',Math.round(initMs));
  const idx=main.idx(ctx.currentTime);app.advance(main.buffer.duration*1000);assert.equal(main.idx(ctx.currentTime),idx);
  const rms=ctx.rms();assert(rms>.02);app.click('mute');assert.equal(ctx.rms(),0);assert.equal(app.state(),'Muted');app.click('mute');assert.equal(ctx.rms(),rms);
  app.level(28);assert(Math.abs(ctx.rms()-.5*rms)<.00001);assert.equal(app.store.get('blr-fm-volume'),'28');app.level(56);
  app.radioSheet();assert.equal(app.nowPlaying(),title);assert.equal(ctx.active().length,1);
  app.select(studio.length+i);assert.equal(app.state(),'Paused');const position=main.idx(ctx.currentTime);app.advance(9000);app.radioNext();assert.equal(app.nowPlaying(),title);assert.equal(main.idx(ctx.currentTime),position);
 }
 assert.equal(signatures.size,titles.length);assert.equal(app.ctxs.length,1);
 for(const title of studio){
   app.click('next');assert.equal(app.nowPlaying(),title);
   await settle();app.advance(350);
   const sources=app.ctxs[0].active();
   assert.equal(sources.length,1);assert.ok(sources[0].loop);
   const expected='audio/'+title.toLowerCase().replaceAll(' ','-')+'.mp3';
   assert.equal(sources[0].buffer.signature,sig(fs.readFileSync(path.join(root,expected))));
   assert.equal(app.requests.filter(n=>n===expected).length,1)
 }
 app.click('next');assert.equal(app.nowPlaying(),titles[0]);app.click('prev');await settle();assert.equal(app.nowPlaying(),studio.at(-1));for(let i=0;i<studio.length;i++)app.click('prev');assert.equal(app.nowPlaying(),titles.at(-1));app.select(studio.length+1);assert.equal(app.nowPlaying(),titles[1]);app.advance(4500);assert.equal(app.ctxs[0].active().length,1);
 app.click('order-mix');
 app.external('sp');assert.equal(app.state(),'Game radio paused');assert.equal(app.nowPlaying(),'');app.click('play');
 assert.equal((app.html.match(/https:\/\/open.spotify.com\/track\//g)||[]).length,9);assert.equal((app.html.match(/https:\/\/music.youtube.com\/watch/g)||[]).length,9);
 assert.ok(app.html.includes("Espresso") && app.html.includes("2qSkIjg1o9h3YT9RAgYN75") && app.html.includes("eVli-tstM5E"));
 assert.ok(app.html.includes("With You") && app.html.includes("Sleepless") && app.html.includes("0xIuPDzJSnJywALez8dwKR") && app.html.includes("sdhsp6NaB-A"));
 app.files({name:'readme.txt',type:'text/plain'});assert(!app.el('.fm-error').hidden);assert.equal(app.nowPlaying(),titles[1]);
 const f1={name:'Drive 1.wav',type:'audio/wav'},f2={name:'After <dark>.m4a',type:''};
 app.files(f1,f2);const {audio,ctx}=app.installed();assert.equal(app.nowPlaying(),'Drive 1');assert.equal(app.urls.get(audio.src),f1);assert(!audio.paused);assert.equal(app.urls.size,1);assert.equal(ctx.media.length,1);assert.equal(ctx.media[0].gainTo(ctx.destination),.56);
 app.advance(2200);assert(!ctx.active().length);const head=audio.currentTime;app.click('play');app.advance(3100);assert.equal(head,audio.currentTime);assert.equal(app.state(),'Paused');app.click('play');app.advance(1200);assert(audio.currentTime>head);
 app.click('next');assert.equal(app.nowPlaying(),'After <dark>');assert.equal(app.urls.size,1);assert.equal(app.urls.get(audio.src),f2);assert.equal(app.el('.fm-files').children[1].querySelector('.fm-filename').textContent,'After <dark>');
 audio.complete();assert.equal(app.nowPlaying(),'Drive 1');app.click('prev');assert.equal(app.nowPlaying(),'After <dark>');app.click('clear');assert.equal(app.urls.size,0);assert(audio.paused);assert.equal(app.state(),'Ready');
 app.files(f1);app.advance(1234);audio.complete();assert.equal(audio.currentTime,0);assert(!audio.paused);app.files(f2);assert.equal(app.nowPlaying(),'Drive 1');
 audio.error={code:3};audio.emit('error');assert.equal(app.state(),'Paused');assert.match(app.el('.fm-error').textContent,/Choose another/);app.select(studio.length+2);assert.equal(app.urls.size,0);assert.equal(app.nowPlaying(),titles[2]);
 app.click('clear');app.files({name:'refused.flac',type:'audio/flac',reject:true});await Promise.resolve();assert.equal(app.state(),'Paused');assert.match(app.el('.fm-error').textContent,/Tap Play/);app.click('clear');
 app.files({name:'refused.flac',type:'audio/flac',reject:true});app.select(studio.length);await Promise.resolve();assert.equal(app.nowPlaying(),titles[0]);
 app.hide(true);assert.equal(ctx.state,'suspended');app.click('play');app.hide(false);assert.equal(ctx.state,'closed');assert.equal(app.urls.size,0);assert.equal(app.tasks.size,0);
 testQueue([...titles,...studio]);testShortcuts();testLocalQueue();await testSessions(titles);
 const offline=build({offline:true});offline.drive();await settle();offline.advance(3600);
 assert.equal(offline.nowPlaying(),studio[0]);assert.ok(offline.ctxs[0].rms()>.01);offline.hide(false);
 const fallback=build({supported:false,vol:31});fallback.click('play');assert.match(fallback.el('.fm-error').textContent,/unavailable/);fallback.files(f1);assert.equal(fallback.nowPlaying(),'Drive 1');assert.equal(fallback.elements[0].volume,.31);fallback.level(40);assert.equal(fallback.elements[0].volume,.4);fallback.hide(false);assert.equal(fallback.urls.size,0);
 const throttled=build({vol:0});throttled.select(studio.length+5);
 const cc=throttled.installed().ctx,opening=cc.tracks[0];assert.equal(throttled.state(),'Muted');
 // Delayed JS on a busy mobile device. The pickup loops on the audio clock.
 cc.forward(8.714);throttled.click('mute');assert(cc.rms()>.005);throttled.advance(12000);
 const body=cc.tracks[1];assert.equal(body.open,opening.until);assert.equal(body.offset,opening.buffer.duration);
 assert.ok(body.open>=8.714+.08);const bars=(body.open-opening.open)/opening.buffer.duration;
 assert.ok(Math.abs(Math.round(bars)-bars)<1e-8&&bars>=4);
 assert.equal(cc.active().length,1);throttled.hide(false);
 console.log('PASS three studio masters, offline fallback, eight stereo PCM tracks, seamless loops, volume, automatic rotation, pause and fade scheduling, shuffle, local files, dashboard, shortcut validation, external handoff, errors, fallback and cleanup');
})().catch(e=>{console.error(e);process.exitCode=1})

function testQueue(titles){
 const app=build({store:new Map([['blr-fm-pick','6']])}),dash=sel=>app.dash.querySelector(sel);
 assert.equal(app.el('[data-fm="order-mix"]').attrs['aria-pressed'],'true');
 assert.equal(app.nowPlaying(),'');
 app.drive();
 const ctx=app.installed().ctx;
 assert.equal(app.nowPlaying(),titles[0]);
 assert.equal(dash('.fm-caption b').textContent,titles[0]);
 assert.equal(dash('.fm-taps [data-fm="play"]').attrs['aria-label'],'Pause music');
 assert.equal(app.el('.fm-queue').textContent,'Up next · '+titles[1]);
 // Pause before the auto transition. A second drive should respect this.
 app.advance(10000);app.tap('play','touch');
 assert.equal(ctx.state,'suspended');
 app.drive();app.advance(80000);
 assert.equal(app.nowPlaying(),'');assert.ok(Math.abs(ctx.currentTime-10)<1e-6);
 assert.equal(app.tasks.size,0);
 app.tap('play');
 const old=ctx.active()[0];
 const msLeft=(old.open-old.offset+old.buffer.duration-ctx.currentTime)*1000;
 app.advance(msLeft-1100);assert.equal(app.nowPlaying(),titles[0]);
 app.advance(800);
 assert.equal(app.nowPlaying(),titles[1]);assert.equal(dash('.fm-caption b').textContent,titles[1]);
 const incoming=ctx.active()[0];
 assert.ok(incoming.open<old.until,'scheduled clips overlap during the crossfade');
 assert.ok(Math.abs(old.to.gain.rampEnd-incoming.to.gain.rampEnd)<.03);
 app.advance(1200);assert.ok(old.done);assert.equal(ctx.active().length,1);assert.ok(ctx.rms()>.01);
 // One physical touch should result in one skip. Switching before the
 // outgoing song's scheduled timer must not skip another song later.
 app.advance(25000);app.tap('next','touch',true);assert.equal(app.nowPlaying(),titles[2]);
 app.advance(15000);assert.equal(app.nowPlaying(),titles[2]);assert.equal(ctx.active().length,1);
 app.tap('prev');assert.equal(app.nowPlaying(),titles[1]);
 app.control('next');assert.equal(app.nowPlaying(),titles[2]);
 app.control('play');assert.equal(app.nowPlaying(),'');app.control('play');
 // The simulated audio clock can stop without a button press on mobile.
 ctx.suspend();app.advance(45000);assert.equal(app.nowPlaying(),titles[2]);
 ctx.resume();app.advance(52000);assert.equal(app.nowPlaying(),titles[3]);
 // Shuffle cycles once through every track and has a reversible history.
 app.click('order-shuffle');
 const rotation=[app.nowPlaying()];
 for(let i=1;i<titles.length;i++){app.control('next');rotation.push(app.nowPlaying())}
 assert.deepEqual(new Set(rotation),new Set(titles));
 app.control('next');assert.equal(app.nowPlaying(),rotation[0]);
 app.control('prev');assert.equal(app.nowPlaying(),rotation.at(-1));
 assert.equal(app.store.get('blr-fm-order'),'shuffle');
 app.hide(false);assert.equal(app.tasks.size,0);
 const restored=build({store:app.store});
 assert.equal(restored.el('[data-fm="order-shuffle"]').attrs['aria-pressed'],'true');
 restored.click('drive');restored.drive();assert.equal(restored.nowPlaying(),'');
 restored.hide(false);
}

function testLocalQueue(){
 const app=build();
 app.drive();
 const items=['A','B','C'].map(title=>({name:title+'.mp3',type:'audio/mpeg'}));
 app.files(...items);app.advance(70000);
 const {audio}=app.installed();
 assert.equal(app.nowPlaying(),'A');assert.equal(app.tasks.size,0);
 app.click('order-repeat');app.advance(5000);audio.complete();
 assert.equal(app.nowPlaying(),'A');assert.equal(audio.currentTime,0);
 app.click('order-shuffle');
 const rotation=[app.nowPlaying()];audio.complete();rotation.push(app.nowPlaying());audio.complete();rotation.push(app.nowPlaying());
 assert.deepEqual(new Set(rotation),new Set(['A','B','C']));
 audio.complete();assert.equal(app.nowPlaying(),'A');
 app.tap('play');audio.complete();assert.equal(app.nowPlaying(),'');
 app.tap('play');assert.equal(app.nowPlaying(),'A');
 app.click('order-mix');audio.complete();assert.equal(app.nowPlaying(),'B');
 app.click('clear');assert.equal(app.urls.size,0);assert.equal(app.nowPlaying(),'');
 app.hide(false);
}

function testShortcuts(){
 const app=build(),store=app.store;
 const sp='https://open.spotify.com/playlist/37i9dQZF1DWVylAeNMeLc5';
 const yt='https://music.youtube.com/playlist?list=OLAK5uy_nJv-hcca2t0yLqm-xUmeM5BqyABkmxiLI';
 const album='https://open.spotify.com/album/5ocQ8RmwkpQ2mUwYSgMMH9';
 app.click('stream');assert.equal(app.el('.fm-stream').hidden,false);
 app.save(sp.replace('/playlist/','/intl-in/playlist/')+'?si=discard#fragment');
 app.save(yt.replace('music.youtube.com/playlist?', 'www.youtube.com/watch?v=abc&')+'&si=discard');
 assert.equal(store.get('blr-fm-link-sp'),sp);assert.equal(store.get('blr-fm-link-yt'),yt);
 assert.equal(app.el('.fm-link-sp').querySelector('a').href,sp);
 assert.equal(app.el('.fm-link-yt').querySelector('a').href,yt);
 for(const invalid of ['', 'javascript:alert(1)',sp.replace('https:', 'http:'),sp.replace('.com/', '.com.example.com/'),
   sp.replace('open.spotify.com','user:password@open.spotify.com'),sp.replace('open.spotify.com','open.spotify.com:8765'),
   sp.slice(0,-1),sp.replace('/playlist/', '/track/'),yt.replace('music.youtube.com','music.youtube.com.example.com'),
   'https://music.youtube.com/playlist?list=%3Cfake%3E','https://music.youtube.com/watch?v=abc']){
   app.save(invalid);assert.equal(app.el('.fm-url').attrs['aria-invalid'],'true',invalid);
   assert.equal(store.get('blr-fm-link-sp'),sp);assert.equal(store.get('blr-fm-link-yt'),yt);
 }
 app.save(album);assert.equal(app.el('.fm-url').attrs['aria-invalid'],'false');
 assert.equal(store.get('blr-fm-link-sp'),album);
 const restored=build({store});
 assert.equal(restored.el(".fm-stream").hidden,false);
 assert.equal(restored.el('.fm-link-sp').querySelector('a').href,album);
 assert.equal(restored.el('.fm-link-yt').querySelector('a').href,yt);
 restored.drive();restored.external('yt');restored.advance(65000);
 assert.equal(restored.nowPlaying(),'');assert.equal(restored.tasks.size,0);
 assert.equal(restored.dash.querySelector('.fm-caption b').textContent,'YouTube Music');
 assert.equal(restored.dash.querySelector('.fm-taps').hidden,true);
 assert.equal(restored.dash.querySelector('.fm-back').hidden,false);
 restored.tap('play');assert.ok(restored.nowPlaying());assert.equal(restored.dash.querySelector('.fm-taps').hidden,false);
 restored.click('forget-sp');restored.click('forget-yt');
 assert.ok(!store.has('blr-fm-link-sp')&&!store.has('blr-fm-link-yt'));
 restored.hide(false);
 store.set('blr-fm-link-yt',sp);store.set('blr-fm-link-sp','javascript:alert(1)');
 const invalid=build({store});assert.ok(invalid.el('.fm-link-sp').hidden&&invalid.el('.fm-link-yt').hidden);
}

async function testSessions(titles){
 const app=build();app.drive();await settle();
 const lofi=[studio[0],...titles.slice(0,3)];
 const {ctx}=app.installed();
 assert.equal(app.nowPlaying(),lofi[0]);
 app.click('order-lofi');
 assert.equal(app.store.get('blr-fm-order'),'lofi');
 for(let i=0;i<lofi.length;i++){
   app.advance(3500);
   const previous=ctx.active()[0];
   app.drive();
   assert.equal(ctx.active()[0],previous,'a retry must preserve the current track');
   app.advance((previous.open-previous.offset+previous.buffer.duration-ctx.currentTime)*1000+250);
   await settle();assert.equal(app.nowPlaying(),lofi[(i+1)%lofi.length]);
 }
 app.advance(3400);
 const bed=ctx.active()[0].to.to;
 app.duck();
 assert.ok(Math.abs(bed.gain.rampEnd-ctx.currentTime-.82)<.001);
 const before=ctx.tracks.length;
 app.sting('stamp');app.sting('concert');
 assert.equal(ctx.tracks.length,before+2);
 const stamp=ctx.tracks[before],concert=ctx.tracks[before+1];
 assert.equal(stamp.until,ctx.currentTime);
 assert.ok(stamp.buffer.duration>1&&concert.buffer.duration>3);
 for(const c of [stamp,concert]){
  const pcm=c.buffer.getChannelData(0);
  assert.ok(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
  assert.ok(pcm.some(v=>Math.abs(v)>.1));
  assert.ok(Math.abs(pcm.at(-1))<.005);
 }
 app.click('mute');app.sting('stamp');assert.equal(ctx.tracks.length,before+2);
 app.click('mute');app.external('sp');app.sting('concert');assert.equal(ctx.tracks.length,before+2);
 app.hide(false);
 const old=build({store:new Map([['blr-fm-pick','4']])});old.drive();
 assert.equal(old.nowPlaying(),titles[6],'preserve station picked on v20');
 old.click('order-lofi');assert.equal(old.nowPlaying(),lofi[0]);
 old.select(studio.length+5);assert.equal(old.store.get('blr-fm-order'),'mix');
 old.hide(false);
 const muted=build({vol:0});muted.drive();assert.equal(muted.installed().ctx,undefined);
 console.log('PASS new lo-fi rotation, music behind retry, warning ducking, two stingers, mute, external app handoff and v20 selection migration');
}
