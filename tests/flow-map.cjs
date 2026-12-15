'use strict';
// CPU canvas recorder. Run node tests/flow-map.cjs [public directory].
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.argv[2]||path.resolve('.');
const source=['data','routes','conditions','maps'].map(n=>fs.readFileSync(path.join(base,n+'.js'),'utf8')).join('\n;\n');
const shapes=[],labels=[],positions=[];
function canvas(clientWidth,clientHeight){
 let points=[],depth=0;
 const ctx={
  save(){depth++},restore(){assert.ok(depth>0);depth--},
  resetTransform(){},scale(){},rotate(){},translate(x,y){positions.push([x,y])},
  createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return this.createLinearGradient()},
  fillRect(){},drawImage(){},setLineDash(){},closePath(){},rect(){},clip(){},
  fillText(s){labels.push(s)},beginPath(){points=[]},
  moveTo(...p){points.push(p)},lineTo(...p){points.push(p)},
  roundRect(...p){points.push(p)},arc(...p){points.push(p)},
  stroke(){shapes.push({ink:this.strokeStyle,points})},fill(){shapes.push({ink:this.fillStyle,points})}
 };
 return {dataset:{},getContext:()=>ctx,clientHeight,clientWidth,get depth(){return depth}};
}
const window={devicePixelRatio:3},document={addEventListener(){},createElement:()=>canvas(120,120)};
const {routes,runRoute,sectors}=new Function('window','document',source+';return {routes,runRoute,sectors}')(window,document);
const drawn=ink=>shapes.filter(s=>s.ink===ink).map(s=>s.points);
function reset(){shapes.length=labels.length=positions.length=0}
for(const [w,h,lanes] of [[40,65,2],[80,125,3],[110,200,3]]){
 const c=canvas(w,h);
 const g={dist:100,x:0,time:0,route:{lanes,length:500},lights:[null,{z:215,seed:0,period:10,red:4,amber:1}],
  holes:[{x:1.825,z:118}],works:[{start:184,end:245}],
  traffic:[{type:'cab',speed:10,z:135,x:1.825},{type:'swiggy',speed:10,z:185,x:-1.825},
    {type:'bus',speed:0,z:200,x:-1.825},{type:'cab',speed:9,z:99,x:0},{type:'cab',speed:9,z:251,x:0}],
  streetUsers:[{type:'person',z:150,x:0},{type:'ebike',z:160,x:-1},{type:'thar',z:240,x:1}],
  rival:{x:0,z:170}};
 const draw=()=>{reset();window.drawTraffic(c,g);assert.equal(c.depth,0)};
 draw();assert.deepEqual(labels,['150 m']);assert.equal(c.width,2*w);assert.equal(c.height,2*h);
 const moving=drawn('#ffbf48');assert.equal(moving.length,2);
 assert.ok(moving[0][0][0]>w/2&&moving[1][0][0]<w/2&&moving[0][0][1]>moving[1][0][1]);
 assert.equal(drawn('#52e8ff').length,1);
 assert.equal(drawn('#ff5463').length,7); // bus, crossing, e-bike, SUV, bar, two lamps
 assert.equal(drawn('#ffafdd').length,1);assert.ok(drawn('#ffa4539e').length);
 assert.equal(positions[0][0],w/2);assert.ok(positions[0][1]>h*.8);
 g.time=5;g.dist+=10;g.x=-1;g.traffic[1].x=1;g.rival.finishTime=1;draw();
 assert.equal(drawn('#4ef7ae').length,3);assert.equal(drawn('#52e8ff').length,0);
 assert.equal(drawn('#ff5463').length,4);assert.ok(positions[0][0]<w/2);
 assert.ok(drawn('#ffbf48')[1][0][0]>w/2&&drawn('#ffbf48')[1][0][1]>moving[1][0][1]);
 g.time=9.5;g.route.length=230;draw();assert.equal(drawn('#ffbf48').length,5);
 assert.equal(drawn('#ff5463').length,3); // clipped after finish
 g.dist=228;draw();assert.equal(drawn('#ffbf48').length,0);assert.equal(drawn('#ffafdd').length,0);
}
window.drawTraffic(canvas(0,0),{route:{}});window.drawTraffic(null,null);
const i=routes.find(r=>r.id==='concept').i,j=sectors.strr.length-1;
for(const [from,to] of [[0,j],[j,j+4],[j-3,j+5],[j+1,j+3],[0,routes[i].points.length-1]]){
 for(const rev of [false,true]){
   reset();const r=runRoute(i,false,{from,to,route:i},rev);
   window.drawRouteMap(canvas(110,85),r,0,true);
   const line=drawn('#c1ff29')[0],dash=drawn('#192d24');
   const n=8*(to-Math.max(j,from));
   assert.deepEqual(dash,n?[rev?line.slice(0,n+1):line.slice(-n-1)]:[]);
 }
}
console.log('PASS lane view at three sizes, traffic, hazards, signals and 10 STRR map directions');
