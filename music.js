// BLR Highway Rush • four original stereo instrumentals.
// Generate a short pickup immediately, then mix the remaining score in small
// jobs. Once prepared, Web Audio loops a single buffer without a JS clock.
function createRushMusic(audioContext, destinationNode, trackIndex) {
  'use strict';
  const ac = audioContext, song = [0, 1, 2, 3].includes(trackIndex) ? trackIndex : 0;
  const bpm = [116, 82, 136, 76][song], rate = 24000;
  const bar = Math.round(rate * 240 / bpm), step = bar / 16, size = bar * 16;
  const disco = song === 0, jazz = song === 1, rush = song === 2, rain = song === 3;
  const gain = ac.createGain();
  gain.connect(destinationNode);
  let stopped = false, timer = 0, first, nextBar = 0, jobs = null;
  const sources = new Set();
  function play(buffer, when, offset) {
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    sources.add(source);
    source.onended = () => {
      source.disconnect();
      sources.delete(source);
      if (stopped && !sources.size) gain.disconnect();
    };
    source.start(when, offset);
    return source;
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    const t = ac.currentTime;
    if (ac.state === 'running') {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.045);
    } else {
      gain.disconnect();
    }
    for (const source of sources) source.stop(t + 0.05);
    if (!sources.size) gain.disconnect();
    release();
  }

  // Each chord uses a low root followed by a four-note upper structure.
  const harmony = [
    [
      [42,57,61,64,68], [35,54,57,61,63], [40,56,59,63,66], [37,52,56,59,63],
      [42,57,61,64,68], [35,54,57,61,63], [38,54,57,61,64], [37,53,56,59,61],
      [38,54,57,61,64], [40,56,59,62,66], [37,52,56,59,63], [42,57,61,64,68],
      [35,54,57,61,62], [40,56,59,62,66], [38,54,57,61,64], [37,53,56,59,61]
    ],
    [
      [38,53,57,60,64], [31,53,59,62,64], [36,52,55,59,62], [33,55,60,64,67],
      [34,53,57,60,62], [33,52,55,60,64], [31,53,58,62,65], [33,55,61,64,70],
      [38,53,57,60,64], [31,53,59,62,64], [36,52,55,59,62], [40,56,59,62,65],
      [33,55,60,64,67], [36,52,55,59,62], [34,53,57,60,62], [33,55,61,64,70]
    ],
    [
      [36,51,55,58,62], [32,51,55,60,63], [39,55,58,62,67], [34,53,58,62,65],
      [36,51,55,58,62], [32,51,55,60,63], [41,53,56,60,63], [31,53,59,62,67],
      [32,51,55,60,63], [34,53,58,62,65], [36,51,55,58,62], [39,55,58,62,67],
      [41,53,56,60,63], [32,51,55,60,63], [34,53,58,62,65], [31,53,59,62,67]
    ],
    [
      // ಮಳೆ ಹನಿ • Bm11, Gmaj9, D6/9, A9sus. Keep the top of the harmony open.
      [35,54,57,62,64], [31,54,57,59,62], [38,54,57,59,64], [33,55,59,62,64],
      [35,54,57,62,64], [31,54,57,59,62], [40,55,59,62,66], [33,55,59,62,64],
      [31,54,57,59,62], [38,54,57,59,64], [35,54,57,62,64], [33,55,59,62,64],
      [40,55,59,62,66], [31,54,57,59,62], [38,54,57,59,64], [33,55,59,62,64]
    ]
  ][song];
  // Lead events in sixteenths, MIDI note, held length. Spaces are intentional.
  const melody = [
    [
      [2,68,1.6, 4,69,4.6, 10,73,1.8, 13,76,2.5],
      [0,75,5, 7,73,1, 9,69,1.4, 11,66,4],
      [3,71,2, 6,68,5, 12,66,1.2, 14,64,2.8],
      [3,63,1.3, 6,64,3.2, 10,68,2, 13,71,1.4],
      [0,73,6.4, 8,76,1.5, 10,78,2.3, 14,76,1],
      [1,75,2, 4,73,1.6, 6,69,5, 13,66,2],
      [0,69,4.8, 7,64,1, 9,66,2.5, 12,69,3],
      [0,68,6, 9,65,2, 12,68,1, 14,73,1.5],
      [0,76,6, 8,73,2.4, 12,69,3],
      [2,71,1, 4,74,5.4, 11,76,1, 14,78,2],
      [0,75,4, 6,71,1, 8,68,4.8, 14,64,1.5],
      [1,66,8, 11,69,2.4, 14,73,1],
      [0,74,5, 6,71,2.4, 10,69,3, 14,66,1],
      [0,68,3.2, 6,71,2, 9,74,2, 12,76,3],
      [0,73,6.5, 8,69,2.6, 12,66,2],
      [0,65,4, 6,68,1.5, 8,73,4, 13,71,1, 14,68,1.3]
    ],
    [
      [3,64,1.7, 5,65,2, 7,69,6.3, 14,72,1.4],
      [0,71,7, 9,69,2.5, 12,67,2.3],
      [1,64,5.8, 8,62,1.5, 10,64,2.6, 13,67,3.5],
      [3,69,7, 11,67,1.5, 13,64,1.5],
      [0,62,6, 7,65,1, 8,69,4.6, 14,72,1.8],
      [0,76,5.8, 7,74,1.4, 9,72,4.6],
      [1,70,4, 6,69,1.3, 8,65,2.5, 12,62,3.4],
      [0,61,6.5, 8,64,2, 11,67,2, 14,69,1],
      [0,72,6.5, 8,74,4, 13,76,2.8],
      [0,77,5.2, 7,76,1.8, 9,74,2.8, 12,71,2.5],
      [0,72,9, 11,67,1.8, 14,64,1.4],
      [0,68,4.6, 6,71,2.6, 10,74,5.6],
      [0,76,4.5, 6,72,2.5, 9,69,3.3, 13,67,2],
      [1,64,5.3, 8,67,2.4, 12,71,2],
      [0,69,6, 7,65,1.2, 9,62,4.6],
      [1,64,1.5, 3,67,2.7, 6,61,5.2, 13,57,1.8]
    ],
    [
      [0,72,4.6, 6,67,1, 7,70,1, 8,74,4, 14,75,2],
      [0,72,6.2, 8,67,1.7, 10,63,1.7, 12,68,3.6],
      [0,67,2, 3,70,2, 6,74,2, 8,79,5, 14,75,1.8],
      [0,77,3, 4,74,3.6, 9,70,5],
      [0,72,5, 6,67,1, 7,70,1, 8,74,4, 14,75,2],
      [0,80,5, 6,79,1.8, 8,75,4, 14,72,1.8],
      [0,77,3, 4,75,2.2, 7,72,3, 12,68,2.8],
      [0,71,5.8, 8,67,2, 11,71,2, 14,74,1.8],
      [0,75,7.2, 8,72,4.8, 14,68,1.8],
      [0,70,3, 4,74,1.5, 6,77,7],
      [0,79,3.4, 4,75,1.5, 7,74,1, 8,72,6.2],
      [2,67,1.5, 4,70,3, 8,75,2.2, 12,79,3.5],
      [0,80,5.5, 6,77,1.6, 8,75,3, 12,72,3],
      [0,75,4, 6,72,2, 8,68,4, 14,67,2],
      [0,65,2.8, 4,70,3, 8,74,4, 12,77,3],
      [0,79,4, 5,74,2, 8,71,4, 13,67,2]
    ],
    [
      // Sa = D. A rising five-note call answered by a lower string phrase.
      [1,64,.88, 2,66,2.23, 5,69,2.69, 8,71,4.4, 13,69,1.2, 14.4,66,1.25],
      [0,64,2.7, 3,62,5.2, 10,59,1.6, 12,62,2.9],
      [1,64,.88, 2,66,2.23, 5,69,2.69, 8,71,1.5, 10,74,3.92, 14,71,1.35],
      [0,69,6.7, 9,66,1.57, 11,64,1, 12,62,2.55],
      [0,59,2.42, 3,62,1.55, 5,64,1.06, 6,66,5.4, 12,64,.97, 13,62,2.45],
      [0,59,2.8, 3,57,2.45, 6,59,2.5, 9,62,5.3],
      [2,64,1, 3,66,1.1, 4.4,69,2.5, 7,66,2.4, 10,64,2.43, 13,62,2.4],
      [0,64,6, 10,62,1.6, 12,64,1, 13,66,1.4, 15,69,.88],
      [0,71,3.55, 4,74,2.65, 7,76,1.15, 8.5,74,3.93, 13,71,2.71],
      [0,69,5.5, 7,66,2.6, 10,69,1.58, 12,71,1.33, 14,74,1.69],
      [0,76,2.5, 3,74,2.9, 6,71,2.53, 9,69,1.2, 10.5,66,3.55],
      [0,64,3.69, 4,66,1.4, 6,69,5.6, 12,64,1.66, 14,62,1.6],
      [1,64,.89, 2,66,2.25, 5,69,2.69, 8,71,4.41, 13,69,1.2, 14.4,66,1.25],
      [0,64,2.7, 3,62,3.35, 7,59,3.48, 11,57,1.4, 13,59,2.36],
      [0,62,3.7, 4,66,1.79, 6,69,2.62, 9,66,3.55, 13,64,2.64],
      [0,62,5.61, 7,59,2.45, 10,57,3.9]
    ]
  ][song];
  let seed = 89231 + song * 79;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tau = 2 * Math.PI, period = 2048, mask = period - 1;
  const sine = Float32Array.from({length:period}, (_,i) => Math.sin(tau*i/period));
  function wave(parts) {
    const w = new Float32Array(period);
    let peak = 0;
    for (let i=0; i<period; i++) {
      for (let k=0; k<parts.length; k++) w[i] += sine[i*(k+1)&mask]*parts[k];
      peak = Math.max(peak,Math.abs(w[i]));
    }
    return w.map(x => x / peak);
  }
  const keys = wave([1,.27,.11,.035,.012]);
  const string = wave([1,.44,.26,.18,.13,.08,.065,.042,.03,.018,.013,.012]);
  const bright = wave([1,.13,.51,.12,.22,.04,.15,.03,.067,.01,.025]);
  const reed = wave([1,.86,.68,.4,.16,.24,.1,.035,.057,.013]);
  const mellow = wave([1,.19,.22,.035,.04]);
  const bass = wave([1,.55,.18,.16,.09,.05,.04,.02]);
  const grit = wave([1,.38,.54,.32,.3,.13,.09,.12,.05,.06,.04,.02]);
  // A small stereo return feeds two cross delays and a four-line diffuse room.
  let track = ac.createBuffer(2, size, rate);
  let L = track.getChannelData(0), R = track.getChannelData(1);
  let sends = new Float32Array(size), room = new Float32Array(size);
  let kit = {};
  function release(){
    L = R = sends = room = kit = track = jobs = null;
  }
  function drum(type, duration) {
    const b = new Float32Array(Math.ceil(rate*duration));
    let phase = 0, prev = 0, smooth = 0, low = 0;
    for (let i=0; i<b.length; i++) {
      const t = i/rate, n = 2*random()-1;
      const hiss = (n-prev)*.5;
      prev = n;
      smooth += .49*(n-smooth);
      low += .13*(n-low);
      const band = smooth-low;
      let y = 0;
      if (type === 'kick') {
        const pitch = (rush?50:jazz?47:52) + 85*Math.exp(-32*t) + 132*Math.exp(-125*t);
        phase += pitch*period/rate;
        y = (sine[phase&mask] + .19*sine[(2*phase)&mask]*Math.exp(-17*t))*Math.exp(-(rush?10:12)*t);
        y += .20*band*Math.exp(-260*t);
      } else if (type === 'snare') {
        phase += ((jazz?173:197)+97*Math.exp(-50*t))*period/rate;
        const clap = (t<.036 ? .8*Math.exp(-190*(t%.012)):0);
        const fizz = .97*band + .38*hiss;
        y = sine[phase&mask]*.48*Math.exp(-23*t) + fizz*(clap + Math.exp(-(jazz?10:15)*t));
        if (jazz) y += .18*band*Math.min(1,t*80)*Math.max(0,1-t*4);
      } else if (type === 'tom') {
        phase += (106 + 68*Math.exp(-28*t))*period/rate;
        y = (.74*sine[phase&mask] + .15*sine[(phase*1.62)&mask])*Math.exp(-13*t);
      } else {
        const metal = .11*sine[(i*416.61)&mask] * sine[(i*605.17)&mask];
        y = (hiss+.15*band+metal)*Math.exp(-(type==='hat'?57:type==='open'?12:3.65)*t);
      }
      b[i] = y*Math.min(1,i/28,(b.length-i)/150);
    }
    kit[type] = b;
  }
  drum('kick',.48);drum('snare',.42);drum('tom',.41);
  drum('hat',.09);drum('open',.32);drum('wash',1.08);
  function hit(type, start, level, pan=0, speed=1) {
    const data = kit[type], wet = type==='snare'?.37:type==='kick'?.014:.13;
    let k = start;
    for (let i=0; i<data.length; i+=speed) {
      if (k===size) break;
      const y = level * data[i|0];
      L[k] += y*(1-pan);
      R[k] += y*(1+pan);
      room[k] += wet*y;
      k++;
    }
  }
  // Monophonic instrument voice. Shape, attack, pitch bend, timbre envelope
  // and stereo spread are separately set for each family of instruments.
  function note(kind, pitch, start, length, amp, pan) {
    const isBass=kind==='bass', pad=kind==='pad', sax=kind==='sax';
    const ep=kind==='keys', lead=kind==='lead', bite=kind==='pluck';
    const hz=440*Math.pow(2,(pitch-69)/12), inc=hz*period/rate;
    const a = (isBass?.004:pad?.12:sax?.033:lead?.015:.005)*rate;
    const hold = Math.round(length*step);
    const tail = (isBass?.053:pad?.53:sax?.135:ep?.32:lead?.11:.093)*rate;
    const dur = Math.round(hold+tail);
    const releaseSlope = Math.exp(-6/tail);
    const decay = Math.exp(-(ep?2.2:bite?9:isBass?1.34:.18)/rate);
    const attackColor = Math.exp(-(isBass?20:ep?8:bite?23:4)/rate);
    const wav = isBass?bass:pad?string:sax?reed:ep?keys:bite?bright:rush?bright:mellow;
    const vibrato = sax?.0095:lead?.0045:.00065;
    const lfo = period*(sax?5.24:lead?5.1:1.27)/rate;
    const initialBend = sax?-.048-random()*.034:lead?-.021:isBass?.022:0;
    const bendFade = Math.exp(-(isBass?95:sax?31:42)/rate);
    const spread = pad?.005:lead?.0035:ep?.0012:0;
    const send = sax?.35:lead?.32:bite?.20:ep?.16:0;
    const roomLevel = sax?.57:pad?.22:lead?.44:ep?.31:bite?.20:.03;
    let phase=0, second=pad?random()*period:0, wobble=random()*period;
    let body=amp, bend=initialBend, color=1, air=0, k=start;
    for(let i=0;i<dur;i++) {
      if(k===size)break;
      const env = body * Math.min(1,i/a);
      const vibrate = vibrato*sine[wobble&mask]*Math.min(1,i/(rate*.32));
      const stride = inc*(1+bend+vibrate);
      phase += stride;
      second += stride*(1+spread);
      wobble += lfo;
      bend *= bendFade;
      let core = wav[phase&mask], edge = 0;
      if(isBass) {
        core += (rush?.54:.34)*sine[(phase*.5)&mask];
        core += (.21+color*.48)*grit[phase&mask];
      } else if(sax) {
        air = air*.65 + (random()-.5)*.35;
        core = (1-color*.45)*core + color*.32*mellow[phase&mask] + air*(.059+.34*color);
      } else if(ep) {
        core += color*.25*sine[(phase*3.003)&mask] + .14*sine[(phase*2.01)&mask];
      } else if(bite) {
        core = core*color + (1-color)*.85*keys[phase&mask];
      }
      if (spread) {
        const other = wav[second&mask];
        edge = (core-other)*(pad?.37:.18);
        core = core*.59 + other*.41;
      }
      const y = core*env;
      L[k] += y*(1-pan) + env*edge;
      R[k] += y*(1+pan) - env*edge;
      sends[k] += y*send;
      room[k] += y*roomLevel;
      body *= i<hold?decay:releaseSlope;
      color *= attackColor;
      k++;
    }
  }
  // Male Hani. A bent plucked string trades phrases with a breathy flute.
  // Pitch slides start one scale step below or above the resting note.
  function monsoonVoice(pitch,start,len,level,pan,slide,pluck) {
    const inc=440*period/rate*Math.pow(2,(pitch-69)/12);
    const hold=Math.round(len*step), tail=Math.round(rate*(pluck?.225:.165));
    const release=Math.exp(-6/tail), damp=Math.exp(-(pluck?2.65:.17)/rate);
    const max=Math.min(hold+tail,size-start);
    const swoop=Math.pow(2,slide/12)-1, skip=1/(rate*(pluck?.133:.101));
    const wobble=period*(5.05+random()*.49)/rate, attack=rate*(pluck?.002:.026);
    let pos=0,vib=0,amp=level,wind=0,edge=1;
    const soften=Math.exp(-(pluck?9:16)/rate);
    for(let i=0;i<max;i++){
      const glide=Math.max(0,1-i*skip);
      const rocking=Math.min(1,i/(rate*.33))*sine[vib&mask];
      const movement=rocking*(pluck?.014:.006);
      pos+=inc*(1+glide*glide*swoop+movement);vib+=wobble;
      wind+=.38*(random()-.5-wind);
      const round=sine[pos&mask],body=mellow[pos&mask];
      const tone=pluck?
        (.61*body+(.28+edge*.51)*string[pos&mask]+edge*.25*bright[pos&mask]+.13*sine[(pos*2.007)&mask]):
        (.77*round+.21*body+(.16-.09*edge)*sine[(pos*2)&mask]+wind*(.10+.51*edge))*(1+rocking*.047);
      const y=tone*amp*Math.min(1,i/attack),k=start+i;
      L[k]+=y*(1-pan);R[k]+=y*(1+pan);
      sends[k]+=y*(pluck?.26:.21);room[k]+=y*.62;
      edge*=soften;amp*=i<hold?damp:release;
    }
  }
  function monsoonBar(b,chord,root,turn,sparse,voice,time) {
    const swing=s=>time(s)+(s%2===1?Math.round(.15*step):0);
    const drop=b===7||b===15, bridge=b===8||b===9;
    // Low-passed rain in stereo, a dark ticking hat and an unhurried backbeat.
    const start=b*bar;
    for(let i=start;i<start+bar;i++){
      rainL+=.17*(random()-.5-rainL);rainR+=.16*(random()-.5-rainR);
      L[i]+=rainL*.033;R[i]+=rainR*.033;
    }
    for(let i=0;i<16;i++){
      if(drop&&i>=11)break;
      if(i===0||(!bridge&&(i===7||i===10||(b%4===1&&i===14))))
        hit('kick',swing(i),i===0?.425:i===7?.283:.374,0,.94);
      if(i===4||i===12){
        hit('snare',swing(i)+400,bridge?.123:.265,-.047,.86);
        hit('tom',swing(i)+484,.10,.06,1.65);
      }
      if(i%2===0||(!bridge&&[3,11,15].includes(i))){
        const open=i===14&&b%4===2;
        hit(open?'open':'hat',swing(i)+Math.floor(random()*230),
          open?.077:i%2?.032:i%4?.065:.048,i%4===0?.19:-.18,.78+.07*random());
      }
    }
    if(turn&&!sparse) {
      hit('tom',time(13),.13,.25,1.44);
      hit('tom',time(14),.11,-.25,1.13);
      hit('tom',swing(15),.16,.11,.93);
    }
    voice('bass',.09,root,6.44,.179);
    if(!bridge)voice('bass',7.17,root+7,2.68,.115);
    voice('bass',10.04,root,drop?2:4.21,.14);
    for(let i=0;i<4;i++){
      const pan=(i-1.5)*.218;
      voice('keys',.026+i*.068,chord[i+1],8.17,.112,pan-.06);
      if(!drop)voice('keys',9.25+i*.038,chord[i+1],4.66,.067,pan+.07);
      if(i===0||i===3)voice('pad',0,chord[i+1],drop?10:14.7,.038,pan);
    }
    const phrase=melody[b];
    for(let i=0;i<phrase.length;i+=3){
      const at=phrase[i],pitch=phrase[i+1],len=phrase[i+2];
      const pluck=(b>=4&&b<8)||(b===3&&at>8)||b===15;
      const pan=pluck?-.135:.07;
      const level=(pluck?.236:.163)*(len<1.5?.78:1)*(.94+.10*random());
      const slide=len<1.5?-.22:i>0?Math.max(-2.9,Math.min(2.3,phrase[i-2]-pitch)):-.76;
      const go=()=>monsoonVoice(pitch,swing(at),len,level,pan,slide,pluck);
      if(jobs)jobs.push(go);else go();
      if(!pluck&&len>=4.25)voice('pluck',at+1.86,pitch-12,1.39,.106,-.33);
    }
  }
  let rainL=0,rainR=0;
  function writeBar(b) {
    const chord=harmony[b], root=chord[0], next=harmony[(b+1)%16][0];
    const turn=b%4===3, lift=b>=8, sparse=b===7||b===15;
    function time(s) {
      const swing = s%2===1?(jazz?.113:disco?.072:.014):0;
      return b*bar+Math.round((s+swing)*step);
    }
    function voice(kind,s,p,n,v,pan=0) {
      const start=time(s), level=v*(.95+.08*random());
      if(jobs)jobs.push(() => note(kind,p,start,n,level,pan));
      else note(kind,p,start,n,level,pan);
    }
    if(rain)return monsoonBar(b,chord,root,turn,sparse,voice,time);
    if (b%8===0) hit('wash',time(0),jazz?.099:.16,.2,.87);
    for(let i=0;i<16;i++){
      if(sparse && i>=13)break;
      if(jazz ? (i===0 || i===7 || i===10 || (i===14&&b%2)) : i%4===0) {
        hit('kick',time(i), (jazz?.39:rush?.54:.47)*(i===0?1:.91));
      }
      if(i===4||i===12)hit('snare',time(i)+Math.floor(rate*.009),jazz?.32:.39,-.04);
      if((i%2===0)||(disco&&i%4===3&&lift)){
        const open = jazz?i===14&&turn:i%4===2;
        const v = open?.107:i%4===0?.063:i%2?.043:.068;
        hit(open?'open':'hat',time(i),v*(jazz?.72:1),i%4===0?.25:-.21,.96+.12*random());
      }
    }
    if(turn) {
      hit('snare',time(11),.11,.08,1.19);
      hit('tom',time(14),.18,-.28,1.28);
      if(sparse)hit('tom',time(15),.23,.24,.92);
    }
    let bassline;
    if(disco)bassline=[
      [0,root,2.6],[3,root+12,.7],[5,root+7,1.6],[7,root,2.6],
      [10,root+12,.87],[12,root,1.5],[14,turn?next-1:root+7,1.3]
    ];
    else if(jazz)bassline=[[0,root,5.6],[7,root+7,2.5],[10,root,3.7],[14,turn?next-1:root+12,1.5]];
    else bassline=Array.from({length:8},(_,i)=>[i*2,i===7&&turn?next-1:root+((i===3||i===6)?12:0),i%2?1.62:1.45]);
    bassline.forEach(([s,n,d])=>voice('bass',s,n,d,(jazz?.165:rush?.194:.181)*(s===0?1.18:s%4?.91:1)));
    for(let v=1;v<=4;v++) {
      const n=chord[v], pan=(v-2.5)*.21;
      voice('pad',0,n,sparse?11.5:15.2,(jazz?.063:rush?.084:.068)*(lift?1.13:1),pan);
      if(jazz) {
        voice('keys',(v-1)*.084,n,6.4,.096,pan-.12);
        voice('keys',9+(v-1)*.049,n,3.7,.072,pan-.09);
      } else if(disco) {
        for(const s of (sparse?[2,6,10]:[2,6,10,13])){
          voice('keys',s+(v-1)*.024,n,s===6?1.8:.88,s===2?.093:.073,pan-.17);
        }
      }
    }
    if(disco) {
      [1,4,7,11,15].forEach((s,i)=>{
        if(sparse&&s>11)return;
        const pitch=chord[[3,2,4,2,3][i]] + (i===1?0:12);
        voice('pluck',s,pitch,.67,i%2?.039:.063,.43);
      });
    } else if(jazz) {
      if(b%2===0)voice('keys',6,chord[2]+12,2,.043,.4);
      if(turn)voice('keys',12,chord[3]+12,2.8,.053,.39);
    } else {
      for(let s=0;s<(sparse?12:16);s++){
        const ix=[1,2,4,3,2,4,3,2][s%8];
        const octave=(s%4===2||lift&&s%4===1)?12:0;
        voice('pluck',s,chord[ix]+octave,.87,s%4===2?.082:.058,s%2?.36:-.36);
      }
    }
    const phrase=melody[b];
    for(let i=0;i<phrase.length;i+=3) {
      const s=phrase[i], n=phrase[i+1], len=phrase[i+2];
      voice(jazz?'sax':'lead',s,n,len,(jazz?.225:rush?.204:.172)*(len<2?.81:1),jazz?.08:.03);
      if(!jazz && lift && len>=4)voice('lead',s+.039,n-12,len*.89,.054,-.15);
    }
  }
  const taps=[887,1103,1319,1549].map(n=>new Float32Array(n));
  let delayLeft=0,delayRight=0,lowL=0,lowR=0;
  const echoL=Math.round(step*3),echoR=Math.round(step*5);
  function mixBar(b,from=b*bar,end=(b+1)*bar) {
    for(let i=from;i<end;i++){
      const dL=i>=echoL?sends[i-echoL]:0, dR=i>=echoR?sends[i-echoR]:0;
      delayLeft += .38*(dL-delayLeft);
      delayRight += .34*(dR-delayRight);
      sends[i]+=.22*delayLeft+.14*delayRight;
      const a=i%887,k=i%1103,m=i%1319,n=i%1549;
      const u=taps[0][a],v=taps[1][k],w=taps[2][m],x=taps[3][n];
      const t=room[i]+.18*(delayLeft+delayRight);
      taps[0][a]=t+.335*(u+v+w+x);
      taps[1][k]=t+.335*(u-v+w-x);
      taps[2][m]=t+.335*(u+v-w-x);
      taps[3][n]=t+.335*(u-v-w+x);
      const wetL=.16*(u+w)+.11*(v-x),wetR=.16*(v+x)+.11*(w-u);
      const l=L[i]+.77*delayLeft+.13*delayRight+wetL;
      const r=R[i]+.77*delayRight+.13*delayLeft+wetR;
      // Short seam fades and gentle saturation leave room for engine sounds.
      const edge=Math.min(1,i/69,(size-i)/450,Math.abs(i-bar)/64);
      const vol=rain?1.58:jazz?1.41:rush?1.18:1.26;
      const cutoff=rain?.54:.82;
      lowL+=cutoff*(l-lowL);lowR+=cutoff*(r-lowR);
      L[i]=edge*.89*Math.tanh(vol*lowL);
      R[i]=edge*.89*Math.tanh(vol*lowR);
    }
  }
  // Start on the downbeat. The short release at the loop seam keeps the
  // opening free of an abrupt change in the final chord.
  writeBar(0);
  mixBar(0);
  const intro=ac.createBuffer(2,bar,rate);
  for(let ch=0;ch<2;ch++){
    const data=intro.getChannelData(ch);
    data.set((ch?R:L).subarray(0,bar));
  }
  const origin=ac.currentTime+.012;
  first=play(intro,origin,0);
  nextBar=1;
  function renderMore(){
    if(stopped)return;
    if(ac.state==='closed'){stop();return}
    // Yield between small groups of voices to keep steering responsive.
    const until=Date.now()+5;
    do {
      if(!jobs || jobs.length===0){
        if(nextBar===16)break;
        jobs=[];
        const b=nextBar++;
        writeBar(b);
        for(let start=b*bar;start<(b+1)*bar;start+=8192){
          jobs.push(()=>mixBar(b,start,Math.min(start+8192,(b+1)*bar)));
        }
      }
      jobs.shift()();
    } while(Date.now()<until);
    if(nextBar<16 || jobs.length) {
      timer=setTimeout(renderMore,5);
      return;
    }
    const duration=bar/rate;
    const when=origin+Math.max(1,Math.ceil((ac.currentTime+.08-origin)/duration))*duration;
    play(track,when,duration);
    first.stop(when);
    first=null;
    release();
  }
  timer=setTimeout(renderMore,18);
  return {stop};
}
