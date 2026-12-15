// Run with node radio-test.cjs [path/to/public]. No network, no browser, no dependencies.
// These are the game's real synthesized PCM buffers. A virtual clock models the
// Web Audio graph for scheduling, gain, looping, context pause and source cleanup.
// Local files go through a test media-element adapter. No codecs are checked.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2]||path.resolve('.');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const raw=read('music.js');
const music=process.env.TEST_TAIL_FIX?raw.replace('if (k===size) k=0;','if (k===size) break;'):raw;
const source=music+'\n;\n'+read('radio.js');
const sig=b=>crypto.createHash('sha256').update(b).digest('hex').slice(0,10);
const rate=24000;
console.log('Using',root,'source',sig(source));
class UI{
  constructor(opts={}){this.children=[];this.elements=new Map;this.handlers={};this.dataset={};this.attrs={};this.isConnected=true;this.classList={toggle:(k,v)=>this.attrs[k]=!!v};Object.assign(this,opts)}
  querySelector(k){if(!this.elements.has(k))this.elements.set(k,new UI);return this.elements.get(k)}
  querySelectorAll(k){if(k==='[data-fm-track]')return this.children.concat(this.querySelector('.fm-files').children);throw Error(k)}
  append(it){this.children.push(it)}
  replaceChildren(){this.children=[]}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,f){this.handlers[k]=f}
  emit(k,t=this){assert(this.handlers[k]);this.handlers[k]({target:t,stopPropagation(){}})}
  closest(k){return this.tag===k?this:null}
}
class GainParam{
  constructor(){this.value=1}
  setValueAtTime(v){this.value=v}
  setTargetAtTime(v){this.value=v} // settled target, not the transient envelope
  cancelScheduledValues(){}
  linearRampToValueAtTime(v){this.value=v}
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
function build({supported=true,wire=true,vol}={}){
 const doc=new UI,inputs=new UI,tasks=new Map,ctxs=[],elements=[],urls=new Map,nav=[new UI,new UI],store=new Map;
 const document={getElementById:id=>doc.querySelector(id),querySelectorAll:()=>nav,createElement:tag=>new UI({tag})};
 const localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)??null};
 if(vol!==undefined)localStorage.setItem('blr-fm-volume',String(vol));
 let tick=0,wall=0,counter=0,html='',deck;
 const queue=(fn,ms)=>{tasks.set(++tick,{fn,at:wall+ms});return tick};
 const cancel=id=>tasks.delete(id);
 const URL={createObjectURL(file){const url='blob:fake:'+ ++counter;urls.set(url,file);return url},revokeObjectURL(u){assert.ok(urls.delete(u))}};
 class Ctx{
  constructor(){ctxs.push(this);this.currentTime=0;this.state='suspended';this.tracks=[];this.destination={};this.media=[];if(!wire)this.createMediaElementSource=undefined}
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
 const a=new Function('window','document','Audio','URL','localStorage','sheet','setTimeout','clearTimeout',source+'\n;return {radioSheet,radioNext,nowPlaying}')(window,document,Player,URL,localStorage,sheet,queue,cancel);
 a.radioSheet();
 const el=k=>deck.querySelector(k);
 function advance(ms){
  const limit=wall+ms;
  function inc(dest){const sec=(dest-wall)/1000;for(const c of ctxs)c.forward(sec);for(const e of elements)if(!e.paused)e.currentTime+=sec;wall=dest}
  while(tasks.size){const [id,task]=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0];if(task.at>limit)break;tasks.delete(id);inc(task.at);task.fn()}
  inc(limit)
 }
 const click=fm=>deck.emit('click',new UI({tag:'button',dataset:{fm}}));
 const select=i=>deck.emit('click',deck.querySelectorAll('[data-fm-track]')[i]);
 const files=(...items)=>{const input=el('input[type="file"]');input.files=items;input.emit('change')};
 const level=v=>{const input=el('input[type="range"]');input.value=String(v);input.emit('input')};
 const state=()=>el('.fm-status').textContent;
 const hide=p=>window.handlers.pagehide({persisted:p});
 const installed=()=>({ctx:ctxs[0],audio:elements[0]});
 return {...a,click,select,files,level,advance,el,state,hide,installed,doc,ctxs,elements,urls,nav,store,tasks,get deck(){return deck},get html(){return html}};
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
 const app=build(),titles=['Silk Board Sunset','Ulsoor After Dark','Runway 09','ಮಳೆ ಹನಿ · Male Hani'],signatures=new Set;
 assert.equal(app.state(),'Ready');assert.equal(app.nowPlaying(),'');assert.equal(app.ctxs.length,0);
 for(let i=0;i<4;i++){
  const title=titles[i],start=performance.now();
  if(i===0)app.select(0);else if(i===1)app.click('next');else app.radioNext();
  const initMs=performance.now()-start,ctx=app.installed().ctx;
  assert.equal(app.state(),'On air');assert.equal(app.nowPlaying(),title);assert.equal(app.doc.querySelector('onAir').textContent,title);
  assert.equal(app.deck.children[i].attrs['aria-pressed'],'true');assert(app.nav.every(b=>b.attrs.playing));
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
  app.select(i);assert.equal(app.state(),'Paused');const position=main.idx(ctx.currentTime);app.advance(9000);app.radioNext();assert.equal(app.nowPlaying(),title);assert.equal(main.idx(ctx.currentTime),position);
 }
 assert.equal(signatures.size,4);assert.equal(app.ctxs.length,1);
 app.click('next');assert.equal(app.nowPlaying(),titles[0]);app.click('prev');assert.equal(app.nowPlaying(),titles[3]);app.select(1);assert.equal(app.nowPlaying(),titles[1]);app.advance(4500);assert.equal(app.ctxs[0].active().length,1);
 app.deck.emit('click',new UI({tag:'a'}));assert.equal(app.state(),'Paused');app.click('play');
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
 audio.error={code:3};audio.emit('error');assert.equal(app.state(),'Paused');assert.match(app.el('.fm-error').textContent,/Choose another/);app.select(2);assert.equal(app.urls.size,0);assert.equal(app.nowPlaying(),titles[2]);
 app.click('clear');app.files({name:'refused.flac',type:'audio/flac',reject:true});await Promise.resolve();assert.equal(app.state(),'Paused');assert.match(app.el('.fm-error').textContent,/Tap Play/);app.click('clear');
 app.files({name:'refused.flac',type:'audio/flac',reject:true});app.select(0);await Promise.resolve();assert.equal(app.nowPlaying(),titles[0]);
 app.hide(true);assert.equal(ctx.state,'suspended');app.click('play');app.hide(false);assert.equal(ctx.state,'closed');assert.equal(app.urls.size,0);assert.equal(app.tasks.size,0);
 const fallback=build({supported:false,vol:31});fallback.click('play');assert.match(fallback.el('.fm-error').textContent,/unavailable/);fallback.files(f1);assert.equal(fallback.nowPlaying(),'Drive 1');assert.equal(fallback.elements[0].volume,.31);fallback.level(40);assert.equal(fallback.elements[0].volume,.4);fallback.hide(false);assert.equal(fallback.urls.size,0);
 const throttled=build({vol:0});throttled.select(2);
 const cc=throttled.installed().ctx,opening=cc.tracks[0];assert.equal(throttled.state(),'Muted');
 // Delayed JS on a busy mobile device. The pickup loops on the audio clock.
 cc.forward(8.714);throttled.click('mute');assert(cc.rms()>.005);throttled.advance(12000);
 const body=cc.tracks[1];assert.equal(body.open,opening.until);assert.equal(body.offset,opening.buffer.duration);
 assert.ok(body.open>=8.714+.08);const bars=(body.open-opening.open)/opening.buffer.duration;
 assert.ok(Math.abs(Math.round(bars)-bars)<1e-8&&bars>=4);
 assert.equal(cc.active().length,1);throttled.hide(false);
 console.log('PASS real PCM signal, loop timing and continuity, radio controls/volume, rapid station switching, local-file playlist, errors, fallback and cleanup');
})().catch(e=>{console.error(e);process.exitCode=1})
