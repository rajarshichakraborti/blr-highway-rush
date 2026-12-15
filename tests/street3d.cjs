// Run node tests/street3d.cjs [public directory]. No graphics bindings needed.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||'.';
const html=['game.html','../game.html','index.html'].map(n=>path.join(root,n)).find(n=>fs.existsSync(n));
const page=fs.readFileSync(html,'utf8');
const scripts=['data','bare3d','carprofile','coachwork','facades','street3d'];
const loaded=Array.from(page.matchAll(/<script src="([^"?]+)\.js(?:\?[^"]*)?"><\/script>/g),m=>m[1]);
for(const script of scripts)assert.ok(loaded.includes(script)&&loaded.indexOf(script)<loaded.indexOf('render'),script);
assert.ok(loaded.indexOf('bare3d')<loaded.indexOf('street3d'));
const source=loaded.filter(n=>scripts.includes(n)).map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')).join('\n;\n');
const finite=(...values)=>assert.ok(values.every(Number.isFinite),'bad geometry: '+values);
class Path2D{
 constructor(d){assert.doesNotMatch(d,/NaN|Infinity|undefined/)}
}
function gradient(...coords){
 finite(...coords);
 return {addColorStop(t,color){assert.ok(t>=0&&t<=1&&color)}}
}
const boards=[],contexts=[];
function canvas(width,height){
 const ctx={depth:0,faces:0,images:[],transforms:[],clips:0,
   save(){this.depth++},restore(){assert.ok(--this.depth>=0,'restore without save')},
   clip(){this.clips++},beginPath(){},closePath(){},fill(){this.faces++},stroke(){},
   moveTo:finite,lineTo:finite,ellipse:finite,arc:finite,roundRect:finite,fillRect:finite,
   translate:finite,scale:finite,rotate:finite,quadraticCurveTo:finite,bezierCurveTo:finite,
   createLinearGradient:gradient,createRadialGradient:gradient,
   fillText(label,...nums){assert.ok(label);finite(...nums)},
   transform(...m){finite(...m);this.transforms.push(m)},
   drawImage(texture,...coords){
     assert.ok(texture&&texture.width>0&&texture.height>0,'missing material');
     finite(...coords);
     if(coords.length===8){
       const [x,y,w,h,,,dw,dh]=coords;
       assert.ok(x>=-1e-5&&x+w<=texture.width+1e-5&&y>=0&&y+h<=texture.height+1e-5,'texture out of bounds');
       assert.ok(w>0&&h>0&&dw>0&&dh>0,'inverted texture');
     }
     this.images.push(texture)
   }
 };
 contexts.push(ctx);
 return ctx.canvas={width,height,getContext:()=>ctx}
}
function makeTile(w,h,paint){
 const out=canvas(w,h);paint(out.getContext(),w,h);return out
}
function paintHoarding(c,x,y,w,h,index,night){
 finite(x,y,w,h,index);assert.ok(x>=0&&y>=0&&x+w<=c.canvas.width&&y+h<=c.canvas.height);
 boards.push([index,night])
}
const {bare3D,street3D:scene,coachwork,facades,carProfile,cars,widths}=
 Function('document','Path2D','makeTile','paintHoarding',source+'\nreturn {bare3D,street3D,coachwork,facades,carProfile,cars,widths}')(
 {createElement:tag=>{assert.equal(tag,'canvas');return canvas()}},Path2D,makeTile,paintHoarding);
const {Vector,rotateXYZmatrix,multiply4x4matrix,getWorldWrtCameraMatrix}=bare3D;
const origin={x:0,y:0,z:0};
const view=getWorldWrtCameraMatrix({x:3,y:2,z:-10},origin);
const yaw=rotateXYZmatrix({...origin,y:90});
const vec=new Vector(0,0,2);
const a=vec.transformThenProject(multiply4x4matrix(view,yaw),120);
const b=vec.transform(yaw).transform(view).project(120);
assert.ok(Math.abs(a.x+12)<1e-6&&Math.abs(a.y+24)<1e-6);
assert.ok(Math.abs(a.x-b.x)<1e-6&&Math.abs(a.y-b.y)<1e-6);
assert.ok(new Vector(1,0,3).project(120).x>new Vector(1,0,9).project(120).x);
assert.equal(cars.length,15);
const traffic=['bus','truck','school','cab','van','thar','creta','auto'];
const heading=new Float32Array(600),g={path:{heading},dist:100,index:0,route:{city:'Bengaluru'},v:100};
for(const [w,h,scale] of [[390,844,1],[1366,768,1],[844,390,.65]]){
 const c=canvas(w,h).getContext(),F=Math.min(w,1.1*h);
 for(const light of ['day','dusk','night']){
   g.night=light==='night';scene.begin(w,h,F,h*.38,light==='day',0,scale);
   for(const car of cars){
     g.car=car;const id=car.sprite||car.id;
     const angles=[];
     for(const turn of [-1,0,1]){
       g.steer=turn;g.vx=turn*4;g.yaw=turn*.12;
       const before=c.faces,tx=c.transforms.length;
       c.save();scene.chase(c,g,w*.5,h*.79,w*.24,w*.19,w*.24/car.width);c.restore();
       if(turn)assert.ok(c.faces>before,'missing geometry for '+car.id);
       else assert.equal(c.faces,before,'roof protruded over straight rear view for '+car.id);
       angles.push(JSON.stringify(c.transforms.slice(tx)));
       assert.equal(c.depth,0)
     }
     assert.notEqual(angles[0],angles[2],id+' did not respond to steering');
     for(const right of [false,true]){
       const material=carProfile.side(id,g.night,right);
       assert.equal(material,carProfile.side(id,g.night,right));
       assert.ok(material.width>material.height)
     }
   }
   for(const type of traffic)for(const dir of [-1,1])for(const delhi of [false,true]){
     g.route.city=delhi?'Delhi':'Bengaluru';heading[111]=dir*.17;
     const t={z:111,type,lean:dir*.06},before=c.images.length,u=F/20,sw=widths[type]*u;
     const surface=coachwork.side(type,g.night,delhi,dir>0);
     assert.equal(surface,coachwork.side(type,g.night,delhi,dir>0));
     scene.vehicle(c,g,t,w*(.5-dir*.13),h*.64,sw,sw*.9,u);
     assert.ok(c.images.slice(before).includes(surface),'missing side '+type+' '+dir);
     assert.equal(c.depth,0)
   }
   const rival={z:111,rival:true,car:cars[0]},mark=c.faces;
   scene.vehicle(c,g,rival,w*.36,h*.67,65,53,34);assert.ok(c.faces>mark);
   const faces=c.faces,images=c.images.length;
   for(const skipped of [{...rival,ghost:true},{type:'bus',z:400},{type:'bike',z:111},{type:'thar',opposing:true,z:111}])
     scene.vehicle(c,g,skipped,w*.39,h*.5,42,35,22);
   assert.equal(c.faces,faces);assert.equal(c.images.length,images);
   for(let style=0;style<4;style++){
     for(const face of ['front','side']){
       const panel=facades.wall(style,light,face);
       assert.equal(panel,facades.wall(style,light,face));
       assert.ok(panel.width>0&&panel.height>0)
     }
     for(const dir of [-1,1]){
       const o={z:120+style*30,x:dir*24,w:21},p={u:F/65};
       heading[o.z]=dir*.09;
       const count=c.images.length;
       scene.office(c,g,o,p,w*(.5+dir*.28),h*.53,style);
       assert.ok(c.images.length>count,'missing office wall');
       const front=facades.wall(style,light,'front'),posts=c.images.length;
       scene.office(c,g,{...o,banner:true,art:front},p,w*(.5+dir*.28),h*.53,-1);
       assert.ok(c.images.length>posts,'missing 3D post building');
       assert.equal(c.depth,0)
     }
   }
   // Buildings can straddle the camera plane or pass outside the viewport.
   const block={x:22,w:23,z:103},ix=c.images.length;
   scene.office(c,g,block,{u:F/70},w*8,h*.6,2);assert.equal(c.images.length,ix);
   scene.office(c,g,block,{u:F/8},w*.85,h*.76,2);
   assert.ok(c.clips>0)
 }
}
for(const context of contexts)assert.equal(context.depth,0,'unbalanced drawing context');
assert.ok(boards.some(([,night])=>night)&&boards.some(([,night])=>!night),'missing billboard art');
console.log('PASS 3D projection, 15 cars, side materials for 8 traffic types, rivals, culling and lit offices in 3 viewport shapes');
