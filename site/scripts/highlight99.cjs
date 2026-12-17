'use strict';
// Real route, car, score and trace codecs. Simulated Web Share / clipboard.
// REALCANVAS=1 additionally rasterises the poster using the shipped WebP art.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../public');
const read=name=>fs.readFileSync(path.join(dir,name+'.js'),'utf8');
const loc=new URL('https://rush.example/play/?token=PRIVATE#invite=PRIVATE');
const api=Function('location',['data','routes','ghost','daily','city-cup','arcade'].map(read).join('\n;\n')+
 ';return {cars,routes,runRoute,ghostTape,commute,cityCup,gateRush,raceTime}')(loc);
const {cars,routes,runRoute,ghostTape,commute,cityCup,gateRush,raceTime}=api;
let sent=[],copied=[],requests=[],download=0,invitation;
const nav={clipboard:{writeText:async value=>copied.push(value)},canShare:()=>true,share:async d=>sent.push(d)};
const img=class{set src(s){requests.push(s);this.onerror()}};
const el={};
const gradient=()=>({addColorStop(){}});
const labels=[];
const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{})});
el.canvas={getContext:()=>ctx,setAttribute(){},toBlob:fn=>fn(new Blob(['png']))};
const box={isConnected:true,querySelector:k=>el[k]??(el[k]={parentElement:{}})};
const doc={createElement:()=>({click:()=>download++})};
const setupUrl=()=>loc.origin+'/#route=nice&opponent=club&hour=7&name=PRIVATE&invite=PRIVATE';
const src=read('highlight99').replace('return {mount}','return {summary,challenge,eligible,paint,prepare}');
const {summary,challenge,eligible,paint,prepare}=Function('location','navigator','Image','document','cars','ghostTape','commute','gateRush','raceTime','setupUrl','setTimeout',src+';return highlight99')(
 loc,nav,img,doc,cars,ghostTape,{invite:()=>invitation},gateRush,raceTime,setupUrl,fn=>fn());
function sample(d){
 const r={daily:d,car:cars[d.car],route:d.route,time:0,dist:0,passes:4,hits:1,reds:1,peak:148,x:.3,v:90,name:'PRIVATE'};
 ghostTape.record(r);
 r.time=r.route.length/25;r.dist=r.route.length;ghostTape.record(r);
 return r
}
async function main(){
 const run=sample(commute.calendar('2026-12-15'));
 const trace=ghostTape.encode(run),cs=Math.round((run.time+8)*100);
 assert(trace&&ghostTape.decode(trace,run.route.length));
 invitation=loc.origin+'/play/?daily='+run.daily.key+'&beat='+cs+'#ghost='+trace;
 const card=summary(run),links=challenge(run,card);
 assert.equal(card.cs,cs);assert.equal(links.ghost,invitation);
 assert.equal(links.link,invitation.split('#')[0]);
 assert(eligible(run,'result'));assert(!eligible(run,'daily'));
 assert(!eligible({...run,multi:true},'result'));assert(!eligible({...run,dist:0},'result'));
 assert(!eligible({...run,roam:{}},'result'));
 assert.equal(requests.length,0);
 await prepare(box,run);
 assert.equal(sent.length+copied.length+download,0);
 assert.equal(el.canvas.width,1080);assert.equal(el.canvas.height,1350);
 for(const label of [card.clock,card.name,run.route.name,run.route.stops[0],run.route.stops.at(-1)])assert(labels.includes(label));
 assert(!labels.join(' ').includes('PRIVATE'));
 await el['.share99'].onclick();assert.equal(sent[0].url,links.link);
 assert.equal(sent[0].files[0].type,'image/png');
 el.input.checked=true;el.input.onchange();await el['.copy99'].onclick();
 assert.equal(copied[0],links.ghost);
 el.input.checked=false;el.input.onchange();await el['.copy99'].onclick();
 assert.equal(copied[1],links.link);
 nav.share=async()=>{throw Object.assign(Error(),{name:'AbortError'})};
 await el['.share99'].onclick();assert.equal(download,0);assert.equal(copied.length,2);
 el['.save99'].onclick();assert.equal(download,1);
 const own={...run,daily:null,route:runRoute(routes.findIndex(r=>r.id==='kol-saltlake'),false,null,true)};
 const ordinary=summary(own),setup=challenge(own,ordinary);
 assert.equal(ordinary.clock,raceTime(own.time));
 assert(setup.link.includes('reverse=1')&&setup.link.includes('kol-saltlake')&&!setup.link.includes('PRIVATE'));
 const cup=sample(cityCup.build(cityCup.weekAt())[1]),cc=summary(cup),cu=challenge(cup,cc);
 const cupRows=cityCup.parseLink(cu.ghost).rivals;
 assert.equal(cupRows[1].cs,cc.cs);assert(cupRows[1].code);assert(!cupRows[0].cs&&!cupRows[2].cs);
 assert(!cu.link.includes('runs='));
 const sprint=sample(gateRush.build(1,0));
 sprint.arcade={points:4554,hits:8,perfect:3};
 const gate=summary(sprint);assert.equal(gate.score,gateRush.result(sprint).score);
 assert.equal(new URL(challenge(sprint,gate).link).searchParams.get('score'),String(gate.score));
 if(process.env.REALCANVAS){
   const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
   for(const [family,file] of [['Race','BarlowCondensed_700Bold_Italic.woff'],['Cond','BarlowCondensed_700Bold.woff'],['Body','Inter_700Bold.woff']]){
     GlobalFonts.registerFromPath(path.join(dir,'fonts',file),family)
   }
   for(const c of [card,gate,summary({...own,route:runRoute(routes.findIndex(r=>r.id==='ring-del'),false)})]){
     const canvas=createCanvas(1080,1350);
     const art=name=>loadImage(path.join(dir,'art',name+'.webp'));
     paint(canvas,c,await art(c.sky),await art(c.art));
     const png=canvas.toBuffer('image/png');assert(png.length>100000);
   }
 }
 console.log('PASS finish clocks, card preview, native sharing, cancellation, PNG, ghost opt-in, sanitised setup, cup and arcade links')
}
main().catch(e=>{console.error(e);process.exitCode=1})
