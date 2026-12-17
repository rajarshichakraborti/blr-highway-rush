'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const r=Function('clamp',fs.readFileSync('public/roam58.js','utf8')+';return roam58')((x,a,b)=>Math.max(a,Math.min(x,b)));
for(let i=0;i<3;i++){
 const s=r.create(i);
 assert.equal(s.nodes.length,28);
 assert.equal(s.stops.length,9);
 assert.equal(s.roads.length,45);
 for(const node of s.nodes){
   assert.ok(node.edges.length>=2);s.x=node.x;s.z=node.z;
   for(let j=0;j<9;j++){
    s.goal=j;const p=r.guide(s);
    assert.equal(p.at(-1),s.stops[j]);assert.ok(p.length<17);
    for(let k=0;k<p.length-1;k++)for(let q=0;q<=12;q++){
      const a=p[k],b=p[k+1],t=q/12;
      assert.ok(r.onRoad(s,a.x+t*(b.x-a.x),a.z+t*(b.z-a.z)),JSON.stringify([i,node.x,node.z,j,k,q]))
    }
   }
 }
 Object.assign(s,{x:0,z:7,a:0});
 for(let j=0;j<110;j++)assert.ok(r.advance(s,36,.75,.01));
 assert.ok(s.a>1.1&&s.x>6,'steer through cross street');
 const x=s.x;s.reverse=true;
 for(let j=0;j<30;j++)r.advance(s,10,0,.01);
 assert.ok(s.x<x);
 assert.equal(r.onRoad(s,58,40),false);
 assert.equal(r.onRoad(s,58,s.cut),true);
 assert.equal(r.onRoad(s,700,0),false)
}
console.log('PASS 756 routes to marked bays, 3 street graphs, steering, boundaries, reverse and alleys')
