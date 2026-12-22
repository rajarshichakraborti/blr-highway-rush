/* bengaluru-lofi.js */
// BLR Radio studio sessions. Original scores in sixteenth notes.
// Each bar has a bass root followed by the four keyboard voices.
// Each phrase is a sequence of [start, MIDI note, held duration] triples.
'use strict';
const BengaluruSessions = (() => {
  const jasmine = {
    id:6,title:'ಮಲ್ಲಿಗೆ · Mallige',short:'Mallige',style:'Kannada lo-fi',bpm:78,
    // G pentatonic over moving major sevenths. The flute takes a breath
    // between lines and hands the middle eight bars to a plucked string.
    chords:[
      [31,54,59,62,69],[36,55,59,62,64],[40,55,59,62,66],[38,55,57,60,64],
      [31,54,59,62,69],[35,54,57,62,66],[36,55,59,62,64],[38,54,57,59,64],
      [40,55,59,62,66],[33,55,59,60,64],[36,55,59,62,64],[38,55,57,60,64],
      [31,54,59,62,69],[40,55,59,62,66],[36,55,59,62,64],[38,54,57,60,64]
    ],
    phrases:[
      [3,67,1,4,69,1.5,6,71,4.6,12,74,2.7],
      [0,71,3.3,4,69,1.3,6,67,6.2],
      [1,64,1.8,3,67,.9,4,69,2,7,71,3.4,11,69,.95,12,67,3],
      [0,64,3,4,62,4.7,13,64,.95,14,67,1.2],
      [0,69,1.6,2,71,2.8,5,74,3.4,9,71,2.3,12,69,2.7],
      [0,66,5,6,62,1.4,8,66,1.6,10,69,2.9],
      [2,67,2,5,71,2.6,8,74,4.6,14,71,1.5],
      [0,69,4,6,64,1.6,8,62,3.7],
      [0,64,4.2,5,67,2.4,8,71,2,10,74,2.7,14,71,1.75],
      [0,69,4.9,7,67,1,8,64,5.7],
      [0,67,3.2,4,69,1.9,6,71,3.7,10,74,1.8,12,76,3],
      [0,74,4.3,5,71,2.6,8,69,4.4],
      [1,67,1.2,3,69,1,4,71,4.7,10,74,2.5,13,76,2.5],
      [0,79,4,5,76,2.1,8,74,1.8,10,71,4.1],
      [1,69,2.2,4,67,5.5,10,64,2.7,14,67,1.2],
      [0,69,3.2,4,64,2.1,7,62,5.7]
    ]
  };
  const coffee = {
    id:7,title:'Filter Coffee',style:'Bengaluru lo-fi',bpm:86,
    // Slow jazz turnaround in D minor. Rhodes, bass and brushed backbeat.
    chords:[
      [38,53,57,60,64],[31,53,57,59,64],[36,52,55,59,62],[33,55,58,61,64],
      [38,53,57,60,64],[31,53,55,59,64],[36,52,55,59,62],[33,52,55,58,61],
      [34,53,57,60,62],[33,52,55,60,64],[31,53,57,58,62],[33,55,58,61,64],
      [38,53,57,60,64],[31,53,57,59,64],[36,52,55,59,62],[33,52,55,58,61]
    ],
    phrases:[
      [2,69,1.8,4,72,3.6,8,76,2.5,11,74,2,14,72,1.1],
      [0,71,4.9,7,69,1.2,9,67,4.6],
      [2,64,1,3,67,2.6,6,71,2.3,9,74,3.6],
      [0,73,5.6,8,70,1.6,10,69,2.3,14,64,1.5],
      [0,65,3.3,4,69,2.3,7,72,1,8,76,4.6],
      [0,74,3.2,4,71,2.8,8,67,4.2,14,69,1.4],
      [0,71,2.7,3,74,1,4,76,5,10,72,3.2],
      [0,70,4.8,6,69,1.75,8,64,2.3,11,61,1.3],
      [0,62,5.8,7,65,2.6,10,69,4.6],
      [1,67,2.4,4,64,4.6,11,67,1,12,69,3.3],
      [0,70,2.9,4,74,3.4,8,77,3.6,12,74,1.9],
      [0,76,3.6,4,73,2.7,7,70,2.3,10,69,2.4],
      [2,69,1.8,4,72,3.6,8,76,2.5,11,74,2,14,72,1.1],
      [0,71,3.6,4,69,2.3,8,67,3.4,13,65,1.1,14,64,1.2],
      [0,67,2.7,4,71,3,8,74,3.7,12,71,2.7],
      [0,70,3.3,4,69,2.5,7,64,3.2,11,61,2.5]
    ]
  };
  function arrangement(session,b,{voice,time,hit,lead,random}){
    const late=session===coffee;
    const chord=session.chords[b],root=chord[0],phrase=session.phrases[b];
    const breakBar=b===7||b===15, middle=b>=8&&b<12;
    const sparse=middle&&b<10;
    // Slightly late brushed snare, staggered upper keys, syncopated kicks.
    const onsets=sparse?[0,10]:late?[0,6,9,14]:[0,7,10,14];
    for(const s of onsets){
      if((breakBar&&s>9)||(s===14&&b%2===0))continue;
      hit('kick',time(s),s===0?.41:s===14?.22:.32,0,late?.92:1);
    }
    for(let s=0;s<16;s++){
      if(breakBar&&s>=11)break;
      if(s===4||s===12){
        hit('snare',time(s+.105),sparse?.106:.222,.06,late?.83:.9);
        hit('tilli',time(s+.114),late?.066:.105,-.21,.85);
      }
      if(!(s%2)||(!sparse&&(s===3||s===11||s===15))){
        const open=s===14&&b%4===2;
        hit(open?'open':'hat',time(s)+Math.floor(150*random()),
          open?.07:s%2?.026:s%4?.069:.04,s%4?.26:-.27,.73+random()*.09);
      }
      if(!late&&!sparse&&(s===3||s===10||s===15))hit('dagga',time(s),s===10?.14:.086,-.14,.93);
    }
    if(b%4===0)hit('wash',time(0),.073,.22,.72);
    if(breakBar)hit('tom',time(10),.14,-.14,1.22);
    voice('bass',.1,root,late?4.32:6.2,.18);
    if(!sparse)voice('bass',late?5.16:7.18,root+7,1.6,.118);
    voice('bass',late?8.1:10.08,root+(b%4===2?12:0),breakBar?1.84:3.25,.159);
    if(late&&!breakBar)voice('bass',13.22,session.chords[(b+1)%16][0]-1,1.66,.107);
    for(let i=1;i<=4;i++){
      const pan=(i-2.5)*.23;
      voice('keys',.073*i,chord[i],late?5.9:8.6,late?.112:.115,pan);
      if(!breakBar)voice('keys',(late?7.19:9.27)+(4-i)*.054,chord[i],late?3.4:4.7,.071,pan+.055);
      if(i===1||i===4)voice('pad',0,chord[i],breakBar?10.7:14.62,.037,-pan);
    }
    for(let i=0;i<phrase.length;i+=3){
      const s=phrase[i],pitch=phrase[i+1],len=phrase[i+2];
      if(late){
        // The sax takes the second line and the bridge, then returns to keys.
        const sax=middle||(b&3)===1;
        voice(sax?'sax':'keys',s,pitch,len,sax?.184:.217,sax?.066:-.12);
        if(!sax&&len>=3.4)voice('pluck',s+.045,pitch+12,1.3,.071,.29);
      }else{
        const pluck=b>=4&&b<12;
        const slide=i?Math.max(-2.7,Math.min(2.65,phrase[i-2]-pitch)):-1.6;
        lead(pitch,time(s),len,(pluck?.23:.159)*(len<1.5?.82:1),pluck?-.14:.058,slide,pluck);
        if(!pluck&&len>3.6)voice('keys',s+1.7,pitch-12,3.1,.082,-.36);
      }
    }
  }
  // One-shots play into the radio master. A short guitar pickup at the
  // concert gate and three electric piano notes for a first-time stamp.
  function reward(ac,bus,concert){
    const sr=24000,length=Math.round((concert?3.22:1.1)*sr);
    const buf=ac.createBuffer(2,length,sr);
    const left=buf.getChannelData(0),right=buf.getChannelData(1);
    const wave=Math.sin,tau=Math.PI*2;
    const phrase=concert?
      [[0,50],[.012,57],[.04,66],[.22,69],[.37,71],[.54,74],[.87,71],[1.08,69],[1.26,66],[1.54,69],[1.82,50],[1.835,57],[1.86,66],[1.877,74]]:
      [[0,71],[.116,74],[.242,78]];
    for(const [when,note] of phrase){
      const start=Math.round(when*sr),freq=440*2**((note-69)/12);
      let phase=0,level=concert?.193:.178;
      const decay=Math.exp(-(concert?3.7:5.65)/sr);
      for(let i=start;i<length&&level>.00025;i++){
        const t=(i-start)/sr;
        phase+=tau*freq/sr*(1+(concert?.006*wave(33*t)-.018*Math.max(0,1-18*t):0));
        const tone=wave(phase)+.29*wave(2.005*phase)+.155*wave(3.002*phase);
        const y=level*Math.min(1,t*350)*(concert?Math.tanh(tone*1.7):tone);
        left[i]+=y;right[i]+=y;
        if(i+4681<length)left[i+4681]+=.19*y;
        if(i+6997<length)right[i+6997]+=.16*y;
        level*=decay;
      }
    }
    if(concert){
      // Two banks of band-limited noise plus a distant rising whistle.
      let seed=72013;
      for(const data of [left,right]){
        let low=0,high=0,phase=0;
        for(let i=0;i<length;i++){
          const t=i/sr;
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const n=seed/2147483648-1;
          low+=.061*(n-low);high+=.375*(n-high);
          phase+=tau*(780+260*wave(t*2.52)+51*wave(t*19))/sr;
          const crowd=(high-low)*.238+.036*wave(phase)*Math.max(0,1-Math.abs(t-.67)*3.2);
          data[i]+=crowd*Math.min(1,3*t,(length-i)/31000)*(.8+.14*wave(t*11)+.055*wave(t*48));
        }
      }
    }
    for(const data of [left,right])for(let i=0;i<length;i++)data[i]=Math.tanh(data[i]*1.27)*Math.min(1,(length-i)/1200);
    const clip=ac.createBufferSource();
    clip.buffer=buf;clip.connect(bus);
    clip.onended=()=>clip.disconnect();
    clip.start(ac.currentTime);
    return clip;
  }
  return {sessions:[jasmine,coffee],arrangement,reward};
})();

;
/* radio.js */
// The in-game stations are original compositions. Song links are independent
// external players. Device tracks live only in this page's memory.
'use strict';
const rushRadio = (() => {
  // Keep the stable IDs used in v20 saves even when the listening order changes.
  const catalogue = [
    {title:'Silk Board Sunset', style:'Psychedelic disco', bpm:116},
    {title:'Ulsoor After Dark', style:'Midnight sax', bpm:82},
    {title:'Runway 09', style:'Synthwave', bpm:136},
    {title:'ಮಳೆ ಹನಿ · Male Hani', short:'Male Hani', style:'Kannada lo-fi', bpm:76},
    {title:'Dhol on 100 Feet', style:'Punjabi pop', bpm:100},
    {title:'Indiranagar 2 AM', style:'Deep house', bpm:124}
  ].map((song,id)=>({...song,id}));
  const sessions=typeof BengaluruSessions!=='undefined'?BengaluruSessions.sessions:[];
  const studio=[
    {id:9,title:'Hooghly After Hours',style:'Kolkata jazz lo-fi',bpm:86,file:'hooghly-after-hours.mp3',backup:7},
    {id:8,title:'NICE Night Run',style:'Deep house',bpm:122,file:'nice-night-run.mp3',backup:5},
    {id:10,title:'Airport Express',style:'Synthwave',bpm:132,file:'airport-express.mp3',backup:2}
  ];
  const stations=[...studio,...sessions,catalogue[3],...catalogue.filter(s=>s.id!==3)];
  const loFiIndexes=stations.flatMap((s,i)=>s.style.endsWith('lo-fi')?[i]:[]);
  const defaultStation=loFiIndexes[0];
  const songs = [
    ['Espresso','Sabrina Carpenter','2qSkIjg1o9h3YT9RAgYN75','eVli-tstM5E'],
    ['With You','AP Dhillon','0xIuPDzJSnJywALez8dwKR','mZQH8CPQ-wo'],
    ['Sleepless','AP Dhillon','6TJ8etbh8uFFLuVbLj25lz','sdhsp6NaB-A'],
    ['Dracula','Tame Impala','709ZIqPHyFOpx2QdjmeWAM','xnP7qKxwzjg'],
    ['Careless Whisper','George Michael','5DAeqwfoRbp5u6oUBtNYec','izGwDsrQ1eQ'],
    ['Neverender','Justice, Tame Impala','3aQ9MHkMeL7Yu7jpyF62xn','E7FU_mqhFGk'],
    ['Nightcall','Kavinsky','0U0ldCRmgCqhVvD6ksG63j','MV_3Dpw-BRY'],
    ['Blinding Lights','The Weeknd','0VjIjW4GlUZAMYd2vXMi3b','4NRXx6U8ABQ'],
    ['Everybody Wants to Rule the World','Tears for Fears','4RvWPyQ5RL0ao9LPZeSouE','aGCdLKXNF3w']
  ];
  const shapes = {
    play:'<path fill="currentColor" stroke="none" d="M6 3v18l15-9z"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    next:'<path fill="currentColor" stroke="none" d="M4 4v16l12-8zM17 4h3v16h-3z"/>',
    previous:'<path fill="currentColor" stroke="none" d="M20 4v16L8 12zM4 4h3v16H4z"/>',
    add:'<path d="M12 5v14M5 12h14"/>',
    music:'<path d="M9 17V6l11-3v11M9 10l11-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/>',
    sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    external:'<path d="M13 4h7v7m0-7L9 15M9 5H4v15h15v-5"/>'
  };
  const glyph = name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+shapes[name]+'</svg>';
  const byId = id=>document.getElementById(id);
  const controls = (key,label,g)=>'<button type="button" data-fm="'+key+'" aria-label="'+label+'" title="'+label+'">'+glyph(g)+'</button>';
  const q = (box, selector)=>box.querySelector(selector);
  let ctx, bus, bed, synth, audio, localSource, objectUrl, view, cue;
  let deviceTracks=[], selection=defaultStation, level=48, lastLevel=48, playing=false, ticket=0, problem='', loading=false;
  const studioBuffers=new Map();
  let playOnDrive=true,firstDrive=true;
  try {
    const pick=localStorage.getItem('blr-fm-pick');
    const index=stations.findIndex(s=>String(s.id)===pick);
    if(index>=0)selection=index;
    playOnDrive=localStorage.getItem('blr-fm-drive')!=='off';
    const saved = localStorage.getItem('blr-fm-volume');
    if(saved!==null && Number.isFinite(+saved))level=Math.min(100,Math.max(0,Math.round(+saved)));
  } catch {}
  const isLocal = ()=>selection>=stations.length;
  const current = ()=>isLocal()?deviceTracks[selection-stations.length]:stations[selection];
  const title = ()=>playing?current().title:'';
  // Prerendered masters avoid generating a whole song on the driving thread.
  function studioBuffer(song){
    if(!song?.file||!ctx)return Promise.resolve(null);
    if(studioBuffers.has(song.id))return studioBuffers.get(song.id);
    const req=fetch('audio/'+song.file,{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('Radio unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{studioBuffers.delete(song.id);return null});
    studioBuffers.set(song.id,req);return req
  }
  function makeStudio(buffer,fade){
    const levelNode=ctx.createGain(),source=ctx.createBufferSource(),when=ctx.currentTime+.04;
    source.buffer=buffer;source.loop=true;source.connect(levelNode);levelNode.connect(bed);
    levelNode.gain.setValueAtTime(fade?0:1,ctx.currentTime);
    if(fade)levelNode.gain.linearRampToValueAtTime(1,when+fade);
    source.start(when);
    source.onended=()=>{source.disconnect();levelNode.disconnect()};
    return {startedAt:when,duration:buffer.duration,stop(seconds=.10){
      const t=ctx.currentTime;levelNode.gain.cancelScheduledValues(t);levelNode.gain.setValueAtTime(levelNode.gain.value,t);levelNode.gain.linearRampToValueAtTime(0,t+seconds);
      try{source.stop(t+seconds+.02)}catch{}
    }}
  }
  function syncWelcome(){
    const el=byId('startRadioTrack'),b=byId('startRadioPlay');if(!el||!b)return;
    el.textContent=outside?outside+' · external':loading?'Loading '+current().title:current().title;
    b.innerHTML=glyph(playing?'pause':'play');b.setAttribute('aria-label',playing?'Pause music':'Play music');
    b.title=playing?'Pause music':'Play music';b.setAttribute('aria-pressed',String(playing));
  }
  // Use the audio clock, so an interrupted AudioContext or a pause never
  // consumes the next track. Buffer looping covers delayed JS on busy phones.
  const fadeTime=.95;
  let changeTimer, playOrder='mix', deckOrder=[], cursor=0, outside='';
  const orders={mix:'Auto mix',lofi:'Lo-fi',shuffle:'Shuffle',repeat:'Repeat one'};
  const dash=byId('fmDash');
  try{
    const pref=localStorage.getItem('blr-fm-order');
    if(Object.hasOwn(orders,pref))playOrder=pref;
    if(playOrder==='lofi'&&!loFiIndexes.includes(selection))selection=defaultStation;
  }catch{}
  function orderReset(){
    const base=isLocal()?stations.length:0,n=isLocal()?deviceTracks.length:stations.length;
    deckOrder=playOrder==='lofi'&&!isLocal()?loFiIndexes.slice():Array.from({length:n},(_,i)=>base+i);
    cursor=deckOrder.indexOf(selection);
    if(playOrder!=='shuffle')return;
    deckOrder.splice(cursor,1);
    for(let j=deckOrder.length-1;j>0;j--){
      const k=Math.floor(Math.random()*(j+1));
      [deckOrder[j],deckOrder[k]]=[deckOrder[k],deckOrder[j]];
    }
    deckOrder.unshift(selection);cursor=0;
  }
  function upcoming(direction=1){
    if(!deckOrder.length || deckOrder[cursor]!==selection)orderReset();
    return deckOrder[(cursor+direction+deckOrder.length)%deckOrder.length];
  }
  function planChange(){
    clearTimeout(changeTimer);
    if(!playing || !synth || isLocal() || playOrder==='repeat')return;
    const live=synth, request=ticket;
    const deadline=live.startedAt+live.duration-fadeTime;
    function tick(){
      if(request!==ticket||!playing||synth!==live||playOrder==='repeat')return;
      const wait=deadline-ctx.currentTime;
      if(wait>.01||ctx.state!=='running'){
        changeTimer=setTimeout(tick,Math.max(180,wait*1000));
      }else step(1,fadeTime);
    }
    changeTimer=setTimeout(tick,Math.max(0,(deadline-ctx.currentTime)*1000));
  }
  function changeOrder(order){
    if(!Object.hasOwn(orders,order)||playOrder===order)return;
    playOrder=order;
    try{localStorage.setItem('blr-fm-order',order)}catch{}
    if(order==='lofi'&&!loFiIndexes.includes(selection))return select(defaultStation);
    if(synth){
      // Repeat may have played for several cycles. Resume the queue at
      // the next musical boundary, never halfway through a repeated verse.
      const loops=Math.floor((ctx.currentTime-synth.startedAt)/synth.duration);
      if(loops>0)synth.startedAt+=loops*synth.duration;
    }
    orderReset();planChange();sync();
  }
  function control(key){
    if(key==='play'){
      if(playing)pauseMusic(true);
      else{if(!level)adjustVolume(lastLevel);start()}
    }else if(key==='mute')adjustVolume(level?0:lastLevel);
    else if(key==='next'||key==='prev')step(key==='next'?1:-1);
  }
  const bars='<span class="fm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
  function setupDash(){
    if(!dash)return;
    dash.innerHTML='<button type="button" class="fm-dial" data-cmd="radio">'+bars+
      '<span class="fm-caption"><small></small><b></b><span class="fm-short"></span></span></button>'+
      '<div class="fm-taps">'+controls('prev','Previous track','previous')+controls('play','Play music','play')+
      controls('next','Next track','next')+'</div>'+
      '<button class="fm-back" data-fm="play" hidden>'+glyph('play')+'BLR mix</button>';
    let tapped, tappedAt=0;
    dash.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-fm]');
      if(b&&e.pointerType==='touch'){
        e.preventDefault();e.stopPropagation();
        tapped=b;tappedAt=Date.now();
        control(b.dataset.fm);
      }
    });
    dash.addEventListener('click',e=>{
      const b=e.target.closest('[data-fm]');
      if(!b)return;
      e.stopPropagation();
      if(e.pointerType==='touch'||(!e.pointerType&&e.detail>0&&tapped===b&&Date.now()-tappedAt<750))return;
      control(b.dataset.fm);
    });
  }
  function syncDash(song){
    if(!dash)return;
    const shown=outside||song.title;
    const subtitle=outside?'External':problem?'Tap to retry':!playing?'BLR radio':!level?'Muted':isLocal()?'My songs':orders[playOrder];
    const dial=q(dash,'.fm-dial');
    dial.title='Highway radio · '+shown+' (R)';
    dial.setAttribute('aria-label',dial.title);
    q(dash,'.fm-caption b').textContent=shown;
    q(dash,'.fm-short').textContent=outside||song.short||shown;
    q(dash,'.fm-caption small').textContent=subtitle;
    dash.classList.toggle('fm-playing',playing&&level>0);
    q(dash,'.fm-taps').hidden=!!outside;
    q(dash,'.fm-back').hidden=!outside;
    const play=q(dash,'.fm-taps [data-fm="play"]');
    const action=playing?'Pause music':'Play music';
    play.setAttribute('aria-label',action);
    play.title=action+' (K)';
    play.innerHTML=glyph(playing?'pause':'play');
    for(const [key,letter] of [['prev','J'],['play','K'],['next','N']]){
      const b=q(dash,'.fm-taps [data-fm="'+key+'"]');
      b.setAttribute('aria-keyshortcuts',letter);
    }
    q(dash,'.fm-taps [data-fm="prev"]').title='Previous track (J)';
    q(dash,'.fm-taps [data-fm="next"]').title='Next track (N)';
  }
  // Store only canonical links locally. Accounts, credentials and the
  // external playback queue always stay with the listener's music app.
  function playlistLink(raw){
    try{
      const u=new URL(raw.trim());
      if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
      if(u.hostname==='open.spotify.com'){
        const m=u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(playlist|album)\/([a-zA-Z0-9]{22})\/?$/);
        if(m)return {key:'sp',kind:m[1],url:'https://open.spotify.com/'+m[1]+'/'+m[2]};
      }
      if(['music.youtube.com','www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)&&/^\/(?:playlist|watch)\/?$/.test(u.pathname)){
        const id=u.searchParams.get('list');
        if(/^[a-zA-Z0-9_-]{2,150}$/.test(id||''))return {key:'yt',kind:'playlist',url:'https://music.youtube.com/playlist?list='+id};
      }
    }catch{}
    return null;
  }
  const services={sp:'Spotify',yt:'YouTube Music'},shortcuts={};
  let loadedLinks=false;
  function loadLinks(){
   if(loadedLinks)return;loadedLinks=true;
   for(const key of Object.keys(services)){
    try{
      const link=playlistLink((typeof rushCloud!=='undefined'?rushCloud.storage.get('fmLink-'+key,''):localStorage.getItem('blr-fm-link-'+key))||'');
      if(link?.key===key)shortcuts[key]=link;
    }catch{}
  }
  }
  function shortcutRows(){
    for(const [key,name] of Object.entries(services)){
      const row=q(view,'.fm-link-'+key),link=shortcuts[key];
      row.hidden=!link;
      if(!link)continue;
      const a=q(row,'a');
      a.href=link.url;
      q(row,'a span').textContent='Open my '+name+' '+link.kind;
    }
  }
  function storeShortcut(){
    const input=q(view,'.fm-url'),notice=q(view,'.fm-feedback'),link=playlistLink(input.value);
    if(!link){
      notice.textContent='Paste a Spotify album or playlist link, or a YouTube Music playlist link.';
      input.setAttribute('aria-invalid','true');return;
    }
    input.setAttribute('aria-invalid','false');
    shortcuts[link.key]=link;
    let saved=false;
    try{
     if(typeof rushCloud!=='undefined'){const k='fmLink-'+link.key;rushCloud.storage.set(k,link.url);saved=rushCloud.storage.get(k,'')===link.url}
     else{localStorage.setItem('blr-fm-link-'+link.key,link.url);saved=true}
    }catch{}
    input.value='';
    notice.textContent=services[link.key]+(saved?' shortcut saved on this device.':' shortcut available until you close this page.');
    shortcutRows();
  }
  function forgetShortcut(key){
    delete shortcuts[key];
    try{if(typeof rushCloud!=='undefined')rushCloud.storage.set('fmLink-'+key,'');else localStorage.removeItem('blr-fm-link-'+key)}catch{}
    q(view,'.fm-feedback').textContent=services[key]+' shortcut removed.';
    shortcutRows();
  }
  function apps(){
    return '<div class="fm-section"><strong>My streaming apps</strong>'+glyph('external')+'</div>'+
      Object.entries(services).map(([key,name])=>'<div class="fm-link fm-link-'+key+'" hidden><a data-service="'+key+'" target="_blank" rel="noopener noreferrer"><span></span>'+glyph('external')+'</a><button type="button" data-fm="forget-'+key+'" aria-label="Remove '+name+' shortcut">Remove</button></div>').join('')+
      '<p class="fm-info">Use Share in Spotify or YouTube Music to copy a playlist link. Save one per app here.</p>'+
      '<form class="fm-save" novalidate><input class="fm-url" type="url" aria-label="Spotify or YouTube Music playlist link" aria-describedby="fmFeedback" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="2048" placeholder="Paste playlist link">'+
      '<button type="submit" data-fm="save">Save</button></form><div class="fm-feedback" id="fmFeedback" role="status"></div>'+
      '<p class="fm-info">Press play in your app and return to drive. Use the app to skip songs. Background play may require Premium.</p>'+
      '<div class="fm-song fm-album"><span><b>The Brownprint</b><small>AP Dhillon · Album</small></span>'+
      '<a data-service="sp" target="_blank" rel="noopener noreferrer" aria-label="Open The Brownprint on Spotify" href="https://open.spotify.com/album/5ocQ8RmwkpQ2mUwYSgMMH9">Spotify</a>'+
      '<a data-service="yt" target="_blank" rel="noopener noreferrer" aria-label="Open The Brownprint on YouTube Music" href="https://music.youtube.com/playlist?list=OLAK5uy_nJv-hcca2t0yLqm-xUmeM5BqyABkmxiLI">YT Music</a></div>';
  }
  function sync(){
    const song=current(), label=title();
    const badge=byId('onAir');
    if(badge)badge.textContent=label;
    for(const b of document.querySelectorAll('[data-cmd="radio"]')){
      b.classList.toggle('playing',playing);
      b.title=playing?'Radio · '+label:'Radio';
      b.setAttribute('aria-label',b.title);
    }
    syncDash(song);syncWelcome();
    if(!view?.isConnected)return;
    for(const key of Object.keys(orders))q(view,'[data-fm="order-'+key+'"]').setAttribute('aria-pressed',String(key===playOrder));
    const next=isLocal()?deviceTracks[upcoming()-stations.length]:stations[upcoming()];
    q(view,'.fm-queue').textContent=outside?'Use '+outside+' for playback. Press play here to switch back to the game.':
      playOrder==='repeat'||next===song?'Repeating this track':'Up next · '+next.title;
    view.classList.toggle('fm-playing',playing);
    q(view,'[data-fm="drive"]').setAttribute('aria-pressed',String(playOnDrive));
    q(view,'[data-fm="drive"] b').textContent=playOnDrive?'On':'Off';
    view.dataset.art=isLocal()?'local':String(song.id);
    q(view,'.fm-status').textContent=outside?'Game radio paused':loading?'Loading track':playing?(level?'On air':'Muted'):(synth||objectUrl?'Paused':'Ready');
    q(view,'.fm-title').textContent=song.title;
    q(view,'.fm-style').textContent=isLocal()?'On this device · '+(selection-stations.length+1)+' / '+deviceTracks.length:song.style+' · '+song.bpm+' BPM';
    const play=q(view,'[data-fm="play"]');
    play.innerHTML=glyph(playing?'pause':'play');
    play.title=playing?'Pause music':'Play music';
    play.setAttribute('aria-label',play.title);
    const mute=q(view,'[data-fm="mute"]');
    mute.innerHTML=glyph(level?'sound':'mute');
    mute.title=level?'Mute music':'Unmute music';
    mute.setAttribute('aria-label',mute.title);
    q(view,'input[type="range"]').value=level;
    q(view,'output').textContent=level+'%';
    const alert=q(view,'.fm-error');
    alert.textContent=problem;
    alert.hidden=!problem;
    for(const b of view.querySelectorAll('[data-fm-track]')){
      const selected=Number(b.dataset.fmTrack)===selection;
      b.setAttribute('aria-pressed',selected&&playing?'true':'false');
      b.classList.toggle('fm-chosen',selected);
      q(b,'.fm-action').innerHTML=glyph(selected&&playing?'pause':'play');
    }
  }
  function adjustVolume(value){
    if(value===0&&level)lastLevel=level;
    level=value;
    if(bus)bus.gain.setTargetAtTime(level/100,ctx.currentTime,.016);
    if(audio&&!localSource)audio.volume=level/100;
    try{localStorage.setItem('blr-fm-volume',String(level))}catch{}
    sync();
  }
  function pauseMusic(manual=false){
    if(manual)firstDrive=false;
    clearTimeout(changeTimer);
    ticket++;
    playing=false;loading=false;
    if(audio)audio.pause();
    if(ctx && ctx.state!=='closed')ctx.suspend().catch(()=>{});
    sync();
  }
  function unload(fade){
    clearTimeout(changeTimer);
    ticket++;
    playing=false;loading=false;
    if(synth){synth.stop(fade);synth=null}
    if(objectUrl){
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(objectUrl);
      objectUrl=null;
    }
  }
  function setup(){
    const Engine=window.AudioContext||window.webkitAudioContext;
    if(!ctx&&Engine){
      ctx=new Engine();
      bus=ctx.createGain();
      bus.gain.value=level/100;
      if(typeof ctx.createDynamicsCompressor==='function'){
        const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-13;limiter.knee.value=18;limiter.ratio.value=2.8;limiter.attack.value=.009;limiter.release.value=.24;
        bus.connect(limiter);limiter.connect(ctx.destination)
      }else bus.connect(ctx.destination);
      bed=ctx.createGain();
      bed.connect(bus);
    }
  }
  // The music bed has its own envelope so a warning never changes the
  // player's volume, silences the winning riff or starts paused audio.
  function duck(seconds=.82){
    if(!playing||!level||outside||!bed||ctx.state!=='running')return;
    const t=ctx.currentTime, a=bed.gain;
    if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);
    else {const now=a.value;a.cancelScheduledValues(t);a.setValueAtTime(now,t)}
    a.linearRampToValueAtTime(.38,t+.045);
    a.setValueAtTime(.38,t+seconds*.55);
    a.linearRampToValueAtTime(1,t+seconds);
  }
  function stinger(kind){
    if(!playing||!level||outside||!ctx||ctx.state!=='running'||!sessions.length)return;
    try{
      const concert=kind==='concert';
      duck(concert?3.5:1.3);
      if(cue)cue.stop(ctx.currentTime);
      cue=BengaluruSessions.reward(ctx,bus,concert);
      const clip=cue;
      cue.onended=()=>{clip.disconnect();if(cue===clip)cue=null};
    }catch{} // Optional sound must never block a result.
  }
  function setupPlayer(){
    if(audio)return;
    audio=new Audio();
    audio.preload='auto';
    audio.setAttribute('playsinline','');
    if(ctx&&ctx.createMediaElementSource){
      try{localSource=ctx.createMediaElementSource(audio);localSource.connect(bed)}catch{}
    }
    if(!localSource)audio.volume=level/100;
    audio.addEventListener('ended',()=>{
      if(!playing||!isLocal()||!audio.ended||!objectUrl)return;
      if(playOrder==='repeat'){audio.currentTime=0;start()}else step(1);
    });
    audio.addEventListener('error',()=>{
      if(isLocal()&&objectUrl&&audio.error)fail(ticket,'Choose another audio file. This one could not play.');
    });
  }
  function fail(request,message){
    if(request!==ticket)return;
    problem=message;
    pauseMusic();
  }
  function rememberDrive(value){
    playOnDrive=value;
    try{localStorage.setItem('blr-fm-drive',value?'on':'off')}catch{}
  }
  function start(fade=0){
    outside='';
    firstDrive=false;
    if(!isLocal())try{localStorage.setItem('blr-fm-pick',String(current().id))}catch{}
    problem='';
    const request=++ticket;
    playing=true;
    try{
      setup();
      const resumed=ctx?.resume();
      resumed?.catch(()=>fail(request,'Tap Play to enable music.'));
      if(isLocal()){
        setupPlayer();
        if(!objectUrl){
          objectUrl=URL.createObjectURL(current().file);
          audio.src=objectUrl;
        }
        if(audio.ended)audio.currentTime=0;
        audio.play()?.catch(e=>fail(request,e.name==='NotAllowedError'?'Tap Play to start your song.':'This file could not play. Try MP3, M4A or WAV.'));
      }else{
        if(!ctx)throw new Error('No Web Audio');
        const song=current();
        if(!synth&&song.file){
          loading=true;sync();
          studioBuffer(song).then(buffer=>{
            if(request!==ticket||!playing||isLocal()||current()!==song)return;
            loading=false;
            try{synth=buffer?makeStudio(buffer,fade):createRushMusic(ctx,bed,song.backup,fade)}
            catch{fail(request,'Music unavailable. Try another station.');return}
            planChange();sync();
            const next=stations[upcoming()];if(next?.file)void studioBuffer(next)
          });
        }else{
          if(!synth)synth=createRushMusic(ctx,bed,song.id,fade);
          planChange();
          const next=stations[upcoming()];if(next?.file)void studioBuffer(next)
        }
      }
    }catch{
      fail(request,'Audio is unavailable. Try another browser or play a song externally.');
    }
    sync();
  }
  function select(i){
    if(i===selection && playing)return pauseMusic(true);
    const fade=playing && synth && i < stations.length ? .16 : 0;
    if(i!==selection){unload(fade||undefined);selection=i}
    if(playOrder==='lofi'&&!loFiIndexes.includes(i)){
      playOrder='mix';
      if(!isLocal())try{localStorage.setItem('blr-fm-order',playOrder)}catch{}
    }
    orderReset();
    start(fade);
  }
  function step(direction,fade=playing && synth ? .16 : 0){
    const next=upcoming(direction);
    if(next===selection){
      if(audio&&audio.readyState>0)audio.currentTime=0;
      return start();
    }
    cursor=(cursor+direction+deckOrder.length)%deckOrder.length;
    unload(fade||undefined);
    selection=next;
    start(fade);
  }
  function fileRows(){
    const list=q(view,'.fm-files');
    list.replaceChildren();
    q(view,'[data-fm="clear"]').hidden=!deviceTracks.length;
    list.hidden=!deviceTracks.length;
    deviceTracks.forEach((track,i)=>{
      const row=document.createElement('button');
      row.type='button';
      row.dataset.fmTrack=String(i+stations.length);
      row.innerHTML='<span class="fm-number">'+String(i+1).padStart(2,'0')+'</span><span class="fm-filename"></span><span class="fm-action"></span>';
      q(row,'.fm-filename').textContent=track.title;
      list.append(row);
    });
  }
  function addFiles(input){
    const files=Array.from(input.files||[]).filter(f=>/^audio\//i.test(f.type)||/\.(mp3|m4a|aac|wav|oga|ogg|flac|opus|aif|aiff|webm)$/i.test(f.name));
    input.value='';
    if(!files.length){problem='Select an audio file to add to your playlist.';sync();return}
    const previous=deviceTracks.length;
    for(const file of files){
      deviceTracks.push({file,title:file.name.replace(/\.[^.]+$/,'')||file.name});
    }
    fileRows();
    if(!previous || !isLocal())select(stations.length+previous);
    else{orderReset();sync()}
  }
  function clearFiles(){
    if(isLocal()){
      unload();selection=defaultStation;problem='';
      if(ctx)ctx.suspend().catch(()=>{});
    }
    deviceTracks=[];orderReset();
    fileRows();sync();
  }
  function external(song){
    const [name,artist,sp,yt]=song;
    return '<div class="fm-song"><span><b>'+name+'</b><small>'+artist+'</small></span>'+
      '<a data-service="sp" target="_blank" rel="noopener noreferrer" aria-label="Open '+name+' on Spotify" href="https://open.spotify.com/track/'+sp+'">Spotify</a>'+
      '<a data-service="yt" target="_blank" rel="noopener noreferrer" aria-label="Open '+name+' on YouTube Music" href="https://music.youtube.com/watch?v='+yt+'">YT Music</a></div>';
  }
  function show(){
    loadLinks();
    sheet('Highway radio',
      '<section id="fmDeck" aria-label="Music player">'+
      '<div class="fm-tabs" role="group" aria-label="Radio source"><button data-fm="inside" type="button">In game</button><button data-fm="stream" type="button">Spotify &amp; YouTube Music</button></div>'+
      '<div class="fm-inside">'+
      '<div class="fm-player"><div class="fm-hero"><div class="fm-disc" aria-hidden="true"><i></i></div>'+
      '<div class="fm-now" aria-live="polite"><div class="fm-status"></div><div class="fm-title"></div><div class="fm-style"></div></div>'+
      '<div class="fm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>'+
      '<div class="fm-transport">'+controls('prev','Previous track','previous')+controls('play','Play music','play')+controls('next','Next track','next')+
      '<div class="fm-level">'+controls('mute','Mute music','sound')+'<input type="range" min="0" max="100" step="1" aria-label="Music volume"><output></output></div></div></div>'+
      '<p class="fm-error" role="alert" hidden></p><small class="fm-info">Engine, drift and boost effects by elevenlabs.io</small>'+
      '<div class="fm-queue" aria-live="polite"></div>'+
      '<div class="fm-order" role="group" aria-label="Playback order">'+Object.entries(orders).map(([k,label])=>'<button type="button" data-fm="order-'+k+'">'+label+'</button>').join('')+'</div>'+
      '<button type="button" class="fm-auto" data-fm="drive">Play on first drive <b></b></button>'+
      '<div class="fm-section"><strong>Highway FM originals</strong><span>'+stations.length+' tracks</span></div>'+
      '<div class="fm-stations">'+stations.map((s,i)=>'<button type="button" data-fm-track="'+i+'"><span class="fm-sleeve" data-art="'+s.id+'">'+glyph('music')+'</span><span class="fm-name"><b>'+s.title+'</b><small>'+s.style+(s.file?' · Studio master':'')+'</small></span><span class="fm-action"></span></button>').join('')+'</div>'+
      '<div class="fm-own"><button type="button" data-fm="files">'+glyph('add')+'Add songs</button><button type="button" data-fm="clear" hidden>Clear</button><small>Local files stay on this device.</small><input type="file" accept="audio/*,.mp3,.flac,.m4a,.wav,.aac,.ogg" multiple hidden></div>'+
      '<div class="fm-files" hidden></div></div>'+
      '<div class="fm-stream" hidden>'+apps()+
      '<div class="fm-section"><strong>Streaming picks</strong>'+glyph('external')+'</div>'+
      '<div class="fm-songs">'+songs.map(external).join('')+'</div></div>'+

      '<button class="primary" data-cmd="close">'+(typeof mode!=='undefined'&&mode==='paused'?'Resume race':'Done')+'</button></section>');
    view=byId('fmDeck');
    function switchTab(stream){
      q(view,'.fm-inside').hidden=stream;
      q(view,'.fm-stream').hidden=!stream;
      q(view,'[data-fm="inside"]').setAttribute('aria-pressed',String(!stream));
      q(view,'[data-fm="stream"]').setAttribute('aria-pressed',String(stream));
    }
    const jump=typeof location!=='undefined'?new URLSearchParams(location.search).get('fm'):'';
    const saved=Object.keys(shortcuts).length>0 && !playing && !jump;
    switchTab(!!outside||saved||['songs','playlist','espresso','ap'].includes(jump));
    shortcutRows();
    q(view,'.fm-save').addEventListener('submit',e=>{e.preventDefault();storeShortcut()});
    const chooser=q(view,'input[type="file"]');
    chooser.addEventListener('change',()=>addFiles(chooser));
    q(view,'input[type="range"]').addEventListener('input',e=>adjustVolume(Number(e.target.value)));
    view.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if(link){
        firstDrive=false;
        outside=services[link.dataset.service]||'';
        if(playing)pauseMusic();else sync();
        return;
      }
      const b=e.target.closest('button');
      if(!b||b.dataset.cmd)return;
      e.stopPropagation();
      if(b.dataset.fmTrack!==undefined)return select(Number(b.dataset.fmTrack));
      const action=b.dataset.fm;
      if(action?.startsWith('order-'))return changeOrder(action.slice(6));
      if(action?.startsWith('forget-'))return forgetShortcut(action.slice(7));
      switch(action){
        case 'inside':case 'stream':switchTab(action==='stream');break;
        case 'play':case 'next':case 'prev':case 'mute':control(action);break;
        case 'drive':rememberDrive(!playOnDrive);if(!playing&&!outside)firstDrive=playOnDrive;sync();break;
        case 'files':chooser.click();break;
        case 'clear':clearFiles();break;
      }
    });
    fileRows();sync();
  }
  window.addEventListener('pagehide',e=>{
    if(e.persisted&&playing&&level&&!outside)firstDrive=playOnDrive;
    pauseMusic();
    if(!e.persisted){unload();deviceTracks=[];ctx?.close().catch(()=>{})}
  });
  function drive(){
    // An iOS interruption can leave the transport logically playing while
    // the context has stopped. Retry only on an explicit drive gesture.
    if(playing&&ctx&&ctx.state!=='running'&&!outside)start();
    else if(firstDrive && playOnDrive && level && !playing && (window.AudioContext||window.webkitAudioContext))start()
  }
  function kannada(){if(!playing){unload();selection=stations.findIndex(s=>s.id===3);outside='';orderReset()}show()}
  orderReset();setupDash();syncDash(current());
  return {show, drive, kannada, control, duck, stinger, next:()=>playing?step(1):start(), title, syncWelcome};
})();
function radioSheet(){rushRadio.show()}
function radioNext(){rushRadio.next()}
function nowPlaying(){return rushRadio.title()}

;
/* drive.js */
'use strict';
// Shared between the garage, the HUD and the pause screen.
const driveModes=[
 {name:'Comfort', response:.78, steering:.86, engine:.76, top:.89, note:'Road-paced acceleration and softer turn-in. The A4 uses its CVT in D.'},
 {name:'Auto', response:1, steering:1, engine:1, top:1, note:'Balanced throttle and steering for traffic.'},
 {name:'Dynamic', response:1.25, steering:1.16, engine:1.19, top:1, note:'S mode · Faster launch, higher revs and sharper turn-in. Watch the heat.'}
];
let mapRoute=0, mapLong=false, mapFocus=-1,mapSection=null,mapReverse=false;
const selectedRoute=(i=ri)=>runRoute(i,prefs.longDrive,prefs.section,(prefs.job?['pickup','friend'].includes(prefs.job):prefs.reverse));
const previewRoute=()=>runRoute(mapRoute,mapLong,mapSection,mapReverse);
function directionLabel(r,reverse){
 if(r.loop)return reverse?'Anticlockwise':'Clockwise';
 return 'To '+routes[r.i].stops[reverse?r.from:r.to]
}
function isNight(route){return lighting()==='night'||(prefs.light==='route'&&route.theme==='local')}
function skyName(route){return isNight(route)?'nightsky':lighting()==='dusk'?'sky0':lighting()==='day'||route.theme==='local'?(route.theme==='country'?'sky2':route.theme==='airport'?'sky1':'sky2'):route.art}
function recordKey(route){return [route.id+(route.custom?'_'+route.from+'_'+route.to:'')+(route.reverse?'_reverse':''),route.longDrive?'long':'short',prefs.density+(prefs.density==='live'&&replayHour()!==null?'@'+replayHour():'')].join('-')}
function presets(name,choices,active){
 return '<div class="presets">'+choices.map(([v,t])=>'<button data-pref="'+name+'" data-value="'+v+'" aria-pressed="'+(String(active)===String(v))+'">'+t+'</button>').join('')+'</div>'
}
function steeringSettings(){
 return '<div class="region">Steering sensitivity</div>'+
   presets('steeringFeel',[['classic','Classic'],['responsive','Responsive'],['quick','Quick']],steeringFeel)+
   '<p class="note">Classic gives a gentler turn-in. Responsive and Quick react sooner, then ease back at highway speeds. Release the stick to centre the wheel.</p>'+
   (typeof gyroSteering==='undefined'?'':gyroSteering.settings())
}
function usesCarMesh(){
 return visualStyle==='3d'&&typeof roadWorld!=='undefined'&&!roadWorld.unavailable()
}
function activeCarLook(){
 return prefs.carLook==='detail'?'detail':prefs.carLook==='legacy'&&usesCarMesh()?'legacy':'original'
}
function graphicsSettings(){
 return (typeof framePace!=='undefined'?framePace.settings():'')+
   (typeof chaseMirror!=='undefined'?chaseMirror.settings():'')+
   (typeof rushFeel!=='undefined'?rushFeel.settings():'')+
   (typeof hudStyle==='undefined'?'':'<div class="region">Driving display</div>'+presets('hudStyle',[['immersive','Focus'],['full','Full controls']],hudStyle)+
    '<p class="note">Focus keeps navigation, speed and warnings visible. Tap the sliders beside Pause or press I to switch displays while driving.</p>')
}
function handlingOptions(inRun){
 if(typeof selectedAssist!=='function'||(inRun&&g.tharRun))return '';
 return '<div class="region">Handling</div>'+presets('assist',[['easy','Easy'],['normal','Standard']],(inRun?g.assist:selectedAssist())?'easy':'normal')+
  '<p class="note">Easy helps you brake for bends, red lights and slower traffic. Hold boost to override it. Daily and online races use Standard.</p>'
}
function settingsSheet(){
 const inRun=mode==='paused';
 if(inRun&&(g.daily||g.multi||g.mission?.special))return sheet(g.mission?.special?'Story settings':'Challenge settings','<p>'+
 (g.mission?.special?'This mission sets the time, traffic and weather.':g.multi?'Each driver picks their car in the lobby. Route and race conditions are shared.':g.arcade?'You picked your car before the start. This sprint fixes the drive mode and road conditions.':'This challenge sets the car, drive mode and road conditions.')+
 '</p>'+steeringSettings()+
 '<div class="region">Camera</div>'+presets('view',[['chase','Chase'],['cockpit','Cockpit']],prefs.view)+graphicsSettings()+(typeof horn==='undefined'?'':horn.settings())+(typeof driverTalk==='undefined'?'':driverTalk.settings())+(typeof engineRoom==='undefined'?'':engineRoom.button())+
 btn('audio',sound.enabled?'Mute engine & traffic':'Enable engine & traffic')+btn('help','How to play')+btn('close','Resume drive',true));
 sheet('Drive settings',handlingOptions(inRun)+(typeof cleanRun==='undefined'?'':cleanRun.settings())+'<div class="region">Drive mode</div>'+
  presets('drive',driveModes.map((m,i)=>[i,m.name]),prefs.drive)+
  '<p class="note">'+driveModes[prefs.drive].note+'</p>'+steeringSettings()+'<div class="region">Camera</div>'+
  presets('view',[['chase','Chase'],['cockpit','Cockpit']],prefs.view)+graphicsSettings()+(typeof horn==='undefined'?'':horn.settings())+(typeof driverTalk==='undefined'?'':driverTalk.settings())+(typeof engineRoom==='undefined'?'':engineRoom.button())+
  (inRun?'':'<div class="region">City weather</div>'+presets('weatherMode',[['live','Live city'],['manual','Manual']],prefs.weatherMode||'manual')+
   '<p class="note"><span id="weatherInfo">'+(typeof cityWeather!=='undefined'?cityWeather.status(cityWeather.cityOf(routes[ri])):'Local weather')+'</span> · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather data by Open-Meteo</a></p>')+
  '<div class="region">Weather</div>'+presets('rain',[[0,'Dry'],[1,'Monsoon']],prefs.rain)+(!inRun?'<div class="region">Dynamic weather</div>'+presets('weatherCycle',[['off','Fixed'],['on','Changing showers']],prefs.weatherCycle||'off'):'')+'<div class="region">Transmission</div>'+presets('gearbox',[['auto','Automatic'],['manual','Manual / paddles']],prefs.gearbox||'auto')+
  (inRun||missionOf(selectedRoute())?'':'<div class="region">Sprint rival</div>'+presets('opponent',[['solo','Solo'],['club','Club'],['pro','Pro']],prefs.opponent)+
   '<p class="note">Beat the marked car to the finish. Avoid contact. A hit costs speed and can damage your car. Missions and long drives are solo.</p>')+
  (inRun?'':btn('nearby',icon('pin')+' Use my location'))+conditionsPanel(inRun)+
  '<div class="region">Throttle</div>'+presets('autoGas',[[0,'Hold accelerator'],[1,'Auto accelerate']],prefs.autoGas)+
  '<p class="note">Auto accelerate takes over after your first press of the accelerator. Hold the brake to slow down.</p>'+
  '<div class="aux">'+btn('audio',sound.enabled?'Mute engine & traffic':'Enable engine & traffic')+btn(inRun?'help':'records',inRun?'Controls':'Best times')+'</div>'+
  (inRun?'':btn('help','How to play'))+
  btn('close',inRun?'Resume drive':'Done',true))
 updateReport(inRun?g.reading:garageRead);
}
function changePref(name,value){
 if(name==='pace53'&&typeof framePace!=='undefined'){framePace.set(value,g);if(panel==='settings')settingsSheet();return}
 if(name==='rearGlass'&&typeof chaseMirror!=='undefined'){chaseMirror.set(value);if(panel==='settings')settingsSheet();return}
 if(g?.mission?.special&&['rain','weatherMode','weatherCycle','hour','light','density'].includes(name))return;
 if((name==='rushMotion'||name==='rushPulse')&&typeof rushFeel!=='undefined')return rushFeel.set(name,value);
 if(name==='weatherMode'&&mode==='home'&&typeof cityWeather!=='undefined'){
  cityWeather.setMode(value);showRoute(ri);
  if(panel==='settings'){const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll}return
 }

 if(name==='roomContact'){prefs.roomContact=value==='on'?'on':'off';storage.set('prefs',prefs);if(panel==='online')grid.paint();return}
 if(name==='hornStyle'){if(['city','sport','truck'].includes(value)){prefs.hornStyle=value;storage.set('prefs',prefs);if(panel==='settings')settingsSheet()}return}
 if(name==='gyroSensitivity'&&typeof gyroSteering!=='undefined'){gyroSteering.setSensitivity(value);return}
 if(name==='hudStyle'&&typeof hudStyle!=='undefined'){
   if(!['full','immersive'].includes(value))return;
   hudStyle=value;storage.set('hudStyle',value);syncTools();
   if(panel==='settings'){const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll}return
 }
 if(name==='assist'&&typeof setAssist==='function'){
   if(g?.daily||g?.multi||g?.tharRun)return;
   setAssist(value==='easy');
   if(g)g.assist=selectedAssist();
   if(panel==='settings')settingsSheet();
   return
 }
 if(name==='banter'&&typeof driverTalk!=='undefined'){
   driverTalk.set(value);
   if(panel==='banter')driverTalk.open();
   else if(panel==='settings'){
    const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll
   }
   $('[data-pref=banter][aria-pressed=true]')?.focus({preventScroll:true});return
 }
 if(name==='visualStyle'||name==='carLook')return;
 if(name==='steeringFeel'){
  if(!['classic','responsive','quick'].includes(value))return;
  steeringFeel=value;
  storage.set(name,value);
  if(panel==='settings'){
   const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll;
   $('[data-pref='+name+'][aria-pressed=true]')?.focus({preventScroll:true})
  }
  return
 }
 if((g?.daily||g?.multi)&&name!=='view')return;

 if(['rain','light','hour','weatherCycle'].includes(name)){
  prefs.weatherMode='manual';
  if(g?.liveWeather){g.liveWeather=false;delete g.wetness}
 }
 if(name==='rain'&&g?.weather){g.weather=null;delete g.wetness}
 if(name==='gearbox'&&g?.motorState)g.motorState.manual=value==='manual';
 prefs[name]=['drive','autoGas','rain'].includes(name)?Number(value):value;if(!g?.daily&&!g?.multi&&!g?.tharRun)storage.set('prefs',g?.weather?{...prefs,rain:g.weather.base}:prefs);
 if(mode==='home')showRoute(ri);
 else if(g){
  if(name==='light'){g.night=isNight(g.route);g.sky=art(skyName(g.route));prepareWorld(g)}
  syncTools();drawFrame(g)
 }
 if(panel==='settings'){const scroll=modal.scrollTop;settingsSheet();modal.scrollTop=scroll}
}
function syncTools(){
 const title=driveModes[prefs.drive].name;
 $('#driveMode').textContent=title;
 $('#driveLabel').textContent=prefs.rain?'Monsoon':'Drive settings';
 $('#race').classList.toggle('cockpit',prefs.view==='cockpit');
 if(typeof hudStyle!=='undefined'){
   const compact=hudStyle==='immersive',display=$('#display101');
   $('#race').classList.toggle('immersive',compact);
   if(display){
     display.setAttribute?.('aria-pressed',String(!compact));
     display.title=compact?'Show full controls (I)':'Switch to Focus (I)'
   }
 }
 $('#driveMode').classList.toggle('dynamic',prefs.drive===2);
 $('#race [data-cmd=camera]').classList.toggle('dynamic',prefs.view==='cockpit')
}
function routePicker(){
 pickRoute(ri,prefs.section,(prefs.job?['pickup','friend'].includes(prefs.job):prefs.reverse))
}
function pickRoute(i,section=null,reverse=section?.reverse??false,long=prefs.longDrive){
 panel='routes';mapRoute=i;mapLong=long;mapSection=section;mapFocus=-1;mapReverse=!!reverse;
 sheet('Route maps','<div class="filters">'+groups.map((n,i)=>'<button data-group="'+i+'">'+n+'</button>').join('')+
 '</div><div id="browser"><div id="choices"></div><div id="preview"></div></div>');
 selectGroup(routes[i].group,i)
}
function selectGroup(group,selection){
 for(const b of $$('[data-group]'))b.setAttribute('aria-pressed',Number(b.dataset.group)===group);
 const subset=routes.filter(r=>r.group===group);
 $('#choices').innerHTML=subset.map(r=>'<button data-choose="'+r.i+'">'+scene(r.i)+'<span><strong>'+r.name+'</strong><small>'+r.stops[0]+(r.loop?' · Loop':' → '+r.stops.at(-1))+'</small></span>'+icon('check')+'</button>').join('');
 showPreview(selection??subset[0].i)
}
function showPreview(i){
 if(mapRoute!==i){mapSection=null;mapReverse=false}
 mapRoute=i;mapFocus=-1;
 const r=previewRoute(),box=$('#preview');
 for(const b of $$('[data-choose]'))b.setAttribute('aria-pressed',Number(b.dataset.choose)===i);
 const chosen=$('[data-choose][aria-pressed=true]'),list=$('#choices');
 if(chosen.offsetLeft<list.scrollLeft||chosen.offsetLeft+chosen.offsetWidth>list.scrollLeft+list.offsetWidth)list.scrollLeft=chosen.offsetLeft-8;
 if(chosen.offsetTop<list.scrollTop||chosen.offsetTop+chosen.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=chosen.offsetTop-5;
 box.innerHTML='<div class="mapBox"><canvas id="atlas" aria-label="Map of '+r.name+'"></canvas></div><div class="mapWords"><h4>'+r.name+'</h4><button data-cmd="stops">'+r.points.length+' stops '+icon('next')+'</button></div><p>'+(r.custom?'Custom section · '+r.stops[0]+' → '+r.stops.at(-1)+(r.concept?' · Fictional route':''):r.about)+'</p>'+
  (typeof foodTrail==='undefined'?'':foodTrail.button(r))+
  '<div class="presets directions" role="group" aria-label="Which direction?">'+[false,true].map(rev=>'<button data-direction="'+Number(rev)+'" aria-pressed="'+(rev===mapReverse)+'"><span aria-hidden="true">'+(r.loop?(rev?'↺':'↻'):(rev?'←':'→'))+'</span> '+directionLabel(r,rev)+'</button>').join('')+'</div>'+
  endpoints(r)+
 '<div class="presets lengths">'+[[0,'Sprint',r.km],[1,'Long drive',r.longKm]].map(([v,t,k])=>'<button data-long="'+v+'" aria-pressed="'+(mapLong==v)+'">'+t+' · '+kmLabel(k)+'</button>').join('')+'</div>'+
 '<div class="goRow">'+btn('useRoute',icon('mapIcon')+'Select route',true)+'<button data-cmd="share" title="Copy setup link" aria-label="Copy setup link">'+icon('linkIcon')+'Copy link</button></div><p class="note">Illustrated routes and simulated distances for gameplay.</p>';
 if(typeof missionStamps==='function')missionStamps(r,box);
 if(typeof routeCheck!=='undefined')routeCheck.attach(r,box);
 paintAtlas()
}
function endpoints(r){
 const stops=routes[r.i].stops;
 function select(which,caption){
   const isStart=which==='from';
   const options=stops.map((n,j)=>(isStart?j<stops.length-1:j>0)?
    '<option value="'+j+'"'+(r[which]===j?' selected':'')+'>'+fmt(r.reverse?stops.length-j:j+1)+' · '+n+'</option>':'');
   return '<label>'+caption+'<select aria-label="'+caption+'" data-end="'+which+'">'+(r.reverse?options.reverse():options).join('')+'</select></label>'
 }
 return '<div class="endpoints">'+select(r.reverse?'to':'from','From')+select(r.reverse?'from':'to','To')+'<button data-cmd="resetSection" title="Full route" aria-label="Full route" '+(r.custom?'':'disabled')+'>↺</button></div>'
}
document.addEventListener('change',e=>{
 const side=e.target.dataset?.end;if(!side)return;
 const r=previewRoute(),s={route:mapRoute,from:r.from,to:r.to};
 s[side]=+e.target.value;
 if(s.from>=s.to){if(side==='from')s.to=routes[mapRoute].points.length-1;else s.from=0}
 mapSection=s;showPreview(mapRoute);$('[data-end='+side+']').focus({preventScroll:true})
});
function paintAtlas(){
 const canvas=$('#atlas');if(!canvas||!modal.open)return;
 const live=mode==='paused';
 canvas.dataset.live=String(live);
 drawRouteMap(canvas,live?g.route:previewRoute(),live?g.dist/g.route.length:0,false,mapFocus,live&&g.multi?duel.mapPeers():[]);if(live)window.drawTraffic?.($('#flowAtlas'),g)
}
function stopSheet(){
 const live=mode==='paused',r=live?g.route:previewRoute();
 mapFocus=live?g.checkpoint+1:-1;
 const title=live?'Route map':'Checkpoints';
 sheet(title,'<div id="routeDetails"><div><div class="mapBox'+(live?' trafficSplit':'')+'">'+(live?'<canvas id="flowAtlas" aria-label="Traffic for the next 150 metres"></canvas>':'')+'<canvas id="atlas" aria-label="Route map"></canvas></div>'+
 '<div class="mapWords"><h4>'+r.name+'</h4><b>'+kmLabel(r.length/1000)+'</b></div>'+
 '<p id="mapNote">'+(live?'Next · '+r.stops[mapFocus]+' in '+formatDistance(r.marks[mapFocus]-g.dist):r.custom?r.stops[0]+' → '+r.stops.at(-1):r.about)+'</p>'+(live?'<div class="flowLegend">150 m ahead · White arrow = you · <strong>Rivals</strong> · <b>Moving</b> · <i>Slow or crossing</i><br>Dots are riders. Diamonds are potholes.</div>':'')+'</div>'+
 '<div class="stopList">'+r.points.map(([name,,,type],i)=>'<button data-stop="'+i+'" class="'+(live&&i<=g.checkpoint?'past':'')+'" aria-pressed="'+(mapFocus===i)+'"><b>'+fmt(i+1)+'</b><span>'+name+(type?'<small>'+featureNames[type]+'</small>':'')+'</span><small>'+kmLabel(r.marks[i]/1000)+'</small></button>').join('')+'</div></div>'+
 (typeof foodTrail==='undefined'?'':foodTrail.button(r))+
 btn(live?'resume':'backToMap',live?'Resume drive':'Back to routes',true));
 const list=$('.stopList'),active=$('[data-stop][aria-pressed=true]');
 if(active)list.scrollTop=active.offsetTop-list.clientHeight*.36;
 paintAtlas()
}
function driveActions(d){
 if(d.direction!==undefined){
   mapReverse=d.direction==='1';showPreview(mapRoute);
   $('[data-direction="'+d.direction+'"]').focus({preventScroll:true});return true
 }
 if(d.pref!==undefined){changePref(d.pref,d.value);return true}
 if(d.choose!==undefined){showPreview(+d.choose);return true}
 if(d.group!==undefined){selectGroup(+d.group);return true}
 if(d.long!==undefined){mapLong=!!+d.long;for(const b of $$('[data-long]'))b.setAttribute('aria-pressed',b.dataset.long===d.long);return true}
 if(d.stop!==undefined){
   mapFocus=+d.stop;
   const live=mode==='paused',r=live?g.route:previewRoute();
   const metres=r.marks[mapFocus]-(live?g.dist:0);
   $('#mapNote').textContent=r.stops[mapFocus]+' · '+(metres<0?'Passed':formatDistance(metres)+(live?' ahead':' from start'));
   for(const b of $$('[data-stop]'))b.setAttribute('aria-pressed',b.dataset.stop===d.stop);
   paintAtlas();return true
 }
 return false
}
function restorePicker(){
 pickRoute(mapRoute,mapSection,mapReverse,mapLong)
}
function setRoute(){
 const r=previewRoute();
 prefs.job=null;prefs.section=r.custom?{route:r.i,from:r.from,to:r.to}:null;prefs.reverse=mapReverse;
 prefs.longDrive=mapLong;storage.set('prefs',prefs);showRoute(mapRoute);dismiss()
}
function syncMap(force=false){
 if(g?.roam)return roam58.map(g,force);
 const now=performance.now();
 if(force||!g.mapUpdate||now-g.mapUpdate>=90){drawRouteMap($('#miniMap'),g.route,g.dist/g.route.length,true,-1,g.multi?duel.mapPeers():[]);window.drawTraffic?.($('#flowMap'),g);g.mapUpdate=now}
}
function saveTrip(){
 if(g?.daily?.monsoon)return;
 if(g?.roam)return roam58.save(g);
 if(!g?.route.longDrive||g.dist<40||g.dist>=g.route.length||mode==='home')return;
 storage.set('trip',{...(g.service?repairService.save(g):{}),heat:g.motorState?.heat,hot:g.motorState?.hot,weather:g.weather?{base:g.weather.base}:null,id:g.route.id,ci,tune,dealerPref,prefs:g.weather?{...prefs,rain:g.weather.base}:prefs,dist:g.dist,time:g.time,reds:g.reds,dodges:g.dodges,potholes:g.potholes,lateAmbers:g.lateAmbers,unstaffedReds:g.unstaffedReds,challans:g.challans,x:g.x,hits:g.hits,damage:g.damage,passes:g.passes,peak:g.peak,charge:g.charge})
}
function savedTrip(){
 const trip=storage.get('trip',null);
 return trip&&routes.some(r=>r.id===trip.id)&&cars[trip.ci]?trip:null
}
function loadTrip(){
 const t=savedTrip();if(!t)return;
 Object.assign(prefs,{reverse:false},t.prefs,{longDrive:true,job:null});storage.set('prefs',prefs);tune=t.tune;dealerPref=t.dealerPref;storage.set('dealerPref',dealerPref);
 showCar(t.ci);showRoute(routes.findIndex(r=>r.id===t.id));start(t)
}
// A portable challenge contains only playable options. Music files, records and saved trips never leave this browser.
function setupUrl(){
 const r=panel==='routes'?previewRoute():selectedRoute(),url=new URL(window.location.href);
 url.search='';url.hash=new URLSearchParams({route:r.id,hour:prefs.hour,job:panel==='routes'?'':missionOf(r)?.id||'',from:r.from,to:r.to,km:r.longDrive?'long':'sprint',car:cars[ci].id,tune:tune?mapIndex():0,drive:prefs.drive,traffic:prefs.density,light:prefs.light,view:prefs.view,rain:prefs.rain,bots:prefs.bots||1,opponent:prefs.opponent}).toString();
 if(r.reverse)url.hash+='&reverse=1';
 return url.toString()
}
function openChallenge(){
 if(!window.location?.hash)return;
 const q=new URLSearchParams(window.location.hash.slice(1)),i=routes.findIndex(r=>r.id===q.get('route'));if(i<0)return;
 const car=cars.findIndex(c=>c.id===q.get('car'));
 if(car>=0)ci=car;ri=i;
 if(q.has('tune')){
   const n=Number(q.get('tune')),m=cars[ci].builds[n]||cars[ci].builds[0];
   tune=m.stage;if(n&&m.stage){prefs.tuner=m.kind;dealerPref=n===2;storage.set('dealerPref',dealerPref)}
 }
 if(q.has('hour')){const h=Number(q.get('hour'));prefs.hour=Number.isInteger(h)&&h>=0&&h<24?h:-1}
 const task=jobForRoute(q.get('job'),routes[i].id);
 prefs.job=task?.id||null;
 prefs.reverse=task?!!task.reverse:q.get('reverse')==='1';
 prefs.longDrive=q.get('km')==='long';
 prefs.section={route:i,from:Number(q.get('from')),to:Number(q.get('to'))};
 if(['0','1','2'].includes(q.get('drive')))prefs.drive=Number(q.get('drive'));
 if(['clock','route','night','day','dusk'].includes(q.get('light')))prefs.light=q.get('light');
 if(['chase','cockpit'].includes(q.get('view')))prefs.view=q.get('view');
 if(['0','1'].includes(q.get('rain'))){prefs.rain=Number(q.get('rain'));prefs.weatherMode='manual'}
 prefs.bots=clamp(Math.floor(+q.get('bots'))||1,1,3);
 if(['solo','club','pro'].includes(q.get('opponent')))prefs.opponent=q.get('opponent');
 if(['live','normal','light','empty','jam'].includes(q.get('traffic')))prefs.density=q.get('traffic');
 if(prefs.job){prefs.longDrive=false;prefs.section=null;if(['empty','light','jam'].includes(prefs.density))prefs.density='live'}
 storage.set('prefs',prefs);
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
async function copySetup(){
 const b=$('#modal [data-cmd=share]'),url=setupUrl();if(!b)return;
 const prev=b.innerHTML;
 try{
   await navigator.clipboard.writeText(url);
   b.innerHTML=icon('check')+'Copied';b.title='Setup link copied';setTimeout(()=>{b.innerHTML=prev;b.title='Copy setup link'},2000)
 }catch{
   let field=$('#manualCopy');
   if(!field){field=document.createElement('input');field.id='manualCopy';field.readOnly=true;field.setAttribute('aria-label','Copy this setup link');b.parentNode.after(field)}
   field.value=url;field.focus();field.select();field.setSelectionRange(0,url.length)
 }
}

;
/* rival.js */
'use strict';
// The category is set on the starting grid, so
// changing drive mode during the race still affects the player's advantage.
function prepareRival(g){
  g.rival=null;g.extraRivals=[];
  const office=g.daily?.weekly60&&g.daily.field===3;
  if(g.daily&&!office){
    if(g.tape)g.rival={rival:true,ghost:true,road:true,art:g.sprite,car:g.car,w:g.car.width,x:g.x,z:0,v:0,finishTime:0};
    return
  }
  if(g.mission||g.route.longDrive||(!office&&!['club','pro'].includes(prefs.opponent)))return;
  const pro=!office&&prefs.opponent==='pro';
  const pool=['a6','q3','bmw','q5'].filter(id=>id!==g.car.id);
  const seed=g.route.i+g.route.from+(pro?2:0);
  const edge=(g.route.lanes-1)*1.825;
  const x=g.route.lanes===2||seed%2===0?edge:-edge;
  const profile=driveModes[prefs.drive];
  const count=office?3:clamp(Math.trunc(Number(prefs.bots))||1,1,3);
  // Use a staggered grid and different pace profiles. Keep the primary
  // opponent's seed and performance unchanged for existing setup links.
  const grid=g.route.lanes===2?[[x,0],[-x,8],[x,15]]:[[x,0],[-x,0],[0,10]];
  for(let j=0;j<count;j++){
    const car=cars.find(c=>c.id===pool[(seed+j)%pool.length]);
    const [lane,z]=grid[j];
    const bot={rival:true,road:true,car,art:art((car.sprite||car.id)+'-r'),w:car.width*1.03,
      x:lane,z,v:0,vx:0,lane,edge,finishTime:0,pro,level:office?'club':prefs.opponent,
      launch:g.stats.accel*profile.response*(pro?1.22:1.13)*[1,.95,1.025][j],
      top:g.stats.top*profile.top*[1,1.012,.955][j],phase:(seed+j)*1.7};
    if(j===0)g.rival=bot;
    else g.extraRivals.push(bot);
  }
  g.fieldSize=count+1;
}

function moveRival(g,dt,prev=g.dist){
  if(!g.rival||g.multi)return;
  if(g.rival.ghost){if(!g.rival.finishTime)ghostTape.step(g);return}
  const field=[g.rival,...g.extraRivals].filter(o=>!o.finishTime&&!o.hidden&&!o.ghost);
  for(const o of field){o.prevZ=o.z;o.prevX=o.x}
  for(const o of field)moveBot(g,o,dt,field);
  // Keep order stable through a crash. Resolve from the leader back so
  // a whole queue can stop within this step, even at low frame rates.
  field.sort((a,b)=>b.prevZ-a.prevZ);
  for(const o of field)rivalContact(g,o,dt);
  for(let pass=0;pass<5;pass++){
    let moved=false;
    for(let j=0;j<field.length;j++){
      const o=field[j];
      for(const t of g.traffic){
        if(t.z<o.z-9||t.hidden||t.ghost)continue;
        if(t.z>o.z+9)break;
        if(fieldContact(g,o,t,dt))moved=true
      }
      for(let k=0;k<j;k++)if(fieldContact(g,o,field[k],dt))moved=true;
      if(Math.abs(o.z-g.dist)>=4.6-1e-7||Math.abs(o.x-g.x)>=(o.car.width+g.car.width)/2-1e-7)continue;
      // A following car can only push as far as the next bumper. Clip
      // this tick's movement, never distance covered in previous ticks.
      if(o.prevZ-prev>=4.6-1e-6&&o.z>g.dist&&prev<g.dist){
        g.dist=Math.max(prev,o.z-4.6);
        g.v=Math.min(g.v,o.v)
      }
      rivalContact(g,o,0);
      moved=true
    }
    if(!moved)break
  }
  for(const o of field){
    if(typeof driverTalk!=='undefined'&&Math.abs(g.dist-o.z)<=9)driverTalk.observe(g,o,o.z-g.dist);
    if(o.z>=g.route.length){
      o.finishTime=g.time-Math.min(dt,(o.z-g.route.length)*3.6/Math.max(1,o.v));
      o.z=g.route.length;o.v=0;
    }
  }
}

// Car centres use metres. Resolve every overlap, even during a previous
// crash's screen flash. Only a fresh closing impact can score damage.
function rivalContact(g,o,dt){
  if(g.multi||o.ghost||o.hidden||o.finishTime)return;
  const dx=o.x-g.x,dz=o.z-g.dist,width=(g.car.width+o.car.width)/2,length=4.6;
  const px=width-Math.abs(dx),pz=length-Math.abs(dz);
  if(px<=0||pz<=0){
    if(o.contact&&(px<-.23||pz<-.9)){
      o.contact-=dt;
      if(o.contact<=0)o.contact=0;
    }
    return;
  }
  const mass=o.car.weight,share=mass/(mass+g.car.weight);
  const sx=Math.sign(dx)||1,sz=Math.sign(dz)||1;
  const closingX=(g.vx-o.vx)*sx,closingZ=(g.v-o.v)*sz/3.6;
  // At a corner use whichever axis entered last. Prevent a slight
  // side scrape at speed from turning into a full rear-end impact.
  const enteredX=closingX>0&&px<=closingX*dt+.0001;
  const enteredZ=closingZ>0&&pz<=closingZ*dt+.0001;
  let lateral=px<pz;
  if(enteredX||enteredZ)lateral=enteredX&&(!enteredZ||px*closingZ<pz*closingX);
  const v=g.v,vx=g.vx,otherV=o.v,otherX=o.vx;
  if(lateral){
    const wall=g.route.lanes*1.825+.175-g.car.width/2;
    g.x=clamp(g.x-sx*px*share,-wall,wall);
    o.x=clamp(g.x+sx*width,-o.edge,o.edge);
    g.x=o.x-sx*width;
    const impulse=Math.max(0,closingX)*1.13;
    g.vx=clamp(g.vx-sx*impulse*share,-8,8);
    o.vx=clamp(o.vx+sx*impulse*(1-share),-8,8);
    // Tangential friction transfers a small part of the speed difference.
    const drag=clamp(g.v-o.v,-impulse*1.7,impulse*1.7);
    g.v-=drag*share;o.v+=drag*(1-share);
  }else{
    // Correct grid spacing on the bot only. Never roll back the driver's
    // odometer, signal crossings, or checkpoints.
    o.z=Math.max(0,g.dist+sz*length);
    const impulse=Math.max(0,closingZ)*3.6*1.12;
    g.v-=sz*impulse*share;o.v+=sz*impulse*(1-share);
  }
  g.v=clamp(g.v,0,g.stats.top+51);g.peak=Math.max(g.peak,g.v);
  o.v=Math.max(0,o.v);
  const loss=Math.abs(g.v-v),side=Math.abs(g.vx-vx);
  if(o.contact){o.contact=.22;return}
  if(Math.hypot(loss/3.6,side)<.35)return;
  o.contact=.22;
  const zone=lateral?(sx>0?'right':'left'):(sz>0?'front':'rear');
  g.hits++;g.flash=.32;g.boost=false;
  g.yaw=clamp(g.yaw+(g.vx-vx)*.04,-.42,.42);
  if(typeof collisionDamage!=='undefined'){
    collisionDamage.add(g,{zone,loss,side,mass,kind:'rival'});
    collisionDamage.vehicle?.(o,zone,Math.abs(o.v-otherV),Math.abs(o.vx-otherX),g.car.weight,true)
  }
  sound.tick(95,.24,'sawtooth',.38,28);
  message(o.car.name+' · Contact','hit',.72);
}

// Resolve AI against other AI and against through traffic. A road vehicle's
// q coordinate belongs to the queue solver. Exchange velocity but correct
// longitudinal penetration on the racer only, keeping the queue sorted.
function fieldContact(g,o,t,dt){
  const road=!t.rival,dx=t.x-o.x,dz=t.z-o.z;
  const length=road?trafficRange(t.type):4.6;
  const width=road?(o.car.width+widths[t.type])*.46:(o.car.width+t.car.width)*.5;
  const px=width-Math.abs(dx),pz=length-Math.abs(dz);
  if(px<1e-7||pz<1e-7){
    if(px<-.14||pz<-.45)o.contacts?.delete(t);
    return false
  }
  const oldX=(t.prevX??t.x)-o.prevX,oldZ=(t.prevZ??t.z)-o.prevZ;
  const sx=Math.sign(oldX)||Math.sign(dx)||1,sz=Math.sign(oldZ)||Math.sign(dz)||1;
  const intoX=Math.abs(oldX)-width,intoZ=Math.abs(oldZ)-length;
  const side=Math.max(intoX,intoZ)>=-1e-6?intoX*pz>intoZ*px:px<pz;
  const mass=road?trafficMass[t.type]:t.car.weight;
  const share=mass/(mass+o.car.weight);
  const fresh=!o.contacts?.has(t);
  const speed=road?t.speed*3.6:t.v;
  const vx=road?(dt?clamp((t.x-(t.prevX??t.x))/dt,-8,8):0):t.vx;
  const closing=side?(o.vx-vx)*sx:(o.v-speed)*sz/3.6;
  const impulse=Math.max(0,closing)*(fresh?1.09:1);
  if(side){
    o.x=clamp(t.x-sx*width,-o.edge,o.edge);
    if(sx*(t.x-o.x)<width-1e-7){
      if(road){
        t.trackX=t.x-(t.deflect||0);
        t.x=o.x+sx*width;t.deflect=t.x-t.trackX
      }else t.x=o.x+sx*width
    }
    o.vx=clamp(o.vx-sx*impulse*(road?1:share),-8,8);
    if(!road)t.vx=clamp(t.vx+sx*impulse*(1-share),-8,8)
  }else{
    o.z=Math.max(0,t.z-sz*length);
    o.v=Math.max(0,o.v-sz*impulse*3.6*share);
    if(road){
      t.v=Math.max(0,t.v+sz*Math.min(6,impulse*(1-share)));
      t.speed=t.v*g.trafficFlow.road.scale(t.q);
      o.v=sz>0?Math.min(o.v,t.speed*3.6):Math.max(o.v,t.speed*3.6)
    }else t.v=Math.max(0,t.v+sz*impulse*3.6*(1-share))
  }
  if(fresh&&closing>.5){
    (o.contacts??=new WeakSet()).add(t);
    if(typeof collisionDamage!=='undefined'){
      const zone=side?(sx>0?'right':'left'):(sz>0?'front':'rear');
      const loss=side?0:impulse*3.6,kick=side?impulse:0;
      collisionDamage.vehicle?.(o,zone,loss*share,kick*share,mass);
      collisionDamage.vehicle?.(t,zone,loss*(1-share),kick*(1-share),o.car.weight,true)
    }
  }
  return true
}

function moveBot(g,o,dt,field){
  if(o.finishTime)return;
  const wear=o.damage?.total||0;
  const left=g.route.length-o.z;
  const i=Math.floor(o.z);
  // Read the road ahead, lift into bends and carry speed down the straights.
  const bend=Math.min(1,Math.abs(g.path.curve[i+41])*140);
  const wave=Math.sin(o.phase+o.z/146);
  const clear=!g.trafficFlow,light=prefs.density==='light';
  // Without traffic there are no pass bonuses to recharge Speed Mode.
  const cruise=o.pro?(clear?1.05:light?1.067:1.047):(clear?1.037:light?.96:.917);
  const target=o.top*(cruise+.047*wave-bend*(o.pro?.089:.129))*(o.damage?collisionDamage.speed(o):1);
  // A limited catch-up bonus on open stretches. It fades out before the line.
  const gap=g.dist-o.z;
  const draft=clamp((gap-20)/95,-1,1)*clamp((left-95)/270,0,1);
  const junction=signalState(g,lastPassed(g.route.marks,o.z)+1);
  const red=junction&&junction.color!=='green'&&junction.z-o.z<225;
  const stop=red?Math.sqrt(Math.max(0,junction.z-o.z-3)*2*10*12.96):999;
  const bendSpeed=cornerAhead(g,o.z,o.v).best;
  const flow=(1-(g.trafficFlow?.pressure||0)*(o.pro?.09:.17))*(wear>=60?.85:1);
  let speed=Math.max(0,Math.min(target*flow+draft*(o.pro?17:24),bendSpeed*(o.pro?1.01:.88),stop));
  const accel=o.launch*(1-.74*Math.pow(Math.min(1,o.v/o.top),1.65))*(o.damage?collisionDamage.power(o):1)*(wear>=60?.84:1);
  // Scan past adjacent cars. Choose an open lane before braking, then
  // respect the leader's stopping distance until physically clear of it.
  const range=clamp(o.v/3.6*1.3,23,88);
  let blocked=false;
  function follow(x,dz,w,length,v){
    if(dz<=0||dz>range)return;
    const space=(w+o.car.width)/2+.08;
    if(Math.abs(x-o.lane)<space&&v<speed-2)blocked=true;
    if(Math.abs(x-o.x)<space)
      speed=Math.min(speed,Math.sqrt(v*v+2*9*12.96*Math.max(0,dz-length-1.25)))
  }
  follow(g.x,gap,g.car.width,4.6,g.v);
  for(const b of field)if(b!==o)follow(b.x,b.z-o.z,b.car.width,4.6,b.v);
  for(const t of g.traffic){
    if(t.z>o.z+range)break;
    if(t.z>o.z&&!t.ghost&&!t.hidden)follow(t.x,t.z-o.z,widths[t.type],trafficRange(t.type),t.speed*3.6)
  }
  if(blocked&&Math.abs(o.x-o.lane)<.8){
    for(const lane of [o.lane-3.65,o.lane+3.65]){
      if(Math.abs(lane)>o.edge||Math.abs(gap)<22&&Math.abs(g.x-lane)<2.05)continue;
      if(field.some(b=>b!==o&&Math.abs(b.z-o.z)<15&&Math.min(Math.abs(b.x-lane),Math.abs(b.lane-lane))<2.05))continue;
      if(g.traffic.some(t=>!t.ghost&&!t.hidden&&t.z>o.z-9&&t.z<o.z+range*.8&&Math.abs(t.x-lane)<(o.car.width+widths[t.type])*.5+.15))continue;
      o.lane=lane;break
    }
  }
  o.v+=clamp(speed-o.v,-(red?45:32)*dt,accel*dt);
  let steer=clamp((o.lane-o.x)*6,-6.4,6.4);
  if(Math.abs(gap)<6&&steer*(g.x-o.x)>0&&Math.abs(g.x-o.x)<2.6)steer=0;
  o.vx+=(steer-o.vx)*(1-Math.exp(-14*dt));
  o.x=clamp(o.x+o.vx*dt,-o.edge,o.edge);
  if(Math.abs(o.x)===o.edge)o.vx=0;
  if(red&&o.z+o.v*dt/3.6>=junction.z-2)o.v=0;
  o.z+=o.v*dt/3.6;
}

;
/* motorbank.js */
// Original RPM mixer. Recording provenance, edits and attribution in audio/CREDITS.txt.
// Sample offsets are in mono frames at 24 kHz, independent of the device rate.
const engineBanks=(()=>{
 const index={"turbos":{"on":[[4000,74056,9120],[5000,83176,25344],[6000,108520,33760]],"off":[[2000,0,5280],[3000,5280,14880],[4000,20160,25320],[5000,45480,11136],[6000,56616,17440]]},"gt3rs":{"on":[[2000,116653,33600],[3000,150253,7360],[4000,157613,6240],[5000,163853,23424],[6000,187277,25280],[7000,212557,25303],[8000,237860,33780]],"off":[[2000,0,18720],[3000,18720,9120],[4000,27840,4320],[5000,32160,5376],[6000,37536,27680],[7000,65216,27977],[8000,93193,23460]]},"sto":{"on":[[2000,0,5616],[3000,5616,17088],[4000,22704,7128],[6000,29832,29856],[7000,59688,25879]],"off":[]}};
 const names={factory:'Factory',turbos:'911 Turbo',gt3rs:'911 GT3 RS',sto:'Huracán'};
 const memory=new Map();
 function load(ctx,id){
  if(!Object.hasOwn(index,id))return Promise.resolve(null);
  if(memory.has(id))return memory.get(id);
  const pending=(async()=>{
    const response=await fetch('audio/'+id+'.wav');
    if(!response.ok)throw Error('Missing sound');
    const bytes=await response.arrayBuffer(),v=new DataView(bytes);
    // Reject an HTML error response, partial bank, or incompatible WAV. Keeping
    // each loop separate prevents interpolation into the next RPM band.
    const frames=[...index[id].on,...index[id].off].reduce((acc,row)=>acc+row[2],0);
    if(bytes.byteLength!==44+frames*2||v.getUint32(0)!==0x52494646||v.getUint32(8)!==0x57415645||
       v.getUint32(36)!==0x64617461||v.getUint16(20,true)!==1||v.getUint16(22,true)!==1||
       v.getUint32(24,true)!==24000||v.getUint16(34,true)!==16)throw Error('Bad sound');
    function clip([rpm,start,len]){
     const buffer=ctx.createBuffer(1,len,24000),dst=buffer.getChannelData(0);
     for(let i=0;i<len;i++)dst[i]=v.getInt16(44+2*(i+start),true)/32768;
     return {rpm,buffer}
    }
    return {on:index[id].on.map(clip),off:index[id].off.map(clip)}
  })().catch(()=>{memory.delete(id);return null});
  memory.set(id,pending);return pending
 }
 function attach(ctx,out,bank){
   const live=new Map(),filter=ctx.createBiquadFilter();
   filter.type='lowpass';filter.frequency.value=3500;filter.Q.value=-2;
   filter.connect(out);
   let count=0,closed=false;
   function stop(clip,voice){
    live.delete(clip);voice.source.stop(ctx.currentTime+.085);
   }
   function voice(clip,value,rpm,t){
    if(value<.001)return;
    let slot=live.get(clip);
    const rate=Math.min(1.8,Math.max(.24,rpm/clip.rpm));
    if(!slot){
     const source=ctx.createBufferSource(),level=ctx.createGain();
     slot={source,level};live.set(clip,slot);count++;
     source.buffer=clip.buffer;source.loop=true;source.playbackRate.value=rate;
     level.gain.value=0;source.connect(level);level.connect(filter);
     source.onended=()=>{source.disconnect();level.disconnect();if(--count===0&&closed)filter.disconnect()};
     source.start(t);
    }
    slot.source.playbackRate.setTargetAtTime(rate,t,.035);slot.weight=value;slot.last=t
   }
   function blend(clips,power,rpm,t){
    if(!clips.length||power<.001)return;
    let hi=0;
    while(hi<clips.length&&clips[hi].rpm<rpm)hi++;
    if(!hi||hi===clips.length)return voice(clips[hi?hi-1:0],power,rpm,t);
    const a=clips[hi-1],b=clips[hi],x=(rpm-a.rpm)/(b.rpm-a.rpm)*Math.PI/2;
    voice(a,Math.cos(x)*power,rpm,t);voice(b,Math.sin(x)*power,rpm,t)
   }
   return {
    update(rpm,load,gain,cabin){
     if(closed)return;
     const t=ctx.currentTime;
     filter.frequency.setTargetAtTime((cabin?.56:1)*(1150+load*3900+rpm*.42),t,.065);
     for(const v of live.values())v.weight=0;
     // The Turbo pack starts its on-throttle layer at 4000 RPM. Use
     // overrun at low revs so the idle is not pitched down two octaves.
     const x=load*Math.max(0,Math.min(1,(rpm-bank.on[0].rpm*.32)/(bank.on[0].rpm*.54)));
     if(bank.off.length){
      blend(bank.on,Math.sin(x*Math.PI/2)*gain,rpm,t);
      blend(bank.off,Math.cos(x*Math.PI/2)*gain*(.82+.32*load),rpm,t)
     }else blend(bank.on,(.54+.46*load)*gain,rpm,t);
     for(const [clip,v] of live){
      v.level.gain.setTargetAtTime(v.weight,t,.031);
      if(!v.weight&&t-v.last>.155)stop(clip,v)
     }
    },
    close(){
     if(closed)return;
     closed=true;
     for(const [clip,v] of live){v.level.gain.setTargetAtTime(0,ctx.currentTime,.012);stop(clip,v)}
     if(!count)filter.disconnect()
    }
   }
 }
 return {load,attach,names}
})();

// Sound choice stays on this browser. Auditioning a recording never writes
// a preference or changes a car's gearing or engine limits.
const engineRoom=(()=>{
 const known=key=>Object.hasOwn(engineBanks.names,key);
 const notes={turbos:'Turbocharged flat-six',gt3rs:'Naturally aspirated flat-six',sto:'Performante · V10'};
 let choice='factory',previousPage='',sampleCtx,preview,animation,serial=0,previewGain;
 function selected(){
   const key=storage.get('enginePack','factory');
   return known(key)?key:'factory'
 }
 function stop(){
   serial++;if(animation)cancelAnimationFrame(animation);
   animation=0;preview?.stop()
 }
 function open(){
   previousPage=panel;panel='engine';choice=selected();
   const c=mode==='paused'?g.car:cars[ci];
   sheet('Engine sound',
    '<div class="revMeter"><div><b id="revName">'+engineBanks.names[choice]+'</b><span><strong id="revNumber">0</strong> RPM</span></div><div class="revTrack"><i id="revBar"></i></div></div>'+
    '<p id="engineStatus" aria-live="polite">Tap a sound to hear it rev.</p>'+
    Object.entries(engineBanks.names).map(([key,title])=>
     '<button type="button" class="voicePick" data-cmd="listen-'+key+'" aria-pressed="'+(key===choice)+'">'+
     '<span class="listenIcon" aria-hidden="true"></span><span><b>'+(key==='factory'?c.name+' · '+c.engine:title)+'</b><small>'+
       (key==='factory'?'Real engine-family recording + RPM model':notes[key])+'</small></span><em>'+(key==='factory'?'Hybrid':'Recorded')+'</em></button>').join('')+
    '<p class="note">Recordings replace the exhaust note at your car’s RPM. Power and handling stay the same. <a href="audio/CREDITS.txt" target="_blank" rel="noopener">Audio credits</a></p>'+
    btn('useEngine','Use this sound',true))
 }
 function returnPage(){
   stop();
   const last=previousPage;
   if(last==='grid'||last==='online'){panel=last;grid.paint()}
   else if(last==='settings'||last==='detail'||last==='pause')openPage(last);
   else if(mode==='paused')resume();
   else dismiss()
 }
 function meter(rpm,max){
   $('#revNumber').textContent=String(Math.round(rpm/50)*50);
   $('#revBar').style.transform='scaleX('+Math.min(1,rpm/max)+')'
 }
 async function play(key){
   stop();const seq=serial;
   choice=key;
   const title=engineBanks.names[key],status=$('#engineStatus'),apply=$('[data-cmd=useEngine]');
   $('#revName').textContent=title;
   for(const b of $$('.voicePick'))b.setAttribute('aria-pressed',String(b.dataset.cmd==='listen-'+key));
   apply.disabled=true;meter(0,1);status.textContent='Loading '+title+'…';
   const Audio=window.AudioContext||window.webkitAudioContext;
   try{
    if(!sampleCtx){
     sampleCtx=sound.ctx||new Audio();
     previewGain=sampleCtx.createGain();previewGain.gain.value=.35;
     previewGain.connect(sampleCtx.destination);
     preview=createDriveAudio(sampleCtx,previewGain);
    }
    if(sampleCtx.state==='suspended')await sampleCtx.resume();
    if(seq!==serial)return;
    if(key!=='factory'&&!await engineBanks.load(sampleCtx,key))throw Error('Missing recording');
    if(seq!==serial||panel!=='engine')return;
    const car=mode==='paused'?g.car:cars[ci],demo={car,v:0,stats:{top:car.top}};
    powertrain.setup(demo);
    const s=demo.motorState,peak=key==='factory'?s.change:key==='turbos'?6000:key==='sto'?7000:8000;
    const start=sampleCtx.currentTime;
    apply.disabled=false;status.textContent=key==='factory'?'Modelled engine · '+car.name:'Recording · '+title;
    function frame(){
     if(seq!==serial||panel!=='engine'||document.hidden){stop();return}
     const age=sampleCtx.currentTime-start;
     const gas=age>.18&&age<1.96;
     const x=age<=.18?0:age<1.96?Math.sin((age-.18)/1.78*1.56):Math.exp(-(age-1.96)*2.5);
     s.rpm=s.idle+(peak-s.idle)*x;s.rev=s.rpm/(key==='factory'&&!s.petrol?6000:8000);s.spool=x;
     preview.update(demo,gas,false,{engine:1},key,false);meter(s.rpm,peak);
     if(age>3.4){stop();meter(0,1);status.textContent='Tap again to replay or use this sound.';return}
     animation=requestAnimationFrame(frame)
    }
    frame()
   }catch{
    if(seq!==serial)return;
    status.textContent=Audio?'Sound unavailable. Try again or select Factory.':'Audio is unavailable in this browser.';
    apply.disabled=key!=='factory'
   }
 }
 function action(cmd){
   if(cmd==='engine'){open();return true}
   if(panel!=='engine')return false;
   if(cmd.startsWith('listen-')&&known(cmd.slice(7)))play(cmd.slice(7));
   else if(cmd==='useEngine'){
    stop();storage.set('enginePack',choice);sound.pack=choice;
    if(!sound.enabled)sound.toggle();else sound.init();
    returnPage()
   }else if(cmd==='close')returnPage();
   else return false;
   return true
 }
 function button(){
   return '<button class="engineChoice" data-cmd="engine">'+icon('sound')+'Engine sound <b>'+engineBanks.names[sound.pack||'factory']+'</b>'+icon('next')+'</button>'
 }
 return {open,stop,selected,action,returnPage,button}
})();

;
/* track-effects.js */
/* ElevenLabs free sports car sound library, credited in the audio panel.
   Network or decode failure leaves the procedural engine and effects intact. */
(()=>{
  'use strict';
  const banks=new WeakMap();
  const sounds=['engine','drift','nitro'];
  function warm(ctx){
    if(!ctx||banks.has(ctx)||!ctx.decodeAudioData||typeof fetch!=='function')return;
    const bank=Object.create(null);
    banks.set(ctx,bank);
    for(const name of sounds)fetch('/el-'+name+'.mp3',{credentials:'omit',redirect:'error'})
      .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
      .then(b=>ctx.decodeAudioData(b)).then(audio=>{if(audio&&audio.duration<3)bank[name]=audio})
      .catch(()=>{})
  }
  function drive(ctx,bus,scene,boost,drift,rev,cabin=false){
    const bank=banks.get(ctx);
    if(!bank||ctx.state!=='running'||document.hidden||!bus)return;
    const time=ctx.currentTime;
    function play(name,level,rate,duration){
      const audio=bank[name];
      if(!audio)return false;
      try{
        const node=ctx.createBufferSource(),out=ctx.createGain(),len=Math.min(duration,audio.duration/rate);
        const peak=level*(cabin?.62:1);
        node.buffer=audio;node.playbackRate.value=rate;
        out.gain.setValueAtTime(0,time);out.gain.linearRampToValueAtTime(peak,time+.028);
        out.gain.setValueAtTime(peak,time+len*.56);out.gain.linearRampToValueAtTime(0,time+len);
        node.connect(out);out.connect(bus);
        node.onended=()=>{node.disconnect();out.disconnect()};
        node.start(time);node.stop(time+len);return true
      }catch{return false}
    }
    if(!scene.sampleStart)scene.sampleStart=time+.001;
    if(rev&&!scene.revTake&&time-scene.sampleStart<1.56)scene.revTake=play('engine',.15,.94,1.95);
    if(boost&&!scene.surgeTake)scene.surgeTake=play('nitro',.52,1.05,.98);
    if(!boost)scene.surgeTake=false;
    if(drift>.56&&time>=(scene.sampleSlide||0)){
      scene.sampleSlide=time+1.44;
      play('drift',.109,.87+Math.min(1,drift)*.21,.81)
    }
  }
  window.TrackEffects={warm,drive}
})();

;
/* engine.js */
// Drive audio with optional recorded exhaust. All continuous sources run on the Web Audio clock.
// The game thread only moves the filters, gains and playback rates.
function createDriveAudio(ctx, master) {
  'use strict';
  if(typeof window!=='undefined')window.TrackEffects?.warm(ctx);
  const sampleRate = 24000, tau = Math.PI * 2;
  const up = [0, .132, .243, .392, .535, .695, .847, 1.08]; // cockpit ratios
  const eight = [0,.112,.203,.326,.449,.585,.725,.863,1.08];
  const manual = [0,.164,.302,.486,.664,.833,1.08]; // Compass MultiJet, auto-shifted
  const cache = new Map(), recordings=new Map(), recordingJobs=new Map();
  function recording(id){
    if(recordingJobs.has(id))return recordingJobs.get(id);
    const job=fetch('audio/'+id+'.wav').then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{recordings.set(id,b);return b}).catch(()=>null);
    recordingJobs.set(id,job);return job
  }
  let seed = 1733, scene = null, side = 1;
  const unit = v => Math.max(0, Math.min(1, v));
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Each block contains an integral number of engine cycles at 3000 rpm.
  // Separate cylinder pulses give the six and four different firing orders.
  function exhaust(type) {
    if (cache.has(type)) return cache.get(type);
    const multiAir=type==='compasspetrol', multiJet=type==='compass';
    const petrol = type === 'petrol'||type==='macan'||multiAir, six = type === 'v6'||type==='cayenne';
    const cycle = 960, span = cycle / (six ? 6 : 4);
    const buffer = ctx.createBuffer(1, cycle * 47, sampleRate);
    const out = buffer.getChannelData(0);
    const strikes = six ? [1,.86,1.11,.78,1.02,.94] : [1,.79,1.08,.85];
    const impulse = new Float32Array(span), breath = new Float32Array(span);
    for (let j=0; j<span; j++) {
      const fraction = j/span, p = tau*fraction;
      const body = .38*Math.sin(p) + .23*Math.sin(2*p) + .14*Math.sin(3*p);
      const pop = .12*Math.sin(4*p) + .076*Math.sin(5*p) + .05*Math.sin(7*p)
        + (type==='macan'?.15*Math.sin(6*p)+.07*Math.sin(8*p):type==='cayenne'?.08*Math.sin(p)-.06*Math.sin(4*p):0);
      // A light, higher intake rasp on the petrol and a harder, low double
      // pulse with a short metallic clatter on the common-rail diesel.
      const note=multiAir ? -.102*Math.sin(p)+.09*Math.sin(3*p)+.045*Math.sin(6*p) :
        multiJet ? .12*Math.sin(p)+.083*Math.sin(2*p+.43)+.045*Math.sin(8*p) : 0;
      impulse[j] = body + pop * (petrol ? .65 : 1) + note;
      breath[j] = Math.exp(-fraction*(multiJet?10:6.8));
    }
    const crank = new Float32Array(cycle);
    for(let i=0;i<cycle;i++){
      const p=tau*i/cycle;
      crank[i]=(type==='cayenne'?.235:multiJet?.2:multiAir?.07:.12)*Math.sin(2*p) + .055*Math.sin(3*p) + .065*Math.sin(5*p);
    }
    let air = 0, low = 0;
    for (let k=0; k<out.length; k+=span) {
      const pressure = strikes[k/span % strikes.length] * (.91+.18*random());
      const drift = Math.round((random()-.5)*span*(petrol?.015:.034));
      for (let j=0; j<span; j++) {
        const i=k+j, f=(j+drift+span)%span;
        const n = random()*2-1;
        air += .39*(n-air);
        low += .052*(air-low);
        const valve = (multiJet?1.12:petrol?.32:.66)*breath[f]*(air-low);
        out[i] = pressure*(impulse[f]+valve) + crank[i%cycle] + .53*low;
      }
    }
    // Remove the repeating seam without attenuating the whole final pulse.
    const delta = out[0]-out[out.length-1];
    for (let i=0;i<32;i++) out[out.length-1-i]+=delta*(1-i/32);
    cache.set(type,buffer);
    return buffer;
  }
  function texture(raining) {
    const key = raining ? 'rain' : 'road';
    if(cache.has(key)) return cache.get(key);
    const size = Math.round(sampleRate*(raining?3.71:2.69));
    const buffer = ctx.createBuffer(2,size,sampleRate);
    for(let channel=0;channel<2;channel++){
      const out = buffer.getChannelData(channel);
      let low=0,mid=0;
      for(let j=0;j<size;j++){
        const n=random()*2-1;
        low+=.038*(n-low);
        mid+=.37*(n-mid);
        out[j]=raining ? .15*n+.22*mid+.18*low : .42*n+.52*mid+.55*low;
      }
      if(raining){
        // Short scattered droplets on the glass over a continuous rain bed.
        for(let i=0;i<385;i++){
          const offset=Math.floor(random()*(size-900));
          const pitch=(730+random()*3100)*tau/sampleRate;
          const fade=.981+.013*random(), coeff=2*Math.cos(pitch);
          let last=-Math.sin(pitch), sample=0;
          let level=.07+.31*random()**3;
          for(let j=0;j<560;j++){
            out[offset+j]+=level*(.58*sample+random()-.5)*Math.min(1,j/7);
            const next=sample*coeff-last;
            last=sample;sample=next;
            level*=fade;
          }
        }
      }
      for(let i=0;i<72;i++){
        out[i]*=i/72;
        out[size-1-i]*=i/72;
      }
    }
    cache.set(key,buffer);
    return buffer;
  }
  function gain(parent,value=0) {
    const node=ctx.createGain();
    node.gain.value=value;
    node.connect(parent);
    return node;
  }
  function band(parent,kind,hz,q){
    const filter=ctx.createBiquadFilter();
    filter.type=kind;
    filter.frequency.value=hz;
    filter.Q.value=q;
    filter.connect(parent);
    return filter;
  }
  function layer(parent,buffer,kind,frequency,q,offset=0){
    const level=gain(parent), eq=band(level,kind,frequency,q);
    const src=ctx.createBufferSource();
    src.buffer=buffer;src.loop=true;src.connect(eq);
    src.onended=()=>{src.disconnect();eq.disconnect();level.disconnect()};
    src.start(ctx.currentTime,offset);
    return {src,rate:src.playbackRate,hz:eq.frequency,q:eq.Q,level:level.gain};
  }
  // Game sound design. Resonance, load gain and intake rise are tuned
  // by model rather than changing the actual firing rate from the tach.
  const resonance={
    a4:[205,.39,.57],q5:[177,.32,.53],a6:[161,.31,.44],q3:[221,.36,.64],
    q7:[128,.47,.45],q7old:[137,.57,.51],merc:[181,.3,.55],bmw:[266,.53,1.04],
    macan:[230,.56,.94],cayenne:[149,.55,.57],compasspetrol:[323,.44,.86],
    compass:[240,.46,.42],octavia:[216,.43,.67],rapid:[307,.49,.91],city:[373,.51,1.17]
  };
  function begin(type,wet,pack){
    const output=gain(master), env=texture(false);
    const motor=layer(output,exhaust(type),'lowpass',440,-1);
    // Parallel bandpass branch taps the existing source, adding no extra
    // sampler, network requests or idle/background audio.
    const intake=gain(output),resonator=band(intake,'bandpass',250,1.8);
    motor.src.connect(resonator);
    const air=layer(output,env,'lowpass',390,-2,.32);
    const tires=layer(output,env,'bandpass',680,.88,1.42);
    const rain=wet ? layer(output,texture(true),'lowpass',4800,-2) : null;
    output.gain.setTargetAtTime(1,ctx.currentTime,.018);
    const turbo=layer(output,env,'bandpass',1600,4.7,.73);
    // Share the motor clock and source with the exhaust cavity. This
    // preserves phase with the intake and keeps the voice count fixed.
    const pipe=gain(output),cavity=band(pipe,'bandpass',135,1.42);
    motor.src.connect(cavity);
    const cleanMotor=motor.src.onended;
    motor.src.onended=()=>{
      cleanMotor();resonator.disconnect();intake.disconnect();
      cavity.disconnect();pipe.disconnect();output.disconnect()
    };
    const s={type,pack,output,motor,air,tires,rain,turbo,resonator,intake,pipe,cavity,gear:0,last:-1,passTime:-1,ratio:0,cut:-1};
    if(pack==='factory'){
      const id=['petrol','macan','compasspetrol'].includes(type)?'petrol-idle':'diesel-idle';
      recording(id).then(buffer=>{if(scene===s&&buffer&&ctx.state!=='closed')s.recorded=layer(output,buffer,'lowpass',850,.2)});
      recording('bus-idle');recording('petrol-idle');
    }
    if(pack!=='factory'&&typeof engineBanks!=='undefined'){
     engineBanks.load(ctx,pack).then(bank=>{
       if(scene===s&&bank&&ctx.state!=='closed')s.samples=engineBanks.attach(ctx,output,bank)
     })
    }
    return s;
  }
  function stop(){
    const s=scene;
    if(!s)return;
    scene=null;
    const t=ctx.currentTime;
    s.output.gain.cancelScheduledValues(t);
    s.output.gain.setTargetAtTime(0,t,.013);
    s.samples?.close();
    for(const layer of [s.motor,s.air,s.tires,s.rain,s.turbo,s.recorded]){
      if(layer)layer.src.stop(t+.09);
    }
  }
  // The tram and market stalls have real route positions. Their bells are
  // a sparse passing sound, heard once per location through the engine bus.
  // No asset requests, persistent voices or timers are needed for these.
  function streetBell(s,g,t,cabin){
    if(!ctx.createOscillator||typeof local54==='undefined'||!g.path||!g.route||g.roam||g.photo||
       g.v<8||g.tunnel56>.2||t<(s.nextBell||0))return;
    const cells=local54.schedule(g).cells;
    const places=cells?.get(Math.floor((g.dist+13)/32));
    if(!places)return;
    for(const o of places){
      const rail=o.kind==='tram',metro=o.kind==='metro';
      if(!rail&&!metro&&o.kind!=='market'&&o.kind!=='coffee')continue;
      const z=o.z+(rail?53*Math.sin(g.time*.139+o.z*.013):0);
      if(z-g.dist>24||z<g.dist+3||o===s.lastBell)continue;
      const city=g.route.city;
      const hz=rail?987:metro?(city==='Delhi'?554:523):city==='Kolkata'?1397:city==='Delhi'?1175:1568;
      const volume=(cabin?.023:.041)*(rail?1.5:metro?1:.79);
      function ring(start,pitch,vol,len){
        const osc=ctx.createOscillator(),level=gain(s.output);
        osc.type='sine';osc.frequency.value=pitch;
        const pan=ctx.createStereoPanner?.();
        if(pan){osc.connect(pan);pan.pan.value=(o.side||0)*.65;pan.connect(level)}
        else osc.connect(level);
        level.gain.setValueAtTime(.0001,start);
        level.gain.linearRampToValueAtTime(vol,start+.009);
        level.gain.exponentialRampToValueAtTime(.0001,start+len);
        osc.onended=()=>{osc.disconnect();pan?.disconnect();level.disconnect()};
        osc.start(start);osc.stop(start+len+.016)
      }
      ring(t,hz,volume,rail?.78:.39);
      ring(t+.01,hz*(rail?2.47:2.13),volume*.28,.19);
      ring(t+(rail?.22:.135),hz*(metro?1.26:1.01),volume*.71,rail?.74:.34);
      s.nextBell=t+(rail?5:8);s.lastBell=o;break
    }
  }
  function update(g,throttle,rain,profile,pack="factory",cabin=false){
    if(!g||ctx.state==='closed')return;
    const t=ctx.currentTime, id=g.car?.id;
    const multiAir=id==='compasspetrol', multiJet=id==='compass';
    const type=multiAir||multiJet||id==='macan'||id==='cayenne'?id:g.car?.na||id==='bmw'?'petrol':id==='q7'||id==='q7old'?'v6':'tdi';
    if(scene&&(scene.type!==type||scene.pack!==pack))stop();
    if(!scene)scene=begin(type,rain,pack);
    const s=scene;
    // Smooth targets at a fixed upper control rate, even on 120 Hz displays.
    if(t-s.last<.022)return;
    const elapsed=s.last>=0?t-s.last:0;
    s.last=t;
    const speed=Math.max(0,g.v||0), ratio=speed/(g.stats?.top||235);
    const road=unit(speed/210), roll=unit(speed/35);
    const boost=g.boost?1:0, gas=(throttle||boost)&&!g.brake&&!g.assistBraking?1:0;
    const drive=profile?.engine||1;
    s.ratio=ratio;
    const gears=multiJet?manual:type==='cayenne'?eight:up;
    let gear=1;
    while(gear<gears.length-1 && ratio>gears[gear])gear++;
    gear=g.motorState?.gear??gear;
    if(s.gear && gear>s.gear && gas&&!g.motorState?.cvt&&!s.cvt)s.cut=t;
    s.cvt=g.motorState?.cvt;
    s.gear=gear;
    const after=t-s.cut;
    // The dry dual-clutch recovers quickly. The six-speed has a longer lift.
    const shiftTime=multiJet?.31:multiAir?.115:.19;
    const shiftFloor=multiJet?.3:multiAir?.68:.45;
    const shift=g.motorState?.cvt?1:g.motorState?.shift!==undefined?1-g.motorState.shift*(g.motorState.cut??.42):shiftFloor+(1-shiftFloor)*unit((after/shiftTime-.37)/.63);
    const low=gear===1?(multiAir?.103:.14):.418;
    const rev=g.motorState?.rev??unit(low+(.763-low)*(ratio-gears[gear-1])/(gears[gear]-gears[gear-1])+.065*boost);
    const idle=Math.sin(t*13.2)*.0023+Math.sin(t*5.9)*.0032;
    const rpm=g.motorState?.rpm||((type==='petrol'||type==='macan'||multiAir?8000:6000)*(rev+idle));
    const spool=g.car?.na?0:unit(g.motorState?.spool??gas*rev),muffle=cabin?.68:1;
    // Capture the last loaded pressure before the motor model winds down.
    // Short attack on throttle and a falling hiss on lift, reusing the
    // existing intake and turbo voices. Both envelopes use audio-clock time.
    const lift=s.gas===1&&!gas,attack=s.gas===0&&gas;
    s.snap=attack?.55+.45*rev:(s.snap||0)*Math.exp(-elapsed/.115);
    s.vent=g.car?.na||gas?0:lift?s.pressure*roll:(s.vent||0)*Math.exp(-elapsed/.17);
    s.pressure=spool;s.gas=gas;s.cabin=cabin;
    const load=gas*shift, hard=g.brake?1:g.assistBraking?.55:0;
    const slip=unit((g.slip||0)*.87+Math.abs(g.steer||0)*road*.4+Math.abs(g.vx||0)*.038);
    const cell=typeof rainPocket==='function'?rainPocket(g,rain):Number(!!rain);
    const spray=rain?.39+.61*cell:unit(g.wetness||0)*.63;
    streetBell(s,g,t,cabin);
    const target=(param,value,lag)=>param.setTargetAtTime(value,t,lag);
    // Shape the exhaust with the same RPM source. A second audio graph
    // would add latency to swaps and duplicate the existing recorded bank.
    const voice=g.kit57?.voice||0;
    const colour=voice===1?.74:voice===2?1.47:1;
    const gainTrim=voice===1?1.16:voice===2?1.08:1;
    target(s.motor.rate, rpm/3000,after<.14?.043:.079);
    target(s.motor.hz,colour*muffle*(260+rev*380+drive*(load*(id==='city'?790+rev*280:id==='rapid'?610+rev*150:multiAir?920:multiJet?530:660)+boost*460)+spool*190),.06);
    const amount=gainTrim*(.128+.174*rev+.174*load+.065*spool+.061*boost)*drive*shift*(cabin?.84:1);
    const [fundamental,pressure,rise]=resonance[id]||resonance.a4;
    const intakeRise=unit((rpm-900)/((g.car?.engineSpec?.fuel_type==='diesel'?4650:6800)-900));
    const highLift=id==='city'?unit((rpm-4450)/750):0;
    const cracked=unit(((g.damage?.front||0)-34)/66);
    const cutoff=fundamental*(1+rise*intakeRise*1.9+.5*spool+.46*highLift+.65*s.snap);
    target(s.resonator.frequency,cutoff*(cabin?.83:1),.042);
    target(s.intake.gain,amount*(g.kit57?.intake?1.27:1)*pressure*(.28+.69*load+.36*highLift+.15*cracked+.56*s.snap)*(s.samples?.15:1),s.snap>.3?.013:.034);
    // One ignition per cylinder every two revolutions. Follow a low
    // order under load and briefly expose higher harmonics on lift.
    // Larger diesels keep a deeper, less pronounced overrun than petrols.
    const cylinders=g.car?.engineSpec?.cylinders||(['v6','cayenne'].includes(type)?6:4);
    const petrol=type==='petrol'||type==='macan'||multiAir;
    const firing=rpm*cylinders/120;
    const order=voice===1?1:voice===2?3:petrol?2:1.2;
    const transient=unit((rpm-1650)/2300)*roll;
    s.overrun=gas?0:lift?transient*(petrol?1:.52):(s.overrun||0)*Math.exp(-elapsed/(petrol?.22:.14));
    const note=order+s.overrun*(petrol?2.3:1.4);
    const overtone=Math.max(48,firing*note*.86+fundamental*.14);
    const depth=(cylinders===6?.43:petrol?.29:.36)*(voice===1?1.33:voice===2?1.19:1);
    const bark=s.overrun*(.22+.11*Math.sin(t*65));
    target(s.cavity.frequency,overtone,lift?.015:.046);
    target(s.pipe.gain,muffle*(s.samples?.12:1)*(amount*depth*(.45+.9*load)+drive*bark),lift?.012:.039);
    const realMix=s.recorded?Math.max(.08,Math.min(.68,.72-(rpm-850)/4600)):0;
    target(s.motor.level,amount*(s.samples?.09:1-realMix*.65),after<.11?.019:.052);
    if(s.recorded){
      target(s.recorded.rate,Math.max(.72,Math.min(2.1,rpm/850)),.085);
      target(s.recorded.hz,colour*muffle*(850+load*700+rpm*.16),.08);
      target(s.recorded.level,amount*realMix*(cabin?.8:1)*1.6,.08);
    }
    // Spool rises with manifold pressure, then hisses briefly on lift.
    const shaft=g.car?.na?0:unit(g.motorState?.rotor??spool);
    target(s.turbo.hz,muffle*(720+shaft*(gas?1230:370)+rev*840+s.vent*2350),.03);
    target(s.turbo.level,muffle*(spool*(.07+.12*rev)+s.vent*.48)*(s.samples?.42:1),lift?.01:.043);
    if(s.samples)s.samples.update(rpm,load,amount*3.22,cabin);
    // Roadwork chatter follows wheel travel. A bridge joint or kerb
    // changes the body resonance without scheduling more buffer sources.
    const grit=g.onShoulder?.95:g.rough?.75:0;
    const tread=grit*(.68+.32*Math.cos((g.dist||0)*2.8));
    const impact=unit(g.bump||0),surface=unit(tread+impact);
    const elevated=g.path?.elev?.[Math.floor(g.dist)]>1;
    target(s.air.hz,(300+660*road+620*boost+(elevated?235:0))*muffle,.12);
    target(s.air.rate,.65+.49*road+.16*boost,.14);
    target(s.air.level,muffle*roll*(.038+.31*road**1.6+.096*boost+(elevated?.061*road:0)),.12);
    const slide=unit(Math.abs(g.drift||0));
    if(typeof window!=='undefined')window.TrackEffects?.drive(ctx,s.output,s,boost,slide,gas&&g.dist<95,cabin);
    // The loaded contact patch develops a narrower scrub tone on dry
    // tarmac. Reuse the existing tyre voice and the simulation ABS phase.
    const abs=g.chassis?.abs||0;
    const chatter=abs*(.5-.5*Math.cos((g.chassis?.absPhase||0)*Math.PI*2));
    const scrub=unit(Math.max(slide,slip,(g.chassis?.usage||0)-.42)*1.55)*(1-.62*spray)*(1-surface);
    const mass=unit(((g.car?.weight||1610)-1150)/1200);
    const treadHz=440+310*road+430*slip+hard*283+spray*730+slide*460+scrub*(490-220*mass)-240*chatter;
    target(s.tires.q,.88+scrub*3.9,.035);
    target(s.tires.hz,muffle*(treadHz*(1-surface*.69)+70*tread),abs?.011:surface?.023:.07);
    target(s.tires.rate,(.54+.73*road)*(1-.28*surface),.057);
    const tarmac=.071+.108*road+.12*slip+.25*slide+.145*hard+.078*spray+(g.wall?.12:0);
    target(s.tires.level,(cabin?.84:1)*roll*(tarmac+.22*tread+.41*impact+.29*scrub+.19*chatter),abs?.009:surface?.015:.054);
    if(rain&&!s.rain)s.rain=layer(s.output,texture(true),'lowpass',4800,-2);
    if(s.rain){
      const cover=1-.89*unit(g.tunnel56||0);
      const phase=((g.wipeClock||0)/(g.wiper===2?.75:1.55)+.845)%1;
      const stroke=cabin&&g.wiper&&phase<.77?Math.abs(Math.sin(phase/.77*tau)):0;
      const glass=rain?cell*cover:0;
      target(s.rain.level,glass*(.33+.18*road+.11*stroke),.12);
      target(s.rain.hz,(cabin?3100:4100)+glass*1700-stroke*850,.08)
    }
  }
  // A passing car sweeps from near the centre of the windscreen to one side.
  function pass(close,type,lateral){
    const s=scene,t=ctx.currentTime;
    if(!s||s.ratio<.12||t-s.passTime<.14||ctx.state==='closed')return;
    s.passTime=t;
    side=Number.isFinite(lateral)&&Math.abs(lateral)>.05?Math.sign(lateral):-side;
    // A bus displaces a long, low wake. A two-wheeler cuts through with
    // a shorter, brighter sweep. Both follow the side of the passed vehicle.
    const heavy=type==='bus'||type==='school'||type==='truck';
    const light=type==='auto'||type==='bike'||type==='scooter'||type==='zepto'||type==='blinkit'||type==='zomato'||type==='swiggy';
    const amount=unit(s.ratio),len=(.53-.24*amount)*(heavy?1.38:light?.74:1);
    const pitch=heavy?.68:light?1.38:1,glass=s.cabin?.69:1;
    const level=gain(s.output), eq=band(level,'bandpass',(close?1350:950)*pitch*glass,.81);
    const source=ctx.createBufferSource();
    source.buffer=texture(false);
    source.connect(eq);
    let pan=null;
    if(ctx.createStereoPanner){
      pan=ctx.createStereoPanner();
      level.disconnect();level.connect(pan);pan.connect(s.output);
      pan.pan.setValueAtTime(.19*side,t);
      pan.pan.linearRampToValueAtTime(.88*side,t+len*.65);
    }
    level.gain.setValueAtTime(0,t);
    level.gain.linearRampToValueAtTime((close?.73:.39)*(.62+.38*amount)*glass,t+len*.12);
    level.gain.exponentialRampToValueAtTime(.0001,t+len);
    eq.frequency.exponentialRampToValueAtTime(207*pitch,t+len*.93);
    source.playbackRate.setValueAtTime((1.05+.47*amount)*pitch,t);
    source.playbackRate.exponentialRampToValueAtTime(.59*pitch,t+len*.78);
    source.onended=()=>{
      source.disconnect();eq.disconnect();level.disconnect();if(pan)pan.disconnect();
    };
    source.start(t,random());source.stop(t+len+.018);
    const buffer=recordings.get(heavy?'bus-idle':'petrol-idle');
    if(buffer){
      const motor=ctx.createBufferSource(),level=gain(s.output),eq=band(level,'lowpass',1600*pitch*glass,.2);
      motor.buffer=buffer;motor.connect(eq);let stereo=null;
      if(ctx.createStereoPanner){stereo=ctx.createStereoPanner();level.disconnect();level.connect(stereo);stereo.connect(s.output);stereo.pan.setValueAtTime(.18*side,t);stereo.pan.linearRampToValueAtTime(.85*side,t+len*.7)}
      motor.playbackRate.setValueAtTime((1.24+.48*amount)*pitch,t);motor.playbackRate.linearRampToValueAtTime(.84*pitch,t+len);
      level.gain.setValueAtTime(.0001,t);level.gain.linearRampToValueAtTime((close?.18:.09)*glass*(heavy?1.3:1),t+.06);level.gain.exponentialRampToValueAtTime(.0001,t+len);
      motor.onended=()=>{motor.disconnect();eq.disconnect();level.disconnect();stereo?.disconnect()};motor.start(t);motor.stop(t+len+.018)
    }
  }
  return {update,stop,pass};
}

;
/* monsoon.js */
// Rain is clocked to the race. A pause, camera switch or restart does not
// change where a raindrop is, or which part of the glass was just wiped.
var {drawWetRoad, drawMonsoon, rainPocket, drawWeatherLens} = (() => {
  const pi = Math.PI, unit = v => Math.max(0, Math.min(1, v));
  let seed = 945184;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const field = Array.from({length: 240}, () => ({
    x:rand(), y:rand(), start:rand(), size:rand(), speed:.68 + .66*rand()
  }));
  const trafficWidth = {swiggy:.86,zomato:.86,zepto:.86,blinkit:.86,school:2.45,bike:.86,truck:2.55, cab:1.94, van:1.76, auto:1.33, bus:2.55};
  // Rain cells move slowly across a fixed corridor. Every camera and the
  // audio engine sample the same field without changing grip or race time.
  function rainPocket(g,wet){
    if(!wet)return 0;
    const route=g.route||{},city=route.city;
    const d=(g.dist||0)+(g.time||0)*3.25;
    const phase=(route.i||0)*1.81+(city==='Kolkata'?2.4:city==='Delhi'?4.1:.3);
    const cell=.5+.32*Math.sin(d*.0087+phase)+.18*Math.sin(d*.023-phase);
    // The dedicated wet-night route starts in an established rain band;
    // retain spatial variation and the natural underpass transition.
    if(g.daily?.monsoon)return .76+.24*cell;
    const local=city==='Kolkata'?.52:city==='Delhi'?.32:.39;
    const sample=g.liveWeather&&g.cityWeather;
    const observed=sample?.rain>0?.76+.24*unit(sample.rain/5):1;
    const start=(g.weather||g.liveWeather)?.32+.68*unit((g.wetness??1)*2.5):1;
    return (local+(1-local)*cell)*observed*start
  }
  let images, glass;
  function surface(w,h) {
    const a = document.createElement('canvas');
    a.width=w; a.height=h;
    return a.getContext('2d');
  }

  // Bake very small textures for surface ripples and refracted highlights.
  function glint(tint,core) {
    const c=surface(48,96);c.scale(.5,.5);
    c.save();c.scale(1,2);
    const halo=c.createRadialGradient(48,41,2,48,41,48);
    halo.addColorStop(0,tint);halo.addColorStop(1,tint+'00');
    c.globalAlpha=.37;c.fillStyle=halo;c.fillRect(0,0,96,96);
    c.restore();
    for(let i=0;i<350;i++){
      const y=rand(), a=Math.sin((.16+.84*y)*pi);
      const breadth=5+rand()*(17+14*y);
      const x=48+(rand()-.5)*(14+28*y);
      c.fillStyle=i%7?tint:core;
      c.globalAlpha=(.05+.43*rand())*a;
      c.fillRect(x-breadth*.5,192*y,breadth,.6+rand()*2);
    }
    return c.canvas;
  }
  function artwork(){
    if(images)return images;
    // Wet glass scatters a brake lamp into a hot centre and a wider red veil.
    const bloom=surface(96,96),warm=bloom.createRadialGradient(48,48,0,48,48,48);
    for(const [r,tint] of [[0,'#fff6d7'],[.09,'#ff8b52ed'],[.21,'#ff3b18b0'],[.48,'#ff311449'],[1,'#ff301100']])warm.addColorStop(r,tint);
    bloom.fillStyle=warm;bloom.fillRect(0,0,96,96);
    const halo=surface(112,112),cool=halo.createRadialGradient(56,56,0,56,56,56);
    for(const [r,col] of [[0,'#fffef7'],[.11,'#d5edffed'],[.29,'#9fc7ff75'],[1,'#6c95ef00']])cool.addColorStop(r,col);
    halo.fillStyle=cool;halo.fillRect(0,0,112,112);
    const c=surface(16,20);c.scale(.5,.5);
    const rim=c.createLinearGradient(0,2,5,36);
    rim.addColorStop(0,'#fcffffd5');rim.addColorStop(.28,'#789bb52a');
    rim.addColorStop(.59,'#0e233434');rim.addColorStop(.81,'#06101cd6');
    rim.addColorStop(1,'#bce4ffb5');
    c.fillStyle=rim;
    c.beginPath();c.moveTo(15,2);
    c.bezierCurveTo(25,1,31,17,28,27);c.bezierCurveTo(24,40,5,39,3,25);
    c.bezierCurveTo(1,17,7,4,15,2);c.fill();
    c.strokeStyle='#06122191';c.lineWidth=1.5;c.stroke();
    c.strokeStyle='#efffff';c.lineCap='round';c.lineWidth=3;
    c.beginPath();c.moveTo(8,15);c.quadraticCurveTo(9,10,14,8);c.stroke();
    c.fillStyle='#ffffff';c.beginPath();c.arc(21,29,2,0,pi*2);c.fill();
    return images={bead:c.canvas,bloom:bloom.canvas,halo:halo.canvas,red:glint('#ff391e','#ffba75'),
      amber:glint('#ffd68e','#fffbe1'),silver:glint('#b3dbff','#f2fcff')};
  }

  // Bake the bottom edge of the real rear texture into a rippled road
  // reflection. The weak keys let replaced or customised cars be freed.
  // No framebuffer readback or per-frame per-pixel work.
  const mirrored=new WeakMap();
  function reflect(c,img,x,y,width,alpha){
    if(!img?.width||!img.height||width<18||alpha<=0)return;
    let tile=mirrored.get(img);
    if(!tile){
      const b=surface(88,54);
      for(let j=0;j<54;j++){
        const t=j/54,shift=(1+4*t)*Math.sin(j*5.16);
        b.globalAlpha=(1-t)**1.8*(.61+.34*Math.cos(j*7.66));
        b.drawImage(img,0,img.height*(1-(j+1)/65),img.width,img.height/54,4+shift,j,80,1)
      }
      tile=b.canvas;mirrored.set(img,tile)
    }
    c.globalAlpha=alpha;
    c.drawImage(tile,x-width*.55,y,width*1.1,width*.55)
  }
  function drawWetRoad(c,w,h,g,project,hor,back){
    const a=artwork(),d=g.dist, R=g.half, night=g.night;
    const detail=typeof renderScale==='undefined'||renderScale>.78;
    const near=d-.74*back, rows=[near,d,d+2,d+4,d+7,d+11,d+17,d+25,d+36,d+52,d+75].map(project);
    c.save();
    c.beginPath();
    for(const p of rows)c.lineTo(p.x-R*p.u,p.y);
    for(let i=rows.length-1;i>=0;i--){
      const p=rows[i];c.lineTo(p.x+R*p.u,p.y);
    }
    c.closePath();c.clip();
    const wash=c.createLinearGradient(0,hor,0,h);
    wash.addColorStop(0,night?'#a4c8f41a':'#c8eaff47');
    wash.addColorStop(.34,night?'#4779a321':'#9fbdd132');
    wash.addColorStop(1,'#03132669');
    c.fillStyle=wash;c.fillRect(0,0,w,h);

    // Shallow puddles follow world coordinates instead of the screen.
    for(let k=Math.floor(d/13);k<=(d+42)/13;k++){
      const q=field[((k%field.length)+field.length)%field.length],z=k*13+q.start*10;
      if(z<near||q.size<.16)continue;
      const p=project(z),b=project(z+1.2+q.size*2),x=p.x+(q.x*2-1)*(R-.9)*p.u;
      const rx=Math.max(1,p.u*(.25+q.size*.85)),ry=Math.max(.5,(p.y-b.y)*.6);
      const y=(p.y+b.y)*.5;
      if(y>h+ry||x+rx<0||x-rx>w)continue;
      c.globalAlpha=night?.36:.31;c.fillStyle=night?'#0b1931':'#345472';
      c.beginPath();
      for(let i=0;i<16;i++){
        const t=i*pi/8,s=.81+.18*Math.sin((k+i)*3.6)+.09*Math.cos(i*5.43);
        c.lineTo(x+rx*Math.cos(t)*s,y+ry*Math.sin(t)*s);
      }
      c.closePath();c.fill();
      if(detail){
        c.save();c.clip();c.globalAlpha=night?.47:.58;
        c.drawImage(a.silver,x-rx,y-ry,2*rx,2.2*ry);c.restore()
      }
    }
    // Broken longitudinal highlights, locked to the asphalt as it scrolls.
    for(let k=Math.floor(near*.5);k<=(d+29)*.5;k++){
      const q=field[(k+field.length)%field.length],z=k*2+q.start*1.9;
      if(z<near)continue;
      const p=project(z), b=project(z+1+q.size*3.2);
      const sw=p.u*(1+q.speed),sh=Math.max(1,p.y-b.y);
      c.globalAlpha=(night?.09:.17)*q.speed;
      c.drawImage(a.silver,p.x+R*(2*q.x-1)*p.u-sw*.5,b.y,sw,sh);
      c.drawImage(a.silver,p.x+R*(2*q.y-1)*p.u-sw*.25,b.y,sw*.5,sh*1.3);
    }
    if(night && g.route.deck!=='double'){
      const spacing=g.route.theme==='country'?80:g.route.theme==='local'?30:40;
      for(let z=Math.max(spacing,Math.ceil(d/spacing)*spacing);z<d+133;z+=spacing){
        const p=project(z), sw=2.9*p.u;
        c.globalAlpha=.72*unit((133-z+d)/45);
        for(const n of [-1,1]){
          c.drawImage(a.amber,p.x+n*(R-.6)*p.u-sw*.5,p.y,sw,p.u*10);
        }
      }
    }
    function tail(p,x,sw,alpha){
      c.globalAlpha=alpha;
      for(const n of [-1,1])c.drawImage(a.red,x+n*.345*sw-.27*sw,p.y-.055*sw,.54*sw,1.16*sw);
    }
    for(const t of g.traffic){
      if(t.passed||t.z<d-.4||t.z>d+75)continue;
      const p=project(t.z);
      const x=p.x+t.x*p.u,sw=p.u*(trafficWidth[t.type]||1.9);
      const stop=unit(1-(t.v??t.speed??6)/5),shine=unit((75-t.z+d)/30);
      const alpha=shine*((night?.72:.39)+stop*.26);
      const scooter=trafficWidth[t.type]<1;
      if(detail&&!scooter&&t.z<d+36&&x>-sw&&x<w+sw&&typeof localTrafficSprite==='function'&&typeof trafficArt!=='undefined'&&trafficArt){
        const rear=localTrafficSprite(trafficArt,t.police?'':g.route.city,t.type);
        reflect(c,rear,x,p.y,sw,shine*(night?.30:.43))
      }
      if(scooter){c.globalAlpha=alpha;c.drawImage(a.red,x-.26*p.u,p.y,.52*p.u,1.1*p.u)}
      else tail(p,x,sw,alpha);
      // Lamp offsets measured from each sprite's ground anchor in body widths.
      if(stop>0&&t.z>d&&t.z<d+34&&x>-sw&&x<w+sw){
        const [offset,height]=lampOffsets[t.type]||[0,.78];
        const size=Math.min(scooter?sw:sw*.6,h*.19),y=p.y-sw*height;
        c.globalAlpha=stop*unit((34-t.z+d)/16)*(night?.91:.69);
        if(scooter)c.drawImage(a.bloom,x+(t.lean||0)*sw*height-size/2,y-size/2,size,size);
        else {
          for(const n of [-1,1])c.drawImage(a.bloom,x+n*sw*offset-size/2,y-size/2,size,size);
          if(t.type==='cab'||t.type==='van')c.drawImage(a.bloom,x-size*.35,p.y-sw*(t.type==='cab'?.49:1)-size*.35,size*.7,size*.7);
        }
      }
    }
    if(g.rival&&!g.rival.finishTime&&g.rival.z>=d&&g.rival.z<d+75){
      const o=g.rival,p=project(o.z);
      tail(p,p.x+o.x*p.u,p.u*o.w,(night?.86:.45)*unit((75-o.z+d)/30)*unit((o.z-d)/3));
    }
    if(back>2){
      const p=rows[1];
      const px=p.x+g.x*p.u,sw=p.u*g.car.width;
      if(detail)reflect(c,g.sprite,px,p.y,sw,night?.43:.61);
      tail(p,px,sw,g.brake?.92:night?(g.daily?.monsoon?.8:.62):.23);
    }
    c.restore();
  }
  const lampOffsets={auto:[.38,.37],bus:[.415,.35],school:[.415,.38],truck:[.42,.28],cab:[.325,.35],van:[.39,.36]};

  // Return phase of the outbound pass. Each blade sweeps a circular sector.
  // Precompute these crossings on resize so the per-frame wipe is a time test.
  function windscreen(w,h){
    if(glass && glass.w===w && glass.h===h)return glass;
    const twin=w/h>1.22, radius=twin?Math.min(.446*w,.687*h):.66*h;
    const pivots=twin?[.485*w,.945*w]:[.78*w];
    const base=.12, angle=twin?1.425:1.755, pivotY=.765*h;
    const drops=field.map(q=>{
      const x=q.x*w, y=q.y*.754*h, crossings=[];
      for(const pivot of pivots){
        const dx=pivot-x,dy=pivotY-y,r=Math.hypot(dx,dy);
        const arc=(Math.atan2(dy,dx)-base)/angle;
        if(r<radius*.12||r>radius||arc<0||arc>1)continue;
        const at=Math.acos(1-2*arc)/(2*pi)*.77;
        crossings.push(at,.77-at);
      }
      return {x,y,crossings};
    });
    return glass={w,h,pivots,radius,pivotY,angle,base,drops};
  }

  function wipe(c,s,phase,film){
    const r=s.radius, t=Math.min(phase/.77,1);
    const angle=s.base+s.angle*(.5-.5*Math.cos(t*2*pi));
    c.lineCap='round';c.lineJoin='round';
    for(const pivot of s.pivots){
      c.save();c.translate(pivot,s.pivotY);
      // Narrow fan of water displaced at the leading edge.
      if(t<1){
        c.beginPath();c.arc(0,0,r,pi+s.base,pi+angle);
        c.strokeStyle='#d7ebff3c';c.lineWidth=r*.004;c.stroke();
        // The blade leaves a transient comb of fine wet arcs behind it.
        // Batch all seven arcs, including the pooled outer lip, in one path.
        const forward=t<.5,tail=forward?Math.max(s.base,angle-.48):Math.min(s.base+s.angle,angle+.48);
        c.globalAlpha=film;
        c.beginPath();
        const co=Math.cos(angle),si=Math.sin(angle);
        for(let j=0;j<7;j++){
          const span=r*(.23+.126*j);
          c.moveTo(-span*co,-span*si);c.arc(0,0,span,pi+angle,pi+tail,forward);
        }
        c.strokeStyle='#d8eeff50';c.lineWidth=Math.max(.65,r*.0027);c.stroke();
        // Front of the blade pushes a thicker wave in the direction of travel.
        c.rotate((forward?1:-1)*.021);
        c.beginPath();c.moveTo(-.23*r*co,-.23*r*si);c.lineTo(-r*co,-r*si);
        c.strokeStyle='#e2f6ff7a';c.lineWidth=r*.009;c.stroke();
        c.rotate((forward?-1:1)*.021);c.globalAlpha=1;
      }
      c.rotate(angle+pi);c.scale(r,r);
      function stroke(color,width){
        c.strokeStyle=color;c.lineWidth=width;c.stroke();
      }
      c.beginPath();c.moveTo(.126,0);c.quadraticCurveTo(.58,.008,1,0);
      if(t<1)stroke('#c8e8ff48',.027);
      stroke('#0a0e15',.013);stroke('#363f49',.004);
      c.beginPath();c.moveTo(0,0);c.lineTo(.25,-.023);c.lineTo(.545,0);
      stroke('#10151b',.021);stroke('#434e58',.006);
      c.fillStyle='#080c10';c.fillRect(.498,-.012,.078,.026);
      c.fillStyle='#647284';c.fillRect(.51,-.008,.055,.004);
      c.restore();
    }
  }

  // Capture light only from actual nearby lamps. Projection is provided by
  // the active camera, so the halos turn with traffic on bends and flyovers.
  function drawWeatherLens(c,w,h,g,hor,day,wet,items,project){
    const dusk=!day&&!g.night;
    if(!dusk&&!g.night&&!wet)return;
    const rain=rainPocket(g,wet),outside=1-(g.tunnel56||0);
    c.save();
    if(dusk){
      const grade=c.createLinearGradient(0,0,0,h);
      grade.addColorStop(0,'#181a55a4');grade.addColorStop(unit(hor/h*.84),'#91395f3b');
      grade.addColorStop(unit(hor/h),'#ff9b502e');grade.addColorStop(1,'#18254a45');
      c.globalAlpha=outside*(1-.55*rain);c.fillStyle=grade;c.fillRect(0,0,w,h)
    }
    let budget=typeof renderScale!=='undefined'&&renderScale<.76?2:5;
    for(let i=items.length-1;i>=0&&budget;i--){
      const o=items[i],d=o.z-g.dist;
      if(d<4||d>46||!o.type||o.parked||o.ghost||o.hidden||o.streetUser||o.type==='person')continue;
      const white=o.opposing||o.type==='ebike';
      const stop=o.brake||o.v<2;
      if(!white&&!stop&&!g.night&&!dusk)continue;
      const width=o.w||trafficWidth[o.type]||1.9,large=width>2.25,bike=width<1;
      const p=project(o.z-(bike?.82:large?4:2),o.x||0);
      if(!(p.u>0)||!Number.isFinite(p.x+p.y))continue;
      const span=p.u*width,y=p.y-p.u*(bike?.79:large?.94:.69);
      if(p.x+span<0||p.x-span>w||y<0||y>h)continue;
      const a=artwork(),img=white?a.halo:a.bloom;
      const r=Math.min(h*.087,span*(white?.36:bike?.56:.24))*(1+.27*rain);
      const dx=bike?0:span*.34;
      c.globalAlpha=unit((46-d)/23)*unit((d-4)/5)*(white?.68:stop?.56:.24)*(.71+.29*rain);
      c.drawImage(img,p.x-dx-r,y-r,2*r,2*r);
      if(dx)c.drawImage(img,p.x+dx-r,y-r,2*r,2*r);
      if(g.night&&rain>.3){
        // A restrained horizontal veil catches on the wet lens. Anchor it
        // to the actual moving traffic lamps, never to screen coordinates.
        const glow=white?a.silver:a.red;
        c.globalAlpha*=.42*rain;
        c.drawImage(glow,p.x-dx-2.25*r,y-r*.11,r*4.5,r*.22);
        if(dx)c.drawImage(glow,p.x+dx-2.25*r,y-r*.11,r*4.5,r*.22)
      }
      budget--
    }
    c.restore()
  }

  function drawMonsoon(c,w,h,g,hor,cabin){
    const night=g.night,time=g.time,velocity=unit(g.v/235);
    const size=Math.min(w,h), end=cabin?h*.76:h;
    // The windshield retains its beads under cover, but the rain in
    // the air falls away through the transition into an underpass.
    const outside=1-(g.tunnel56||0);
    const a=artwork(),cell=rainPocket(g,true);
    c.save();
    const mist=c.createLinearGradient(0,0,0,h);
    mist.addColorStop(0,night?'#0211278a':'#12294091');
    const horizon=unit(hor/h);
    mist.addColorStop(horizon*.82,night?'#334d6b36':'#58748c56');
    mist.addColorStop(horizon,night?'#a2c9ff31':'#d0e4ec53');
    mist.addColorStop(unit(horizon+.15),'#617d9212');
    mist.addColorStop(1,night?'#02132e2c':'#10294239');
    c.globalAlpha=outside*(.35+.65*cell);c.fillStyle=mist;c.fillRect(0,0,w,end);

    // Three batches of streaks. Distance advances their phase continuously
    // under acceleration. The streaks fan away from the vanishing point.
    const storm=!!g.daily?.monsoon,count=storm?(size<560?55:80):size<560?40:65;
    const drift=(g.route?.city==='Kolkata'?-.044:.027)+.012*Math.sin(time*.83)+.027*(g.steer||0)*velocity;
    const clock=time*1.23+g.dist*.012;
    for(let band=0;outside>.02&&band<3;band++){
      const length=(.013+.009*band)*(1+velocity*.82)*(storm?1.18:1);
      c.lineWidth=Math.max(.62,size*(.00075+band*.00046));
      c.strokeStyle=night?'#daeeff':'#f1fbff';
      c.globalAlpha=(.13+band*.063)*(cabin?.78:storm?1.23:1)*outside*(.24+.86*cell);
      c.beginPath();
      for(let i=0;i<count;i++){
        const q=field[i+band*(storm?80:65)],t=(q.start+clock*q.speed)%1;
        const y=(t*1.13-.085)*end;
        const slope=(q.x-.5)*velocity*1.24-drift;
        const x=q.x*w+(t-.48)*slope*size;
        const len=length*q.speed;
        c.moveTo(x,y);c.lineTo(x+len*slope*size,y+len*size);
      }
      c.stroke();
    }
    const off=g.wiper===0,phase=off?.845:((g.wipeClock??time)/(g.wiper===2?.75:1.55)+.845)%1;
    const s=cabin?windscreen(w,h):null;
    // Heavy rain and road spray refill the wiped area faster. A fast
    // blade makes another pass before most drops have time to form.
    // Following a bus in the same lane throws more spray onto the glass.
    let wake=0;
    if(cabin&&velocity>.05)for(const t of g.traffic||[]){
      const gap=t.z-g.dist;
      if(gap<=1||gap>28||t.hidden||t.parked||t.passed||t.ghost)continue;
      const size=trafficWidth[t.type]||1.9,dx=Math.abs(t.x-g.x);
      if(dx<2.8)wake=Math.max(wake,unit(1-gap/28)*unit(1-dx/2.8)*unit(size/2.4)*velocity)
    }
    const rain=unit(g.wetness??1),film=unit((.27+.54*rain+.19*velocity)*(.36+.64*outside)*(.52+.48*cell)+.39*wake);
    const refill=(g.wiper===2?.53:1)*film;
    let lamp=0;
    if(cabin&&night&&!g.roam&&g.traffic){
      for(const t of g.traffic){
        if(t.hidden||t.ghost||!t.brake)continue;
        const gap=t.z-g.dist;
        if(gap>0&&gap<25&&Math.abs(t.x-g.x)<4)lamp=Math.max(lamp,1-gap/25)
      }
    }
    let flares=0;
    const n=cabin?(size<520?99:148):storm?95:58;
    for(let i=0;i<n;i++){
      const q=field[i], drop=s?.drops[i];
      const x=cabin?drop.x:q.x*w;
      const edge=Math.max(Math.abs(q.x-.5)*2,Math.abs(q.y-.46)*1.8);
      if(!cabin && edge<.74)continue;
      const age=(q.start+time*(.35+q.speed*.15))%1;
      let opacity=unit(age*12)*unit((1-age)*6);
      if(cabin&&!off){
        for(const at of drop.crossings){
          const elapsed=(phase-at+1)%1;
          opacity*=unit((elapsed*refill-.067-q.size*.211)*5);
        }
      }
      if(opacity<.05)continue;
      // Large droplets run down slowly. Small ones cling, then the
      // blade's swept sector clears them in the precomputed crossing order.
      const travel=age*age*size*(cabin?q.size**3*.023:.026);
      const y=(cabin?drop.y:q.y*h)+travel;
      const r=Math.max(1.9,size*(.0034+q.size*q.size*.012));
      c.globalAlpha=Math.min(1,opacity*(.32+.54*edge)*(.44+.56*cell+.28*wake)*(cabin?.48+.52*outside:.08+.92*outside));
      if(cabin&&travel>4&&r>6){
        c.strokeStyle=night?'#b6d3f331':'#eaf3ff47';c.lineWidth=r*.18;
        c.beginPath();c.moveTo(x,y-r*.26);c.quadraticCurveTo(x+r*.22,y-travel*.7,x-r*.13,y-travel);c.stroke()
      }
      if((cabin||storm)&&night&&q.size>.7&&flares<12&&Math.abs(y-hor)<size*.22){
        // Bounded lens halos only, no sampling the framebuffer.
        const warm=lamp>.04&&Math.abs(x-w*.5)<size*.37;
        const alpha=c.globalAlpha;
        c.globalAlpha=alpha*(warm?lamp*.83:.32);
        c.drawImage(warm?a.bloom:a.silver,x-2*r,y-2*r,4*r,4*r);
        c.globalAlpha=alpha;flares++;
      }
      c.drawImage(a.bead,x-r*.5,y-r*.65,r,r*1.26);
    }
    c.globalAlpha=1;
    if(cabin)wipe(c,s,phase,film);
    c.restore();
  }
  return {drawWetRoad,drawMonsoon,rainPocket,drawWeatherLens};
})();

;
/* challenge.js */
'use strict';
function rivalHUD(g) {
 const o=g.rival,tag=$('#position'),mark=$('#rivalMark');
 tag.hidden=mark.hidden=!o;
 if(!o)return;
 if(g.extraRivals?.length&&!g.multi){
   if(g.bestBot){
     $('#position strong').textContent='P'+g.rank+' / '+g.fieldSize;
     $('#position span').textContent=g.bestBot.car.name;
     $('#position b').textContent=g.margin+(g.victory?' lead':' back');
     tag.classList.toggle('leading',g.victory);
     return;
   }
   const bots=[o,...g.extraRivals].sort((a,b)=>b.z-a.z||a.finishTime-b.finishTime);
   const ahead=bots.filter(b=>b.z>g.dist||b.finishTime).length;
   g.rank=ahead+1;
   bots.forEach((b,i)=>b.tag='P'+(i<ahead?i+1:i+2));
   const next=bots[Math.max(0,ahead-1)],gap=Math.abs(next.z-g.dist);
   tag.classList.toggle('leading',!g.awaitThrottle&&!ahead);
   $('#position strong').textContent=g.awaitThrottle?(o.pro?'Pro':'Club'):'P'+g.rank+' / '+g.fieldSize;
   $('#position span').textContent=g.awaitThrottle?'Practice':next.tag+' · '+next.car.name;
   $('#position b').textContent=g.awaitThrottle?bots.length+' AI':next.finishTime?'Finished':gap<1?'Level':formatDistance(gap)+(ahead?' back':' lead');
   mark.style.left=next.z/g.route.length*100+'%';
   return;
 }
 const diff=g.dist-o.z,lead=diff>0;
 const gap=Math.abs(diff), level=o.pro?'Pro':'Club';
 tag.classList.toggle('leading',lead);
 $('#position strong').textContent=g.awaitThrottle?level:lead?'1 / 2':'2 / 2';
 $('#position span').textContent=o.car.name;
 $('#position b').textContent=g.awaitThrottle?'Rival':o.finishTime?'Finished':gap<1?'Level':formatDistance(gap)+(lead?' lead':' back');
 mark.style.left=o.z/g.route.length*100+'%';
}
function finishRival(g,dt){
 if(!g.rival)return;
 const playerTime=g.time-Math.max(0,g.dist-g.route.length)*3.6/Math.max(1,g.v);
 // Project any remaining distance at current speed when red-light
 // penalties can still change the finish order.
 const gapTo=r=> (r.finishTime?playerTime-r.finishTime:-(g.route.length-r.z)*3.6/Math.max(1,r.v)-(g.time-playerTime))+(g.reds||0)*5;
 const bots=[g.rival,...(g.extraRivals||[])].sort((a,b)=>gapTo(b)-gapTo(a));
 const rival=bots[0],gap=gapTo(rival);
 g.rank=1+bots.filter(r=>gapTo(r)>=0).length;
 g.fieldSize=bots.length+1;g.bestBot=rival;
 g.victory=g.rank===1;
 g.margin=g.victory&&!g.reds?formatDistance(Math.max(1,Math.round((g.route.length-rival.z)+Math.min(dt,g.time-playerTime)*rival.v/3.6))):Math.abs(gap).toFixed(2)+' s';
 if(g.victory){
   const k=recordKey(g.route),won=storage.get('wins',{});
   if(!won[k]||rival.pro){won[k]=rival.pro?'Pro':'Club';storage.set('wins',won)}
 }
}
function rivalResult(){
 if(!g.rival)return '';
 const damage=' <div class="rivalWear">'+[g.rival,...(g.extraRivals||[])].filter(b=>!b.ghost).map(b=>'<span>'+b.car.name+' · '+Math.round(b.damage?.total||0)+'% damage</span>').join('')+'</div>';
 if(g.extraRivals?.length&&!g.multi){
   return '<p class="outcome">P'+g.rank+' / '+g.fieldSize+' · '+(g.rival.pro?'Pro':'Club')+
     ' · '+g.margin+(g.victory?' ahead of ':' behind ')+g.bestBot.car.name+(g.record?' · New best time':'')+'</p>'+damage
 }
 return '<p class="outcome">'+(g.victory?'Beat the ':'Finished behind the ')+g.rival.car.name+' by '+g.margin+' · '+(g.rival.pro?'Pro':'Club')+(g.record?' · New best time':'')+'</p>'+damage
}
function rivalTag(c,g,o,x,y,sw){
 const gap=o.z-g.dist;
 if(gap>134||gap<-.1||x<0||x>W)return;
 const size=clamp(H*.022,12*raster,19*raster);
 c.save();
 c.globalAlpha*=clamp((134-gap)/35,0,1);
 c.translate(x,y-size*.45);
 c.fillStyle=o.colour||(o.tag?.startsWith('RED ')?'#ff7781':'#5aeaff');c.strokeStyle='#071421';c.lineWidth=size*.16;
 c.beginPath();c.moveTo(-size*.51,-size*.67);c.lineTo(0,0);c.lineTo(size*.51,-size*.67);c.closePath();c.stroke();c.fill();
 if(gap<46 && sw>size*1.5){
   c.font='700 '+size+'px Body, sans-serif';c.textAlign='center';
   const wear=Math.round(o.damage?.total||0),text=(o.tag||(o.ghost?'GHOST':'RIVAL'))+(wear?' · '+wear+'% DMG':''),width=c.measureText(text).width+size*1.1;
   c.beginPath();c.roundRect(-width/2,-size*2.55,width,size*1.62,size*.3);
   if(wear>=35)c.fillStyle=wear>=60?'#ff9970':'#ffd36b';c.fill();c.fillStyle='#031725';c.fillText(text,0,-size*1.38)
 }
 c.restore()
}

;
/* counter.js */
'use strict';
// Shared totals for the two releases. Downloaded games and forks stay offline.
const activity = (() => {
 const host=window.location?.hostname||'';
 const pages=host==='rajarshichakraborti.github.io' && window.location.pathname.startsWith('/blr-highway-rush/');
 const site='ring-rush-india.raj-chakraborti.chatgpt.site';
 const supported=pages||host===site||['127.0.0.1','localhost','terminal.local'].includes(host);
 const endpoint=(pages?'https://'+site:'')+'/api/traffic';
 let recent=null,failed=false,loaded=false;
 const qa=typeof location!=='undefined'&&new URLSearchParams(location.search).get('qa')==='1';
 function ranking(){
  const records=cars.map(c=>({car:c,total:recent['car-'+c.id]||0})).filter(r=>r.total>0).sort((a,b)=>b.total-a.total);
  const count=records.reduce((n,r)=>n+r.total,0);
  const head='<div class="region">Most driven</div>';
  if(!count)return head+'<p class="note">Waiting for the first drive since car tracking began.</p>';
  return head+'<p class="note">'+label(count,'drive')+' with a known car. Earlier drives are excluded.</p>'+
   records.map(({car:c,total:n},i)=>'<div class="usageRow"><span>'+(1+records.findIndex(r=>r.total===n))+'</span><img src="art/'+(c.sprite||c.id)+'.webp" alt=""><div><b>'+c.year+' '+c.name+(c.tile?' · '+c.engine:'')+'</b><div><i style="width:'+100*n/records[0].total+'%"></i></div></div><strong>'+n.toLocaleString('en-IN')+'</strong></div>').join('')
 }
 const label=(n,s)=>n.toLocaleString('en-IN')+' '+s+(n===1?'':'s');
 function cupStats(){
   const n=k=>(recent['cup-'+k]||0).toLocaleString('en-IN');
   return '<div class="region">City Cup</div><p class="note">'+n('starts')+' stage starts · '+n('finishes')+' stage finishes · '+n('retries')+' retries · '+n('cups')+' completed cups</p>'
 }
 function populate(){
   if(!supported)return;
   const b=$('#plays');
   b.hidden=false;
   $('#plays span').textContent=recent?label(recent.visits,'visit'):'Game stats';
   $('#plays b').textContent=recent?label(recent.plays,'play'):'';
   if(panel!=='activity'||!$('#totals'))return;
   $('#totals').innerHTML=recent?'<div class="resultRow">'+
    [['Visits','visits'],['Plays','plays'],['Finishes','finishes']].map(([n,key])=>'<span>'+n+'<strong>'+recent[key].toLocaleString('en-IN')+'</strong></span>').join('')+'</div>'+cupStats()+ranking():'';
   $('#statusText').textContent=failed?(recent?'Showing the last available totals.':'Totals could not be loaded. Try again shortly.'):recent?'Across both public game links since 15 Dec 2026.':'Loading game totals…'
 }
 async function send(event,car,cupEvent){
   if(qa&&event)return;
   if(event&&typeof insights62!=='undefined')insights62.event(event,typeof g==='undefined'?null:g);
   if(!supported)return;
   try {
     const r=await fetch(endpoint+(event?'?event='+event+(cupEvent?'&cup='+cupEvent:'')+(event==='plays'&&car?'&car='+encodeURIComponent(car):''):''),{method:event?'POST':'GET',credentials:typeof rushCloud==='undefined'?'omit':'same-origin',referrerPolicy:'strict-origin',cache:'no-store',keepalive:!!event});
     if(!r.ok)throw Error('Unavailable');
     const data=await r.json();
     for(const k of ['visits','plays','finishes']){
       if(!Number.isSafeInteger(data[k])||data[k]<0)throw Error('Unexpected response');
       data[k]=Math.max(recent?.[k]||0,data[k])
     }
     for(const key of ['cup-starts','cup-finishes','cup-retries','cup-cups']){
       data[key]=Math.max(recent?.[key]||0,Number.isSafeInteger(data[key])?data[key]:0)
     }
     for(const c of cars){
       const k='car-'+c.id;
       data[k]=Math.max(recent?.[k]||0,Number.isSafeInteger(data[k])?data[k]:0)
     }
     recent=data;failed=false
   }catch{failed=true}
   populate()
 }
 function launch(){
   if(loaded||!supported||document.visibilityState==='hidden'||document.prerendering)return;
   loaded=true;
   if(!qa&&typeof insights62!=='undefined')insights62.visit();
   if(typeof rushCloud!=='undefined'){
     try{
       const login=Number(sessionStorage.getItem('rush-return52'));
       sessionStorage.removeItem('rush-return52');
       if(login&&Math.abs(Date.now()-login)<900000){send();return}
     }catch{}
   }
   send('visits')
 }
 function open(){
   sheet('Game activity',btn('insights62','7-day road report')+'<div id="totals"></div><p id="statusText"></p><p>Visits count page loads, including reloads. Plays count new drives that got moving. Finishes count trips across the finish line.</p><p class="note">A retry starts a stage you’ve already finished in this cup. Repeat plays count. A saved drive counts once, even if you resume it. Only aggregate counts are stored here. Daily leaderboard names are separate and optional.</p>'+btn('leaderboard','Daily leaderboard')+btn('activity','Refresh totals')+btn('close','Back to garage',true));
   $('#modalInner').insertAdjacentHTML('beforeend',btn('sponsor','Sponsor a tech park hoarding'));
   populate();send()
 }
 document.addEventListener('visibilitychange',launch);
 return {launch,send,open}
})();

;
/* tuning.js */
'use strict';
// Do not assign other companies' catalogue values to Indian tuners.
// Legacy slots 1 and 2 keep existing shared setups and saved trips working.
const catalogues={
 compasspetrol:['Motortech',195,300,205,315,'https://motortech.fr/reprogrammation/voiture/jeep/compass/2017/1.4-multi-air-170'],
 compass:['Motortech',201,425,211,445,'https://motortech.fr/reprogrammation/voiture/jeep/compass/2017/2.0-jtdm-171'],
 macan:['Puretuning',300,440,310,465,'https://puretuning.net/en/chiptuning-files/porsche/porsche-macan/porsche-macan-2-0-tfsi-252hp'],
 cayenne:['BR-Performance',300,630,315,650,'https://www.br-performance.be/en-be/chiptuning/1-cars/44-porsche/3435-cayenne/3438-ii-958-2010-2014/3934-3-0-tdi/','4920'],
 bmw:['BR-Performance',310,470,330,490,'https://www.br-performance.be/en-be/chiptuning/1-cars/5-bmw/525-serie-3/10456-g2x-03-2019/10458-330i/','12347'],
 q7:['BPT',310,680,341,748,'https://bpt-portal.com/tuning/cars/audi/q7/4m-mk1-2015-2018/3-0-tdi-cr-249hp/'],
 merc:['BPT',220,500,242,550,'https://bpt-portal.com/tuning/cars/mercedes-benz/c/w205-2014-2018/220-cdi-170hp/']
};
const tvs2={octavia:[200,435],a4:[205,430],a6:[235,485],q3:[235,485],q5:[235,485],q7old:[300,630]};
// Naturally aspirated presets are simulated. Do not link these to a tuner.
const streetMaps={
 rapid:['Street',110,159,116,166,''],
 city:['Street',125,151,132,157,'']
};
const factoryReference={
 rapid:'https://autocatalogarchive.com/wp-content/uploads/2019/03/Skoda-Rapid-2019-IN.pdf#page=51',
 city:'https://m.hondacarindia.com/content/pdf/city_brochure.pdf#page=15'
};
const transmission={
 rapid:['FWD','manual · automatic shifts in game',5],
 city:['FWD','manual · automatic shifts in game',5],
 octavia:['FWD','DSG',6],
 compasspetrol:['FWD','DDCT',7],compass:['4×4','manual · automatic shifts in game',6],
 a4:['FWD','Multitronic CVT',8],a6:['FWD','S tronic',7],q5:['AWD','S tronic',7],q3:['AWD','S tronic',7],
 q7:['AWD','Tiptronic',8],q7old:['AWD','Tiptronic',8],merc:['RWD','Automatic',7],bmw:['RWD','Steptronic',8],
 macan:['AWD','PDK',7],cayenne:['AWD','Tiptronic S',8]
};
for(const c of cars){
 const d=dealerTunes[c.id];
 const table=streetMaps[c.id]??catalogues[c.id]??['TVS',d[0],d[1],...tvs2[c.id],'https://tvsengineering.com/tuning/'+d[2]+'/'];
 const [vendor,h1,n1,h2,n2,url,s2]=table;
 c.baseMap=table;c.axle=transmission[c.id][0];
 // The inspired profiles use the same engine family envelope, with deliberately different response curves.
 const mix=(a,b,f)=>Math.round(a+(b-a)*f);
 const c6=c.id==='a4'?[205,420]:c.id==='bmw'?[290,454]:[mix(c.hp[0],h2,.8),mix(c.nm[0],n2,.76)];
 // Keep the two inspired options inside the smaller naturally aspirated
 // envelope. Trade peak power for midrange torque, or vice versa.
 const [mid1,mid2,high1,high2]=c.na?
   [[h1-1,n1+2],[h2-2,n2+2],[h1+1,n1-2],[h2+1,n2-2]]:
   [c6,[Math.max(h2,c6[0]+8),Math.max(n2,c6[1]+12)],
    [mix(c.hp[0],h2,.7),mix(c.nm[0],n2,.68)],
    [mix(c.hp[0],h2,.98),mix(c.nm[0],n2,.94)]];
 const builds=[
  [0,'Factory',c.hp[0],c.nm[0],'stock'],[1,'Sport',c.hp[1],c.nm[1],'sport'],
  [1,vendor,h1,n1,'catalogue'],[2,vendor,h2,n2,'catalogue'],
  [1,'Code6',...mid1,'code6'],[2,'Code6',...mid2,'code6'],
  [1,'Wolf Moto',...high1,'wolf'],[2,'Wolf Moto',...high2,'wolf']
 ];
 c.builds=builds.map(([stage,brand,hp,nm,kind],i)=>({stage,brand,hp,nm,kind,i,
    url:kind==='catalogue'?url+(stage===2&&vendor==='Motortech'?'/stage-2':stage===2&&s2?'?stage='+s2:''):'',unit:c.na||(c.id==='octavia'&&i===0)?'PS':brand==='BPT'||c.id.startsWith('compass')?'PS':i===4&&c.id==='bmw'?'bhp':'hp'}));
 c.hp=c.builds.map(b=>b.hp);c.nm=c.builds.map(b=>b.nm)
}
function mapIndex(){
 if(!tune)return 0;
 const kind=prefs.tuner|| (dealerPref?'catalogue':'sport');
 return (kind==='code6'?4:kind==='wolf'?6:kind==='sport'&&tune===1?1:2)+(tune===2?1:0)
}
function tuneName(){
 const m=cars[ci].builds[mapIndex()];
 return m.stage?'Stage '+m.stage+' · '+m.brand+(cars[ci].na||['code6','wolf'].includes(m.kind)?' sim':''):'Stock'
}
function selectMap(i){
 const map=cars[ci].builds[i];if(!map)return;
 tune=map.stage;
 if(i){prefs.tuner=map.kind;dealerPref=i===2;storage.set('dealerPref',dealerPref)}
 storage.set('prefs',prefs);showCar(ci)
}
const sourceLink=(text,url)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
const outsideIndia='Catalogue for this engine family. These figures are advertised targets, not a dyno test of the listed car.';
function tuningSheet(){
 const c=cars[ci],p=specs(c,mapIndex()),map=p.map,base=map.kind==='code6'?4:map.kind==='wolf'?6:2;
 let note='Stock output with the factory throttle curve.';
 if(map.kind==='sport')note='Original Stage 1 game preset. Choose a tuner above to compare both stages.';
 if(map.kind==='catalogue'&&map.url)note=sourceLink(map.brand+' · published Stage '+map.stage,map.url)+'<br>'+outsideIndia;
 if(c.id==='octavia'&&map.kind==='catalogue')note=sourceLink('TVS · Stage '+map.stage,map.url)+' lists these targets for the 150 hp Octavia. The Indian 143 PS diesel uses them as a game simulation.';
 if(map.brand==='Motortech')note=sourceLink('Motortech · Stage '+map.stage,map.url)+' uses a '+(c.id==='compass'?'171':'170')+' PS overseas Compass as the baseline. The garage applies those targets to the Indian variant as a simulation.';
 if(map.kind==='code6'){
  note='Code6-inspired simulation with a stronger midrange. ';
  note+=map.i===4&&c.id==='bmw'?sourceLink('Code6 dyno','https://code6.racing/tuning/bmw/3-series/g20-330i-258hp')+' for the 2020–23 G20 measured 244 to 290 bhp and 398 to 454 Nm. This 2019 car uses that later reference.':
    map.i===4&&c.id==='a4'?sourceLink('Owner estimate','https://www.reddit.com/r/CarsIndia/comments/1rnoa49/stage1_ecu_tune_on_my_2014_audi_a4_20_tdi_first/')+' for the 177 hp A4 with a BMC filter. No measured result was supplied.':
    'Power and torque are game estimates. '+sourceLink('Code6 catalogue','https://code6.racing/tuning')
 }
 if(map.kind==='wolf')note='Wolf Moto-inspired simulation with progressive boost and more pull at higher revs. Power and torque are game estimates. '+sourceLink('Wolf Moto','https://wolfmoto.in/')+' customises maps to the car and its hardware.';
 if(map.kind==='wolf'&&c.id==='compass')note+=' '+sourceLink('Team-BHP owner report','https://www.team-bhp.com/news/my-jeep-compass-diesel-first-observations-after-wolf-moto-remap')+' describes a different diesel automatic. Our stages are estimates.';
 if(c.na){
  const feel=map.kind==='code6'?'a stronger midrange':map.kind==='wolf'?'more pull at high revs':'a balanced throttle response';
  note=map.stage?'This naturally aspirated preset favours '+feel+'. All tune figures are game estimates. No tuner has verified this setup.':
    'Naturally aspirated petrol · '+sourceLink('Factory specifications',factoryReference[c.id])+'. Changes to power and torque are simulated.'
 }
 const hardware=map.stage===2?(map.brand==='TVS'?'TVS lists Stage 2 for stock engine hardware. Stage 2+ is a separate package.':map.brand==='BR-Performance'?'The Stage 2 catalogue pairs the remap with exhaust hardware.':'The game models a matched intake, cooling and exhaust package with a stronger high-speed pull.'):'';
 const choice=i=>{
   const m=c.builds[i];
   return '<button data-map="'+i+'" class="buildRow" aria-pressed="'+(map.i===i)+'"><span>'+(i?'Stage '+m.stage:'Stock')+'</span><b>'+m.hp+' '+m.unit+'</b><b>'+m.nm+' Nm</b><span>'+specs(c,i).top+' km/h</span></button>'
 };
 sheet('Tune setup','<div class="region">'+c.name+' · '+c.engine+' · '+c.axle+'</div>'+
 '<div class="presets">'+[2,4,6].map(i=>'<button data-map="'+(i+(tune===2?1:0))+'" aria-pressed="'+(base===i&&map.kind!=='sport')+'">'+c.builds[i].brand+'</button>').join('')+'</div>'+
 '<div class="buildTable">'+choice(0)+choice(base)+choice(base+1)+'</div>'+
 '<div class="buildNote"><b>'+tuneName()+'</b><p>'+note+'</p>'+(hardware?'<p>'+hardware+'</p>':'')+'</div>'+
 btn('close','Done',true)+
 '<p class="note">Stage names differ by tuner. The game uses torque for launch and power for speed. Drive mode, grip and weight affect the result. Top speeds are simulated. '+sourceLink('Team-BHP owner comparison','https://www.team-bhp.com/forum/technical-stuff/190894-ecu-remaps-about-tools-software-tuners-26.html#post')+' informed the response curves. The comparison was on a Figo, so the two local profiles are interpretations.</p>'+btn('detail','Used car details')+(typeof garage57!=='undefined'?btn('g57-build','Custom garage') : ''))
}
function usedDetails(){
 const c=cars[ci], current=mapIndex()||2, p=specs(c,current),stock=specs(c,0),[axle,gear,count]=transmission[c.id];
 sheet(c.year+' '+c.name+' · '+c.engine,
   '<div class="region">OLX India · Asking price reference</div><p>'+c.place+'<br>₹'+c.price+' lakh · '+c.km.toLocaleString('en-IN')+' km<br>'+axle+' · '+(gear.includes('CVT')?'':count+'-speed ')+gear+'</p>'+
   (c.engineSpec?'<p class="matchTip">'+c.engineSpec.cc+' cc · '+c.engineSpec.cylinders+' cylinders · '+c.engineSpec.aspiration+' '+c.engineSpec.fuel_type+'<br>Torque band (simulated): '+c.engineSpec.torqueStart+'–'+c.engineSpec.torqueEnd+' RPM · '+c.engineSpec.nm+' Nm stock</p>':'')+(typeof engineRoom==='undefined'?'':engineRoom.button())+sourceLink('View OLX listing','https://www.olx.in/'+(ci===1?'en-in/':'')+'item/cars-c84-used-'+c.ad)+
   '<p class="note">Listing snapshot, 15 Dec 2026. Prices shown are seller asking prices, not a live valuation or career credits. Availability and prices can change. Paint, equipment and modifications are simulated.'+(c.na?' Stock reference · '+sourceLink('Factory brochure',factoryReference[c.id])+'. All tune figures are game estimates.':'')+(c.id==='octavia'?' Stock reference · '+sourceLink('Škoda India','https://www.skoda-auto.co.in/news/news-detail/new-skoda-octavia-launch')+'.':'')+(c.id.startsWith('compass')?' Both Compass variants use the 4×4 body artwork.':'')+'</p>'+
   '<div class="lineItem">Setup<b>Stock</b><strong>'+p.map.brand+' · S'+p.map.stage+'</strong></div>'+
   [['Power','hp','hp'],['Torque','nm','Nm'],['Top speed','top','km/h']].map(([name,k,u])=>'<div class="lineItem">'+name+'<b>'+stock[k]+' '+(k==='hp'?stock.map.unit:u)+'</b><strong>'+p[k]+' '+(k==='hp'?p.map.unit:u)+'</strong></div>').join('')+
   '<p class="note">'+(axle==='FWD'?'Front-wheel drive can run wide when accelerating through a bend.':axle==='RWD'?'Rear-wheel drive can slide under power. Ease off and countersteer to settle the rear.':'All-wheel drive shares power across both axles. Heavy SUVs still push wide in fast bends.')+'</p>'+btn('tuning','Compare tunes',true))
}

;
/* handling.js */
'use strict';
// Apply the same curve at different sensor rates. Only track neutral drift
// inside the dead band, where an intentional turn cannot be lost.
function tiltResponse(tilt,neutral,axis,sensitivity,dt){
 const delta=((tilt-neutral+540)%360)-180;
 if(dt>.45)return {neutral:tilt,axis:0};
 const interval=clamp(dt,0,.1);
 if(Math.abs(delta)<1.2&&Math.abs(axis)<.03)neutral+=delta*(1-Math.exp(-interval*.6));
 const turn=clamp((Math.abs(delta)-1.75)*sensitivity/26,0,1);
 const aim=Math.sign(delta)*turn*(.74+.26*turn);
 const rate=aim*axis<0?31:Math.abs(aim)<Math.abs(axis)?27:17;
 axis+=(aim-axis)*(1-Math.exp(-rate*interval));
 return {neutral,axis:!turn&&Math.abs(axis)<.004?0:axis}
}
// Two-axle grip model in road-relative coordinates. The chase camera follows the
// centreline. Steering requests lateral acceleration in addition to bend demand.
// Grip is shared with braking/drive, and slip carries across input changes.
function gripLimit(g){
 return 9.81*(g.rough?.71:1)*(g.car.grip||1)*(g.wetness!=null?1-.27*g.wetness:prefs.rain?.73:1)*(g.car.weight>2000?.94:1)*(typeof collisionDamage!=='undefined'&&g.damage?collisionDamage.grip(g):1)*(1+.035*(g.upgrades?.tyres||0))
}
function cornerDemand(g,i){
 // Arcade roads compress the highway distances. Account for that compression
 // while retaining the full curvature of short urban turns.
 return g.path.curve[i]*(g.route.urban||g.route.theme==='local'?1:g.route.theme==='country'?.54:.67)
}
// Arcade scaling retains short straight stops on the compressed courses.
// Full braking and full cornering draw from the same grip ellipse. Asking
// for more lock reserves lateral grip at the cost of stopping distance.
function brakeCeiling(g){return gripLimit(g)*(g.a4Sim?3.6*1.05:52/9.81)*(1+.045*(g.upgrades?.brakes||0))}
function steeringDemand(g,speed,profile){
 const load=clamp((speed-11)/22,0,1);
 return g.steer*profile.steering*(g.car.weight>=2000?.92:1)*clamp(g.v/45,0,1)*(7.5+5.5*load)
}
function brakeAllocation(g){
 const speed=g.v/3.6,limit=gripLimit(g);
 const lateral=cornerDemand(g,Math.floor(g.dist))*speed*speed+steeringDemand(g,speed,driveModes[prefs.drive]);
 // Keep some lateral grip available for the next input even on a straight.
 const reserve=clamp(.14+.94*Math.abs(lateral)/limit,.14,g.assist&&!g.brake?.85:.75);
 return Math.sqrt(1-reserve*reserve)
}
function brakeForce(g){
 // Remember exactly how much was applied before speed and steering change.
 g.brakeUse=brakeAllocation(g);
 return brakeCeiling(g)*g.brakeUse
}
// A4 road mode: front tyres share lateral and longitudinal demand. A
// longitudinal load transfer calculation puts less weight on the driven axle
// on launch, unlike an AWD car. Existing competition rules use the legacy map.
// Hydraulic brakes have immediate bite, then build to the existing tyre
// limit. Letting either pedal go cuts the command immediately. Boost, brake
// assist and service-stop limits retain their priority over pedal smoothing.
function pedalForce(g,requested,dt){
 const s=g.chassis;
 if(!s||!dt)return requested;
 const gas=requested>0&&!g.brake&&!g.boost;
 s.throttle=gas?1-(1-s.throttle)*Math.exp(-dt*(prefs.drive===0?17:prefs.drive===2?36:24)):0;
 s.brake=g.brake?1-(1-s.brake)*Math.exp(-dt*38):0;
 // ABS only cycles when the pedal requests nearly all available grip.
 // Share the pressure waveform with tyre sound and camera feedback.
 const wet=g.wetness??(prefs.rain?1:0);
 const demand=(g.brakeUse||0)*s.brake;
 s.abs=g.brake&&requested<0?clamp((demand-.925+.055*wet)*19,0,1)*clamp((g.v-9)/14,0,1):0;
 s.absPhase=s.abs?((s.absPhase||0)+dt*9)%1:0;
 if(g.brake&&requested<0){
   const release=.5-.5*Math.cos(s.absPhase*2*Math.PI);
   const bite=(.69+.31*s.brake)*(1-(.036+.024*wet)*s.abs*release);
   if(g.brakeUse!=null)g.brakeUse*=bite;
   return requested*bite
 }
 return gas?requested*(.66+.34*s.throttle):requested
}
function a4Traction(g,requested,dt){
 if(!g.a4Sim&&!g.roadSim)return requested;
 requested=pedalForce(g,requested,dt);
 if(requested<=0||g.boost){g.a4TractionLoss=0;return requested;}
 const gravity=9.81,mu=gripLimit(g)/gravity;
 const s=g.chassis,wheelbase=s?.wheelbase??2.808,cg=s?.height??(g.car.weight>2000?.69:.54);
 const allDriven=g.car.axle==='AWD'||g.car.axle==='4×4';
 const staticFront=s?.front??(g.car.axle==='RWD'?.50:allDriven?.54:.59);
 const target=requested/3.6;
 const frontLoad=clamp(staticFront-(s?.transfer??(cg/wheelbase*target/gravity)),.38,.73);
 const lateral=Math.abs(cornerDemand(g,Math.floor(g.dist))*(g.v/3.6)**2+
   steeringDemand(g,g.v/3.6,driveModes[prefs.drive]))*(allDriven?1:g.car.axle==='RWD'?1-staticFront:staticFront);
 const driven=allDriven?1:g.car.axle==='RWD'?1-frontLoad:frontLoad;
 const combined=mu*gravity*driven;
 const available=Math.sqrt(Math.max(combined*combined-lateral*lateral,0));
 // The small floor models controlled wheelspin/trailing throttle rather than
 // an abrupt cut at the friction limit. Only unranked road drives use this.
 const capped=Math.min(target,Math.max(.24,available));
 g.a4TractionLoss=clamp(1-capped/Math.max(.01,target),0,1);
 return capped*3.6
}
// Drive both suspension ends from the same strip of road. The second
// impact follows distance travelled, so braking stretches the axle delay.
// Keep these offsets in the body pose, out of steering and tyre forces.
function suspensionTravel(g,dt,body,stiffness){
 const base=g.chassis.wheelbase;
 const a=body.axles??={front:0,rear:0,fv:0,rv:0,bump:0,impact:0,air:false};
 const z=g.dist,air=g.rushRide.airborne;
 if(air)a.impact=0;
 if(a.air&&!air){a.fv-=.79;a.rv-=.67}
 a.air=air;
 const bump=clamp(g.bump||0,0,1);
 if(!air&&bump-a.bump>.09&&g.v>2){
   a.impact=(bump-a.bump)*.69;
   a.fv-=a.impact;a.next=z+base
 }
 a.bump=bump;
 if(a.impact&&z>=a.next){a.rv-=a.impact;a.impact=0}
 const rough=air?0:(g.rough?.022:g.onShoulder?.011:0)*clamp(g.v/20,0,1);
 const front=rough*Math.sin(z*1.34),rear=rough*Math.sin((z-base)*1.34);
 const spring=145*stiffness/g.chassis.inertia,damping=1.05*Math.sqrt(spring);
 for(let left=Math.min(dt,.1);left>0;left-=.008){
   const h=Math.min(.008,left);
   a.fv+=h*(spring*(front-a.front)-damping*a.fv);
   a.rv+=h*(spring*(rear-a.rear)-damping*a.rv);
   a.front+=h*a.fv;a.rear+=h*a.rv
 }
 a.pitch=clamp((a.front-a.rear)/base,-.019,.019);
 a.lift=clamp((a.front+a.rear)*.5,-.046,.046)
}
// Damped sprung-body motion in engine time, shared by chase and cockpit.
// Pitch follows longitudinal load; roll follows actual axle grip, then settles.
function a4Ride(g,dt){
 if(!g.a4Sim&&!g.roadSim)return;
 const s=g.a4Ride??={pitch:0,roll:0,pitchV:0,rollV:0,heave:0};
 const step=(name,target,k,damping)=>{
   const v=name+'V';
   s[v]+=dt*(k*(target-s[name])-damping*s[v]);
   s[name]+=dt*s[v]
 };
 const stiffness=(g.car?clamp(1+(1700-g.car.weight)/3000,.8,1.25):1)+.17*(g.upgrades?.suspension||0);
 // Remove the last pose offsets before integrating the slow body springs.
 if(s.axles){s.pitch-=s.axles.pitch;s.heave-=s.axles.lift}
 step('pitch',clamp((g.longG||0)*.033/stiffness,-.039,.034),83*stiffness,13);
 step('roll',clamp((g.bodyRoll||0)*1.24/stiffness,-.047,.047),74*stiffness,11.5);
 if(g.rushRide&&g.chassis&&!g.roam){
   suspensionTravel(g,dt,s,stiffness);
   s.pitch+=s.axles.pitch;s.heave=s.axles.lift;
   return
 }
 const rough=g.rough?Math.min(.015,(g.v/3.6)*.0008)*Math.sin(g.dist*2.8):0;
 const bump=(g.bump||0)*.012*Math.sin(g.dist*5.2);
 s.heave+=(rough+bump-s.heave)*(1-Math.exp(-dt*18));
}
function tunedForce(g,ratio){
 const map=g.stats.map;
 let gain=1;
 if(map?.kind==='code6')gain=1+.145*Math.exp(-(((ratio-.49)/.18)**2))-.067*Math.max(0,1-ratio*4);
 else if(map?.kind==='wolf')gain=1+.095*ratio-.056*Math.exp(-(((ratio-.32)/.22)**2));
 if(map?.stage===2)gain*=1+.06*ratio;
 return gain
}
// Local control sensitivity. Blend out the extra response on fast roads.
// This leaves the maximum steering force and both tyre limits untouched.
function cityShoulder(g){
 const r=g.route;if(!r||g.daily||g.tharRun||r.deck||!(r.urban||r.theme==='local'))return 0;
 // Narrow the shoulder before a bridge or works instead of snapping a
 // driver on the kerb back into traffic when the paved strip disappears.
 let clearance=16;
 for(const f of g.path?.features||[])clearance=Math.min(clearance,Math.max(f.from-g.dist,g.dist-f.to)-8);
 for(const w of g.works||[])clearance=Math.min(clearance,Math.max(w.start-g.dist,g.dist-w.end)-10);
 return .86*Math.max(0,clearance)/16;
}
function steeringGain(g){
 const feel=typeof steeringFeel==='undefined'?'responsive':steeringFeel;
 const city=clamp((155-(g?.v||0))/55,0,1);
 return city*(feel==='classic'?0:feel==='quick'?1.8:1)
}
// Brake-induced rear slip. Positive yaw points the nose to the right,
// so the rear moves left relative to the car's direction of travel.
// The speed-sensitive input and 60 Hz damping below adapt STREET-RACER's
// sim-endurance.js (QSOLKCB, 03c038c, Apache 2.0, bare3d-license.txt).
// Here they filter a rear steering moment in seconds, not lane position.
function brakeSlide(g,dt,input,desired,cap,assist){
 if(g.rushRide&&typeof rushRide!=='undefined')return rushRide.slide(g,dt,input,desired);
 const rear=g.car.axle==='RWD',front=g.car.axle==='FWD';
 const current=g.drift||0,contra=current*input<-.025;
 const brakeTurn=g.brake&&!g.wall&&Math.abs(input)>.46&&input*g.steer>.24&&desired*input>0;
 // A short corrective tap in Comfort mode should not kick the tail out.
 g.brakeLoad=g.brake?Math.min(.32,(g.brakeLoad||0)+dt):0;
 const active=brakeTurn&&g.v>48&&!contra&&g.brakeLoad>=(prefs.drive===0?.18:prefs.drive===1?.105:.07);
 const v=g.v/3.6;
 // The rear unloads under braking. Beyond peak slip the tyre retains
 // part of its force, so it can hook up again when the wheel unwinds.
 const bias=rear?1.23:front?.78:.94;
 const weight=g.car.weight>=2000?.88:1;
 const lack=clamp((Math.abs(desired)/cap-.76)*1.38,0,1);
 const steer=(380+v*2.8)/465*g.steer;
 const goal=active?clamp(steer*bias*weight*assist*clamp((g.v-48)/26,0,1)*lack,-1,1):0;
 const retention=active?.80:contra?.74:g.v<36||g.wall?.70:rear?.963:front?.933:.95;
 let slide=goal+(current-goal)*Math.pow(retention,dt*60);
 if(g.v<15||Math.abs(slide)<.006)slide=0;
 g.drift=slide;
 if(Math.abs(slide)>.19){
   g.driftTime=(g.driftTime||0)+dt;
   g.driftPeak=Math.max(g.driftPeak||0,Math.abs(slide))
 }
 return Math.abs(slide)
}
// A single, speed-sensitive steering rack. Countersteering first unwinds
// the previous lock, then eases into the new direction. Releasing a stick
// must produce zero, not a tiny residual input that defeats tyre damping.
function rack(g,dt,input,response){
 const s=g.chassis,turn=Math.abs(input),opposite=input*g.steer<0;
 const city=clamp((170-g.v)/95,0,1);
 const feel=steeringGain(g);
 const target=input*(1+.095*feel*(1-turn));
 const unwind=opposite?1.72:turn<.001?1.93:1;
 // Mass and wheelbase affect turn-in, never delay a corrective input.
 const inertia=turn>.001&&!opposite&&input*g.vx>=0?(s.inertia||1):1;
 // Let a short analogue correction take up steering slack sooner. This
 // changes response time only. Leave full lock, classic controls, high
 // speeds and competitively timed challenges on their established rack.
 // rushRide is assigned only to eligible casual solo sprints.
 const takeup=g.rushRide&&turn>.001?Math.min(1,feel)*(1-turn)*(opposite?.32:.19):0;
 const rate=response*unwind*(1+.135*city+.10*feel*(1-turn)+takeup)/inertia;
 g.steer+=(target-g.steer)*(1-Math.exp(-rate*dt));
 if(!turn&&Math.abs(g.steer)<.0003)g.steer=0;
 // Acceleration moves weight off the front wheels, braking loads them.
 // Clamp collision spikes and use the damped load for both powered axles.
 const tilt=clamp((g.longG||0)*s.height/s.wheelbase,-.185,.14);
 s.transfer+=(tilt-s.transfer)*(1-Math.exp(-dt*14));
 const coast=clamp(1-turn/.12,0,1);
 s.centre+=(coast-s.centre)*(1-Math.exp(-dt*(coast>s.centre?32:48)));
 const correction=input*g.vx<0?Math.min(1,turn*2.3):0;
 s.reversal+=(correction-s.reversal)*(1-Math.exp(-dt*30))
}
// Normal loads as fractions of total weight. A right turn loads the left
// tyres. Roll takes time to build and crosses neutral on a direction change.
// Track width is an estimate. Keep both inside tyres on the ground.
function wheelTransfer(g,dt,lateral,limit){
 const s=g.chassis,w=s.wheelLoads??={roll:0};
 const front=clamp(s.front-s.transfer,.34,.76),rear=1-front;
 const track=g.car.weight>=2000?1.69:1.56;
 const target=clamp(lateral,-limit,limit)/9.81*s.height/track;
 w.roll+=(target-w.roll)*(1-Math.exp(-dt*10/s.inertia));
 const share=clamp(s.front+(g.car.axle==='FWD'?.04:g.car.axle==='RWD'?-.045:0),.42,.65);
 const f=clamp(w.roll*share,-.46*front,.46*front);
 const r=clamp(w.roll*(1-share),-.46*rear,.46*rear);
 w.fl=front*.5+f;w.fr=front*.5-f;
 w.rl=rear*.5+r;w.rr=rear*.5-r;
 // The outside tyre gains less grip than its inside partner loses. Bias
 // towards stability for the assisted driver. The straight-line map stays flat.
 const loss=g.assist?.075:.143;
 w.frontGrip=1-loss*((w.fl-w.fr)/front)**2;
 w.rearGrip=1-loss*((w.rl-w.rr)/rear)**2;
 return w
}
function handleCar(g,dt,profile,ratio,input,throttle){
 const speed=g.v/3.6, i=Math.floor(g.dist), limit=gripLimit(g);
 const push=g.car.axle==='FWD', rear=g.car.axle==='RWD', heavy=g.car.weight>=2000;
 const drive=throttle&&!g.brake&&!g.assistBraking, gain=g.boost?1.38:drive?1:0;
 const load=clamp((speed-11)/22,0,1),power=clamp(g.stats.nm/460,.75,1.4);
 // Road tyres have grip to spare in a normal lane change. Ease front
 // saturation on lighter FWD saloons without changing high-speed corner demand.
 const saloon=!g.daily&&['a4','a6','octavia','rapid','city'].includes(g.car.id);
 const bite=saloon?1-clamp((g.v-100)/65,0,1):0;
 const demand=cornerDemand(g,i)*speed*speed;
 // A heavy SUV takes a little longer to settle. An impact deflects the
 // steering briefly with a capped pull that the player can counter at once.
 if(g.wheelShock){
   const recovery=clamp(g.v/48,0,1)*(g.assist?.48:1);
   input=clamp(input+g.wheelShock*.145*recovery,-1,1);
   g.wheelShock*=Math.exp(-dt*1.52);
   if(Math.abs(g.wheelShock)<.035)g.wheelShock=0
 }
 // Take up opposite lock promptly when the player changes direction.
 const reversing=input*g.steer<0;
 const response=(9.6+2.1*bite)/(1+ratio*.93)*(heavy?.89:1)*
   (1+steeringGain(g)*(reversing?.48:input?.24:.23));
 const chassis=g.chassis;
 if(chassis)rack(g,dt,input,response);
 else g.steer+=(input-g.steer)*(1-Math.exp(-(input?response:response*1.62)*dt));
 const assist=prefs.drive===0?.7:prefs.drive===1?.87:1;
 const steerRequest=steeringDemand(g,speed,profile);
 // Abrupt reversal and lift off transfer weight to the front axle.
 const lifting=(!drive&&g.wasDriving&&load>.4);
 g.transfer=clamp((g.transfer||0)*Math.exp(-dt*3)+(lifting?.38:0),0,1);
 g.wasDriving=drive;
 // Matching the brake allocation also keeps Easy from applying all of the
 // throttle force while it is braking into a corner.
 const brake=g.brake?(g.brakeUse??brakeAllocation(g)):g.assistBraking?g.assistBrakeUse||0:0;
 g.brakeUse=null;
 const frontUse=clamp(brake+(.55-.135*bite)*gain*(push?1:rear?.15:.48)*load*power,0,brake?.99:.86);
 const rearUse=clamp(.83*brake+.66*gain*(rear?1:push?.08:.57)*load*power,0,.9);
 // Use a modest fraction of the longitudinal weight shift. At full
 // braking the ellipse already accounts for most of the available grip.
 const shift=chassis?chassis.transfer*(1-.65*brake):0;
 const wheels=g.rushRide&&chassis&&!g.roam?wheelTransfer(g,dt,demand+steerRequest,limit):null;
 const capF=limit*(wheels?.frontGrip??1)*(1-.63*shift)*(1+.076*bite)*(push?.93:rear?1.04:heavy?.93:.99)*Math.sqrt(1-frontUse*frontUse);
 const capR=limit*(wheels?.rearGrip??1)*(1+.63*shift)*(rear?.93:push?1.14:1.025)*Math.sqrt(1-rearUse*rearUse)*(1-.29*g.transfer-.12*brake);
 // As the rear-drive car comes off power, the loaded front axle briefly
 // tightens the line. This only acts while the driver is turning into a bend.
 const trail=rear&&!drive&&input*demand>0?g.transfer*.22:0;
 const desired=demand+steerRequest*(1+trail);
 const slide=brakeSlide(g,dt,input,desired,capR,assist);
 const rearLimit=capR*(1-.48*slide);
 const front=clamp(desired,-capF,capF), back=clamp(desired,-rearLimit,rearLimit);
 const excess=Math.max(0,Math.abs(desired)/Math.min(capF,capR)-1);
 const slip=load*clamp(excess*.89,0,1);
 const over=capR<capF*.955;
 const underTarget=over?0:slip*(1-.31*bite)*(1-slide);
 const overTarget=Math.max(over?slip*assist:0,slide*.83);
 const counter=input*g.yaw<0;
 g.under+=(underTarget-g.under)*(1-Math.exp(-dt*(underTarget>g.under?7:4.3)));
 g.over+=(overTarget-g.over)*(1-Math.exp(-dt*(counter?11:overTarget>g.over?7:2.6)));
 const turn=Math.sign(desired);
 const yawTarget=turn*g.over*(.15+.13*assist)*(1-slide)+g.drift*.42;
 g.yaw+=(yawTarget-g.yaw)*(1-Math.exp(-dt*(counter?13:5+slide*6)));
 // The difference between the road's turn and the actual available lateral
 // acceleration pushes the car outwards, even at full steering lock.
 const actual=.59*front+.41*back;
 // The sprung body rolls with corner acceleration even if the player is
 // following the centreline with the stick released. Use seconds, not frames.
 const lean=clamp(actual/limit,-1,1)*(heavy?.054:rear?.022:.031)*(chassis?.rollGain||1);
 const settle=(heavy?4.7:rear?10.5:8.1)/(chassis?.inertia||1);
 g.bodyRoll=lean+((g.bodyRoll||0)-lean)*Math.exp(-settle*dt);
 const force=clamp(actual-demand,-15,15);
 const settleGrip=(1-.46*g.over)*(1-.26*slide);
 // Opposite lock arrests an established drift briefly. Fade out before
 // reversing direction so an intentional lane change can still take over.
 const recovery=(g.rushRide?.catchTime||0)/.18;
 const resistance=chassis?
   ((g.assist?1.85:1.66)+(g.assist?6.05:4.38)*chassis.centre+3.86*chassis.reversal)*settleGrip+7.4*recovery:
   (g.assist?(input?1.85:7.3):input?1.66:4.85)*settleGrip;
 const slipSide=g.yaw*load*22*(1-.78*slide);
 const drift=clamp(demand,-14,14)*(g.assist?.037:.105)*load*(1-.47*bite);
 // Integrate linear tyre resistance in seconds. Distinct return damping
 // arrests the old lateral velocity before a rapid lane change reverses it.
 const lateralStep=chassis?-Math.expm1(-resistance*dt)/resistance:dt;
 g.vx+=lateralStep*((force+slipSide-drift)-resistance*g.vx);
 if(chassis){
   const frontLoad=Math.hypot(front/limit,frontUse),rearLoad=Math.hypot(back/limit,rearUse);
   const usage=Math.max(frontLoad,rearLoad);
   chassis.usage+=(usage-chassis.usage)*(1-Math.exp(-dt*13));
   const pressed=g.v>48&&Math.abs(g.steer)>.19&&chassis.usage>.93;
   chassis.gripTime=clamp(chassis.gripTime+(pressed?dt:-dt*1.5),0,.44);
 }
 if(speed<4)g.vx*=Math.exp(-(4-speed)*dt*2.8);
 g.vx=clamp(g.vx,-8,8);g.x+=g.vx*dt;
 g.v=Math.max(0,g.v-dt*(g.under*24+g.over*29+Math.max(0,Math.abs(demand)-limit)*2.4));
 g.slip=Math.max(g.under,g.over,slide);
 if(slide>.19&&!g.wall){g.slipType='Drift · '+Math.round(Math.abs(g.yaw)*180/Math.PI)+'°';g.slipUntil=g.time+.24}
 else if(g.slip>.23&&g.v>54&&!g.wall){g.slipType=g.over>g.under?'Oversteer':'Understeer';g.slipUntil=g.time+.44}
 const curvature=Math.abs(cornerDemand(g,i));
 g.bendSpeed=curvature<.0001?999:Math.round(3.6*Math.sqrt(limit*.91/curvature));
}
function cornerAhead(g,from,v){
 const cap=gripLimit(g);
 // Allow the driver time to react and assume some tyre grip has to be
 // reserved during turn-in. Preview further on wet roads and in heavy cars.
 const decel=brakeCeiling(g)/3.6*.59;
 const margin=clamp(v/3.6*.42,8,30);
 const span=clamp(margin+(v/3.6)**2/(2*decel),42,365);
 let best=999,dir=0,distance=0,target=999;
 for(let k=4;k<=span&&from+k<g.path.curve.length;k+=6){
   const curve=cornerDemand(g,Math.floor(from+k));
   if(Math.abs(curve)<.001)continue;
   const corner=3.6*Math.sqrt(cap*.84/Math.abs(curve));
   const suggested=Math.sqrt(corner*corner+Math.max(0,k-margin)*2*decel*12.96);
   if(suggested<best){best=suggested;dir=Math.sign(curve);distance=k;target=Math.round(corner)}
 }
 return {best,dir,distance,target}
}
function gripHUD(g){
 const el=$('#gripCue');
 let s='',kind='';
 if(g.assistBraking&&g.v>4){s='Brake assist';kind='caution'}
 else if(g.time>0&&!g.wall&&g.v>50){
  const next=cornerAhead(g,g.dist,g.v);
  if(g.slipUntil>g.time){
   s=g.slipType;kind='slip'
  }else if(g.a4Sim&&g.a4TractionLoss>.24){
   s='Front traction limited';kind='slip'
  }else if(next.best<g.v+4&&next.target<g.v-1){
   s=(next.dir<0?'Left':'Right')+' · Brake to '+next.target;kind='caution'
  }else if(g.chassis?.gripTime>.25&&!g.brake){
   s=g.wetness>.5||prefs.rain?'Wet road · ease off':'Grip limit · ease off';kind='caution'
  }
 }
 // Keep a more urgent corner or slip warning visible while ABS is active.
 if(!s&&g.chassis?.abs>.2){s='ABS active';kind='caution'}
 if(el.textContent!==s)el.textContent=s;
 el.hidden=!s;el.className=kind
}

// Speed is in km/h, positions in metres, traffic velocity in m/s. Solve
// v² = u² + 2as for each approaching obstacle; never warp the car or give
// it more grip. Deliberate boost and manual braking have priority.
function assistDriver(g,accel){
 let cap=cornerAhead(g,g.dist,g.v).best*.935;
 const slowing=brakeCeiling(g)/3.6*.56;
 const follow=(gap,speed,clearance)=>{
   if(gap<=0||gap>210)return;
   const safe=Math.sqrt(speed*speed+2*slowing*Math.max(0,gap-clearance))*3.6;
   cap=Math.min(cap,safe)
 };
 if(!g.jam){
   for(const t of g.traffic){
     if(t.passed||t.z<=g.dist||t.z-g.dist>210)continue;
     const speed=Math.max(0,t.speed??t.v??0);
     const project=clamp((t.z-g.dist)/Math.max(1,g.v/3.6),0,.36);
     const lateral=Math.abs(t.x-g.x-project*g.vx);
     if(lateral>(g.car.width+(widths[t.type]||1.8))*.47+.08)continue;
     follow(t.z-g.dist,speed,trafficRange(t.type,!!g.mission)+1.6+speed*.43)
   }
 }
 const light=typeof signalState==='function'&&signalState(g,g.checkpoint+1);
 if(light&&light.color==='red')follow(light.z-g.dist,0,5.9);
 const limit=clamp((cap-g.v)*5,-brakeForce(g),44);
 g.assistBrakeUse=clamp(-limit/brakeCeiling(g),0,.99);
 g.assistBraking=limit<-2&&limit<accel;
 return Math.min(accel,limit)
}
