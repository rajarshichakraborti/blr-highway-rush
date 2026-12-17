'use strict';
// Run node scripts/dynamics71.cjs public from site/. Exercise production
// setup and control paths at display cadences including low-end phones.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=process.argv[2]||'public';
const src=['data','tuning','drive','damage','handling','simulation','rushRide'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const {cars,driveModes,prefs,specs,roadSim,rushRide,handleCar,a4Ride}=Function('document',src+`
 const prefs={drive:1,rain:0,opponent:'solo'},$=()=>({});
 return {cars,driveModes,prefs,specs,roadSim,rushRide,handleCar,a4Ride}
`)({addEventListener(){}});
function make(id='a4',extra={}){
 const car=cars.find(c=>c.id===id);
 const g={car,stats:specs(car,0),route:{urban:true,length:2000},v:110,x:0,vx:0,steer:0,under:0,over:0,
   yaw:0,slip:0,time:0,dist:0,path:{curve:new Float32Array(2001)},charge:.19,...extra};
 roadSim.setup(g);rushRide.setup(g);
 return g
}
function run(hz,time,fn){for(let i=0;i<Math.round(hz*time);i++)fn(1/hz)}
function turn(g,hz,time,axis,gas=true){
 run(hz,time,dt=>{
   const speed=g.v;
   handleCar(g,dt,driveModes[prefs.drive],speed/g.stats.top,axis,gas);
   g.v=speed;g.time+=dt
 })
}
function near(a,b,tolerance=.00001){assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b)}
for(const hz of [30,60,120]){
 const right=make(),left=make(),stock=make('a4',{ranked:true}),assisted=make('a4',{assist:true});
 for(const g of [right,left,stock,assisted])turn(g,hz,1,g===left?-1:1);
 const w=right.chassis.wheelLoads;
 near(w.fl+w.fr+w.rl+w.rr,1);near(w.fl,left.chassis.wheelLoads.fr);
 near(right.vx,-left.vx);
 assert.ok(w.fl>w.fr&&w.rl>w.rr&&w.fr>0&&w.rr>0);
 assert.ok(w.frontGrip<.97&&w.frontGrip<assisted.chassis.wheelLoads.frontGrip);
 assert.equal(stock.chassis.wheelLoads,undefined);
 assert.ok(right.under>stock.under||right.over>stock.over||right.vx<stock.vx);
 right.longG=-.6;turn(right,hz,1,0);
 near(w.fl,w.fr,.0001);near(w.frontGrip,1);assert.ok(w.fl+w.fr>right.chassis.front);
 right.longG=.5;turn(right,hz,.5,-1);
 assert.ok(w.fl<w.fr&&w.fl+w.fr<right.chassis.front);
}
console.log('V71 OK - four tyre loads, opposite lock, assist and ranked isolation');
