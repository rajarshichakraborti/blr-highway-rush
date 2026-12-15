// The in-game stations are original compositions. Song links are independent
// external players. Device tracks live only in this page's memory.
'use strict';
const rushRadio = (() => {
  const stations = [
    {title:'Silk Board Sunset', style:'Psychedelic disco', bpm:116},
    {title:'Ulsoor After Dark', style:'Midnight sax', bpm:82},
    {title:'Runway 09', style:'Synthwave', bpm:136},
    {title:'ಮಳೆ ಹನಿ · Male Hani', style:'Kannada lo-fi', bpm:76}
  ];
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
  let ctx, bus, synth, audio, localSource, objectUrl, view;
  let deviceTracks=[], selection=3, level=56, lastLevel=56, playing=false, ticket=0, problem='';
  let playOnDrive=true,firstDrive=true;
  try {
    const pick=localStorage.getItem('blr-fm-pick');
    if(pick!==null&&stations[pick]&&Number.isInteger(+pick))selection=+pick;
    playOnDrive=localStorage.getItem('blr-fm-drive')!=='off';
    const saved = localStorage.getItem('blr-fm-volume');
    if(saved!==null && Number.isFinite(+saved))level=Math.min(100,Math.max(0,Math.round(+saved)));
  } catch {}
  const isLocal = ()=>selection>=stations.length;
  const current = ()=>isLocal()?deviceTracks[selection-stations.length]:stations[selection];
  const title = ()=>playing?current().title:'';
  function sync(){
    const song=current(), label=title();
    const badge=byId('onAir');
    if(badge)badge.textContent=label;
    for(const b of document.querySelectorAll('[data-cmd="radio"]')){
      b.classList.toggle('playing',playing);
      b.title=playing?'Radio · '+label:'Radio';
      b.setAttribute('aria-label',b.title);
    }
    if(!view?.isConnected)return;
    view.classList.toggle('fm-playing',playing);
    q(view,'[data-fm="drive"]').setAttribute('aria-pressed',String(playOnDrive));
    q(view,'[data-fm="drive"] b').textContent=playOnDrive?'On':'Off';
    view.dataset.art=isLocal()?'local':String(selection);
    q(view,'.fm-status').textContent=playing?(level?'On air':'Muted'):(synth||objectUrl?'Paused':'Ready');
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
    if(manual){firstDrive=false;rememberDrive(false)}
    ticket++;
    playing=false;
    if(audio)audio.pause();
    if(ctx && ctx.state!=='closed')ctx.suspend().catch(()=>{});
    sync();
  }
  function unload(){
    ticket++;
    playing=false;
    if(synth){synth.stop();synth=null}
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
      bus.connect(ctx.destination);
    }
  }
  function setupPlayer(){
    if(audio)return;
    audio=new Audio();
    audio.preload='auto';
    audio.setAttribute('playsinline','');
    if(ctx&&ctx.createMediaElementSource){
      try{localSource=ctx.createMediaElementSource(audio);localSource.connect(bus)}catch{}
    }
    if(!localSource)audio.volume=level/100;
    audio.addEventListener('ended',()=>{
      if(playing&&isLocal()&&audio.ended)step(1);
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
  function start(){
    firstDrive=false;
    if(!isLocal())try{localStorage.setItem('blr-fm-pick',String(selection))}catch{}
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
        if(!synth)synth=createRushMusic(ctx,bus,selection);
      }
    }catch{
      fail(request,'Audio is unavailable. Try another browser or play a song externally.');
    }
    sync();
  }
  function select(i){
    if(i===selection && playing)return pauseMusic(true);
    if(i!==selection){unload();selection=i}
    start();
  }
  function step(direction){
    if(isLocal()){
      const n=deviceTracks.length;
      if(n===1){
        if(audio&&audio.readyState>0)audio.currentTime=0;
        return start();
      }
      return select(stations.length+((selection-stations.length+direction+n)%n));
    }
    select((selection+direction+stations.length)%stations.length);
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
    else sync();
  }
  function clearFiles(){
    if(isLocal()){
      unload();selection=3;problem='';
      if(ctx)ctx.suspend().catch(()=>{});
    }
    deviceTracks=[];
    fileRows();sync();
  }
  function external(song){
    const [name,artist,sp,yt]=song;
    return '<div class="fm-song"><span><b>'+name+'</b><small>'+artist+'</small></span>'+
      '<a target="_blank" rel="noopener noreferrer" aria-label="Open '+name+' on Spotify" href="https://open.spotify.com/track/'+sp+'">Spotify</a>'+
      '<a target="_blank" rel="noopener noreferrer" aria-label="Open '+name+' on YouTube Music" href="https://music.youtube.com/watch?v='+yt+'">YT Music</a></div>';
  }
  function show(){
    sheet('Highway radio',
      '<section id="fmDeck" aria-label="Music player">'+
      '<div class="fm-player"><div class="fm-hero"><div class="fm-disc" aria-hidden="true"><i></i></div>'+
      '<div class="fm-now" aria-live="polite"><div class="fm-status"></div><div class="fm-title"></div><div class="fm-style"></div></div>'+
      '<div class="fm-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>'+
      '<div class="fm-transport">'+controls('prev','Previous track','previous')+controls('play','Play music','play')+controls('next','Next track','next')+
      '<div class="fm-level">'+controls('mute','Mute music','sound')+'<input type="range" min="0" max="100" step="1" aria-label="Music volume"><output></output></div></div></div>'+
      '<p class="fm-error" role="alert" hidden></p>'+
      '<button type="button" class="fm-auto" data-fm="drive">Play music on first drive <b></b></button>'+
      '<div class="fm-section"><strong>Play your music</strong>'+glyph('external')+'</div>'+
      '<p class="note">Pick a song below. Sign in to Spotify or YouTube Music if asked, press play and return to your drive. For in-game playback, tap Add songs.</p>'+
      '<div class="fm-songs">'+songs.slice(0,3).map(external).join('')+'</div>'+
      '<div class="fm-section"><strong>BLR originals</strong></div>'+
      '<div class="fm-stations">'+stations.map((s,i)=>'<button type="button" data-fm-track="'+i+'"><span class="fm-sleeve" data-art="'+i+'">'+glyph('music')+'</span><span class="fm-name"><b>'+s.title+'</b><small>'+s.style+'</small></span><span class="fm-action"></span></button>').join('')+'</div>'+
      '<div class="fm-own"><button type="button" data-fm="files">'+glyph('add')+'Add songs</button><button type="button" data-fm="clear" hidden>Clear</button><small>Files stay on this device.</small><input type="file" accept="audio/*,.mp3,.flac,.m4a,.wav,.aac,.ogg" multiple hidden></div>'+
      '<div class="fm-files" hidden></div>'+
      '<div class="fm-section"><strong>Streaming picks</strong>'+glyph('external')+'</div>'+
      '<div class="fm-songs">'+songs.slice(3).map(external).join('')+'</div>'+
      '<p class="note">Song links open Spotify or YouTube Music separately. Add audio files to hear your own songs in the game.</p>'+
      '<button class="primary" data-cmd="close">'+(typeof mode!=='undefined'&&mode==='paused'?'Resume race':'Done')+'</button></section>');
    view=byId('fmDeck');
    const chooser=q(view,'input[type="file"]');
    chooser.addEventListener('change',()=>addFiles(chooser));
    q(view,'input[type="range"]').addEventListener('input',e=>adjustVolume(Number(e.target.value)));
    view.addEventListener('click',e=>{
      if(e.target.closest('a')){firstDrive=false;if(playing)pauseMusic();return}
      const b=e.target.closest('button');
      if(!b||b.dataset.cmd)return;
      e.stopPropagation();
      if(b.dataset.fmTrack!==undefined)return select(Number(b.dataset.fmTrack));
      switch(b.dataset.fm){
        case 'play':playing?pauseMusic(true):start();break;
        case 'drive':rememberDrive(!playOnDrive);if(!playing)firstDrive=playOnDrive;sync();break;
        case 'next':step(1);break;
        case 'prev':step(-1);break;
        case 'mute':adjustVolume(level?0:lastLevel);break;
        case 'files':chooser.click();break;
        case 'clear':clearFiles();break;
      }
    });
    fileRows();sync();
  }
  window.addEventListener('pagehide',e=>{
    pauseMusic();
    if(!e.persisted){unload();deviceTracks=[];ctx?.close().catch(()=>{})}
  });
  function drive(){
    if(firstDrive && playOnDrive && level && !playing && (window.AudioContext||window.webkitAudioContext))start()
  }
  function kannada(){if(!playing){unload();selection=3}show()}
  return {show, drive, kannada, next:()=>playing?step(1):start(), title};
})();
function radioSheet(){rushRadio.show()}
function radioNext(){rushRadio.next()}
function nowPlaying(){return rushRadio.title()}
