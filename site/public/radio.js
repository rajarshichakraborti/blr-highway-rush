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
