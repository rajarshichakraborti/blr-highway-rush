// Daily challenge. Generic solo driver via key events and actual animation loop.
// DAYS and OPTIONS accept JSON arrays of daily settings and profiles respectively.
const harness=require('node:fs').readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0].replace('2026,11,15,0,5,0,0','2026,11,15,0,0,0,0');
const {createBrowser,assert}=new Function('require',harness+';return {createBrowser,assert}')(require);

const days=process.env.DAYS?JSON.parse(process.env.DAYS):[
 // route, from, to, car, map, hour, rain
 ['hosur',7,10,0,4,10,0],
 ['airport',9,14,7,6,6,0],
 ['double',0,3,1,2,18,1],
 ['satellite',3,6,9,7,15,0],
 ['cooke',0,3,6,0,20,0],
 ['east',3,9,8,5,17,1],
 ['fly',3,6,2,3,23,0],
];
const debug=!!process.env.DEBUG;
function drive([job,from,to,car,map,hour,rain],pace,boost,reaction){
 const b=createBrowser(new Map(),10), a=b.a;
 const route=a.routes.findIndex(x=>x.id===job);
 Object.assign(a.prefs,{hour,rain,opponent:'solo',section:{route,from,to}});
 a.setup(car,route,map,1,'normal',false,0);
 b.startLine();
 const g=a.state;
 assert.equal(g.route.id,job);assert.equal(g.dist,0);assert.equal(g.time,0);assert.equal(g.v,0);
 assert.equal(g.route.from,from);assert.equal(g.route.to,to);assert.equal(g.stats.map.i,map);
 assert.equal(a.gameHour(),hour);assert.equal(a.prefs.density,'normal');assert.ok(!g.mission&&!g.rival);
 let lane=g.x,press=new Set(),contacts=0,lights=0,cp=0,stopped=0,braking=0,swaps=0;
 function control(k,bool){
   if(press.has(k)===!!bool)return;
   if(bool)press.add(k);else press.delete(k);
   b.key(k,!!bool);
 }
 function log(label){
  if(debug)console.log(label,job,[g.time,g.dist,g.x,g.vx,g.v,g.slip].map(q=>+q.toFixed(2)),lane,[...press],g.traffic.filter(t=>Math.abs(t.z-g.dist)<20).map(t=>[t.type,t.x.toFixed(2),Math.round(t.z-g.dist)]))
 }
 for(let n=0;n*reaction<310000&&a.mode==='drive';n++){
   const next=g.traffic.find(t=>t.z-g.dist>-3&&t.z-g.dist<90);
   if(next&&(g.route.lanes===3?Math.abs(lane)===Math.abs(next.x):Math.abs(next.x-lane)<1.8)){
    lane=g.route.lanes===3?(Math.abs(next.x)>1.8?0:3.65):next.x<0?1.825:-1.825;swaps++;log('swap')
   }
   const bend=a.cornerAhead(g,g.dist,g.v);
   let cap=Math.min(pace,bend.best*Number(process.env.CORNER||1.03));
   if(next&&Math.abs(g.x-next.x)<2.1){
     const gap=Math.max(0,next.z-g.dist-6),need=.15+Math.max(0,2.2-Math.abs(g.x-next.x))*.48;
     cap=Math.min(cap,Math.max(24,(gap/need+next.speed)*3.6))
   }
   const light=a.signalState(g,g.checkpoint+1);
   const brake=52*g.car.grip*(rain?.78:1);
   const targetAt=(distance,v)=>Math.sqrt(v*v+2*brake*3.6*Math.max(0,distance-g.v/3.6*reaction*.0012));
   
   if(light&&light.z-g.dist<=235){
     const gap=light.z-g.dist, time=gap*3.6/Math.max(5,g.v);
     const wait=light.color==='red'?light.timeLeft:light.color==='amber'&&time>light.timeLeft-.15?100:0;
     if(wait>0){
       const maxCross=gap*3.6/(wait+.1);
       cap=Math.min(cap, Math.max(maxCross,targetAt(gap-4,0)));
     }
   }
   const loose=!!process.env.LOOSE,band=loose?.23:.24;
   const predicted=loose?g.x+g.vx*.235+g.steer*.19:g.x+g.vx*(.218+reaction*.0005)+g.steer*.25+g.yaw*1.65;
   const target=loose?lane:g.route.lanes===3?lane*.85:Math.sign(lane)*Number(process.env.TARGET||1.36);
   control('KeyA',predicted>target+band);control('KeyD',predicted<target-band);
   const slow=g.v>cap+1.5;
   control('KeyS',slow);control('KeyW',g.v<cap-.6||!n);
   control('Space',boost&&g.v<cap-12&&!g.empty&&Math.abs(g.x-lane)<1&&(g.boost||g.charge>.24));
   if(g.v<4)stopped+=reaction/1000;if(slow)braking+=reaction/1000;
   b.tick(reaction);
   if(g.hits!==contacts){contacts=g.hits;log('hit')}
   if(g.reds!==lights){lights=g.reds;log('red')}
   if(g.checkpoint!==cp){cp=g.checkpoint;log('pass')}
 }
 assert.equal(a.mode,'done');assert.equal(g.dist,g.route.length);
 // Regular solo finish already includes the +5 s per red light.
 const clock=g.time+3*g.hits;
 return {job,from,to,car,map,hour,rain,meters:g.route.length,pace,boost,reaction,clock:+clock.toFixed(1),raw:+(g.time-g.reds*5).toFixed(1),hits:g.hits,reds:g.reds,passes:g.passes}
}
const profiles=process.env.OPTIONS?JSON.parse(process.env.OPTIONS):[[190,true,80],[165,true,120],[150,false,150],[205,true,100]];
for(const day of days){
 const runs=profiles.map(p=>drive(day,...p));
 const r=runs[0];console.log(day.join(' '),r.meters,'m',runs.map(q=>q.clock+' ('+q.hits+'h '+q.reds+'r)').join(', '));
}
