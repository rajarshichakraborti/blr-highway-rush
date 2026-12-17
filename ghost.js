'use strict';
// A replay is a visual reference. It carries no driver identity or account data.
// The checksum detects broken links. Scores in a shared link are untrusted.
const ghostTape=(()=>{
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const period=400, limit=20*60*1000, maxLength=18+4*Math.ceil(limit/period);
  const recordings=new WeakMap();

  function word(n){
    return alphabet[(n>>>18)&63]+alphabet[(n>>>12)&63]+alphabet[(n>>>6)&63]+alphabet[n&63]
  }
  function read(s,i){
    let n=0;
    for(let j=i;j<i+4;j++)n=(n<<6)|alphabet.indexOf(s[j]);
    return n
  }
  function checksum(s){
    // CRC-24 over the URL-safe ASCII payload.
    let crc=0xb704ce;
    for(let i=0;i<s.length;i++){
      crc^=s.charCodeAt(i)<<16;
      for(let j=0;j<8;j++)crc=(crc<<1)^((crc&0x800000)?0x1864cfb:0)
    }
    return word(crc)
  }
  // A 24-bit sample holds 9 bits of distance delta (0.1 m), 7 bits of
  // signed lateral position (0.08 m) and 8 bits of speed (1.5 km/h).
  function sample(z,x,v){
    return {d:Math.round(z*10),lane:Math.round(x*12.5)+64,speed:Math.round(v/1.5)}
  }
  function record(g){
    if(!g)return;
    const ms=g.time*1000,z=g.dist,x=g.x,v=g.v;
    let r=recordings.get(g);
    if(!Number.isFinite(ms)||ms<0||ms>limit||!Number.isFinite(z)||z<0||z>400000||
       !Number.isFinite(x)||Math.abs(x)>(g.multi||g.daily?.crew?8:5)||!Number.isFinite(v)||v<0||v>382.5){
      recordings.delete(g);return
    }
    if(ms===0){
      if(z===0)recordings.set(g,{ms,z,x,v,frames:[sample(z,x,v)]});
      else recordings.delete(g);
      return
    }
    if(!r)return;
    if(ms<r.ms||z<r.z-1e-6){recordings.delete(g);return}
    // Sample at exact, regular instants even on variable-rate mobile frames.
    if(ms>r.ms){
      for(let t=r.frames.length*period;t<=ms;t+=period){
        const a=(t-r.ms)/(ms-r.ms);
        r.frames.push(sample(r.z+(z-r.z)*a,r.x+(x-r.x)*a,r.v+(v-r.v)*a))
      }
    }
    r.ms=ms;r.z=z;r.x=x;r.v=v
  }
  function validScore(ms,hits,reds){
    return ms>0&&ms<=limit&&Number.isInteger(hits)&&hits>=0&&hits<=Math.ceil(ms/400)&&
           Number.isInteger(reds)&&reds>=0&&reds<=255
  }
  function encode(g){
    const r=recordings.get(g);
    if(!r)return '';
    const ms=Math.round(r.ms),hits=g.hits??0,reds=g.reds??0;
    if(!validScore(ms,hits,reds)||r.z<.1||
       (g.route?.length!=null&&Math.abs(r.z-g.route.length)>.001))return '';
    const end=sample(r.z,r.x,r.v),last=Math.ceil(ms/period);
    let body='G1'+word(ms)+word((hits<<12)|reds),prev=0;
    for(let i=0;i<=last;i++){
      const f=i===last?end:r.frames[i];
      // The last sample may be a fraction of a frame after the previous one.
      // Reserve the finish coordinate for that final sample only.
      const d=i===last?end.d:Math.min(f.d,end.d-1);
      const delta=d-prev;
      if(delta<0||delta>511)return '';
      body+=word((delta<<15)|(f.lane<<8)|f.speed);
      prev=d
    }
    return body+checksum(body)
  }
  function decode(s,routeLength){
    if(typeof s!=='string'||s.length<22||s.length>maxLength||!s.startsWith('G1')||
       !Number.isFinite(routeLength)||routeLength<.1||routeLength>400000||
       /[^A-Za-z0-9_-]/.test(s))return null;
    const ms=read(s,2),score=read(s,6),hits=score>>>12,reds=score&4095;
    const last=Math.ceil(ms/period),end=Math.round(routeLength*10);
    if(!validScore(ms,hits,reds)||s.length!==18+4*last||
       checksum(s.slice(0,-4))!==s.slice(-4))return null;
    const frames=[];
    let d=0;
    for(let i=0;i<=last;i++){
      const bits=read(s,10+i*4),dz=bits>>>15;
      const x=(((bits>>>8)&127)-64)/12.5,v=(bits&255)*1.5;
      const t=i===last?ms:i*period,dt=i?t-(i-1)*period:0;
      d+=dz;
      // Allow one quantization step at either end of the last short frame.
      if((!i&&d!==0)||Math.abs(x)>5.04||dz>dt*1.07+2||
         (i&&Math.abs(x-frames[i-1].x)>dt*.011+.12)||
         (i===last?d!==end:d>=end))return null;
      frames.push({t:t/1000,z:i===last?routeLength:d/10,x,v})
    }
    return {time:ms/1000,hits,reds,total:ms/1000+hits*3+reds*5,frames}
  }
  // G2 is a compact driving-line challenge. Keep under 1,250 characters,
  // including long courses. No identity, plate, room or credential fields.
  // 12 bits of decimetres, 6 bits of lane position and 6 bits of speed.
  function encodeCrew(g,d){
    const r=recordings.get(g);if(!r||Math.abs(r.z-g.route.length)>.001)return '';
    const ms=Math.round(r.ms),hits=g.hits||0,reds=g.reds||0;
    if(!validScore(ms,hits,reds))return '';
    const stride=Math.ceil(ms/(period*300)),last=Math.ceil(ms/(period*stride));
    let body='G2'+word(ms)+word((hits<<12)|reds)+word((d.track<<16)|(d.car<<8)|(d.hour<<2)|(+!!d.rain<<1)|+!!d.reverse);
    let before=0;
    for(let i=0;i<=last;i++){
      const f=i===last?sample(r.z,r.x,r.v):r.frames[i*stride];
      if(!f)return '';
      const next=i===last?f.d:Math.min(f.d,Math.round(r.z*10)-1);
      const delta=next-before;
      if(delta<0||delta>4095)return '';
      const lane=Math.min(63,Math.max(0,Math.round((f.lane-64)*.32)+32));
      body+=word((delta<<12)|(lane<<6)|Math.min(63,Math.round(f.speed/4)));
      before=next
    }
    return body+checksum(body)
  }
  function decodeCrew(code){
    if(typeof code!=='string'||code.length<26||code.length>1222||!/^G2[A-Za-z0-9_-]+$/.test(code)||
       checksum(code.slice(0,-4))!==code.slice(-4))return null;
    const ms=read(code,2),score=read(code,6),hits=score>>>12,reds=score&4095;
    const meta=read(code,10),track=meta>>>16,car=meta>>>8&255,hour=meta>>>2&63;
    const rain=!!(meta&2),reverse=!!(meta&1);
    if(!validScore(ms,hits,reds)||!routes[track]||!cars[car]||hour>23)return null;
    const spacing=period*Math.ceil(ms/(period*300)),last=Math.ceil(ms/spacing);
    if(code.length!==22+4*last)return null;
    const route=runRoute(track,false,null,reverse),frames=[];
    let z=0;
    for(let i=0;i<=last;i++){
      const w=read(code,14+i*4),delta=w>>>12,x=((w>>>6&63)-32)*.25,v=(w&63)*6;
      const t=i===last?ms:i*spacing;
      const elapsed=i?t-(i-1)*spacing:0;
      z+=delta;
      if((!i&&z!==0)||delta>elapsed*1.07+2||(i===last?z!==route.length*10:z>=route.length*10))return null;
      frames.push({t:t/1000,z:z/10,x,v})
    }
    const tape={period:spacing,time:ms/1000,hits,reds,total:ms/1000+hits*3+reds*5,frames};
    return {track,car,hour,rain,reverse,route,tape}
  }
  function pose(tape,time){
    if(!tape?.frames?.length||!Number.isFinite(time))return null;
    const frames=tape.frames,t=Math.min(tape.time,Math.max(0,time));
    const i=Math.min(frames.length-2,Math.floor(t*1000/(tape.period||period)));
    const a=frames[i],b=frames[i+1];
    if(!a||!b)return null;
    const f=(t-a.t)/(b.t-a.t);
    return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,v:a.v+(b.v-a.v)*f}
  }
  function step(g){
    const o=g?.rival,tape=g?.tape;
    if(!o||!tape||!Number.isFinite(g.time))return;
    const done=g.time+1e-9>=tape.time;
    const p=pose(tape,done?tape.time:g.time);
    if(!p)return;
    o.x=p.x;o.z=p.z;o.v=done?0:p.v;o.finishTime=done?tape.time:0
  }
  return {record,encode,decode,pose,step,encodeCrew,decodeCrew}
})();
