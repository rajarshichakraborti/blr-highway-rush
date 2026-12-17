/* music.js */
// BLR Highway Rush • eight original stereo instrumentals.
// Generate a short pickup immediately, then mix the remaining score in small
// jobs. Once prepared, Web Audio loops a single buffer without a JS clock.
function createRushMusic(audioContext, destinationNode, trackIndex, fadeIn) {
  'use strict';
  const session = typeof BengaluruSessions!=='undefined' && BengaluruSessions.sessions.find(s=>s.id===trackIndex);
  const ac = audioContext, song = (session || [0,1,2,3,4,5].includes(trackIndex)) ? trackIndex : 0;
  const bpm = session ? session.bpm : [116,82,136,76,100,124][song], rate = 24000;
  const bar = Math.round(rate * 240 / bpm), step = bar / 16, size = bar * 16;
  const disco = song === 0, jazz = song === 1, rush = song === 2, rain = song === 3;
  const dhol = song === 4, house = song === 5;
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
  function stop(fade = .045) {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    const t = ac.currentTime;
    if (ac.state === 'running') {
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + fade);
    } else {
      gain.disconnect();
    }
    for (const source of sources) source.stop(t + fade + .005);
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
    ],
    [
      // Dhol on 100 Feet. A minor, with a raised seventh on the turnaround.
      [33,52,55,60,71], [31,50,55,59,64], [29,53,57,60,64], [40,52,55,59,62],
      [33,52,55,60,71], [31,50,55,59,64], [29,53,57,60,64], [40,52,56,59,62],
      [38,53,57,60,64], [33,52,57,60,64], [29,53,57,60,64], [40,52,56,59,62],
      [33,52,55,60,71], [31,50,55,59,64], [29,53,57,60,64], [40,52,56,59,62]
    ],
    [
      // Indiranagar 2 AM. Fm9, Dbmaj9, Abmaj9, Eb6/9.
      [41,51,55,56,60], [37,53,56,60,63], [32,51,55,58,60], [39,53,55,58,60],
      [41,51,55,56,60], [37,53,56,60,63], [34,53,56,60,61], [39,53,55,58,60],
      [37,53,56,60,63], [32,51,55,58,60], [34,53,56,60,61], [36,52,55,58,62],
      [41,51,55,56,60], [37,53,56,60,63], [34,53,56,60,61], [39,53,55,58,60]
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
    ],
    [
      [0,76,1.5, 2,76,.8, 3,74,.6, 4,72,2.4, 7,69,.8, 8,72,2.7, 12,69,1.4, 14,72,.8],
      [0,71,2.5, 3,67,1.5, 6,71,1.4, 8,74,3.4, 13,71,.65, 14,69,1.2],
      [0,72,1.4, 2,72,.7, 3,71,.64, 4,69,2.5, 8,65,1.4, 10,69,1.6, 12,72,3],
      [1,71,2.4, 4,67,4.9, 10,64,1.7, 13,67,.7, 14,69,1.1],
      [0,76,1.5, 2,76,.8, 3,74,.6, 4,72,2.4, 7,69,.8, 8,72,2.7, 12,76,1.4, 14,79,.8],
      [0,79,3.4, 4,76,1.4, 6,74,1.6, 8,71,3.4, 12,74,1.4, 14,71,1.4],
      [0,72,1.4, 2,72,.7, 3,71,.64, 4,69,2.5, 8,65,1.4, 10,69,1.6, 12,72,3],
      [0,71,3, 4,68,5.6, 11,64,.7, 12,68,1.5],
      [0,65,5.6, 6,69,4.6, 11,72,1.7, 13,74,2.6],
      [0,72,6.8, 8,69,3.8, 12,64,3.4],
      [0,65,5, 6,69,3.4, 10,72,1.1, 12,76,2.9],
      [0,74,3.6, 4,71,3.5, 8,68,3.3, 12,71,1.4, 14,74,1.4],
      [0,76,1.5, 2,76,.8, 3,74,.6, 4,72,2.4, 7,69,.8, 8,72,2.7, 12,69,1.4, 14,72,.8],
      [0,71,2.5, 3,67,1.5, 6,71,1.4, 8,74,3.4, 13,71,.65, 14,69,1.2],
      [0,72,1.4, 2,72,.7, 3,74,.6, 4,76,2.5, 8,77,1.5, 10,76,1.6, 12,72,2.8],
      [0,71,3.4, 4,68,2.3, 7,71,.7, 8,76,3.4, 12,68,2.4]
    ],
    [
      [2,72,1.3, 5,67,1.5, 10,68,3.3],
      [2,72,1.3, 5,67,1.5, 8,68,1.4, 10,65,2.6, 15,63,.76],
      [2,72,1.3, 5,67,1.5, 10,70,3.3],
      [0,67,3.4, 6,65,3.1, 11,63,3.6],
      [2,72,1.3, 5,67,1.5, 10,68,3.3, 14,75,1.2],
      [2,72,1.3, 5,67,1.5, 8,68,1.4, 10,65,2.6, 15,63,.76],
      [2,73,1.3, 5,68,1.5, 10,70,3.3, 14,77,1.2],
      [0,75,5.4, 6,72,3.1, 11,70,3.6],
      [0,65,6.3, 8,68,6.4],
      [0,67,6.3, 8,63,6.4],
      [0,65,4.3, 6,68,4.2, 12,70,3],
      [0,67,3.1, 4,64,3.1, 8,67,1.5, 10,70,1.5, 12,74,2.1],
      [2,72,1.3, 5,67,1.5, 10,68,3.3, 14,75,1.2],
      [2,72,1.3, 5,67,1.5, 8,68,1.4, 10,65,2.6, 15,63,.76],
      [2,73,1.3, 5,68,1.5, 10,70,3.3, 14,77,1.2],
      [0,75,5.4, 6,72,3.1, 11,67,3.6]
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
      } else if (type === 'dagga'||type === 'tilli') {
        // The two skins have different pitches, stick noise and decay.
        const deep=type==='dagga';
        phase+=((deep?108:328)+(deep?79:126)*Math.exp(-55*t))*period/rate;
        const body=.72*sine[phase&mask]+.32*sine[(phase*1.58)&mask]+.18*sine[(phase*2.19)&mask];
        y=body*Math.exp(-(deep?11:26)*t)+(band+.35*hiss)*(deep?.63:1.17)*Math.exp(-70*t);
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
  if(dhol||session){drum('dagga',.43);drum('tilli',.21)}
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
    const vibrato = sax?.0095:lead?.0045:session&&ep?.0032:.00065;
    const lfo = period*(sax?5.24:lead?5.1:session?.83:1.27)/rate;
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
      // Duck synth voices under each house kick, leaving the breakdown open.
      const duck=house&&(k<8*bar||k>=12*bar)?Math.min(1,.28+(k%(4*step))/(step*1.82)):1;
      const y = core*env*duck;
      L[k] += y*(1-pan) + env*edge*duck;
      R[k] += y*(1+pan) - env*edge*duck;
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
  function dholBar(b,chord,root,turn,sparse,voice,time){
    const bridge=b>=8&&b<12;
    if(b===0||b===4||b===12)hit('wash',time(0),.14,-.2,.86);
    // Alternating deep strokes and high wooden taps with a rolling fill.
    for(const s of bridge?[0,10]:[0,3,6,8,11,14]){
      if(turn&&s>=11)break;
      hit('dagga',time(s),s%8===0?.42:s%8===3?.21:.33,-.1,.98+.06*random());
      if(s%8===0||s===6)hit('kick',time(s),.33);
    }
    for(const s of bridge?[4,7,12]:[1,2,4,5,7,9,10,12,13,15]){
      if(turn&&s>=11)break;
      const strong=s%4===0;
      hit('tilli',time(s),strong?.25:s%2===0?.16:.077,.17,.97+.07*random());
      if(strong)hit('snare',time(s)+206,.24,-.12,.92);
    }
    if(turn){
      const roll=sparse?[11,12,12.5,13,14,14.5,15]:[11,12,13,14,15,15.5];
      roll.forEach((s,i)=>hit(i%3===0?'dagga':'tilli',time(s),i%3===0?.34:.17,i%2?.19:-.19,.9+.03*i));
    }
    for(let i=0;i<16;i+=2)hit(i===14?'open':'hat',time(i),i%4?.091:.05,.32);
    voice('bass',.15,root,5.3,.19);
    voice('bass',6,root+7,1.6,.14);
    voice('bass',8.1,root,turn?2.25:5.4,.18);
    if(!turn)voice('bass',14,root+12,1.3,.128);
    for(let v=1;v<5;v++){
      const pan=(v-2.5)*.24;
      voice('pad',0,chord[v],turn?10:15,bridge?.061:.043,pan);
      for(const s of bridge?[0,8]:[2,6,10,14]){
        if(turn&&s>=11)break;
        voice('keys',s+.018*v,chord[v],bridge?5.3:1.15,bridge?.088:.079,pan);
      }
    }
    // A short, bright string hook opens out into flute phrases in the bridge.
    const phrase=melody[b];
    for(let i=0;i<phrase.length;i+=3){
      const s=phrase[i],pitch=phrase[i+1],len=phrase[i+2];
      const playLead=()=>monsoonVoice(pitch,time(s),len,bridge?.19:.234,.04,
        len<1?-.15:i?Math.max(-2,Math.min(1.5,phrase[i-2]-pitch)):-1,!bridge);
      if(jobs)jobs.push(playLead);else playLead();
      if(!bridge)voice('pluck',s+.023,pitch,Math.min(len,1.4),.081,-.22);
      if(b>=12&&len>2)voice('lead',s+.041,pitch-12,len,.086,.25);
    }
  }
  function clubBar(b,chord,root,turn,sparse,voice,time){
    const breakbeat=b>=8&&b<12;
    if(b===0||b===8||b===12)hit('wash',time(0),.126,.24,.84);
    for(let s=0;s<16;s++){
      if(sparse&&s>=12)break;
      if(!breakbeat&&s%4===0)hit('kick',time(s),.555);
      if((s===4||s===12)&&(!breakbeat||b>=10))hit('snare',time(s)+160,.31,-.1,1.04);
      if(s%4===2)hit(breakbeat?'hat':'open',time(s),breakbeat?.056:.119,.2,.97);
      if(!breakbeat&&s%2)hit('hat',time(s),s%4===3?.056:.033,-.29,.94+.08*random());
    }
    if(turn&&b!==15)for(let i=0;i<4;i++)hit('snare',time(12+i),.056+.035*i,-.28+.18*i,1.16);
    if(!breakbeat){
      for(const s of [1.45,6,9.45,14]){
        if(sparse&&s>=12)break;
        voice('bass',s,root+(s===14?(turn?7:12):0),s%4===2?1.28:2.15,.213);
      }
      voice('bass',5,root+12,.73,.122);
    }
    for(let v=1;v<=4;v++){
      const pan=(v-2.5)*.21;
      voice('pad',0,chord[v],sparse?10.6:15,breakbeat?.085:.056,pan);
      for(const s of breakbeat?[0,8]:[1.6,7,10,14]){
        if(sparse&&s>=12)break;
        voice('keys',s,chord[v],breakbeat?7:s===1.6?3.1:1.15,s===7?.057:.09,-pan);
      }
    }
    const phrase=melody[b];
    for(let i=0;i<phrase.length;i+=3){
      const s=phrase[i],pitch=phrase[i+1],len=phrase[i+2];
      voice(breakbeat?'lead':'keys',s,pitch,len,breakbeat?.139:.196,.02);
      if(!breakbeat)voice('pluck',s+.018,pitch+12,.61,.075,.31);
      if((b>=4&&!breakbeat)&&len>2)voice('keys',s+1.5,pitch+12,1.4,.084,-.41);
    }
  }
  let rainL=0,rainR=0;
  function writeBar(b) {
    const turn=b%4===3, lift=b>=8, sparse=b===7||b===15;
    function time(s) {
      const swing = s%2===1?(session?.155:jazz?.113:disco?.072:dhol?.109:house?.076:.014):0;
      return b*bar+Math.round((s+swing)*step);
    }
    function voice(kind,s,p,n,v,pan=0) {
      const start=time(s), level=v*(.95+.08*random());
      if(jobs)jobs.push(() => note(kind,p,start,n,level,pan));
      else note(kind,p,start,n,level,pan);
    }
    if(session){
      function lead(...args){
        if(jobs)jobs.push(()=>monsoonVoice(...args));else monsoonVoice(...args);
      }
      return BengaluruSessions.arrangement(session,b,{voice,time,hit,lead,random});
    }
    const chord=harmony[b], root=chord[0], next=harmony[(b+1)%16][0];
    if(dhol)return dholBar(b,chord,root,turn,sparse,voice,time);
    if(house)return clubBar(b,chord,root,turn,sparse,voice,time);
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
  let tapeSeed=91273,tapeL=0,tapeR=0;
  function tapeNoise(){
    tapeSeed=(Math.imul(tapeSeed,1664525)+1013904223)>>>0;
    return tapeSeed/2147483648-1;
  }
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
      const vol=session?1.65:rain?1.58:jazz?1.41:rush?1.18:1.26;
      const cutoff=session?.49:rain?.54:.82;
      lowL+=cutoff*(l-lowL);lowR+=cutoff*(r-lowR);
      // Low stereo noise floor for these two sessions, kept below quiet
      // notes and inside the seam fade. Use a separate seed from the score.
      if(session){
        tapeL+=.28*(tapeNoise()-tapeL);
        tapeR+=.28*(tapeNoise()-tapeR);
        lowL+=.003*tapeL;lowR+=.003*tapeR;
      }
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
  if (fadeIn > 0) {
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(1, origin + fadeIn);
  }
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
  return {stop, startedAt:origin, duration:size/rate};
}

;
/* maps.js */
// North-up, stylized street atlas. Coordinates are local to the game.
(() => {
  'use strict';
  const layers = new WeakMap();
  const ink='#06101d', lime='#c1ff29', paper='#f6fbff';
  const tau=Math.PI*2;
  const circle=(c,x,y,r,color,edge,w=1)=>{
    c.beginPath(); c.arc(x,y,r,0,tau);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  };
  const stroke=(c,points,color,width)=>{
    if(!points.length)return;
    c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  function interpolate(knots,steps=8){
    const pts=[];
    for(let i=0;i<knots.length-1;i++){
      const a=knots[i-1]||knots[i],b=knots[i],d=knots[i+1],e=knots[i+2]||d;
      for(let j=0;j<steps;j++){
        const t=j/steps,t2=t*t,t3=t2*t;
        pts.push(b.map((v,k)=>v+(d[k]-v)*(3*t2-2*t3)+.42*((d[k]-a[k])*(t3-2*t2+t)+(e[k]-v)*(t3-t2))));
      }
    }
    pts.push(knots[knots.length-1]);return pts;
  }
  // Broad connecting corridors, water bodies and parkland anchor each inset.
  const bRoads=[
    [[-55,-40],[-11.4,-6],[-6.55,-4.2],[-4.8,-2.2],[-2,.5],[.1,.8],[1.7,1.2],[7.1,.85],[9.3,.65],[12.6,-.65],[23,-7],[55,-9]],
    [[-56,6],[-14.6,1],[-9.3,1.6],[-5.5,1.1],[-2,.5],[-.7,1.4],[.5,1.8],[2.3,2],[5.1,3.7],[11,4.8],[32,6]],
    [[-32,24],[-14.3,9.2],[-8.7,6.1],[-4.5,4.5],[-2,3.2],[.4,2.8],[2.1,3.8],[2.8,5.3],[4.3,7.6],[6.1,8.7],[13,13],[29,16]],
    [[-17,36],[-6.8,14.7],[-2.9,10.2],[-2.7,7.7],[-1,6],[-.9,3.5],[-.7,1.4],[-1.8,-1],[-1.3,-3.8],[-1,-7]],
    [[0,42],[-.36,16.5],[-.1,10.8],[.05,9.2],[-.8,5],[.4,2.8],[3,.9],[4.7,-4.2],[8,-12],[8.7,-22.6]],
    [[-.7,1.4],[.2,.1],[.8,-2.7],[2.7,-5.8],[4.3,-10],[4.4,-16]],
    [[-2,3.2],[-.7,5.7],[1.4,7.3],[2.8,9.2],[4.2,12.2],[7.5,17.4],[26,29],[41,48]],
    [[-2.2,-6.4],[-.58,-12.2],[-4,-19],[-16,-27],[-26,-34],[-29,-60]],
    [[6.4,-22.2],[7,-26],[9,-30],[5,-40],[3,-51]],
    [[-11,11.8],[-7.2,6.9],[-6,5.1],[-4.4,1],[-4.8,-2.2],[-4.5,-5.3]],
    [[-5.5,1.1],[-2.7,-1.3],[.8,-2.7],[3.8,-2.3],[6.3,-2.8]],
    [[-7,4.9],[-3,6.5],[.6,6.3],[3.3,6.8],[5.15,8.9]],
    [[.8,-2.7],[4,0],[5.1,3.7],[3.8,5.8],[2.8,5.3]]
  ];
  const dRoads=[
    [[-15,0],[-7,1],[-3,-.3],[-1,-1],[2,.3],[5.6,1],[14,1.2]],
    [[-16,13],[-7,1],[-7.7,-4],[-8,-10]],
    [[-4,16],[-3,6.3],[-2.8,4],[-1,-1],[-2,-7]],
    [[4,17],[.6,6.8],[.84,4.5],[2,.3],[1,-8]],
    [[2,.3],[4,3.25],[5.1,6.1],[9,11]],
    [[-12,6],[-5.2,5.7],[-4,4],[-5.6,3],[-5,-4]],
    [[-13,10],[-6,9],[-3,8.4],[.8,8.9],[4.3,6.5],[9,6.8],[12,9]]
  ];
  const bLakes=[[-1.85,-7.38,.77,.34],[1.25,-7.2,.65,.5],[.1,-10.7,.42,.88],[-1.1,-13.1,.85,.37],[6.8,6.86,1.5,.85],[5.2,8.25,.5,.39],[4.1,10,.39,.75],[9.5,5.82,.76,.51],[10.12,2.92,.37,.54],[8.21,.04,.34,.48],[11,-.82,.38,.77],[-.9,10.2,.22,.32],[-.4,8.65,.15,.22],[-5.24,-5.23,.44,.64],[-7.8,7.2,.47,.37]];
  function backdrop(c,w,h,mini,route,xy,sx,sy){
    const dl=route.city==='Delhi',kol=route.city==='Kolkata',rural=route.theme==='country';
    const grid=mini?7:12, G=c.createLinearGradient(0,0,w*.36,h);
    G.addColorStop(0,'#0b1523'); G.addColorStop(.5,'#132133');G.addColorStop(1,'#101928');
    c.fillStyle=G;c.fillRect(0,0,w,h);
    let seed=23113;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    // Angled neighbourhood block grids and hairline topographic contours.
    c.save();
    if(rural){
      for(let j=-80;j<h+64;j+=grid*.64){
        c.beginPath();
        for(let i=-5;i<w+8;i+=4)c.lineTo(i,j+10*Math.sin(.045*i+.012*j)+14*Math.cos(.018*i-.019*j)+4*Math.sin(.028*j-.08*i));
        c.strokeStyle='#29413f88';c.lineWidth=.65;c.stroke();
      }
    }
    const patch=grid*6;
    for(let j=-1;j<=h/patch+1;j++)for(let i=-1;i<=w/patch+1;i++){
      c.save(); c.translate((i+rand()*.35)*patch,(j+rand()*.38)*patch);
      c.rotate((rand()-.5)*1.35);
      const dense=!rural||rand()>.78;
      c.fillStyle=dense?(rand()>.5?'#142232':'#111e2e'):'#16293155';
      c.fillRect(-patch*.49,-patch*.49,patch*.98,patch*.98);
      if(dense){
        c.beginPath();
        for(let k=-3;k<=3;k++){
          const e=k*grid;
          c.moveTo(e,-patch/2);c.lineTo(e,patch/2);
          c.moveTo(-patch/2,e);c.lineTo(patch/2,e);
        }
        c.strokeStyle='#283c5073';c.lineWidth=mini ? .55 : .8;c.stroke();
        for(let k=0;k<5;k++){
          c.fillStyle=k===0?'#16302f':'#182939';
          c.fillRect((Math.floor(rand()*6)-3)*grid+1,(Math.floor(rand()*6)-3)*grid+1,grid-2,grid-2);
        }
      }
      c.restore();
    }
    c.restore();
    const shape=(x,y,rx,ry,water=false)=>{
      const [X,Y]=xy(x,y);rx*=sx;ry*=sy;
      if(X+rx*1.5<0||Y+ry*1.5<0||X-rx*1.5>w||Y-ry*1.5>h)return;
      c.beginPath();
      for(let k=0;k<35;k++){
        const a=k*tau/35,b=1+.135*Math.sin(5*a+x)+.09*Math.cos(8*a+y)+.055*Math.sin(a*12);
        c.lineTo(X+rx*b*Math.cos(a),Y+ry*b*Math.sin(a));
      }
      c.closePath();c.fillStyle=water?'#0c3850':'#163435';c.fill();
      c.strokeStyle=water?'#205670':'#20443e';c.lineWidth=.8;c.stroke();
    };
    const parks=kol?[[.1,2.5,.7,.9],[10.65,-4.05,.7,.9],[6.25,-.65,.45,.48],[4.35,2,.42,.58],[1.4,6.2,.38,.44]]:dl?[[-6,1.6,1.4,.85],[-4.7,6.79,1.1,.56],[-1.7,3,.77,.5],[1.4,6,.6,.5],[4.1,5.8,.41,.5]]:
      [[-1.85,-7.4,.96,.52],[-.2,1.15,.43,.54],[-1.26,4.26,.62,.65],[-2.48,-2.8,.81,1.45],[-7.8,3.3,1.4,.93],[-1.45,-11.1,.66,.9],[3.2,-13.6,1.2,.6],[5.4,4,.62,.64],[7.05,6.71,1.86,1.06],[-.4,.15,.25,.11]];
    parks.forEach(p=>shape(...p));
    const kolGrid=[[ [4.15,2.3],[3.85,.5],[4.2,-1.2],[5.1,-2.2],[6.4,-2.1],[7.5,-1.3],[8.35,-.1],[7.55,1.35],[6.5,2.15],[5.25,2.45],[4.15,2.3] ],[[4.05,.2],[5.4,.15],[6.65,.12],[7.99,.28]],[[4.63,-1.65],[5.1,-.6],[5.4,.15],[5.6,1.4],[5.25,2.45]],[[6.0,-2.2],[6.15,-.8],[6.65,.12],[6.8,1.6]],[[4.3,1.25],[5.6,1.4],[6.8,1.6],[7.55,1.35]],[[7.5,-1.3],[6.15,-.8],[5.1,-.6],[3.95,-.65]],[[8.35,-.1],[9.2,-.25],[9.15,.85],[8.0,1.0]],[[8.5,.45],[9.15,.3]]];
    const lines=kol?kolGrid:dl?dRoads:bRoads;
    function artery(path,main=false){
      const line=interpolate(path.map(p=>xy(...p)),6);
      stroke(c,line,'#0a1420',mini?2:main?4.2:2.6);
      stroke(c,line,main?'#354961':'#293e54',mini?1.2:main?2.65:1.45);
    }
    lines.forEach(p=>artery(p));
    if(typeof sectors!=='undefined'){
      for(const k of kol?['kolkataCentral','kolkataNorth','kolkataEast','kolkataSouth','kolkataVIP','kolkataSaltLake']:dl?['delhi','delhiOuter']:['nice','kia','strr','elevated','cable','double','north','south','east','west']){
        if(sectors[k])artery(sectors[k].map(p=>p.slice(1,3)),true);
      }
    }
    if(kol){
      const river=interpolate([[-2.4,-6],[-2.25,-3],[-2.2,-1],[-2.45,1.4],[-3.8,6],[-5.6,9]].map(p=>xy(...p)));
      stroke(c,river,'#1d4657',sx*.8);stroke(c,river,'#0e344a',sx*.65);
    }else if(dl){
      const river=interpolate([[7.3,-5],[6.5,-.8],[6.6,1.6],[5.8,3],[6.95,6],[7.2,10]].map(p=>xy(...p)));
      stroke(c,river,'#1d4657',sx*.52);stroke(c,river,'#0e344a',sx*.4);
    }else bLakes.forEach(p=>shape(...p,true));
    const vignette=c.createRadialGradient(w/2,h/2,0,w/2,h/2,.57*w);
    vignette.addColorStop(.2,'#02091400');vignette.addColorStop(1,'#040a1385');
    c.fillStyle=vignette;c.fillRect(0,0,w,h);
  }
  function build(canvas,route,w,h,dpr,mini,focus){
    const off=document.createElement('canvas');off.width=canvas.width;off.height=canvas.height;
    const c=off.getContext('2d');c.scale(dpr,dpr);
    c.lineJoin='round';c.lineCap='round';
    const trace=route.id==='nice'&&typeof niceRoad!=='undefined'?niceRoad.outline(route):null;
    const xs=trace?trace.map(p=>p[0]):route.points.map(p=>p[1]),ys=trace?trace.map(p=>p[1]):route.points.map(p=>p[2]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const a=(w-(mini?24:Math.min(108,w*.24)))/Math.max(.05,x1-x0),b=(h-(mini?25:Math.min(69,h*.33)))/Math.max(.05,y1-y0);
    const sx=Math.max(.01,Math.min(a,b*1.37)), sy=Math.max(.01,Math.min(b,a*1.36));
    const xy=(x,y)=>[w/2+(x-(x0+x1)/2)*sx,h/2+(y-(y0+y1)/2)*sy+(mini?2:3)];
    backdrop(c,w,h,mini,route,xy,sx,sy);
    const knots=route.points.map(p=>xy(p[1],p[2])),line=trace?trace.map(p=>xy(...p)):interpolate(knots);
    const lw=mini?2.6:4,last=knots.length-1;
    stroke(c,line,ink,lw+4);c.shadowColor='#a8ff1799';c.shadowBlur=mini?4:9;
    stroke(c,line,lime,lw);c.shadowBlur=0;
    if(route.concept){
      const join=route.stops.indexOf('Hoskote');
      const future=route.from>=sectors.strr.length-1?line:join<0?[]:
        route.reverse?line.slice(0,join*8+1):line.slice(join*8);
      if(future.length>1){
        c.setLineDash([3,6]);stroke(c,future,'#192d24',lw+.4);c.setLineDash([]);
      }
    }
    const important={full:['KR Puram','Silk Board','Nayandahalli','Marathahalli','Sumanahalli','Nagawara','JP Nagar','BEL Circle','Bellandur','Hennur','BTM Layout'],
      concept:['Hoskote','Hosur','Ramanagara','Devanahalli','Malur','Kunigal Road','Anekal','Magadi Road'],
      sapa:['Mandya','Ramanagara','Mysuru','Maddur','Channapatna','Srirangapatna'],
      airport:['Yelahanka','Sadahalli Toll','Bagalur Cross','Kogilu Cross'],
      north:['Manyata Tech Park','Hennur','Horamavu','Nagawara'],east:['Marathahalli','Bellandur','Agara Lake','Doddanekundi'],
      satellite:['Devanahalli','Doddaballapur','Nalluru Toll','Hulikunte Toll'],
      airport:['Yelahanka','Trumpet Interchange','Sadahalli Toll','Jakkur Cross','Bagalur Cross'],
      west:['Sumanahalli','BEL Circle','Nagarbhavi','CMTI'],south:['JP Nagar','Kadirenahalli','Jayadeva','Hosakerehalli']};
    const order=[...new Set([focus,0,route.loop?-1:last,...(important[route.id]||[]).map(s=>route.stops.indexOf(s)),Math.floor(last/2),...knots.map((_,i)=>i)])].filter(i=>i>=0&&i<=last);
    const boxes=[],labels=[],show=new Set();
    const edge=mini?3:6;
    // Move the compass away from end flags in the upper-right corner.
    const northX=knots[last][0]>w-(mini?31:43)&&knots[last][1]<(mini?36:60)?(mini?10:17):w-(mini?10:17);
    boxes.push([northX-10,0,northX+10,mini?21:36]);
    function overlap([l,t,r,b],[L,T,R,B],g=3){return r+g>L&&R+g>l&&b+g>T&&B+g>t}
    const size=mini?9:Math.min(12,Math.max(10.5,w/36));
    const maxCount=mini?0:Math.min(knots.length,Math.max(4,Math.round(w*h/11350)));
    const [fx,fy]=knots[last],loop=route.loop;
    const flagX=fx+(loop?(mini?4:8):0),flagY=fy-(mini?2:4);
    boxes.push([flagX-2,flagY-(mini?11:17),flagX+(mini?9:14),flagY+2]);
    // Place the selected stop first. The remaining labels must clear the route and each other.
    function place(name,x,y,color,style,primary,center=false){
      const fs=style==='area'?size*.88:size+(primary ? .45 : 0);
      c.font='700 '+fs+'px Body, Arial, sans-serif';
      const tw=Math.ceil(c.measureText(name).width),bw=tw+10,bh=Math.ceil(fs+7);
      const gap=style==='focus'?12:primary?10:6;
      const ds=center?[[0,0]]:[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1]];
      // Give an endpoint jammed between the flag and screen edge a second
      // row of candidate positions, without changing the map's zoom.
      if(style==='terminal')ds.push([1.4,0],[-1.4,0],[1.4,1],[-1.4,1],[0,-1.6],[1.4,-1.6],[-1.4,-1.6]);
      let best=Infinity,choice;
      for(let j=0;j<ds.length;j++){
        const [dx,dy]=ds[j], ox=x+dx*(gap+bw/2),oy=y+dy*(gap+bh/2);
        const X=Math.max(edge+bw/2,Math.min(w-edge-bw/2,ox)),Y=Math.max(edge+bh/2,Math.min(h-edge-bh/2,oy));
        const box=[X-bw/2,Y-bh/2,X+bw/2,Y+bh/2];
        const collisions=boxes.filter(r=>overlap(r,box,2)).length;
        const cuts=line.filter(([u,v])=>u>=box[0]-2&&u<=box[2]+2&&v>=box[1]-2&&v<=box[3]+2).length;
        if((cuts||collisions)&&!primary)continue;
        const adj=Math.hypot(X-ox,Y-oy);
        if(!primary&&adj>15)continue;
        const score=collisions*1000+cuts*90+adj+j*1.2;
        if(score<best){best=score;choice={name,color,style,X,Y,bw,bh,box,font:c.font}}
      }
      if(!choice||best>=1000&&style!=='focus')return false;
      boxes.push(choice.box);labels.push(choice);return true;
    }
    if(!mini){
      for(const i of order){
        if(show.size>=maxCount)break;
        if(loop&&i===last&&focus!==last||loop&&i===0&&focus===last)continue;
        const selected=i===focus, endpoint=i===0||i===last;
        if(place(route.stops[i],...knots[i],selected?ink:endpoint?paper:'#c4d5e5',selected?'focus':endpoint?'terminal':'normal',selected||endpoint))show.add(i);
      }
      if(['full','concept'].includes(route.id))place('BENGALURU',...xy(0,1.5),'#758fa9','area',false,true);
    }
    if(!mini&&typeof foodTrail!=='undefined')foodTrail.pins(c,route,line,{boxes,w,h});
    let prev;
    knots.forEach(([x,y],i)=>{
      if(mini||i===0||i===last||i===focus||prev&&!show.has(i)&&Math.hypot(prev[0]-x,prev[1]-y)<6)return;
      prev=[x,y];circle(c,x,y,show.has(i)?3.8:2.4,ink,lime,1.3);
      if(show.has(i))circle(c,x,y,1.32,paper);
    });
    circle(c,...knots[0],mini?3.1:5.2,ink,lime,1.6);
    if(!loop)circle(c,fx,fy,mini?2.6:4.4,paper,ink,1.4);
    const f=mini?2:3.35;
    stroke(c,[[flagX,flagY+1],[flagX,flagY-5*f]],ink,3.4);
    stroke(c,[[flagX,flagY+1],[flagX,flagY-5*f]],paper,1.4);
    c.fillStyle=ink;c.fillRect(flagX,flagY-5*f,4*f,3*f);c.fillStyle=paper;
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)c.fillRect(flagX+i*f,flagY+(j-5)*f,f,f);
    if(focus>=0){
      const [x,y]=knots[focus];circle(c,x,y,10,'#c1ff2933',lime,1.2);circle(c,x,y,5,ink,paper,2);circle(c,x,y,2.5,lime);
    }
    c.textAlign='center';c.textBaseline='middle';
    for(const {name,color,style,X,Y,bw,bh,font} of labels){
      c.font=font;
      if(style==='focus'){
        c.fillStyle=lime;c.beginPath();c.roundRect(X-bw/2,Y-bh/2,bw,bh,4);c.fill();
      }else{
        c.strokeStyle='#081321';c.lineWidth=3.7;c.strokeText(name,X,Y+.6);
      }
      c.fillStyle=color;c.fillText(name,X,Y+.6);
    }
    c.fillStyle='#bdd1e1'; c.font='700 '+(mini?8:10)+'px Body, Arial, sans-serif';
    c.fillText('N',northX,mini?8:14);
    const ny=mini?13:21,ns=mini?3.2:5;
    c.beginPath();c.moveTo(northX,ny);c.lineTo(northX+ns,ny+2*ns);c.lineTo(northX,ny+1.4*ns);c.lineTo(northX-ns,ny+2*ns);c.fill();
    if(trace&&!mini){
      c.font='11px Arial,sans-serif';c.textAlign='right';c.textBaseline='bottom';
      const credit='© OpenStreetMap contributors',cw=c.measureText(credit).width+10;
      c.fillStyle='#07121deb';c.fillRect(w-cw,h-16,cw,16);
      c.fillStyle='#fff';c.fillText(credit,w-5,h-1)
    }
    return {off,line,steps:trace?32:8,knots,w,h,dpr,mini,focus,route:route.points,font:document.fonts?.status};
  }
  // Driver-relative strip beside the north-up map. All markers use the same
  // metres as the collision model, including fractional lanes during a merge.
  window.drawTraffic=function drawTraffic(canvas,g){
    if(!canvas||!g?.route)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w<20||h<36)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    const c=canvas.getContext('2d'),lanes=g.route.lanes;
    const unit=Math.max(.8,Math.min(1.55,w/62,h/108)),pad=Math.round(5*unit),lane=(w-2*pad)/lanes;
    const horizon=150,top=16*unit,base=h-9*unit;
    const X=x=>w*.5+x*lane/3.65,Y=z=>base-(base-top)*(z-g.dist)/horizon;
    const end=Math.min(g.route.length,g.dist+horizon);
    const ahead=z=>z>=g.dist&&z<=end;
    c.save();c.resetTransform();c.scale(dpr,dpr);c.lineJoin='round';
    c.fillStyle='#091422';c.fillRect(0,0,w,h);
    c.fillStyle='#1c3044';c.fillRect(pad,top,w-2*pad,h-top);
    c.fillStyle='#cfe0ed';c.textAlign='center';c.textBaseline='middle';
    c.font='700 '+Math.max(8,Math.round(9*unit))+'px Body, Arial, sans-serif';
    c.fillText('150 m',w/2,7*unit);
    for(let i=0;i<=lanes;i++){
      const x=pad+i*lane,outer=i===0||i===lanes;
      c.setLineDash(outer?[]:[4*unit,4*unit]);
      stroke(c,[[x,top],[x,h]],outer?'#6990ac':'#47617b',1);
    }
    c.setLineDash([]);
    // The whole gravel strip loses grip, even opposite the excavator.
    for(const zone of g.works||[]){
      if(zone.end<=g.dist||zone.start>end)continue;
      const y=Y(Math.min(end,zone.end)),height=Y(Math.max(g.dist,zone.start))-y;
      c.save();c.beginPath();c.rect(pad,y,w-2*pad,height);c.clip();
      c.fillStyle='#a45b1e77';c.fillRect(pad,y,w-2*pad,height);
      for(let x=pad-height;x<w-pad;x+=7*unit)
        stroke(c,[[x,y+height],[x+height,y]],'#ffa4539e',2*unit);
      c.restore();
    }
    for(const p of g.holes||[]){
      if(!ahead(p.z))continue;
      const x=X(p.x),y=Y(p.z),r=4*unit;
      c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();
      c.fillStyle=ink;c.fill();c.strokeStyle='#ffafdd';c.lineWidth=1.6*unit;c.stroke();
    }
    for(let i=1;i<g.lights?.length;i++){
      if(!g.lights[i]||!ahead(g.lights[i].z))continue;
      const light=signalState(g,i),y=Y(light.z);
      const color={red:'#ff5463',amber:'#ffbf48',green:'#4ef7ae'}[light.color];
      stroke(c,[[pad,y],[w-pad,y]],color,2*unit);
      for(const x of [pad,w-pad])circle(c,x,y,2.6*unit,color,ink,1);
    }
    if(end===g.route.length){
      const y=Y(end),sq=3*unit;
      stroke(c,[[pad,y],[w-pad,y]],ink,sq);
      c.setLineDash([sq,sq]);stroke(c,[[pad,y],[w-pad,y]],paper,sq);c.setLineDash([]);
    }
    function vehicle(t,rival,hazard=false){
      if(!ahead(t.z)||t.finishTime)return;
      const x=Math.max(pad*.75,Math.min(w-pad*.75,X(t.x))),y=Y(t.z);
      const color=rival?(t.colour||'#52e8ff'):hazard||t.speed<4?'#ff5463':'#ffbf48';
      if(t.type==='person'){
        circle(c,x,y,3*unit,ink,color,1.7*unit);return;
      }
      if(['swiggy','zomato','zepto','blinkit','bike','cycle','scooter','ebike'].includes(t.type)){
        circle(c,x,y,2.3*unit,color,ink,1);return;
      }
      const bus=['bus','school','truck'].includes(t.type),u=(bus?6.6:t.type==='auto'?4.5:5.5)*unit,v=(bus?10:7)*unit;
      c.beginPath();c.roundRect(x-u/2,y-v/2,u,v,1.6*unit);
      c.fillStyle=color;c.fill();c.lineWidth=1;c.strokeStyle=ink;c.stroke();
    }
    for(const t of g.traffic||[])vehicle(t,false);
    for(const t of g.streetUsers||[])vehicle(t,false,true);
    if(g.rival&&!g.rival.hidden&&!g.rival.finishTime)vehicle(g.rival,true);
    for(const o of g.extraRivals||[])if(!o.hidden&&!o.finishTime)vehicle(o,true);
    c.translate(X(g.x),base);c.scale(unit,unit);
    c.beginPath();c.moveTo(0,-6);c.lineTo(-5,5);c.lineTo(0,3);c.lineTo(5,5);c.closePath();
    c.strokeStyle=ink;c.lineWidth=2;c.stroke();c.fillStyle=paper;c.fill();
    c.restore();
  };
  window.drawRouteMap=function drawRouteMap(canvas,route,fraction=0,mini=false,focusedStop=-1,peers=[]){
    if(!canvas||!route?.points?.length)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(w<4||h<4)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const idx=typeof focusedStop==='string'?route.stops.indexOf(focusedStop):focusedStop;
    const focus=Number.isInteger(idx)&&idx>=0&&idx<route.points.length?idx:-1;
    let data=layers.get(canvas);
    if(!data||data.w!==w||data.h!==h||data.dpr!==dpr||data.route!==route.points||data.mini!==mini||data.focus!==focus||data.font!==document.fonts?.status){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      data=build(canvas,route,w,h,dpr,mini,focus);layers.set(canvas,data);
    }
    const c=canvas.getContext('2d'),{line}=data;
    c.save();c.resetTransform();c.drawImage(data.off,0,0);c.scale(dpr,dpr);
    const t=Math.max(0,Math.min(1,Number(fraction)||0)),marks=route.at;
    if(mini||t>0||canvas.dataset.live==='true'){
      let i=0;while(i<marks.length-2&&marks[i+1]<=t)i++;
      const s=(i+(t-marks[i])/(marks[i+1]-marks[i]))*data.steps;
      const k=Math.min(line.length-2,Math.floor(s)),u=s-k;
      const [x,y]=line[k],[dx,dy]=[line[k+1][0]-x,line[k+1][1]-y];
      const pos=[x+dx*u,y+dy*u];
      c.lineCap='round'; c.lineJoin='round';
      if(t>0)stroke(c,[...line.slice(0,k+1),pos],'#47b7d9',mini?2.6:3.6);
      for(const [peerIndex,peer] of peers.entries()){
        const at=Math.max(0,Math.min(1,peer.fraction||0));
        let j=0;while(j<marks.length-2&&marks[j+1]<=at)j++;
        const q=(j+(at-marks[j])/(marks[j+1]-marks[j]))*data.steps;
        const n=Math.min(line.length-2,Math.floor(q)),v=q-n;
        const px=line[n][0]+(line[n+1][0]-line[n][0])*v+(peerIndex-(peers.length-1)/2)*(mini?5:9),py=line[n][1]+(line[n+1][1]-line[n][1])*v+(mini?5:8);
        circle(c,px,py,mini?4.6:7.0,peer.colour,'#071218',1.5);
        if(!mini){c.font='700 10px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#0a1420';c.fillText(peer.label,px,py)}
      }
      c.translate(...pos);c.rotate(Math.atan2(dy,dx));const r=mini?(w<150?6.2:7.6):8.5;
      circle(c,0,0,r*1.4,'#40a9ff4a','#7be9ff99',1);
      c.beginPath();c.moveTo(1.35*r,0);c.lineTo(-.85*r,-.84*r);c.lineTo(-.45*r,0);c.lineTo(-.85*r,.84*r);c.closePath();
      c.lineWidth=2.2;c.strokeStyle=ink;c.stroke();c.fillStyle=paper;c.fill();
    }
    c.restore();
  };
})();

;
/* cockpit.js */
// Right-hand-drive interior with a cached dashboard and live paint reflections.
var drawCockpit = (() => {
  const pi = Math.PI, TAU = pi * 2;
  const limit = (x, low, high) => Math.max(low, Math.min(high, x));
  let cache;

  function surface(w, h, scale = 1) {
    const d = document.createElement('canvas');
    d.width = Math.ceil(w * scale);
    d.height = Math.ceil(h * scale);
    const c = d.getContext('2d');
    c.scale(scale, scale);
    c.lineCap = c.lineJoin = 'round';
    return c;
  }
  function gradient(c, x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function radial(c, x, y, size, ...colors) {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function paint(c, p, color, stroke, weight = 1) {
    if (typeof p === 'string') p = new Path2D(p);
    if (color) { c.fillStyle = color; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(p); }
    return p;
  }
  function line(c, x1, y1, x2, y2, color, weight = 1) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = color; c.lineWidth = weight; c.stroke();
  }
  function circle(c, x, y, r, fill, stroke, width, from = 0, to = TAU) {
    c.beginPath(); c.arc(x, y, r, from, to);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function rect(c, x, y, w, h, r, fill, stroke, width) {
    const p = new Path2D();
    r = Math.min(r, w / 2, h / 2);
    p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r);
    p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r);
    p.arcTo(x, y, x + w, y, r); p.closePath();
    return paint(c, p, fill, stroke, width);
  }
  function label(c, value, x, y, size, color, max = 200, align = 'center', weight = 700) {
    c.font = weight + ' ' + size + 'px Arial, sans-serif';
    c.textBaseline = 'middle'; c.textAlign = align; c.fillStyle = color;
    c.fillText(String(value), x, y, max);
  }
  function steel(c, y, z) {
    return gradient(c, 0, y, 0, z, '#eef0ed', '#adacaa', '#56616e', '#30383e', '#777f84', '#d3d7d6');
  }
  function texture() {
    const c = surface(144, 144);
    const d = c.createImageData(144, 144);
    let seed = 1609;
    for (let i = 0; i < d.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const v = seed & 256 ? 241 : 0;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = (seed >> 12) & 13;
    }
    c.putImageData(d, 0, 0);
    return c.canvas;
  }
  function grain(c, src, p) {
    c.fillStyle = c.createPattern(src, 'repeat');
    c.fill(p);
  }
  function vent(c, x, y, width, height) {
    rect(c, x - 2, y - 2, width + 4, height + 4, 7, '#07090c', steel(c, y, y + height), 2);
    c.fillStyle = gradient(c, x, 0, x + width, 0, '#111316','#41464a','#30373d','#171c20');
    for (let yy = y + 2; yy < y + height - 3; yy += 7) {
      c.fillRect(x + 3, yy, width - 6, 3.6);
      line(c, x + 4, yy, x + width - 4, yy, '#83858366');
    }
    rect(c, x + width * .5 - 13, y + height * .43, 26, 6, 2, steel(c, y + height * .43, y + height * .43 + 6));
  }

  function gauge(c, x, rpm, s) {
    const {petrol,accent,jeep,audi,octavia}=s;
    c.save(); c.translate(x, 0);
    const ring = gradient(c, -24, -65, 24, 65, '#3a3f41','#faf6ee','#586060','#d5dbde','#676e6e','#e3e8e8','#464951');
    circle(c,0,0,65,'#0a0b0e','#000',3);
    circle(c,0,0,63,null,ring,3);
    circle(c,0,0,59,radial(c,0,12,70,'#212934','#0b1018','#080b11','#1c222c'),'#49545e',1);
    const start = .745*pi, sweep = 1.51*pi;
    if(s.city){
      c.shadowColor='#169cff';c.shadowBlur=5;
      circle(c,0,0,57,null,'#27baff',2.7,start,start+sweep);
      circle(c,0,0,24,null,'#228bce',1.4);
      c.shadowBlur=0;
    }else if(s.rapid){
      circle(c,0,0,57,null,'#ffc687',1.5,start,start+sweep);
      circle(c,0,0,24,null,'#b18662',.9);
    }else if(octavia){
      circle(c,0,0,57,null,'#246853',2,start,start+sweep);
      circle(c,0,0,24,null,'#82958d',.9);
    }else if(jeep){
      circle(c,0,0,57,null,'#7e1b17',3,start,start+sweep);
      circle(c,0,0,56,null,'#ff7356',1,start,start+sweep);
      circle(c,0,0,24,null,'#45545f',1);
    }
    circle(c,0,0,54,null,'#ffffff35',1,start,start+sweep);
    const high = rpm ? (s.city ? .86 : s.rapid ? .775 : petrol ? .795 : .748) : 1;
    if(rpm&&s.five){
      // A narrow peak-power reference is distinct from the redline band.
      const peak=start+sweep*(s.city?6600:5250)/8000;
      circle(c,0,0,57,null,'#ffffff',4,peak-.016,peak+.016);
    }
    if (rpm) circle(c,0,0,51,null,'#d13829',7,start+high*sweep,start+sweep);
    const steps = rpm ? (petrol ? 40 : 30) : s.speedScale/5;
    const fine = jeep||octavia||s.five;
    if(audi){c.shadowColor='#dcefffad';c.shadowBlur=2.5}
    for (let i=0; i<=steps;i++) {
      const a = start + sweep * i / steps;
      const large = i % (rpm ? 5 : fine ? 4 : 8) === 0;
      const inner = large ? 43 : i % 4 === 0 ? 48 : 50;
      const cs = Math.cos(a), sn = Math.sin(a);
      line(c, inner*cs, inner*sn, 54*cs, 54*sn, audi?'#f9fcff':large?'#f6f8f8':'#bbc2c9', large ? 2.2 : audi?1.18:.84);
      const numbered=large&&(!(octavia||s.five)||rpm||i%8===0||i===steps);
      if (numbered) label(c, rpm ? i / 5 : i*5, 34*cs, 34*sn, rpm ? 12 : fine ? 9 : 10, '#fff', rpm ? 14 : fine ? 15 : 20);
    }
    c.shadowBlur=0;
    label(c, rpm ? '× 1000' : 'km/h', 0, 18, 7.5, '#c1cdda', 32);
    // Under-arc auxiliary boost and temperature scales.
    circle(c,0,0,49,null,'#454b56',4,.307*pi,.693*pi);
    circle(c,0,0,49,null,accent,3,(rpm ? .50 : .39)*pi,.693*pi);
    for(let i=0;i<=8;i++){
      const a = (.307 + .386*i/8)*pi;
      line(c,46*Math.cos(a),46*Math.sin(a),51*Math.cos(a),51*Math.sin(a),'#0a0e14',1.25);
    }
    label(c,rpm?'°C':'BOOST',0,36,7.2,'#cbd1d5');
    c.restore();
  }
  // The Macan has a three-pod cluster. The Cayenne flanks it with two auxiliary dials.
  function porscheDial(c,x,y,r,style,s) {
    c.save();c.translate(x,y); c.scale(r/70,r/70);
    const tach=style==='tach', nav=style==='nav', aux=style==='oil'||style==='boost';
    const silver=tach&&!s.cayenne, ink=silver?'#14191e':'#f6f6f6';
    circle(c,0,0,71,'#050609','#030405',5);
    circle(c,0,0,69,null,gradient(c,-32,-55,53,59,'#30343a','#d2d7d9','#6f767b','#dfe2e5','#202326','#9ea1a4'),3.5);
    circle(c,0,0,65,'#12151a','#30333a',2);
    circle(c,0,0,62,silver
      ?radial(c,5,27,90,'#c4bfb9','#f5f4ee','#e6e3df','#909294')
      :radial(c,4,30,100,'#1b1e23','#14171d','#0b0d10','#242628'),'#111318',1);
    circle(c,0,0,61,null,'#ffffff1a',1,-pi,-.39);
    if(nav){
      circle(c,0,0,52,gradient(c,0,-67,0,67,'#182430','#04090f','#0a0c12'),'#3a4854',.9);
      line(c,-43,-22,43,-22,'#6d7e88');
      line(c,-43,22,43,22,'#6d7e88');

    }else{
      const start=pi*.69, sweep=pi*1.62, max=tach?(s.petrol?8:6):aux?4:7;
      if(tach)circle(c,0,0,55,null,'#d81e1f',9,start+sweep*(s.petrol?.81:.76),start+sweep);
      const dv=aux?4:5;
      for(let j=0;j<=max*dv;j++) {
        const a=start+sweep*j/(max*dv), sn=Math.sin(a),cs=Math.cos(a);
        const major=j%dv===0, n=j/dv;
        const col=tach&&n>=max-1?'#fbfcfd':ink;
        const inner=major?46:54;
        line(c,inner*cs,inner*sn,59*cs,59*sn,col,major?2.5:1.15);
        if(major&&!aux)label(c,tach?n:n*40,36*cs,36*sn,tach?14:11,ink,tach?14:24);
        if(major&&aux)label(c,(style==='oil'?[60,'',100,'',140]:['0','','½','','1'])[n],32*cs,32*sn,14,ink,28);
      }
      if(tach){
        label(c,'1/min × 1000',0,-20,7.4,ink);
        rect(c,-28,16,56,28,4,'#10161a','#83878b',1.2);
        label(c,'km/h',0,51,8.5,ink);
      }else if(aux){
        label(c,style==='oil'?'°C':'BOOST',0,25,14,ink);
      }else{
        label(c,'km/h',0,-19,9,ink);label(c,'TRIP',0,21,8.5,'#bbbfc0');
      }
    }
    c.restore();
  }
  function porscheNeedle(c,x,y,r,t){
    c.save();c.translate(x,y);c.scale(r/70,r/70);
    c.save();c.rotate(pi*(.69+1.62*limit(t,0,1)));
    c.fillStyle='#04050680';c.fillRect(-10,1,68,3.5);
    c.beginPath();c.moveTo(-10,-2.5);c.lineTo(57,-1.3);c.lineTo(57,1);c.lineTo(-10,2.5);c.closePath();
    c.fillStyle='#e72a17';c.fill();
    line(c,0,-1,57,-.7,'#ffb984',1.2); c.restore();
    circle(c,0,0,7.5,'#13171b',steel(c,-7,7),1.5);
    circle(c,0,0,5,'#252a2c');
    c.restore();
  }
  function porscheDials(c,s){
    const {side,small,cayenne}=s;
    if(cayenne){
      porscheDial(c,-163,12,small,'oil',s);porscheDial(c,163,12,small,'boost',s);

    }
    porscheDial(c,-side,2,s.sideR,'speed',s);
    porscheDial(c,side,2,s.sideR,'nav',s);
    porscheDial(c,0,-6,72,'tach',s);
  }
  function porscheLive(c,s,g,speed,gear,rev,ink){
    const {side,sideR}=s;
    if(s.cayenne){
      porscheNeedle(c,-163,12,s.small,.46+.48*(g.motorState?.heat||0));
      porscheNeedle(c,163,12,s.small,limit(g.charge??1,0,1));
    }
    porscheNeedle(c,-side,2,sideR,speed/280);
    porscheNeedle(c,0,-6,72,rev);
    // Draw the readout after the needle in case it traverses the LCD bezel.
    rect(c,-27,12,54,26,3,'#10161a');
    label(c,Math.round(speed),0,25,23,ink,49);
    label(c,((g.dist||0)/1000).toFixed(1),-side,2+sideR*.61,10,ink,sideR*.78);
    const now=new Date();if(typeof replayHour==='function'&&replayHour()!==null)now.setHours(replayHour(),0,0,0);
    const clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    label(c,clock,side,2-sideR*.49,sideR*.19,'#ebedef',sideR*.85);
    const gearLetter=g.motorState?.manual?'M':g.boost||prefs.drive===2?'S':'D';
    label(c,g.roam?.reverse?'R':gearLetter+gear,side,2,sideR*.41,ink,sideR);
    label(c,g.boost?'BOOST':['COMFORT','AUTO','SPORT'][prefs.drive],side,2+sideR*.48,sideR*.17,g.boost?ink:'#fbb375',sideR*.92);
  }

  // The small analogue clock and the digital time use the player's device clock.
  function clockFace(c){
    paint(c,'M-77 -8 Q-56 -14 -46 -45 C-31 -90 31 -90 46 -45 Q56 -14 77 -8Z',
      gradient(c,0,-84,0,-8,'#6f7175','#303339','#101316'),'#0b0d11',1.7);
    paint(c,'M-59 -20 C-44 -49 -40 -74 0 -75 C40 -74 44 -49 59 -20',null,'#787a7960',1.4);
    circle(c,0,-43,32,'#07090b',steel(c,-76,-10),3);
    circle(c,0,-43,28,radial(c,0,-37,31,'#252933','#0a0b10'),'#73777c',1.2);
    for(let i=0;i<60;i++){
      const a=i*pi/30, x=Math.sin(a),y=-Math.cos(a),r=i%5===0?20:24;
      line(c,x*r,-43+y*r,x*26,-43+y*26,'#f5f3e9',i%5===0?1.8:.6);
    }
    for(let k=0;k<4;k++)label(c,k===0?'12':k*3,Math.sin(k*pi*.5)*15,-43-Math.cos(k*pi*.5)*15,7.5,'#e7e6e6');
  }
  function clockHands(c,d){
    const min=d.getMinutes(), hour=d.getHours()%12;
    for(const [phase,len,width,color] of [[(hour+min/60)/12,12,2.3,'#fff8ec'],[min/60,20,1.7,'#fff8ec'],[d.getSeconds()/60,24,1.2,'#f24829']]) {
      const x=Math.sin(phase*TAU),y=-Math.cos(phase*TAU);
      line(c,-x*4,-43-y*4,x*len,-43+y*len,color,width);
    }
    circle(c,0,-43,2,'#dad8d5');
  }
  function centreVents(c,s){
    for(const n of [-1,1]){
      c.save();c.scale(n,1);
      paint(c,'M154 -5 Q154 -17 165 -18 L194 -23 Q211 -25 207 -5 L195 114 Q193 129 179 130 L164 127 Q154 125 154 117Z',
        gradient(c,156,0,215,8,'#3a4148','#e2e4e5','#72777b','#0f1116','#d3d8d8'),'#05080a',2.6);
      paint(c,'M160 -5 Q160 -11 166 -12 L193 -17 Q204 -19 201 -6 L190 112 Q190 123 182 123 L167 122 Q160 121 160 116Z','#080b0e','#b8babd',1.2);
      for(let k=0;k<16;k++){
        const y=-4+k*7.8;
        line(c,164,y,196-.09*y,y-3,'#3d444b',3.5);
        line(c,163,y-1.3,196-.09*y,y-4.3,'#8d9498',.9);
      }
      rect(c,166,48,24,9,1.6,steel(c,48,57),'#101215',1.5);
      c.restore();
    }
  }

  function gauges(c, s) {
    const {accent, petrol} = s;
    // Shadow where the lower dashboard wraps around the steering column.
    paint(c,'M-249 60 L249 60 Q213 100 197 510 L-197 510 Q-213 100 -249 60Z',
      radial(c,0,99,261,'#090b0e','#0f1115','#17181b','#4f443d'));
    // Leather-shrouded instrument binnacle.
    const shell = paint(c, 'M-280 79 L-259 -65 Q-252 -102 -192 -113 Q0 -142 192 -113 Q252 -102 259 -65 L280 79 Q0 130 -280 79Z',
      gradient(c,0,-125,0,63,'#636668','#262b2f','#121419','#08090b','#191a1d'), '#525555', 2.2);
    grain(c,s.grain,shell);
    paint(c,'M-250 -50 Q-240 -99 -179 -103 Q0 -125 179 -103 Q240 -99 250 -50',null,'#111416',3);
    c.setLineDash([3,4]);
    paint(c,'M-250 -49 Q-240 -96 -179 -100 Q0 -122 179 -100 Q240 -96 250 -49',null,'#a7a19b88',1);
    c.setLineDash([]);
    paint(c,'M-240 -49 Q-238 -94 -164 -98 L-3 -103 L164 -98 Q235 -97 240 -49 L222 60 Q189 81 137 81 L-137 81 Q-189 81 -221 60Z',
      gradient(c,0,-105,0,91,'#0f1113','#020306','#10151c','#060709'), '#05070b', 5);
    paint(c,'M-227 -24 Q-220 -76 -162 -82 Q0 -95 162 -82 Q220 -76 227 -24',null,'#393d41',3);
    if(s.porsche)porscheDials(c,s);
    else{
    rect(c,-48,-59,96,114,8,'#0b0e13','#333b43',1.6);
    rect(c,-43,-54,86,103,4,gradient(c,0,-54,0,49,'#172435','#0a0e14','#121921'));
    line(c,-39,-27,39,-27,'#59656c',1);
    label(c,s.jeep?(petrol?'km/h  ·  1.4T':'km/h  ·  2.0D'):'km/h',0,23,9,'#bbc6cc',72);
    if(s.five){
      label(c,s.city?'HONDA CITY':'ŠKODA RAPID',0,-73,12,accent,88);
      line(c,-37,-27,37,-27,accent,1.6);
    }else if(s.octavia){
      label(c,'Š K O D A',0,-73,14,'#e5f4eb',73);
      line(c,-37,-27,37,-27,accent,1.4);
    }else if(s.jeep){
      label(c,'Jeep',0,-72,18,'#dce0e2',53,'center',900);
      line(c,-37,-27,37,-27,accent,1.5);
    }
    gauge(c,-109,true,s);
    gauge(c,109,false,s);
    }
    // Steering column, stalks and aluminium paddle switches.
    paint(c,'M-145 148Q-109 54 -58 49L58 49Q109 54 145 148Z',gradient(c,0,50,0,141,'#222326','#0c0d10'));
    for (const side of [-1,1]) {
      c.save(); c.scale(side,1);
      paint(c,'M70 116L264 60Q279 56 284 67L292 82Q295 96 276 101L97 149Z',gradient(c,0,57,0,126,'#434444','#1b1e21','#05070a'),'#07090c',2);
      if(s.jeep||s.five){c.restore();continue}
      paint(c,'M141 140L169 15 Q170 2 180 0 L188 0 Q198 8 197 22L196 134Z',steel(c,-20,75),'#08090a',3);
      paint(c,'M167 92L178 9L189 8L190 104Z',gradient(c,164,16,192,35,'#52555a','#2c3138','#13171b'));
      line(c,178,23,187,23,'#fefefe',1.8);if(side===1)line(c,182.5,18,182.5,28,'#fefefe',1.8);
      c.restore();
    }
  }

  function radioShell(c, s) {
    const w = 286;
    if(s.porsche)clockFace(c);
    rect(c,-163,100,326,184,16,gradient(c,-163,0,163,0,'#1f2124','#0a0d11','#181c20','#0d0e10','#292c30'),steel(c,80,254),3);
    line(c,-140,207,140,207,'#73777b',2);
    for (const x of [-103,103]){
      circle(c,x,247,27,'#131518',steel(c,220,274),4);
      circle(c,x,247,20,'#202427','#04060b',3);
    }
    rect(c,-64,224,128,24,5,'#0b0d11','#484b4d',2);
    label(c,'21°C       AUTO       21°C',0,237,9,'#f6d5c0');
    if (s.modern) {
      rect(c,-w/2-9,-10,w+18,140,9,'#0a0c11',steel(c,-10,135),3);
      rect(c,-w/2-4,-5,w+8,130,7,'#020509','#1e2429',2);
    } else {
      const cover = paint(c,'M-181 167 L-167 18 Q-163 -7 -137 -12 Q-19 -23 133 -14 Q167 -11 176 37 L189 170Z',
        gradient(c,0,-18,0,63,'#5e6162','#23272c','#101316','#090a0c'),'#27292c',3);
      grain(c,s.grain,cover);
      rect(c,-147,-3,294,126,7,'#05070a','#696968',2);
    }
    rect(c,-140,3,280,112,3,gradient(c,0,0,0,110,'#182534','#111b25','#0a111b'));
    c.save();c.beginPath();c.rect(-139,4,104,110);c.clip();
    c.fillStyle='#18262b';c.fillRect(-140,3,105,113);
    // Slightly skewed vector street grid behind the road preview.
    c.translate(-89,50);c.rotate(-.32);
    for(let i=-4;i<=4;i++) {
      const p=22*i;
      line(c,p,-84,p,84,'#29393f',i%3?2:4);line(c,-85,p,85,p,'#364446',i%4?1.25:4);
    }
    paint(c,'M-65 -22L-22 -22L-22 0L-43 21L-66 21Z','#29483e');
    paint(c,'M22 0L64 0L64 44L22 44Z','#223e50');
    c.restore();
    line(c,-35,3,-35,114,'#48515a');
    line(c,-21,76,127,76,'#ffffff30');
    if(s.porsche)centreVents(c,s);
    // Hazard switch and centre air outlets.
    vent(c,-144,140,119,52);vent(c,25,140,119,52);
    rect(c,-18,139,36,53,5,'#0f1216','#55595f',1.5);
    paint(c,'M-10 174L0 155L10 174Z',null,'#d34940',2.8);
    paint(c,'M-5 171L0 162L5 171Z','#a5312f');
  }
  function dashboard(c,s) {
    const {span, cx, scl, cy, nav, grain:texture, modern} = s;
    // Pillars grow out of lower corners, clear of the racing line.
    const pw=Math.min(span*.106,160);
    for(const side of [0,1]) {
      c.save();if(side){c.translate(span,0);c.scale(-1,1)}
      c.scale(pw/160,1);c.translate(0,668);
      paint(c,'M-8 0L156 115L146 161L-8 180Z','#0b0e12');
      paint(c,'M-8 9L139 118L130 144L-8 158Z',
        gradient(c,20,21,0,80,'#d2bea7','#887869','#473f39','#24262a'));
      paint(c,'M-8 17L126 117',null,'#e2d4c277',1.7);
      c.restore();
    }
    c.save();c.scale(span/1600,1);
    // Upper windshield gasket, vents, curved and stitched passenger dashboard.
    const top = paint(c,'M-6 750Q264 731 800 736 Q1336 730 1606 751L1606 1008L-6 1008Z',
      gradient(c,0,737,0,867,'#1b1e23','#535557','#3b3f44','#2b2e32','#151719','#121417'), '#111417',4);
    grain(c,texture,top);
    paint(c,'M-4 751Q271 733 801 738Q1320 734 1601 752',null,'#d5c4aa80',2);
    for(const x of [214,608,1000,1394]){
      for(let i=0;i<4;i++){
        const inset = i * 5;
        line(c,x-149-inset,755+i*3,x+149+inset,755+i*3,'#1c1e21',2.2);
      }
    }
    paint(c,'M0 805Q215 777 603 804Q960 813 1570 795L1600 796',null,'#181a1b',2);
    c.setLineDash([5,4]);
    paint(c,'M0 800Q215 772 603 799Q960 808 1570 790L1600 791',null,'#e6dac798',1.3);
    c.setLineDash([]);
    paint(c,'M-3 867 Q298 853 800 867 Q1212 863 1603 869 L1603 1010 L-3 1010Z',
      gradient(c,0,867,0,1020,...(s.id==='macan'?['#24080b','#992529','#741b20','#350810']:s.jeep?['#55504d','#e1d8cb','#d2c3ae','#8c8173']:modern?['#403932','#b39f84','#7c6b5c','#645240']:['#453e36','#d1b99a','#a18d76','#7c6756'])));
    // Metal edging framing a wood or brushed aluminium inlay.
    const trim = paint(c,'M-7 835 Q254 815 584 837 L950 837 L1607 826 L1607 876 L950 887 L587 890 Q267 866 -7 885Z',
      gradient(c,0,826,0,889,...(s.octavia?['#080b0e','#242b2c','#303739','#101517','#090d0f']:modern?['#1c1f24','#545960','#929497','#53575b','#292e31']:['#150e0e','#442c22','#694533','#35211b','#110e0c'])),
      steel(c,821,887),4);
    c.save();c.clip(trim);
    for(let j=0;j<36;j++){
      c.save();c.translate(0,821+2*j);
      paint(c,modern?'M0 0L1600 -5':'M-12 0 C89 -9 140 -3 250 -10 S435 1 615 6 Q1164 4 1610 -4',null,j%2?'#00000034':'#e3ab7720',.85+Math.sin(j*5)*.48);
      c.restore()
    }
    c.fillStyle=gradient(c,0,0,1600,0,'#0d0e1055','#f6dfb52b','#00000039','#00000055','#b2ac9d32','#00000075');c.fillRect(0,811,1600,98);
    c.restore();
    paint(c,'M0 843Q318 819 612 850L1540 837',null,'#ffffff52',1.4);
    if(s.city){
      c.save();c.shadowColor='#46a0ff';c.shadowBlur=5;
      paint(c,'M0 844Q318 820 612 851L1540 838',null,'#85ccff',1.8);
      c.restore();
    }else if(s.octavia){
      c.save();c.shadowColor='#19fa77';c.shadowBlur=8;
      paint(c,'M0 885Q267 866 587 890L950 887L1600 876',null,'#85faba',2.1);
      c.restore();
    }
    paint(c,'M0 896Q272 865 626 902M232 884L226 1008M347 897L470 905',null,'#22191496',2);
    c.restore();
    // Passenger air vent and side outlet.
    if(span>1420)vent(c,Math.min(105,span*.06),818,127,62);
    if(s.octavia&&span>1650){
      const x=nav.x-283;
      c.save();c.font='italic 600 19px Georgia, serif';
      c.textAlign='center';c.fillStyle='#0b1013';c.fillText('Laurin & Klement',x,865,155);
      c.fillStyle='#f2e6cc';c.fillText('Laurin & Klement',x,863,155);c.restore();
    }
    if(s.five&&span>1640){
      const x=nav.x-266,model=s.city?'C I T Y':'R A P I D';
      label(c,model,x,860,14,'#131924',96);
      label(c,model,x,858,14,'#eef2f1',96);
    }
    if(s.jeep&&span>1640){
      const x=nav.x-254;
      label(c,'C O M P A S S',x,855,14,'#11151a',111);
      label(c,'C O M P A S S',x,853,14,'#e2e3e2',111);
    }
    if(span-cx>405)vent(c,cx+305*scl,814,Math.min(123,span-cx-329*scl),61);
    if(nav) {
      c.save();c.translate(nav.x,nav.y);c.scale(nav.k,nav.k);radioShell(c,s);c.restore();
    }
    c.save();c.translate(cx,cy);c.scale(scl,scl);gauges(c,s);c.restore();
    c.fillStyle=gradient(c,0,725,0,1000,'#05080f00','#070b1008','#04050630');c.fillRect(0,725,span,275);
    c.fillStyle=gradient(c,0,0,span,0,'#00000068','#0000','#0000','#0000','#00000045');c.fillRect(0,743,span,257);
  }

  function porscheHub(c,s){
    const metal=gradient(c,-52,-60,49,59,'#81878c','#dfe2e3','#6f7575','#34383c','#bdbfc2','#56595e');
    const leather=s.cayenne?['#51463d','#262322','#151210']:['#3d4144','#212227','#131519'];
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      paint(c,'M75 -39 L222 -39 Q228 -39 239 -66 L253 -39 L255 44 Q236 46 229 56 L86 38Z',
        gradient(c,0,-46,0,56,...leather),'#05060a',3);
      paint(c,'M62 -50 Q143 -44 217 -49 L230 -32 Q162 -35 84 -29 L88 25 Q160 30 232 36 L222 55 Q133 44 62 51Z',
        metal,'#151619',1.8);
      paint(c,'M72 -42 Q162 -37 214 -46 M86 35 Q162 38 222 47',null,'#fff5',2);
      paint(c,'M66 -30 L213 -33 L204 27 L83 26Z','#05070a','#131419',3);
      rect(c,106,-28,57,52,5,gradient(c,110,-27,113,29,'#4b5056','#212326','#17191c'),'#0e1011',2);
      rect(c,171,-28,27,37,4,'#14171a','#444851',1.5);
      rect(c,173,-26,23,29,2,steel(c,-27,7),'#111214',1.6);
      for(let j=0;j<8;j++)line(c,175,-24+3.4*j,194,-24+3.4*j,'#16191d',1.3);
      line(c,110,-2,159,-2,'#000',2.1);
      if(side===1){
        paint(c,'M128 -10L135 -18L142 -10M128 7L135 15L142 7',null,'#fff',2.2);
        paint(c,'M179 13L191 13M179 17L191 17M179 21L191 21',null,'#ebebef',1.2);
      }else{
        paint(c,'M127 -15H141M134 -21V-9M127 10H141',null,'#fff',2);
        paint(c,'M176 15L180 15L185 11L185 23L180 19L176 19ZM188 14Q193 17 188 20','#f0f3f7','#f0f3f7',1.5);
      }
      paint(c,'M23 63L88 41L58 244L19 260Z',steel(c,44,244),'#0b0a0a',2.6);
      paint(c,'M11 75L61 83L33 242L9 251Z',gradient(c,12,134,47,150,...leather),'#121418',2);
      c.restore();
    }
    circle(c,0,0,107,'#07080a',metal,4);
    circle(c,0,0,99,radial(c,-20,-61,166,...leather),'#14171b',2.5);
    const center=new Path2D();center.arc(0,0,99,0,TAU);
    grain(c,s.grain,center);
    circle(c,0,0,94,null,'#f8ece445',1.4,-2.96,-1.25);
    circle(c,0,0,90,null,'#0406087e',2);
    c.setLineDash([3,3]);circle(c,0,0,87,null,'#bdb7b274',1.4);c.setLineDash([]);
    // Gold and red enamel crest, drawn in vector paths for low-resolution displays.
    c.save();c.translate(0,-6);
    const gold=gradient(c,-23,-36,21,36,'#deb473','#ffe497','#ad722d','#f6d793','#ba8c39');
    const crest=paint(c,'M-33 -39Q0 -48 33 -39L31 -4Q30 26 0 44Q-30 26 -31 -4Z',gold,'#0b0b08',3.7);
    c.save();c.clip(crest);
    for(const [x,y] of [[0,-25],[-32,3]]){
      for(let j=0;j<4;j++)rect(c,x,y+j*8.2,31,7.9,0,j%2?'#bb1b1b':'#0c0c0b');
    }
    for(const [x,y] of [[-28,-23],[12,5]]){
      for(let j=0;j<3;j++){
        c.save();c.translate(x,y+8*j);
        paint(c,'M0 0 Q8 7 16 0 M3 2 L7 -1 M8 3 L11 -1 M13 2 L16 -2',null,'#18150f',1.55);c.restore();
      }
    }
    paint(c,'M-30 -26L30 -26 M0 -26L0 48 M-32 3L32 3',null,'#ac8039',1);
    paint(c,'M-14 -13Q0 -16 14 -13L13 6Q12 14 0 24Q-12 14 -13 6Z',gold,'#13120f',1.8);
    paint(c,'M-8 -4L-4 -7L0 -6L6 3Q9 -3 11 1L8 7L10 11L5 15L6 10L0 7L-4 14L-4 7L-8 5L-10 0L-4 2L-2 0L-4 -3L-7 -2Z','#171712');
    label(c,'PORSCHE',0,-33,10,'#171710',55);
    c.restore();paint(c,crest,null,gold,2.1);c.restore();
    label(c,'A I R B A G',0,63,7.5,'#ffffff46');
  }
  function marque(c,s){
    if(s.city){
      // Raised chrome Honda H with its tapered outer surround.
      c.save();c.translate(0,-6);
      const chrome=gradient(c,0,-36,0,35,'#ffffff','#a9b5bd','#ffffff','#7e8891','#eef3f5');
      const bezel='M-37 -29 Q0 -34 37 -29 Q43 -27 42 -19 L39 19 Q38 28 29 29 Q0 32 -29 29 Q-38 28 -39 19 L-42 -19 Q-43 -27 -37 -29Z';
      paint(c,bezel,'#080c11','#060809',10);
      paint(c,bezel,null,chrome,5.7);
      paint(c,'M-29 -29 L-18 -30 L-13 -8 Q-12 -5 -8 -5 H8 Q12 -5 13 -8 L18 -30 L29 -29 L24 29 L13 30 L11 12 Q10 7 6 7 H-6 Q-10 7 -11 12 L-13 30 L-24 29Z',chrome,'#fffdfd',1.1);
      c.restore();
    }else if(s.octavia||s.rapid){
      // Polished winged arrow over a deep black enamel centre.
      c.save();c.translate(0,-5);
      const chrome=gradient(c,-13,-33,8,27,'#ffffff','#a3abae','#f9ffff','#adb9bc','#ffffff');
      circle(c,0,0,42,'#05070a','#111417',3);
      circle(c,0,0,38,radial(c,-10,-22,46,'#3b4647','#0e1316','#030509'),steel(c,-40,39),5);
      circle(c,0,0,34,null,'#aebabc',1);
      paint(c,'M-28 -13 Q-23 -23 -13 -27 Q-6 -20 -4 -13 Q-4 -22 -8 -29 Q-1 -32 6 -30 Q12 -22 11 -11 Q15 -20 11 -28 Q20 -25 24 -17 Q24 -6 12 8 L17 8 L17 3 Q25 7 29 13 Q25 19 17 23 L17 18 H-15 L-21 22 L-28 6 H-21 L-15 9 H-6 Q-10 -5 -28 -13 Z',chrome,'#fafcfb',.9);
      circle(c,5,-1,4.4,'#05090a','#6e7978',1.3);
      c.restore();
    }else if(s.jeep){
      // Raised polished lettering over the textured centre pad.
      const chrome=gradient(c,0,-31,0,18,'#d7dbdc','#ffffff','#a8b3b9','#fbffff','#b6bcbf');
      label(c,'Jeep',1,-8,48,'#06090b',110,'center',900);
      label(c,'Jeep',0,-11,48,chrome,110,'center',900);
      for(let i=-3;i<=3;i++)rect(c,i*6-1.8,22,3.6,10,1.8,'#0e1216','#55595b',.8);
      for(const side of [-1,1])circle(c,29*side,26,4.5,'#101316','#5d6161',1);
    } else if(s.id==='merc'){
      circle(c,0,-5,32,'#181b1f',steel(c,-42,28),4);
      c.save();c.translate(0,-5);
      for(let i=0;i<3;i++){
        paint(c,'M0 -32L5 2L0 0Z','#f7f8f7');
        paint(c,'M0 -32L0 0L-5 2Z','#9da6a9');
        c.rotate(TAU/3);
      }
      c.restore();
    } else if(s.id==='bmw'){
      circle(c,0,-5,35,'#14161b',steel(c,-41,31),3.6);
      circle(c,0,-5,23,'#d7d9de',steel(c,-28,16),2.6);
      c.save();c.translate(0,-5);
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(0,0);c.arc(0,0,22,pi,pi*1.5);c.closePath();
        c.fillStyle='#2a8add';c.fill();c.rotate(pi);
      }
      for(const [k,t] of [[-1,'B'],[0,'M'],[1,'W']]){
        c.save();c.rotate(.64*k);label(c,t,0,-29,8,'#fcfcfa');c.restore();
      }
      c.restore();
    }
  }

  function makeWheel(s, density) {
    const c=surface(600,600,density);
    c.translate(300,300);
    const light = gradient(c,-260,-260,220,-4,'#a19a90','#d7d8d2','#45474b','#9b958e');
    // Layered circular sections model the curved leather grip and its inner seam.
    circle(c,0,3,264,null,'#00000064',54);
    circle(c,0,0,264,null,'#0a0b0d',47);
    const rim=new Path2D();rim.arc(0,0,286,0,TAU);rim.moveTo(241,0);rim.arc(0,0,241,0,TAU,true);
    const tones=['#090a0b','#282a2d','#393a40','#2b2d32','#202327','#191c20','#121316','#0d0f12','#080a0c','#1c1e23','#0a0b0c'];
    for(let i=0;i<tones.length;i++)circle(c,0,0,284-4.1*i,null,tones[i],5);
    c.save();c.clip(rim);
    c.globalAlpha=.21;
    c.fillStyle=light;c.fillRect(-300,-300,600,600);
    c.globalAlpha=1;
    c.fillStyle=gradient(c,0,-296,0,200,'#00000006','#08090b70','#03050630','#05060a99');
    c.fillRect(-300,-300,600,600);
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      for(let i=0;i<72;i++){
        let a=-.63+i*.018;
        for(let j=0;j<7;j++){
          const b=a+.009*(j%2),r=248+j*5.4;
          const x=r*Math.cos(b),y=r*Math.sin(b);
          circle(c,x,y+.9,1.24,'#ffffff16');circle(c,x,y,1.18,'#00000090');
        }
      }
      for(const a of [-.69,.715]){
        const x=Math.cos(a),y=Math.sin(a);
        line(c,240*x,240*y,290*x,290*y,'#000000a8',3);
        line(c,240*x+1.8,240*y,290*x+1.8,290*y,'#ffffff32',1.6);
      }
      c.restore();
    }
    grain(c,s.grain,rim);
    c.restore();
    c.setLineDash([3.5,3]);
    circle(c,0,0,246,null,s.id==='macan'?'#ff3544ba':'#c6b6a56b',1.6);
    c.setLineDash([]);
    circle(c,0,0,284,null,'#e7ddd093',1,-pi*.82,-pi*.21);
    circle(c,0,0,242,null,'#c1bdb62d',1.3,-pi*.95,-pi*.05);
    circle(c,0,0,277,null,'#ffffff12',6.5,-pi*.78,-pi*.24);

    if(s.porsche){porscheHub(c,s);return c.canvas}
    // Spokes, polished inserts and multifunction switch blocks.
    for (const side of [-1,1]) {
      c.save();c.scale(side,1);
      paint(c,'M86 -56 L210 -53 Q224 -54 225 -76 Q226 -94 238 -100 L248 -78 Q232 -26 247 34 L225 75 Q219 55 194 48 L90 59Z',
        gradient(c,0,-62,0,58,'#393d42','#191a1f','#17191c','#08090a'),'#090b0d',2.5);
      paint(c,'M96 -49 Q157 -45 209 -49 L195 -39 L171 32 L90 44Z',steel(c,-51,52),'#0a0b0d',1.6);
      paint(c,'M87 -44 L201 -44 L176 32 L89 40Z','#0a0c0e','#515352',1.5);
      rect(c,115,-36,39,55,7,gradient(c,118,-39,124,23,'#4a4d51','#17191b','#373a3d','#131618'),'#000',2);
      rect(c,160,-36,21,29,3,steel(c,-38,-6),'#121317',2);
      for(let y=-32;y<=-10;y+=3)line(c,161,y,180,y,'#202326',1.4);
      line(c,125,-9,146,-9,'#0a0b0d',2);
      paint(c,'M130 -19L135 -25L140 -19M130 4L135 10L140 4',null,'#ddd',1.8);
      if(side===1)paint(c,'M161 4L166 4L170 0L170 11L166 8L161 8ZM174 2Q178 5 174 9','#dbdfdd','#dbdfdd',1.3);
      else paint(c,'M164 1L172 1M164 5L172 5M164 9L172 9',null,'#f2f2ec',1.7);
      paint(c,'M37 59L99 38L63 248L18 265Z',steel(c,46,208),'#0a0b0e',3);
      paint(c,'M23 50L81 62L45 253L16 260Z','#191c20');
      c.restore();
    }
    paint(c,'M-115 -59 Q-104 -89 0 -89 Q104 -89 115 -59 L105 38 Q91 120 0 120 Q-91 120 -105 38Z',
      steel(c,-95,116),'#090a0d',4);
    const hub = paint(c,'M-106 -54 Q-101 -83 0 -83 Q101 -83 106 -54 L97 33 Q89 110 0 110 Q-89 110 -97 33Z',
      radial(c,-19,-70,182,'#43464a','#25272b','#131418','#080a0c'),'#121317',3);
    grain(c,s.grain,hub);
    paint(c,'M-99 -51 Q-92 -76 0 -76 Q92 -76 99 -51',null,'#ffffff2e',1.7);
    paint(c,'M-99 -49 Q-92 -74 0 -74 Q92 -74 99 -49',null,'#000000aa',1.4);
    if(s.audi){
      const chrome=gradient(c,-12,-28,2,13,'#f2f5f5','#858c94','#c9caca','#fcffff','#55585d','#edeeef');
      for(let j=-1.5;j<=1.5;j++)circle(c,27*j,-5,18,null,'#07090b',7);
      for(let j=-1.5;j<=1.5;j++)circle(c,27*j,-6,18,null,chrome,4.1);
      for(let j=-1.5;j<=1.5;j++)circle(c,27*j,-6,18,null,'#fafafa96',1.2,-2.9,-1.2);
    }else marque(c,s);
    label(c,'A I R B A G',0,49,8,'#ffffff34');
    return c.canvas;
  }

  // A narrow strip of paint seen above the curved windscreen seal. At street
  // level the canopy rolls across the clearcoat with distance, stopping in queues.
  const body={a4:'#c6ced1',a6:'#8f1625',q3:'#c68b1d',q5:'#113f97',q7:'#bec8ce',q7old:'#171e33',
    bmw:'#163d94',merc:'#98989a',macan:'#35558a',cayenne:'#7d1722',compass:'#424939',compasspetrol:'#424939',octavia:'#17433A',rapid:'#e1e3de',city:'#941823'};
  function bonnet(c,s,g){
    c.save();c.scale(s.span/1600,1);
    const shade=g.route.urban||g.route.theme==='local';
    const cloud=shade?.5+.3*Math.cos(g.dist*.29)+.2*Math.sin(g.dist*.63):0;
    paint(c,s.hood,body[s.id]||'#59616b');
    c.save();c.clip(s.hood);
    c.fillStyle=gradient(c,0,707,0,739,'#f3ffffc2','#d2eafe4e','#13233577');c.fillRect(0,700,1600,60);
    c.fillStyle='#102d25';c.globalAlpha=.32*cloud;c.fillRect(0,700,1600,60);
    c.globalAlpha=1;
    paint(c,'M248 743L440 709L273 743 M1335 748L1139 712L1376 748','#f4ffff84');
    if(g.night||prefs.rain){c.globalAlpha=g.night?.75:.26;c.fillStyle='#0b1624';c.fillRect(0,700,1600,60)}
    c.restore();
    paint(c,s.seal,'#101822','#3f4b53',2);
    c.restore();
  }
  function build(w,h,id) {
    // Coordinate space uses 1,000 vertical units regardless of device pixel ratio.
    const span=w/h*1000;
    const porsche=id==='macan'||id==='cayenne', cayenne=id==='cayenne';
    const jeep=id==='compass'||id==='compasspetrol';
    const octavia=id==='octavia',rapid=id==='rapid',city=id==='city',five=rapid||city;
    const compact=span<1000, modern=jeep||octavia||city||['q7','q5','a6','bmw','macan'].includes(id);
    const scl = Math.min(1,span/660), cx=span*(compact?.537:.616), cy=compact?810:826;
    const density = limit(h/1000*1.28,.85,1.9);
    const nav=compact?null:porsche?{x:cx-480,y:759,k:.94,porsche}:{x:cx-452,y:modern?755:763,k:1.04};
    const hood=new Path2D('M40 754 Q206 714 465 711 Q710 699 1110 715 Q1378 721 1565 757Z');
    const seal=new Path2D('M0 751 Q460 715 1040 732 Q1384 735 1600 751 L1600 786 H0Z');
    const s = {
      hood,seal,w,h,id,span,scl,cx,cy,nav,compact,modern,
      porsche,cayenne,side:cayenne?106:120,sideR:cayenne?48:58,small:35,
      grain:texture(),jeep,octavia,rapid,city,five,audi:!five&&!octavia&&!jeep&&!porsche&&id!=='bmw'&&id!=='merc',petrol:five||id==='bmw'||id==='macan'||id==='compasspetrol',
      speedScale:octavia?260:city?220:jeep||rapid?240:320,
      accent:city?'#71d9ff':rapid?'#ffc587':octavia?'#79efad':id==='bmw'?'#f78c46':id==='merc'?'#86c6ff':jeep?'#f55141':'#ff1539'
    };
    const dash=surface(span,340,density);dash.translate(0,-660);dashboard(dash,s);
    s.dash=dash.canvas;s.wheel=makeWheel(s,density);
    s.grain=null;
    return s;
  }
  function needle(c,x,t,accent){
    c.save();c.translate(x,0);c.rotate(pi*(.745+1.51*limit(t,0,1)));
    c.fillStyle='#00000088';c.fillRect(-13,-1,68,5);
    if(accent==='#ff1539')line(c,0,0,52,0,'#ff002745',8);
    c.beginPath();c.moveTo(-14,-3);c.lineTo(54,-1);c.lineTo(55,1);c.lineTo(-14,3);c.closePath();
    c.fillStyle=accent;c.fill();
    line(c,2,-.8,53,-.48,'#ffe6ce',.9);
    c.restore();
    circle(c,x,0,7,'#11151c','#b9b9b7',1.5);circle(c,x,0,4,'#383c41');
  }
  function readouts(c,s,g){
    const speed=Math.max(0,g.v || 0), boosting=!!g.boost;
    const ink=boosting?'#70f5ff':s.rapid?'#ffe0b2':s.city?'#d9f9ff':'#edfbff';
    const top=s.five?(g.car.top||g.stats?.top||180)*(boosting||prefs.drive===2?1.065:prefs.drive===0?.87:1):g.stats?.top||240;
    const manual=s.id==='compass';
    const up=s.city?[0,.28,.51,.73,.95,1.17]:s.rapid?[0,.26,.47,.71,.90,1.12]:s.octavia?[0,.19,.36,.55,.745,.935,1.13]:manual?[0,.164,.302,.486,.664,.833,1.08]:s.cayenne?[0,.112,.203,.326,.449,.585,.725,.863,1.08]:[0, .132, .243, .392, .535, .695, .847, 1.08];
    let gear=1;
    while(gear<up.length-1&&speed>up[gear]*top)gear++;
    const low=gear===1?(s.id==='compasspetrol'?.103:.14):.418;
    gear=g.motorState?.gear??gear;
    const rev=g.motorState?.rev??(low+(.763-low)*(speed/top-up[gear-1])/(up[gear]-up[gear-1])+(boosting?.065:0));
    c.save();c.translate(s.cx,s.cy);c.scale(s.scl,s.scl);
    // A stepped shift bar responds to the actual powertrain (CVTs have no
    // shift target). In reverse it becomes a rear parking proximity display.
    const reverse=g.roam?.reverse,motor=g.motorState;
    if(reverse||motor?.change&&!motor.cvt){
      let load=reverse?0:limit((motor.rpm/motor.change-.45)/.55,0,1);
      if(reverse){
        const co=Math.cos(g.roam.a),si=Math.sin(g.roam.a);
        for(const t of g.roam.fleet||[]){
          const dx=t.x-g.roam.x,dz=t.z-g.roam.z,back=co*dz-si*dx;
          if(back>0&&Math.abs(dx*co+dz*si)<2.3)load=Math.max(load,limit((14-back)/10,0,1))
        }
      }
      rect(c,-47,-100,94,10,5,'#0a111a','#536171',1);
      for(let i=0;i<9;i++){
        const lit=load*9>=i+.5;
        rect(c,-43+10*i,-98,6,6,2,lit?(i<5?'#5bffab':i<7?'#ffd05c':'#ff4338'):'#24323b')
      }
    }
    if(s.porsche){porscheLive(c,s,g,speed,gear,rev,ink);c.restore();return}
    if(g.motorState){
      const heat=g.motorState.heat;
      circle(c,-109,0,49,null,'#454b56',4,.307*pi,.693*pi);
      circle(c,-109,0,49,null,heat>.65?'#ff653d':s.accent,3,(.54-.224*heat)*pi,.693*pi);
    }
    if(Number.isFinite(g.charge)){
      const level=limit(g.charge,0,1);
      circle(c,109,0,49,null,'#454b56',4,.307*pi,.693*pi);
      circle(c,109,0,49,null,level<.22?'#ff9737':s.accent,3,(.693-.385*level)*pi,.693*pi);
    }
    const needleColor=s.rapid?'#ff573e':s.city?'#ff7a45':s.octavia?'#f7fcfa':s.accent;
    needle(c,-109,rev,needleColor);
    needle(c,109,speed/s.speedScale,needleColor);
    label(c,g.roam?.reverse?'R':(g.motorState?.manual||s.five?'M':boosting||prefs.drive===2?'S':manual?'M':'D')+(g.motorState?.cvt?'':gear),-24,-40,13,ink);
    label(c,boosting?'BOOST':['COMFORT','AUTO','DYNAMIC'][prefs.drive],18,-39,9,boosting?ink:'#a8c8dc',38);
    label(c,Math.round(speed),0,-5,35,ink,75);
    c.restore();
  }
  function guidance(c,nav,g) {
    // The district path and the race course have different origins. Never
    // display a race checkpoint or a mirrored car from an unrelated street.
    const district=g.roam,points=district?.path;
    const route=g.route, goal=Math.min(route.stops.length-1,(g.checkpoint||0)+1);
    const metres=Math.max(0, Math.round(route.marks[goal]-(g.dist||0)));
    let remaining=0;
    if(points)for(let i=1;i<points.length;i++)
      remaining+=Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);
    const display=district?Math.ceil(remaining)+' m':!Number.isFinite(metres)?'Next stop':metres>=1000?(metres/1000).toFixed(1)+' km':metres+' m';
    const accent=g.boost?'#7afaff':'#c1ff29';
    c.save();c.translate(nav.x,nav.y);c.scale(nav.k,nav.k);
    const now=new Date();if(typeof replayHour==='function'&&replayHour()!==null)now.setHours(replayHour(),0,0,0);if(nav.porsche)clockHands(c,now);
    c.save();c.beginPath();c.rect(-139,4,103,110);c.clip();
    c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-86,120);
    const p=Math.floor(g.dist||0);
    if(district){
      const co=Math.cos(district.a),si=Math.sin(district.a);
      c.moveTo(-86,75);
      for(const t of points||[]){
        const x=t.x-district.x,z=t.z-district.z;
        c.lineTo(-86+(x*co+z*si)*.53,75+(z*co-x*si)*.53)
      }
    }else for(let i=0;i<=18;i++){
      const z=Math.min(p+i*13,(g.path?.x?.length || Infinity)-1);
      const dx=g.path?.x&&g.path.heading?g.path.x[z]-g.path.x[p]-g.path.heading[p]*(z-p):Math.sin(i*.4)*20;
      c.lineTo(-86+limit(dx*.3,-43,43),83-i*5);
    }
    c.strokeStyle='#040c10';c.lineWidth=9;c.stroke();
    c.strokeStyle=accent;c.lineWidth=5;c.stroke();
    c.translate(-86,75);
    paint(c,'M0 -12L10 9L0 4L-10 9Z','#f3f9fa','#092031',2);c.restore();
    label(c,display,-20,26,17,accent,83,'left');
    const local=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    label(c,local,126,26,14,'#dfe5eb',55,'right');
    label(c,district?.stops?.[district.goal]?.name||route.stops[goal],-20,55,17, '#eff2f8',147,'left');
    label(c,district?.reverse?'REVERSING':route.name,-20,96,12,district?.reverse?'#ffbf75':'#bfccdc',141,'left',500);
    if(g.hazards56&&Math.floor((g.time||0)*2)%2===0)paint(c,'M-10 174L0 155L10 174Z','#ff452c','#ffa14c',2);
    c.restore();
  }

  // A shallow, rear-facing projection. Lane, bend and vehicle coordinates are the
  // same ones used for passing and collisions. Never reveal cars still in front.
  function mirror(c,s,g){
    const k=Math.min(1.16,Math.max(.45,s.span*.00054));
    c.save();
    if(s.standalone){
      c.translate(s.w/2,s.h/2);c.scale(s.w/230,s.h/63)
    }else if(s.compact){
      // Position in the scaled cockpit's 1000-high coordinate frame,
      // even when the backing buffer changes with adaptive resolution.
      const k=limit(s.span/640,.42,.9);
      c.translate(.5*s.span,125);c.scale(k,k)
    }else{
      c.translate(.295*s.span,Math.min(182,Math.max(132,91000/s.h)));c.scale(k,k)
    }
    paint(c,'M-23 -525 L23 -525 L19 -84 L12 -36 L-12 -36 L-19 -84Z',
      gradient(c,-17,0,17,0,'#030405','#191a1f','#101115','#06070a'));
    rect(c,-18,-48,36,14,6,'#181a21','#080c0f',1.5);
    rect(c,-123,-38,246,78,13,'#080a0d','#303643',2.6);
    rect(c,-116,-32,232,65,8,gradient(c,0,-31,0,26,...(g.night?['#0e162b','#263344','#171e29']:['#89a7be','#cdcaba','#5d6568'])),'#0c0f14',3);
    const pane=rect(c,-116,-32,232,65,8);
    c.clip(pane);
    const d=g.dist||0, m=Math.floor(d),heading=g.path?.heading?.[m]||0;
    const road=g.roam?null:g.path?.x, edges=g.route.lanes*1.825+.25;
    c.fillStyle=g.night?'#141c24':'#3b4946';
    for(let i=0;i<23;i++){
      const y=-13-(i*31%11);
      c.fillRect(-118+i*11,y,12,40);
    }
    c.fillStyle=g.night?'#121a21':'#5b5d5c';c.fillRect(-120,-7,240,41);
    function project(z,x){
      const n=Math.max(0,Math.floor(d-z));
      const dx=road&&road[m]!==undefined?road[n]-road[m]+heading*(m-n):0;
      const a=140/(Math.max(z,0)+4);
      return [a*(dx+x-(g.x||0)-.17),a*1.63-8,a];
    }
    function segment(z1,z2,x,col,width){
      const a=project(z1,x),b=project(z2,x);
      line(c,a[0],a[1],b[0],b[1],col,Math.max(.6,width*a[2]));
    }
    for(let i=0;i<10;i++){
      const z=(d%8)+i*8;
      for(let j=1;j<g.route.lanes;j++)segment(z-3,z,3.65*(j-g.route.lanes*.5),'#e1e1e585',.1);
      for(const dir of [-1,1]){
        const col=(Math.floor(d/8)-i)%2?'#f8b22d':'#242930';
        segment(z-8,z,dir*edges,col,.44);
        if(i%3===Math.floor(d/8)%3){
          const [x,y,a]=project(z,dir*edges);
          line(c,x,y,x,y-a*5,'#0c0f16',1);
          circle(c,x,y-a*5,1.3,'#ffe8b3');
        }
      }
    }
    const behind=[];
    let traffic=g.traffic||[];
    if(g.roam){
      const s=g.roam,co=Math.cos(s.a),si=Math.sin(s.a);
      traffic=[];
      for(const t of s.fleet||[]){
        const dx=t.x-s.x,dz=t.z-s.z,back=co*dz-si*dx,x=co*dx+si*dz;
        if(back< -1.2||back>90||Math.abs(x)>Math.min(11,5+back*.48))continue;
        traffic.push({type:t.type,x,z:d-back})
      }
    }
    for(const t of traffic)if(!t.hidden&&!t.ghost&&!t.opposing&&t.z<d-1&&t.z>d-90)behind.push(t);
    for(const peer of [g.rival,...(g.extraRivals||[]),g.police])if(peer&&!peer.hidden&&!peer.finishTime&&peer.z<d-1&&peer.z>d-90)behind.push(peer);
    if(behind.length)behind.sort((a,b)=>a.z-b.z);
    for(const t of behind){
      const [x,y,a]=project(d-t.z,t.x);
      const tall=t.type==='truck'||t.type==='bus'||t.type==='school';
      c.save();c.translate(x,y);c.scale(a,a);
      if(t.type==='bike'||t.type==='swiggy'||t.type==='zomato'||t.type==='zepto'||t.type==='blinkit'){
        const shirt=t.type==='swiggy'?'#ff6909':t.type==='zomato'?'#ed2440':t.type==='zepto'?'#9d42fa':t.type==='blinkit'?'#ffdb21':null;
        rect(c,-.12,-.5,.24,.5,.08,'#151a21');rect(c,-.31,-1.5,.62,1.16,.18,'#233451');
        if(shirt)rect(c,-.31,-1.5,.62,.5,.11,shirt);
        circle(c,0,-1.62,.17,shirt||'#d5fc42');rect(c,-.15,-1.68,.30,.11,.04,'#122334');
        if(t.type==='zepto')line(c,-.29,-1.27,.29,-1.27,'#ff67b9',.12);
        if(t.type==='blinkit')line(c,-.29,-1.27,.29,-1.27,'#167635',.12);
        line(c,-.4,-.98,.4,-.98,'#21242b',.09);circle(c,0,-.89,.15,'#fff6cf');c.restore();continue
      }
      if(t.type==='auto'){
        rect(c,-.61,-1.71,1.22,1.04,.24,'#ffc71a');
        rect(c,-.53,-1.51,1.06,.68,.14,'#122435');
        rect(c,-.64,-.85,1.28,.53,.1,'#00955b');
        rect(c,-.12,-.39,.24,.39,.06,'#11131c');
        for(const side of [-1,1])circle(c,.42*side,-.56,.11,'#fff4c2');
        c.restore();continue
      }
      const col=t.police||t.special==='ambulance'?'#eeeeee':t.rival?(t.colour||'#31849a'):t.type==='thar'?'#ca2f27':t.type==='creta'?'#fdfaf3':t.type==='school'?'#f4c220':t.type==='bus'?'#1464ec':tall?'#435664':'#8c9297';
      rect(c,-.93,tall?-2.7:-1.44,1.86,tall?2.68:1.44,.24,col);
      rect(c,-.78,tall?-2.52:-1.34,1.56,tall?1.45:.52,.1,'#0d1c28');
      if(t.type==='bus')line(c,-.91,-.95,.91,-.95,'#f2f8ff',.09);
      rect(c,-.94,-.62,1.88,.58,.17,'#131e26');
      for(const side of [-1,1])circle(c,.67*side,-.57,.174,'#fff5d4');
      if(t.flashUntil>(g.trafficFlow?.time??g.time))for(const side of [-1,1]){
        line(c,side*.94,-.55,side*1.76,-.58,'#ffeec696',.052);
        circle(c,.67*side,-.57,.25,'#fffef9')
      }
      if(t.police||t.special==='ambulance'){rect(c,-.45,-1.66,.9,.18,.03,Math.floor(g.time*6)%2?'#ff3040':'#288fff')}
      if(t.rival)paint(c,'M-.37 -1.94L.37 -1.94L0 -1.62Z','#57eaff');
      c.restore();
    }
    // Include side-by-side traffic even when the centre mirror can't see it.
    const blocked=[false,false];
    function blindSpot(t){
      if(!t||t.hidden||t.ghost||t.finishTime||t.opposing||t.z<d-7||t.z>d+1.2)return;
      const off=t.x-g.x;if(Math.abs(off)>1.05&&Math.abs(off)<4.85)blocked[+(off>0)]=true
    }
    for(const t of traffic)blindSpot(t);
    blindSpot(g.rival);for(const t of g.extraRivals||[])blindSpot(t);
    for(const i of [0,1]){
      const side=2*i-1,signal=g.indicator===side;
      if(blocked[i]||signal){
        const colour=blocked[i]?'#ffb233':'#a8ff4a';
        rect(c,side*107-4,-10,8,20,3,'#071326c4');
        circle(c,side*107,0,3.6,colour);
        if(signal&&blocked[i])line(c,side*114,-28,side*114,28,colour,4)
      }
    }
    paint(c,'M-67 -33L-12 -33L-50 35L-103 35Z','#ffffff10');
    c.restore();
  }

  function drawCockpit(ctx,w,h,g) {
    if(!w||!h)return;
    const id=g.car.id;
    if(!cache||cache.w!==w||cache.h!==h||cache.id!==id)cache=build(w,h,id);
    const s=cache;
    ctx.save();ctx.scale(h/1000,h/1000);
    bonnet(ctx,s,g);
    mirror(ctx,s,g);
    ctx.drawImage(s.dash,0,660,s.span,340);
    readouts(ctx,s,g);
    const hazards=g.hazards56||g.crashFX?.force>.45&&g.time>=g.crashFX.t&&g.time-g.crashFX.t<2.5;
    if((g.indicator||hazards)&&Math.floor(g.time*2)%2===0){
      ctx.fillStyle='#5dff81';ctx.font='bold 31px Arial';
      if(hazards||g.indicator<0)ctx.fillText('◀',s.cx-110*s.scl,715);
      if(hazards||g.indicator>0)ctx.fillText('▶',s.cx+110*s.scl,715)
    }
    if(s.nav)guidance(ctx,s.nav,g);
    ctx.translate(s.cx,s.cy+(s.porsche?127:111)*s.scl);ctx.scale(s.scl,.84*s.scl);
    ctx.rotate(limit(g.steer||0,-1,1)*.515);
    ctx.drawImage(s.wheel,-300,-300,600,600);
    ctx.restore();
  };
  drawCockpit.rearPane=(ctx,w,h,g)=>mirror(ctx,{standalone:true,compact:true,w,h,span:w},g);
  return drawCockpit;
})();

;
/* cinema.js */
'use strict';
// A Canvas 2D lighting pass for the highway. It runs on the world layer only,
// so the cockpit, map, controls and speedometer keep their original contrast.
const cinema=(()=>{
 let glow,spread,lit,paving,beams,surface,aggregate;
 // CC0 texture by ambientCG, https://ambientcg.com/a/Asphalt003
 // Keep the road playable immediately. Decode the texture and extract its
 // contrast once per page, leaving lane wear and road lighting dynamic.
 function loadSurface(){
  if(surface||typeof Image==='undefined'||typeof location==='undefined'||location.protocol==='file:')return;
  surface=new Image();
  surface.decoding='async';
  surface.onload=()=>{
    try{
      makeTile(512,512,c=>{
        c.drawImage(surface,0,0,512,256);c.drawImage(surface,0,256,512,256);
        const source=c.getImageData(0,0,512,512).data,grain=new Int8Array(512*512);
        for(let i=0;i<grain.length;i++)grain[i]=clamp(source[4*i+1]-92,-18,18);
        aggregate=grain
      })
    }catch{/* An opaque canvas keeps the procedural texture. */}
  };
  surface.src='art/asphalt.jpg'
 }
 // Reuse one small, road-width texture. It stores an overlay rather than an
 // opaque road so the deck colours, shadows and weather can still vary.
 function asphalt(lanes,grain,wet){
  const rnd=generator(19742+lanes),w=512,h=512,span=3.65*lanes+.98;
  return makeTile(w,h,c=>{
   const image=c.createImageData(w,h),pixels=image.data;
   for(let x=0;x<w;x++){
    const m=(x+.5)*span/w;
    const edge=Math.min(m,span-m);
    const track=Math.abs((m-.49)%3.65-1.825);
    const wear=Math.max(0,1-Math.abs(track-.81)*1.86);
    const verge=Math.max(0,1-edge*.82);
    const line=(rnd()-.5)*.057;
    const fromLine=Math.abs((m-.49)%3.65);
    const seam=Math.min(1,Math.min(fromLine,3.65-fromLine)*14);
    const crown=1-clamp((track-.55)*1.4,0,1);
    let streak=0;
    for(let y=0;y<h;y++){
     streak=.904*streak+.096*(rnd()-.5);
     const scatter=grain?grain[y*w+x]*.029+(rnd()-.5)*.095:(rnd()-.5)*.28;
     // Rain fills the wheel channels. Broken longitudinal highlights
     // retain the same world positions when braking or changing camera.
     const film=wet?(.21*wear-.13*crown+.056*Math.sin(.29*x+.054*y+streak))*(.72+.28*Math.cos(y*.02454+x*.072)):0;
     const level=scatter*(wet?.62:.90)+streak*.51+line-wear*.16-verge*.38-(1-seam)*.19+film;
     const i=(y*w+x)*4;
     pixels[i]=level>0?163:7;pixels[i+1]=level>0?168:13;
     pixels[i+2]=level>0?172:25;pixels[i+3]=Math.abs(level)*255
    }
   }
   c.putImageData(image,0,0);
   // Narrow repairs run between the tyre paths, breaking into short
   // offshoots. The repeating tile also carries subtle edge drainage.
   for(let lane=0;lane<lanes;lane++){
     let x=(.49+(lane+.5)*3.65)*w/span,y=(.15+.28*rnd())*h;
     c.strokeStyle=wet?'#a9d5ea38':'#0a101f55';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);
     for(let j=0;j<19;j++){x+=(rnd()-.5)*6;y+=3+5*rnd();c.lineTo(x,y);
      if(j%7===3){c.lineTo(x+(rnd()-.5)*14,y+9);c.moveTo(x,y)}
     }
     c.stroke()
   }
   // Short tar joints, repairs and flecks of exposed aggregate. All marks
   // stay faint so a repair cannot be mistaken for a gameplay pothole.
   for(let j=0;j<23;j++){
    const left=24+rnd()*(w-102),top=12+rnd()*(h-80),width=12+57*rnd();
    c.fillStyle=j%3?'#10182818':'#e0dec111';
    c.fillRect(left,top,width,5+52*rnd());
    c.strokeStyle='#0f152837';c.lineWidth=.58+rnd()*.62;
    c.beginPath();c.moveTo(left,top);
    for(let q=1;q<=12;q++)c.lineTo(left+width*q/12,top+(rnd()-.5)*1.4);
    c.stroke()
   }
   for(let j=0;j<5100;j++){
    c.fillStyle=j%3?'#080d1e27':'#ede0c425';
    c.fillRect(12+rnd()*(w-24),rnd()*h,.35+rnd()*1.5,.35+rnd()*.65)
   }
  })
 }
 // The cutoff is asymmetrical for left-hand traffic. Two individual lamp
 // footprints overlap down the centre of the road and fade by 52 metres.
 function lowBeams(){
  return makeTile(192,208,(c,w,h)=>{
   const image=c.createImageData(w,h),pixels=image.data;
   for(let y=0;y<h;y++){
    const m=(h-y)/4;
    const near=clamp((m-2.9)/3.4,0,1),spread=.56+m*.145;
    for(let x=0;x<w;x++){
     const side=(x-w/2)/8;
     const reach=clamp((37-m+clamp(-side*3.7,0,12))/9,0,1);
     const l=(side+.65+.037*m)/spread,r=(side-.65)/spread;
     const i=(y*w+x)*4;
     pixels[i]=210;pixels[i+1]=231;pixels[i+2]=255;
     pixels[i+3]=Math.min(94,near*reach*(84-m*1.57)*(Math.exp(-l*l)+Math.exp(-r*r)))
    }
   }
   c.putImageData(image,0,0)
  })
 }
 // Screen rows are evenly spaced. Their source distances are not. Apply
 // reciprocal depth so the road scrolls at wheel speed, even in the cabin.
 function pavement(c,g,a,b,w,h,camX,look,scale){
  // Share each integer screen edge with the next strip. A subpixel overlap
  // here would composite the translucent low beams twice at every join.
  const top=Math.round(b.y),bottom=Math.round(a.y),dh=bottom-top,m=b.z-g.dist;
  if(dh<1||top>=h||m>48)return;
  const high=typeof visualStyle!=='undefined'&&(visualStyle==='3d'||visualStyle==='cinematic');
  if(high&&!surface)loadSurface();
  const grain=high?aggregate:null;
  const wet=!!prefs.rain;
  if(paving?.lanes!==g.route.lanes||paving.grain!==grain||paving.wet!==wet)
    paving={lanes:g.route.lanes,grain,wet,tile:asphalt(g.route.lanes,grain,wet)};
  const litRoad=g.night||wet;
  if(litRoad&&!beams)beams=lowBeams();
  const damaged=litRoad&&g.damage?.total>0&&typeof rushFeel!=='undefined';
  const left=damaged?rushFeel.lamp(g,-1):1,right=damaged?rushFeel.lamp(g,1):1;
  const visible=Math.min(dh,h-top),length=b.z-a.z;
  const count=Math.ceil(visible/(scale>.86?7:12)),step=visible/count;
  const sourceY=((32-b.z%32)%32)*16;
  // Lateral travel tilts the nose even without tyre slip. Use the same
  // rising steering deflection as the chase silhouette, plus true slip yaw.
  const width=g.half*2,aim=(g.yaw||0)-look+.055*(g.steer||0)*clamp(g.v/30,0,1);
  // Stop sampling asphalt before the geometry steps from 2 to 4 m. This
  // also keeps every source rectangle inside a single 32 m repeat.
  const amplitude=(g.night?.62:.96)*(1-.37*clamp((g.v-54)/129,0,1))*clamp((42-m)/14,0,1);
  let start=0,y=top;
  for(let j=0;j<count;j++){
   const next=top+Math.round((j+1)*step),size=next-y;
   const t=(y-top+size*.5)/dh,end=(next-top)/dh;
   const u=b.u+(a.u-b.u)*t;
   const finish=end*a.u/(b.u+(a.u-b.u)*end);
   const centre=b.x+(a.x-b.x)*t,sz=width*u;
   if(amplitude){
    c.globalAlpha=amplitude;
    c.drawImage(paving.tile,0,sourceY+start*length*16,512,(finish-start)*length*16,centre-sz*.5,y,sz,size)
   }
   if(litRoad&&m>2.9){
    const z=m-(start+finish)*length*.5;
    const axis=w*.5+(g.x-camX+aim*z+(right-left)*(.48+.044*z))*u;
    const x1=Math.max(0,centre-sz*.5,axis-12*u),x2=Math.min(w,centre+sz*.5,axis+12*u);
    if(x2>x1){
     c.globalAlpha=(left+right)*.5*(g.night?1:.34);
     c.drawImage(beams,96+8*(x1-axis)/u,4*(52-m+start*length),8*(x2-x1)/u,4*(finish-start)*length,x1,y,x2-x1,size)
    }
   }
   start=finish;y=next
  }
  c.globalAlpha=1
 }
 // A single reusable ambient occlusion tile follows wheel contact, not
 // body roll or the shake of the chase camera. A second, directional
 // shadow is the actual vehicle's silhouette projected away from the sun.
 // No per-frame readbacks, blurs or offscreen allocations.
 let patch;
 const masks=new WeakMap();
 function contact(c,g,car,x,y,w,h,day,cast,quality){
   if(!(w>0&&h>0))return;
   if(!patch)patch=makeTile(192,64,(q,W,H)=>{
    const pixels=q.createImageData(W,H);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const dx=Math.abs((i+.5)/W-.5)*1.64,dz=((j+.5)/H-.5)*.48;
      const a=Math.max(0,dx-.31),b=Math.max(0,Math.abs(dz+.036)-.038);
      const shade=Math.exp(-23*a*a-151*b*b);
      const tyre=Math.exp(-(((dx-.4)/.091)**2+((dz-.025)/.038)**2));
      const k=(i+j*W)*4;pixels.data[k+2]=11;
      pixels.data[k+3]=Math.round(246*Math.min(1,shade*.83+tyre*.72))
    }
    q.putImageData(pixels,0,0)
   });
   if(quality&&!g.night&&!prefs.rain&&car?.naturalWidth){
     let mask=masks.get(car);
     if(!mask){
       mask=makeTile(144,108,(q,W,H)=>{
         q.translate(0,H);q.scale(1,-1);q.drawImage(car,0,0,W,H);
         q.globalCompositeOperation='source-in';q.fillStyle='#060d1b';q.fillRect(0,0,W,H)
       });
       masks.set(car,mask)
     }
     const shadow=cast?.some(f=>g.dist>=f.start&&g.dist<=f.end&&g.half-g.x*f.dir<f.reach)
       ||cast?.overhead?.some(f=>Math.abs(g.dist-f.mid)<10);
     const direction=g.route.reverse?1:-1;
     c.save();
     c.globalAlpha=shadow?.08:day?.26:.35;
     c.translate(x,y);c.transform(1,0,direction*(day?.3:.67),day?.17:.26,0,0);
     c.drawImage(mask,-w*.5,0,w,h);
     c.restore()
   }
   c.drawImage(patch,x-w*.82,y-w*.265,w*1.64,w*.48)
 }
 // Reflectors are projected at fixed distances, with a short motion trail
 // following the real bend into the distance. Fade the trail for calm mode.
 function studs(c,g,a,project,half,day,motion){
   const z=a.z-g.dist;
   if(z>54||z<-1.6||a.u<3)return;
   const strength=motion*clamp((g.v-54)/121,0,1),len=.11+strength*1.04;
   const b=project(a.z+len);
   if(b.y>=a.y)return;
   const dark=g.night||prefs.rain;
   const fill=dark?'#ffdf94':day?'#f9df91':'#ffc57c';
   const width=Math.max(1,a.u*.108),height=Math.max(1,a.u*.04);
   for(const sign of [-1,1]){
     const centre=sign*(half-.18),x=a.x+centre*a.u;
     if(x<-width||x>W+width)continue;
     if(strength>.02)strip(a,b,centre-.043,centre+.043,dark?'#ffe3b28a':'#fff0cc5c');
     c.fillStyle='#1a1d29';c.fillRect(x-width*.71,a.y-height*.8,width*1.42,height*1.6);
     c.fillStyle=fill;c.fillRect(x-width*.5,a.y-height*.75,width,height);
     if(dark&&width>2)c.drawImage(exposure.warm,x-width*2.4,a.y-height*2,width*4.8,height*4)
   }
 }
 // Keep the driver's sightline clear. Side details follow perspective
 // rays from the next bend. Distance alone sets phase for pause/replay.
 function speed(c,g,w,h,vanish,hor,velocity,surge,scale,pixel){
   const k=clamp((velocity-.64)*.86+surge*.51,0,1);
   if(!k)return;
   const fx=clamp(vanish,w*.27,w*.73);
   c.save();c.globalCompositeOperation='lighter';
   for(let j=0;j<(scale>.8?26:14);j++){
     const t=(j*.61803+g.dist*.022)%1,xx=j%2?w-fx:-fx,yy=h*(.21+(j*.753)%1*.72)-hor;
     const reach=.64-.12*surge+t*t*.52,tail=reach+.014+k*(.05+.14*t);
     c.globalAlpha=k*(.084+.22*surge)*Math.sin(t*Math.PI);
     c.strokeStyle=j%3===0?(g.night?'#ffc764':'#ffdbac'):'#bfe5ff';c.lineWidth=pixel*(j%4===0?3.2:1.24);
     c.beginPath();c.moveTo(fx+xx*reach,hor+yy*reach);c.lineTo(fx+xx*tail,hor+yy*tail);c.stroke()
   }
   c.restore()
 }
 function palette(g,day){
  return g.night?'night':prefs.rain?'rain':day?'day':'sunset'
 }
 function sunX(g,w,h,angle){
  const location=g.route.origin+(g.route.reverse?g.route.length-g.dist:g.dist);
  const pan=clamp(.5+.22*Math.sin(g.route.i*1.7+location*.00022)+angle*.25,0,1);
  const width=Math.max(w*1.25,h*2.25);
  return (w-width)*pan+width*(g.route.reverse?.36:.64)
 }
 // Apply the light behind the skyline. Travel and heading move the sun
 // relative to foreground buildings, which naturally mask its disc.
 function sky(c,g,w,h,base,angle,day){
  const p=palette(g,day);
  if(p==='night'||p==='rain'||prefs.rain){
   // Distant sodium and cool LED light scatter behind the skyline.
   // Use road heading for parallax and keep their centres below the roofs.
   if(p==='night'||g.night){
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){
     const x=w*(.15+i*.37+angle*.18),y=base+.015*h,r=h*(prefs.rain?.28:.21);
     const tint=i===1?'#77afff':'#ff9850';
     const haze=c.createRadialGradient(x,y,0,x,y,r);
     haze.addColorStop(0,tint+'60');haze.addColorStop(.48,tint+'1d');haze.addColorStop(1,tint+'00');
     c.fillStyle=haze;c.fillRect(x-r,y-r,2*r,r)
    }
    c.restore()
   }
   return
  }
  const x=sunX(g,w,h,angle),r=Math.min(w,h)*(day?.012:.018);
  const y=base-h*(day?.243:.105);
  if(!Number.isFinite(x+y)||r<1)return;
  c.save();
  const halo=c.createRadialGradient(x,y,r*.63,x,y,r*18);
  halo.addColorStop(0,day?'#fffedce0':'#fff4bdff');
  halo.addColorStop(.13,day?'#ffedb765':'#ffb048a0');
  halo.addColorStop(.39,day?'#ffd8a027':'#fa7a2e59');
  halo.addColorStop(1,'#ff965600');
  c.globalCompositeOperation='lighter';c.fillStyle=halo;c.fillRect(x-r*18,y-r*18,r*36,r*36);
  if(!day){
   // Low sunlight catches thin layers of haze just before sunset.
   const glow=c.createRadialGradient(x,y,0,x,y,r*12);
   glow.addColorStop(0,'#ffc468ba');glow.addColorStop(.4,'#ff995026');glow.addColorStop(1,'#ff854000');
   c.translate(x,y);c.scale(1,.13);c.translate(-x,-y);
   c.fillStyle=glow;c.fillRect(x-r*12,y-r*12,r*24,r*24);
   c.translate(x,y);c.scale(1,1/.13);c.translate(-x,-y)
  }
  c.fillStyle='#fffee0';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()
 }
 // Aerial perspective is inserted between distant scenery and nearby traffic
 // while the road is being painted from the horizon towards the camera.
 function distance(c,g,w,h,hor,day){
  const p=palette(g,day);
  const colour=p==='night'?'#596bb5':p==='rain'?'#9fb5ca':day?'#ffe4c0':'#ffad69';
  const y=hor-.3*h;
  const haze=c.createLinearGradient(0,y,0,hor+h*.135);
  haze.addColorStop(0,colour+'00');haze.addColorStop(.55,colour+(day?'13':'1a'));
  haze.addColorStop(.69,colour+(prefs.rain?'55':day?'36':'48'));haze.addColorStop(1,colour+'00');
  c.fillStyle=haze;c.fillRect(0,y,w,h*.435)
 }
 // Both surfaces sample the same patch of shade in road coordinates. A tree
 // stays fixed even when the car is stopped or creeping at a light.
 let foliage;
 function canopy(seed){
  const rng=generator(seed);
  return makeTile(384,240,(b,w,h)=>{
   const base=b.createRadialGradient(192,120,4,192,120,118);
   base.addColorStop(0,'#0b1c2fc0');base.addColorStop(.68,'#0b1c2f82');base.addColorStop(1,'#0b1c2f00');
   b.save();b.translate(192,120);b.scale(1.52,1);b.translate(-192,-120);
   b.fillStyle=base;b.fillRect(0,0,w,h);b.restore();
   b.lineCap='round';b.strokeStyle='#0a192ac9';
   for(let i=0;i<38;i++){
    const a=i*2.39996,rad=.47+rng()*.48,x=192+Math.cos(a)*146*rad,y=120+Math.sin(a)*94*rad;
    if(i%4===2){
     b.lineWidth=1+rng()*3.2;b.beginPath();b.moveTo(110,131);b.quadraticCurveTo(172,113,x,y);b.stroke()
    }
    for(let j=0;j<40;j++){
     b.fillStyle=j%4?'#0c203363':'#12233737';
     b.beginPath();b.ellipse(x+(rng()-.5)*53,y+(rng()-.5)*31,3+rng()*11,2+rng()*6,rng()*3,0,Math.PI*2);b.fill()
    }
   }
   b.globalCompositeOperation='destination-out';
   for(let i=0;i<62;i++){
    const x=rng()*w,y=rng()*h;
    for(let j=0;j<12;j++){
     b.fillStyle='#0000007f';b.beginPath();
     b.ellipse(x+(rng()-.5)*41,y+(rng()-.5)*23,1+rng()*4,.5+rng()*2,rng()*2,0,Math.PI*2);b.fill()
    }
   }
  })
 }
 function sunPatches(g,o,day,patches){
  if(o.w<7||o.z>g.dist+65)return;
  const side=Math.sign(o.x),span=o.w*.92;
  // The longer crowns on Hosur Road lean over traffic. Pull the centre of
  // their shadow in as well, leaving the opposite edge in sunlight.
  const lean=(o.lean||0)*.39*o.w;
  const left=o.x+lean-side*o.w*(day?.22:.36)-span*.5;
  if(left>=g.half||left+span<=-g.half)return;
  const depth=Math.min(14,o.w*.58),end=o.z+Math.min(1,depth*.1);
  if(!foliage)foliage=[canopy(2643),canopy(8341)];
  patches.push({left,span,end,depth,mask:foliage[Math.floor(o.z)&1],alpha:(o.squash?.34:.28)*clamp((g.dist+65-o.z)/24,0,1)})
 }
 // Divide close bands only. The far side of a patch may taper to a single
 // screen row, and must never spend more work than the nearby foreground.
 function leafBand(c,g,a,b,list){
  if(!list?.length||Math.abs(a.elev)>.58)return;
  const y=Math.round(b.y),dh=Math.round(a.y)-y,run=b.z-a.z;
  if(dh<1||y>=H||run<=0)return;
  const limit=Math.min(H-y,dh),count=Math.ceil(limit/10);
  for(const s of list){
   if(a.z>=s.end||b.z<=s.end-s.depth)continue;
   const x0=Math.max(-g.half,s.left),x1=Math.min(g.half,s.left+s.span);
   if(x1<=x0)continue;
   c.globalAlpha=s.alpha;
   const sx=(x0-s.left)*384/s.span,sw=(x1-x0)*384/s.span;
   for(let j=0;j<count;j++){
    const top=Math.round(j*limit/count),bottom=Math.round((j+1)*limit/count),t=(top+bottom)*.5/dh;
    const u=b.u+(a.u-b.u)*t,x=b.x+(a.x-b.x)*t;
    if(x+x0*u>=W||x+x1*u<=0)continue;
    const start=top*a.u/(dh*b.u+(a.u-b.u)*top),finish=bottom*a.u/(dh*b.u+(a.u-b.u)*bottom);
    const sy=(s.end-b.z+start*run)*240/s.depth,sh=(finish-start)*run*240/s.depth;
    if(sy>=240||sy+sh<=0)continue;
    c.drawImage(s.mask,sx,sy,sw,sh,x+x0*u,y+top,(x1-x0)*u,bottom-top)
   }
  }
  c.globalAlpha=1
 }
 function bodyShade(c,g,cast){
  if(!cast||g.night||prefs.rain)return;
  const x=g.x,d=g.dist,unit=300/(g.car.width*1.04);
  if(Math.abs(g.path.elev[Math.floor(d)]||0)<.58){
   for(const s of cast.crowns||[]){
    if(d>s.end||d+2.8<s.end-s.depth)continue;
    c.globalAlpha=s.alpha*.94;
    c.drawImage(s.mask,150+(s.left-x)*unit,300-(s.end-d)*110,s.span*unit,s.depth*110)
   }
  }
  // Keep the leading edge of a flyover shadow moving from roof to bumper.
  for(const f of cast.overhead||[]){
   if(Math.abs(d-f.mid)>13)continue;
   const y=300-(f.mid+10-d)*110;
   c.globalAlpha=.30;
   const edge=c.createLinearGradient(0,y,0,y+2200);
   edge.addColorStop(0,'#09172e00');edge.addColorStop(.075,'#09172eff');
   edge.addColorStop(.925,'#09172eff');edge.addColorStop(1,'#09172e00');
   c.fillStyle=edge;c.fillRect(0,y,300,2200);
   break
  }
  c.globalAlpha=1
 }
 // Project a passing building's edge across the road in metres. Only the
 // sunward side casts a shadow. Tall sections are omitted on raised decks.
 function shadows(g,items,day){
  if(g.night||prefs.rain)return [];
  const dir=g.route.reverse?-1:1,extents=[];
  const cinematic=typeof visualStyle!=='undefined'&&visualStyle==='cinematic';
  if(cinematic)extents.crowns=[];
  for(const o of items){
   if(o.z>g.dist+104)break;
   if(!o.art)continue;
   if(scenery.trees.includes(o.art)){
    if(cinematic)sunPatches(g,o,day,extents.crowns);
    continue
   }
   if(o.x*dir<g.half||o.w<13||o.w>36)continue;
   const height=o.w*o.art.height/o.art.width;
   if(!Number.isFinite(height)||height<6)continue;
   const reach=height*(day?.68:1.65)-Math.max(0,Math.abs(o.x)-g.half-o.w*.5);
   if(reach>0)extents.push({start:o.z-o.w*.34,end:o.z+o.w*.29,reach:Math.min(2*g.half,reach),dir})
  }
  return extents
 }
 function shadowBand(g,a,b,list,day){
  if(!list.length||Math.abs(a.elev)>.62||a.z>g.dist+94||b.y>=a.y)return;
  let wide=0,n=1,shade=0;
  for(const t of list){
   if(a.z<t.start||a.z>t.end)continue;
   const edge=Math.min(1,(a.z-t.start)/3,(t.end-a.z)/3);
   wide=Math.max(wide,t.reach*(.85+.15*edge));shade=Math.max(shade,edge);n=t.dir
  }
  if(wide<.1)return;
  const far=n*(g.half-wide);
  const density=Math.round((day?40:51)*shade).toString(16).padStart(2,'0');
  strip(a,b,n*g.half,far,(day?'#071934':'#191935')+density);
  if(wide<2*g.half-.22)strip(a,b,far,far-n*.22,day?'#0b1a3012':'#14132b18')
 }
 function buffer(w,h){
   const tile=document.createElement('canvas');tile.width=w;tile.height=h;
   const q=tile.getContext('2d',{alpha:false});q.imageSmoothingEnabled=true;return q
 }
 // Extract bright surfaces by subtracting a threshold on a miniature opaque
 // canvas. Two scales of bilinear resampling spread highlights without CSS
 // filters, readbacks or allocations in the main animation loop.
 function bloom(c,w,h,night,day,rain){
  const shrink=Math.max(6,Math.ceil(Math.max(w,h)/184));
  const a=Math.max(1,Math.ceil(w/shrink)),b=Math.max(1,Math.ceil(h/shrink));
  if(!glow||glow.canvas.width!==a||glow.canvas.height!==b){
   glow=buffer(a,b);spread=buffer(Math.ceil(a/3),Math.ceil(b/3))
  }
  const q=glow,t=spread;
  q.globalCompositeOperation='source-over';
  q.drawImage(c.canvas,0,0,a,b);
  q.globalCompositeOperation='difference';q.fillStyle='#ffffff';q.fillRect(0,0,a,b);
  q.globalCompositeOperation='lighter';q.fillStyle=night?'#777777':day?'#bababa':'#a7a7a7';q.fillRect(0,0,a,b);
  q.globalCompositeOperation='difference';q.fillStyle='#ffffff';q.fillRect(0,0,a,b);
  t.drawImage(q.canvas,0,0,t.canvas.width,t.canvas.height);
  c.globalCompositeOperation='lighter';
  c.globalAlpha=night?.4:day?.14:.26;
  c.drawImage(q.canvas,0,0,w,h);
  c.globalAlpha=night?.6:rain?.20:day?.18:.34;
  c.drawImage(t.canvas,0,0,w,h)
 }
 function finish(c,g,w,h,day,scale){
  c.save();
  const k=palette(g,day),key=[k,w,h,!!prefs.rain].join('/');
  if(lit?.key!==key){
   const colours=k==='night'?['#244785','#5c77ae','#8b86a4','#315575']:
    k==='rain'?['#395e81','#7ca5b4','#7b8790','#364f65']:
    day?['#4b83a7','#dfb67e','#aa9083','#42667b']:['#674782','#ef9552','#e09764','#475074'];
   lit={key,tint:ramp(c,0,0,0,h,colours)}
  }
  c.globalCompositeOperation='soft-light';c.fillStyle=lit.tint;
  c.globalAlpha=g.night?.48:day?.47:.64;c.fillRect(0,0,w,h);
  if(scale>.76)bloom(c,w,h,g.night,day,prefs.rain);
  c.restore()
 }
 return {sky,distance,shadows,shadowBand,leafBand,bodyShade,pavement,contact,studs,speed,finish}
})();

;
/* damageart.js */
'use strict';
// Damage belongs to the player's run. Never change the shared showroom / traffic
// sprites. Bake stable marks in the same 300-unit space as the lamp anchors.
const damageArt=(()=>{
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let paint,last={},puff,glass;
 const level=(v,low,high)=>clamp((v-low)/(high-low),0,1);
 const corner=(d,n)=>(n<0?d.left:d.right)+d.rear*(n<0?.72:.58);
 const lamp=(d,n)=>1-.89*level(corner(d,n),10,44);

 // Tempered lens / laminated glass. A dark bevel and a fine white edge keep
 // the fissures visible against both midday skies and unlit night streets.
 function fracture(b,x,y,radius,seed,rays){
   const rnd=generator(seed);
   b.save();b.translate(x,y);b.beginPath();
   for(let i=0;i<rays;i++){
     const a=(i+rnd()*.54)*2*Math.PI/rays,r=radius*(.46+rnd()*.54);
     b.moveTo(0,0);
     for(let j=1;j<=6;j++){
       const t=a+(rnd()-.5)*.23,px=Math.cos(t)*r*j/6,py=Math.sin(t)*r*j/6;
       b.lineTo(px,py);
       if(j===2||j===4){
         const u=t+(rnd()<.5?-1:1)*.75;
         b.lineTo(px+Math.cos(u)*r*.21,py+Math.sin(u)*r*.21);b.moveTo(px,py)
       }
     }
   }
   b.lineWidth=2.1;b.strokeStyle='#071522a1';b.stroke();
   b.translate(.5,-.5);b.lineWidth=1;b.strokeStyle='#dbf7ffdd';b.stroke();b.restore()
 }

 function crease(b,x,y,width,depth,angle,seed){
   const rnd=generator(seed);
   b.save();b.translate(x,y);b.rotate(angle);b.scale(width,depth);
   // Crushed panel catches a highlight below the recessed metal.
   const shade=b.createRadialGradient(-.26,-.16,.04,0,0,1);
   shade.addColorStop(0,'#030919b8');shade.addColorStop(.47,'#11182569');shade.addColorStop(1,'#18223200');
   b.fillStyle=shade;b.fillRect(-1,-1,2,2);
   b.fillStyle=ramp(b,0,-.5,0,.6,['#101b2b00','#0a0e1d99','#f4faff68','#b6d7ef00']);
   b.beginPath();b.moveTo(-1,0);b.lineTo(-.48,-.6);b.lineTo(.9,-.13);
   b.lineTo(.37,.2);b.lineTo(-.22,.63);b.fill();b.restore();
   b.save();b.translate(x,y);b.rotate(angle);b.lineCap='round';
   for(let j=0;j<13;j++){
     const px=-width*(.16+rnd()*.84),py=(rnd()-.5)*depth*1.15;
     const len=width*(j===0?1.5:.16+rnd()*.74),thick=j<3?2.7:.55+rnd();
     b.beginPath();b.moveTo(px,py);b.lineTo(px+len*.43,py+.8);b.lineTo(px+len,py-1.4*rnd());
     b.lineWidth=thick;b.strokeStyle='#131823c9';b.stroke();
     b.save();b.translate(.6,thick*.62);b.lineWidth=thick*.49;b.strokeStyle='#e0edfae0';b.stroke();b.restore()
   }
   b.restore()
 }

 function panel(b,g,anchors){
   const d=g.damage,y=300*(1-anchors[1]),x=300*(.5-anchors[0]);
   for(const n of [-1,1]){
     const hit=corner(d,n);
     if(hit<=0)continue;
     b.save();
     if(n>0){b.translate(300,0);b.scale(-1,1)}
     const k=level(hit,0,50);
     b.globalAlpha=.52+.48*level(hit,0,14);
     crease(b,22+11*k,201+n*6,22+37*k,11+18*k,n*.14,109+n);
     if(hit>9){
       b.globalAlpha=level(hit,9,24);
       crease(b,20,y+33,26+17*k,11+13*k,-.32,217+n)
     }
     if(hit>10){
       b.globalAlpha=level(hit,10,25);
       b.translate(x,y);b.scale(1,.52);
       b.beginPath();b.ellipse(0,0,12+13*k,15+10*k,0,0,Math.PI*2);b.clip();
       b.fillStyle='#170d19bc';b.fillRect(-26,-26,52,52);
       fracture(b,-3,1,27,341+n,8)
     }
     b.restore()
   }
   if(d.rear>0){
     b.save();b.globalAlpha=.5+.5*level(d.rear,0,17);
     crease(b,142,219,35+57*level(d.rear,0,60),13+level(d.rear,0,45)*12,.05,361);
     if(d.rear>23){
       const [top,sill,upper,base]=rearGlass[g.car.sprite||g.car.id]||rearGlass.a4;
       b.beginPath();b.moveTo(upper,top);b.lineTo(300-upper,top);b.lineTo(300-base,sill);b.lineTo(base,sill);b.clip();
       b.globalAlpha=level(d.rear,23,41);fracture(b,base+38,sill-10,40+level(d.rear,23,60)*52,783,11)
     }
     b.restore()
   }
   b.globalCompositeOperation='destination-in';b.drawImage(g.sprite,0,0,300,300)
 }

 function body(c,g,cw,ch,anchors){
   const d=g.damage;
   if(!d.left&&!d.right&&!d.rear)return;
   if(!paint)paint=makeTile(480,480,b=>b.scale(1.6,1.6)).getContext('2d');
   if(last.sprite!==g.sprite||last.left!==d.left||last.right!==d.right||last.rear!==d.rear){
     paint.clearRect(0,0,300,300);
     paint.save();panel(paint,g,anchors);paint.restore();
     last={sprite:g.sprite,left:d.left,right:d.right,rear:d.rear}
   }
   c.drawImage(paint.canvas,-cw/2,-ch,cw,ch)
 }

 // The bonnet is hidden in chase view. Steam escapes from the front corner,
 // behind the roofline, instead of painting a front impact on the rear bumper.
 function steam(c,g,cw,ch){
   const d=g.damage;
   if(d.front<4)return;
   if(!puff)puff=makeTile(96,96,b=>{
     const grad=b.createRadialGradient(48,48,0,48,48,48);
     grad.addColorStop(0,'#e2edfa');grad.addColorStop(.43,'#a2acbbaa');grad.addColorStop(1,'#33445b00');
     b.fillStyle=grad;b.fillRect(0,0,96,96)
   });
   const k=level(d.front,4,55),n=d.right>d.left?1:-1,time=reduced?.matches?0:g.time;
   c.save();
   for(let i=0;i<7;i++){
     const t=(i/7+time*(.82+.38*k))%1,r=cw*(.16+t*(.16+.26*k));
     const x=n*cw*(.39+t*.13+.035*Math.sin(i*2+time*3)),y=-ch*(.54+t*(.56+.27*k));
     c.globalAlpha=(.25+.42*k)*Math.sin(Math.PI*t);
     c.drawImage(puff,x-r*.5,y-r*.5,r,r)
   }
   c.restore()
 }

 function windscreen(c,g,w,h){
   const d=g.damage;
   for(const n of [-1,1]){
     const strength=d.front*(n<0?1:.65)+(n<0?d.left:d.right)*.75;
     if(strength<18)continue;
     const size=Math.min(w*.32,h*.44)*(.54+.46*level(strength,18,55));
     // Cache one common fracture texture, flipped with different elevations.
     if(!glass)glass=makeTile(400,400,b=>fracture(b,200,200,196,538,13));
     c.save();c.translate(n<0?0:w,h*(n<0?.48:.31));c.scale(-n,1);
     c.globalAlpha=.54+.4*level(strength,18,45);
     c.drawImage(glass,-size*.31,-size*.5,size,size);c.restore()
   }
 }
 return {body,steam,lamp,windscreen}
})();

;
/* bare3d.js */
'use strict';
// Adapted from Mithi's @mithi/bare-minimum-3d 0.4.0 as used in hello-3d-world.
// https://github.com/mithi/bare-minimum-3d/tree/f938cc6baa8ff38a7cec438c73d1f9723394dbdd
// Apache-2.0. See bare3d-license.txt. Selected src/geometry.ts, src/utils.ts
// and src/vector.ts bundled as a classic script. Vector methods moved to the
// prototype to reduce per-frame allocations on mobile.
const bare3D = /* @__PURE__ */ (() => {
  const radians = (thetaDegrees) => thetaDegrees * Math.PI / 180;
  const _returnSinAndCosine = (theta) => [
    Math.sin(radians(theta)),
    Math.cos(radians(theta))
  ];
  const uniform4x4matrix = (d) => [
    [d, d, d, d],
    [d, d, d, d],
    [d, d, d, d],
    [d, d, d, d]
  ];
  const multiply4x4matrix = (mA, mB) => {
    let rM = uniform4x4matrix(0);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        rM[i][j] = mA[i][0] * mB[0][j] + mA[i][1] * mB[1][j] + mA[i][2] * mB[2][j] + mA[i][3] * mB[3][j];
      }
    }
    return rM;
  };
  const rotateXYZmatrix = (euler) => {
    const [sx, cx] = _returnSinAndCosine(euler.x);
    const [sy, cy] = _returnSinAndCosine(euler.y);
    const [sz, cz] = _returnSinAndCosine(euler.z);
    return [
      [cy * cz, -sz * cy, sy, 0],
      [sx * sy * cz + sz * cx, -sx * sy * sz + cx * cz, -sx * cy, 0],
      [sx * sz - sy * cx * cz, sx * cz + sy * sz * cx, cx * cy, 0],
      [0, 0, 0, 1]
    ];
  };
  const getWorldWrtCameraMatrix = (offset, euler) => {
    const r = rotateXYZmatrix(euler);
    const t = offset;
    return [
      [r[0][0], r[1][0], r[2][0], -t.x],
      [r[0][1], r[1][1], r[2][1], -t.y],
      [r[0][2], r[1][2], r[2][2], -t.z],
      [0, 0, 0, 1]
    ];
  };
  class Vector {
    x = 0;
    y = 0;
    z = 0;
    name = "no-name-vector";
    constructor(x, y, z, name) {
      this.x = x;
      this.y = y;
      this.z = z;
      this.name = name;
    }
    transform(tM) {
      const [r0, r1, r2] = tM;
      const [r00, r01, r02, tx] = r0;
      const [r10, r11, r12, ty] = r1;
      const [r20, r21, r22, tz] = r2;
      const { x, y, z, name } = this;
      const x_ = x * r00 + y * r01 + z * r02 + tx;
      const y_ = x * r10 + y * r11 + z * r12 + ty;
      const z_ = x * r20 + y * r21 + z * r22 + tz;
      return new Vector(x_, y_, z_, name);
    }
    project(pC) {
      return new Vector(this.x / this.z * pC, this.y / this.z * pC, pC, this.name);
    }
    transformThenProject(tM, pC) {
      return this.transform(tM).project(pC);
    }
  }
  return { Vector, rotateXYZmatrix, multiply4x4matrix, getWorldWrtCameraMatrix };
})();
