// node tests/pavement.cjs [public directory]
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['data','cinema','render'].map(n=>fs.readFileSync(path.join(process.argv[2]||'.',n+'.js'),'utf8')).join('\n;\n');
let allocated=0;
const canvas=()=>({getContext(){return {
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(image){this.image=image},
  fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}
}}});
const doc={querySelector:canvas,createElement(){allocated++;return canvas()}};
const env=new Function('document','prefs',src+`
  exposure={red:'red'};glow='glow';
  return {cinema,trafficLamps}
`)(doc,{rain:0});
let calls=[],frames=0;
const c={globalAlpha:1,drawImage(im,...a){
 assert.ok(a.every(Number.isFinite));
 if(a.length===8){
  const [x,y,w,h,dx,dy,dw,dh]=a;
  assert.ok(w>0&&h>0&&dw>0&&dh>0);
  assert.ok(x>=-1e-7&&y>=-1e-7&&x+w<=im.width+1e-7&&y+h<=im.height+1e-7);
 }
 calls.push([im,...a]);
},save(){},restore(){this.globalAlpha=1}};
for(const lanes of [2,3,4]){
 for(const [w,h] of [[390,844],[844,390],[1520,890]]){
  for(const cockpit of [false,true]){
   for(const night of [false,true]){
    const camera=cockpit?1.48:3.43,back=cockpit?1.45:8;
    for(const dist of [0,.15,2.11,31.93,32,63.24,199.4,13589.67]){
     const g={route:{lanes},x:.1,yaw:.045,night,dist,v:120,half:1.825*lanes+.49};
     const F=Math.min(w,h)*.94;
     function project(z){
      const u=F/(back+z-dist);
      return {u,z,y:.38*h+camera*u,x:w*.5-u*g.x}
     }
     function frame(){
      calls=[];
      let a=project(dist-.76*back);
      for(let z=2*(1+Math.floor(a.z/2));z<dist+60;z+=z-dist>42?4:2){
       const b=project(z);
       env.cinema.pavement(c,g,a,b,w,h,.1,.02,.95);a=b
      }
      assert.equal(c.globalAlpha,1);
      assert.ok(calls.some(([im])=>im.width===512));
      assert.equal(calls.some(([im])=>im.width===192),night);
      assert.ok(calls.length<225);
      // Flat road projections must tile each scanline exactly once per pass.
      // A partial row or overlap will leave a visible stripe in the beam.
      for(const width of [512,192]){
       let bottom;
       for(const [im,,,,,,y,,height] of calls.filter(a=>a[0].width===width).sort((a,b)=>a[6]-b[6])){
        assert.ok(Number.isInteger(y)&&Number.isInteger(height));
        if(bottom!==undefined)assert.equal(bottom,y,'gap or overdraw along a station boundary');
        bottom=y+height
       }
      }
      return calls
     }
     const trace=frame(),n=allocated;
     assert.deepEqual(frame(),trace,'pause must not move surface or beams');
     assert.equal(allocated,n,'per-frame offscreen allocation');
     frames++;
    }
   }
  }
 }
}
assert.equal(allocated,4,'one asphalt tile per lane setup, one beam tile');
for(const type of ['bus','truck','cab','van','school','bike','thar','creta','auto','blinkit']){
 const g={dist:0,night:false,time:0},o={type,z:14,v:8};
 function lamps(t,v){calls=[];g.time=t;o.v=v;env.trafficLamps(c,g,o,40,60,70);return calls.length}
 assert.equal(lamps(0,8),0);
 assert.ok(lamps(.1,7)>0);assert.ok(lamps(.3,7)>0);
 assert.equal(lamps(.6,8),0);assert.ok(lamps(1,0)>0);
 g.night=true;assert.ok(lamps(2,8)>0);
}
console.log('PASS',frames,'pavement projections, stationary redraws, bounded caches and ten traffic brake-light profiles');
