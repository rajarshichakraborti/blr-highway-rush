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
