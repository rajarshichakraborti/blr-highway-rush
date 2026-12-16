// Steering response on a straight road and a fixed-radius bend.
// At steady speed hold a fixed thumb offset and time the first crossing of
// an adjacent lane's centre. This does not measure time to settle in the lane.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
function load(dir){
 const source=n=>fs.readFileSync(path.join(dir,n+'.js'),'utf8');
 const game=source('game'),stick=game.slice(game.indexOf("const pad=$('#steering')"),game.indexOf('function highlight()'));
 const handlers={},pad={style:{},setAttribute(){},classList:{toggle(){}},addEventListener(k,fn){handlers[k]=fn},
     getBoundingClientRect(){return {left:0,width:120}},setPointerCapture(){}};
 const src=['data','tuning','drive','handling'].map(source).join('\n;\n');
 const api=Function('$','window',`'use strict';
   const document=window,panel='',values=new Map();
   const storage={get:(k,f)=>values.get(k)??f,set:(k,v)=>values.set(k,v)};
   ${game.slice(game.indexOf('let steeringFeel='),game.indexOf("if(!['classic','responsive','quick'].includes(steeringFeel)")).trim()}
   let mode='drive',g;
   const modal={open:false}, held=()=>false,prefs={drive:1,rain:false};
   ${src}
   ${stick}
   return {prefs,cars,steeringInput,changePref,values,feel:()=>steeringFeel,release:dropStick,setup(car,speed,curve){
    g={car,stats:specs(car,0),route:{urban:true,lanes:3},v:speed,x:0,vx:0,steer:0,under:0,over:0,
       yaw:0,slip:0,time:0,dist:0,path:{curve:[curve]}};
    return g
   },step(){
     g.time+=.01;
     handleCar(g,.01,driveModes[prefs.drive],g.v/g.stats.top,steeringInput(),true);
   }}
 `)(()=>pad,{addEventListener(){}});
 api.move=(dx,start=false)=>handlers[start?'pointerdown':'pointermove']({pointerId:1,clientX:60+dx,pointerType:'touch',preventDefault(){}});
 return api
}
function trial(api,speed,{dx=19.8,car=api.cars[0],drive=1,curve=0,rain=false}={}){
 const g=api.setup(car,speed,curve);Object.assign(api.prefs,{drive,rain});api.move(dx,true);
 let crossed=0,mid=0,peak=0;
 for(let i=1;i<=500;i++){
   api.step();
   if(i===50)mid=g.x;
   peak=Math.max(peak,g.slip);
   if(curve&&i>=100)break;
   if(!curve&&Math.abs(g.x)>=3.65){crossed=i/100;break}
   g.v=speed;
 }
 const result={crossed,mid,peak,axis:api.steeringInput(),x:g.x};
 api.release();assert.equal(api.steeringInput(),0);return result
}
const api=load(process.argv[2]||'.');
// The current thumb radius is 35% of 120 px. Pin both the original 19.8 px
// drag and true half travel to catch input and lateral response regressions.
const radius=120*.35;
const previous=[[50,2.95,2.76],[80,2.50,2.35],[120,2.13,2.01]];
const feels=['classic','responsive','quick'];
const choose=feel=>{
 api.changePref('steeringFeel',feel);
 assert.equal(api.feel(),feel);
 assert.equal(api.values.get('steeringFeel'),feel)
};
assert.equal(api.feel(),'responsive');
api.changePref('steeringFeel','bogus');
assert.equal(api.feel(),'responsive');

for(const [v,before,half] of previous){
 const sample=feels.map(f=>{choose(f);return trial(api,v)});
 const [classic,normal,quick]=sample;
 const {crossed,peak,axis}=normal;
 assert.equal(classic.crossed,before);
 choose('classic');
 assert.equal(trial(api,v,{dx:radius/2}).crossed,half);
 assert.ok(trial(api,v,{dx:40}).axis<1,'Full lock before the edge');
 assert.ok(quick.crossed<crossed&&quick.crossed>0);
 assert.ok(quick.mid>normal.mid&&normal.mid>classic.mid);

 assert.ok(crossed>0&&crossed<before,'Responsive steering regressed at '+v+' km/h');
 assert.ok(axis>0&&axis<1&&peak<.1);
 console.log(v+' km/h, 3.65 m at 19.8 px on a 120 px stick, Classic/Responsive/Quick',sample.map(s=>s.crossed+'s').join(' / '));
}
for(const car of api.cars)for(const drive of [0,1,2])for(const feel of feels){
 choose(feel);
 const a=trial(api,80,{car,drive,dx:19.8}),b=trial(api,80,{car,drive,dx:-19.8});
 const lock=trial(api,80,{car,drive,dx:radius});
 assert.ok(a.crossed&&a.crossed===b.crossed&&Math.abs(a.x+b.x)<1e-6);
 assert.ok(lock.crossed>0&&lock.crossed<a.crossed&&lock.axis===1);
 const g=api.setup(car,80,0);
 api.move(.6,true);
 for(let n=0;n<30;n++)api.step();
 assert.equal(g.x,0,'Touch jitter should not move '+car.id);
 api.move(19.8);
 for(let n=0;n<32;n++)api.step();
 assert.ok(g.vx>0&&g.steer>0);
 api.move(-19.8);
 for(let n=0;n<75;n++)api.step();
 assert.ok(g.vx<0&&g.steer<0,'Reversal did not take effect for '+car.id);
 api.release();
 for(let n=0;n<175;n++)api.step();
 assert.ok(Math.abs(g.vx)<.02&&Math.abs(g.steer)<.001,'Steering did not settle for '+car.id);
}
const bend=rain=>trial(api,220,{dx:radius,curve:1/180,rain});
const dry=bend(false),wet=bend(true);
const highway=trial(api,220);
for(const feel of feels){
 choose(feel);
 assert.deepEqual(trial(api,220),highway);
 assert.deepEqual(bend(false),dry);
 assert.deepEqual(bend(true),wet)
}

assert.ok(dry.peak>.8&&dry.x< -3,'Full lock cannot save this 220 km/h bend');
assert.ok(wet.x<dry.x,'Rain should reduce grip further');
console.log('PASS 15 cars × 3 profiles × 3 steering settings, both directions, precision, reversal, release, 220 km/h bend and rain');
