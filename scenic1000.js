/* Highway Rush photographic layers. Local signs and addresses are authored
   by the route. These plates supply masonry, foliage and the distant skyline. */
(()=>{
 'use strict';
 const images=Object.create(null),flatViews=new WeakMap(),drives=new WeakMap();
 const cityIndex={Bengaluru:0,Kolkata:1,Mumbai:2,Delhi:3};
 const clamp=x=>Math.max(0,Math.min(1,x));
 const atlas=city=>images[city==='Kolkata'||city==='Mumbai'?'port':'fronts'];
 function canvas(w,h){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   return cv.getContext('2d')
 }
 // If a slow connection finishes after launch, switch only lots which
 // were outside the sight line at that instant. Passing a stop, reversing
 // or switching camera never retextures the block in front of the player.
 function active(g,o,tree){
   const source=tree?images.grove:atlas(g.route.city);
   if(!source)return false;
   if(g.publicReel)return true;
   let drive=drives.get(g);
   if(!drive){drive={};drives.set(g,drive)}
   const key=tree?'grove':'street';
   if(drive[key]===undefined)drive[key]=g.time>.45&&g.dist>4?g.dist+260:-Infinity;
   return o.z>=drive[key]
 }
 function paintBlock(c,art,shop,city,i,night,offset=0){
   const image=atlas(city);
   if(!image)return;
   const slice=image.width*.25,H=image.height;
   const cols=city==='Kolkata'?[0,1,3,0]:city==='Mumbai'?[2,3,0,1]:city==='Delhi'?[2,0,3,1]:[1,3,2,0];
   const variant=n=>cols[(i+n)%4];
   c.save();
   function panel(n,y0,y1,x,y,w,h){
     c.globalAlpha=night?.36:1;
     c.drawImage(image,variant(n)*slice+3,y0*H,slice-6,(y1-y0)*H,x,y,w,h);
     if(night){
       c.globalAlpha=.22;c.fillStyle='#05142f';c.fillRect(x,y,w,h)
     }
   }
   if(shop){
     let x=12;
     for(const [j,w] of [[224,170,203],[158,260,179],[219,159,219]][i].entries()){
       const levels=2-(j+i)%2,top=190-levels*63;
       panel(j,levels===1?.343:.006,.68,x+20,top,w,187-top);
       // The shopkeeper's bilingual nameboard and scalloped canopy stay
       // intact. Put glazed doors and shelving behind the actual awning.
       panel(j,.754,.991,x+20,242,w,49);
       x+=w
     }
   }else{
     const floors=[4,7,3][i],y=55,step=(art.height-55)/floors;
     for(let k=0;k<floors;k++)for(let bay=0;bay<2;bay++){
       const w=(art.width-16)/2;
       const row=k===floors-1?2:k%2;
       panel(bay,row===2?.667:row*.333+.008,row===2?.994:(row+1)*.333,27+bay*w,y+k*step,w+.6,step+.5)
     }
   }
   // Returns face the road. Recesses and rain streaks continue around
   // the physical balconies and air-conditioner cages in the 3D model.
   if(offset){
     const floors=shop?2:[4,7,3][i];
     for(let row=0;row<floors;row++)for(let j=0;j<2;j++){
       panel(j+1,row%2?.344:.008,row%2?.658:.339,offset+j*128,row*48,128,48);
       c.globalAlpha=1;c.fillStyle='#2a211b47';c.fillRect(offset+j*128,row*48,128,4)
     }
   }
   c.restore()
 }
 // Reuse the game's existing leaf and bark material. The first two clusters
 // are photographic, the tabebuia blooms, hedges and bark still use the
 // original texture coordinates. Entire crowns occupy a separate lower row.
 function foliage(original){
   const g=canvas(1024,896),image=images.grove;
   g.drawImage(original.canvas,0,0);
   const cuts=[0,.389,.607,1];
   for(let j=0;j<3;j++){
     const x=Math.round(cuts[j]*image.width),w=Math.round(cuts[j+1]*image.width)-x;
     g.drawImage(image,x,0,w,image.height,2+j*340,515,337,378);
     if(j===1)continue;
     const left=j?256:0;
     g.clearRect(left,0,256,256);
     g.drawImage(image,x,0,w,image.height*.65,left+2,1,252,248);
     // Feather the cut under each branch to avoid visible rectangular edges.
     g.save();g.globalCompositeOperation='destination-in';
     const fade=g.createLinearGradient(0,156,0,250);
     fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
     g.fillStyle=fade;g.fillRect(left,156,256,98);g.restore()
   }
   return g
 }
 function flat(g,o,art,scene){
   if(!scene||!art||o.type||o.banner||o.restaurant)return art;
   const tree=scene.trees.indexOf(art),shop=scene.shops.indexOf(art),home=scene.housing.indexOf(art);
   if(tree<0&&shop<0&&home<0||!active(g,o,tree>=0))return art;
   if(flatViews.has(art))return flatViews.get(art);
   const c=canvas(tree>=0?art.width:art.width+20,art.height);
   if(tree>=0){
     const source=images.grove,n=tree===2?1:tree===0?0:2;
     const cuts=[0,.389,.607,1];
     c.drawImage(source,source.width*cuts[n],0,source.width*(cuts[n+1]-cuts[n]),source.height,0,0,c.canvas.width,art.height);
     if(g.night){c.globalCompositeOperation='source-atop';c.fillStyle='#071827af';c.fillRect(0,0,c.canvas.width,art.height)}
   }else{
     c.drawImage(art,20,0);paintBlock(c,art,shop>=0,g.route.city,Math.max(shop,home),g.night);
     const out=canvas(art.width,art.height);out.drawImage(c.canvas,-20,0);flatViews.set(art,out.canvas);return out.canvas
   }
   flatViews.set(art,c.canvas);return c.canvas
 }
 function sky(c,g,w,h,bottom,angle,day,weight,offset,rain){
   const image=images.panorama;
   if(!image||g.night||!(bottom>0)||!Number.isFinite(offset))return 0;
   const urban=clamp(1-weight('ridge')-weight('runway')-weight('fields'));
   if(urban<.01)return 0;
   const region=cityIndex[g.route.city]??0,sh=image.height*.25-4,sw=image.width;
   const width=Math.max(w*1.12,bottom*sw/sh),height=width*sh/sw;
   // Heading and the route origin determine the far layer. Nearby districts
   // move several times faster and the painted skyline retraces in reverse.
   const bearing=g.roam?Math.sin(angle):Math.atan(angle);
   const centre=[.42,.50,.67,.43][region];
   const pan=clamp(centre+.245*bearing+.077*Math.sin(offset*.00018+g.route.i*.73));
   const strength=urban*(day?.98:.77)*(1-.33*rain);
   c.save();c.globalAlpha=strength;
   c.drawImage(image,0,region*image.height*.25+2,sw,sh,(w-width)*pan,bottom-height+1,width,height);
   c.globalAlpha=1;
   if(!day||rain>.01){
     const grad=c.createLinearGradient(0,0,0,bottom);
     const wet=rain>.15;
     grad.addColorStop(0,wet?'#2b415f':'#373255');
     grad.addColorStop(.65,wet?'#91a2b6':'#d88869');
     grad.addColorStop(1,wet?'#c8d4d8':'#ffbd80');
     c.globalAlpha=urban*(day?.61*rain:.61);c.globalCompositeOperation='multiply';
     c.fillStyle=grad;c.fillRect(0,0,w,bottom);
     c.globalCompositeOperation='source-over';c.globalAlpha=urban*(day?.35*rain:.23);
     c.fillRect(0,0,w,bottom)
   }
   c.restore();return strength
 }
 const api=window.HighwayScenic={active,paintBlock,foliage,flat,sky};
 async function load(name){
   const img=new Image();img.decoding='async';
   await new Promise((resolve,reject)=>{
     img.onload=resolve;img.onerror=reject;img.src='gr-'+name+'.webp'
   });
   if(img.decode)await img.decode();
   images[name]=img
 }
 api.ready=typeof Image==='undefined'?Promise.resolve():Promise.allSettled(['panorama','grove','fronts','port'].map(load))
})();
