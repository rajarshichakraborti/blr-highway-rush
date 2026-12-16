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
