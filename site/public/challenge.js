'use strict';
function rivalHUD(g) {
 const o=g.rival,tag=$('#position'),mark=$('#rivalMark');
 tag.hidden=mark.hidden=!o;
 if(!o)return;
 if(g.extraRivals?.length&&!g.multi){
   if(g.bestBot){
     $('#position strong').textContent='P'+g.rank+' / '+g.fieldSize;
     $('#position span').textContent=g.bestBot.car.name;
     $('#position b').textContent=g.margin+(g.victory?' lead':' back');
     tag.classList.toggle('leading',g.victory);
     return;
   }
   const bots=[o,...g.extraRivals].sort((a,b)=>b.z-a.z||a.finishTime-b.finishTime);
   const ahead=bots.filter(b=>b.z>g.dist||b.finishTime).length;
   g.rank=ahead+1;
   bots.forEach((b,i)=>b.tag='P'+(i<ahead?i+1:i+2));
   const next=bots[Math.max(0,ahead-1)],gap=Math.abs(next.z-g.dist);
   tag.classList.toggle('leading',!g.awaitThrottle&&!ahead);
   $('#position strong').textContent=g.awaitThrottle?(o.pro?'Pro':'Club'):'P'+g.rank+' / '+g.fieldSize;
   $('#position span').textContent=g.awaitThrottle?'Practice':next.tag+' · '+next.car.name;
   $('#position b').textContent=g.awaitThrottle?bots.length+' AI':next.finishTime?'Finished':gap<1?'Level':formatDistance(gap)+(ahead?' back':' lead');
   mark.style.left=next.z/g.route.length*100+'%';
   return;
 }
 const diff=g.dist-o.z,lead=diff>0;
 const gap=Math.abs(diff), level=o.pro?'Pro':'Club';
 tag.classList.toggle('leading',lead);
 $('#position strong').textContent=g.awaitThrottle?level:lead?'1 / 2':'2 / 2';
 $('#position span').textContent=o.car.name;
 $('#position b').textContent=g.awaitThrottle?'Rival':o.finishTime?'Finished':gap<1?'Level':formatDistance(gap)+(lead?' lead':' back');
 mark.style.left=o.z/g.route.length*100+'%';
}
function finishRival(g,dt){
 if(!g.rival)return;
 const playerTime=g.time-Math.max(0,g.dist-g.route.length)*3.6/Math.max(1,g.v);
 // Project any remaining distance at current speed when red-light
 // penalties can still change the finish order.
 const gapTo=r=> (r.finishTime?playerTime-r.finishTime:-(g.route.length-r.z)*3.6/Math.max(1,r.v)-(g.time-playerTime))+(g.reds||0)*5;
 const bots=[g.rival,...(g.extraRivals||[])].sort((a,b)=>gapTo(b)-gapTo(a));
 const rival=bots[0],gap=gapTo(rival);
 g.rank=1+bots.filter(r=>gapTo(r)>=0).length;
 g.fieldSize=bots.length+1;g.bestBot=rival;
 g.victory=g.rank===1;
 g.margin=g.victory&&!g.reds?formatDistance(Math.max(1,Math.round((g.route.length-rival.z)+Math.min(dt,g.time-playerTime)*rival.v/3.6))):Math.abs(gap).toFixed(2)+' s';
 if(g.victory){
   const k=recordKey(g.route),won=storage.get('wins',{});
   if(!won[k]||rival.pro){won[k]=rival.pro?'Pro':'Club';storage.set('wins',won)}
 }
}
function rivalResult(){
 if(!g.rival)return '';
 const damage=' <div class="rivalWear">'+[g.rival,...(g.extraRivals||[])].filter(b=>!b.ghost).map(b=>'<span>'+b.car.name+' · '+Math.round(b.damage?.total||0)+'% damage</span>').join('')+'</div>';
 if(g.extraRivals?.length&&!g.multi){
   return '<p class="outcome">P'+g.rank+' / '+g.fieldSize+' · '+(g.rival.pro?'Pro':'Club')+
     ' · '+g.margin+(g.victory?' ahead of ':' behind ')+g.bestBot.car.name+(g.record?' · New best time':'')+'</p>'+damage
 }
 return '<p class="outcome">'+(g.victory?'Beat the ':'Finished behind the ')+g.rival.car.name+' by '+g.margin+' · '+(g.rival.pro?'Pro':'Club')+(g.record?' · New best time':'')+'</p>'+damage
}
function rivalTag(c,g,o,x,y,sw){
 const gap=o.z-g.dist;
 if(gap>134||gap<-.1||x<0||x>W)return;
 const size=clamp(H*.022,12*raster,19*raster);
 c.save();
 c.globalAlpha*=clamp((134-gap)/35,0,1);
 c.translate(x,y-size*.45);
 c.fillStyle=o.colour||(o.tag?.startsWith('RED ')?'#ff7781':'#5aeaff');c.strokeStyle='#071421';c.lineWidth=size*.16;
 c.beginPath();c.moveTo(-size*.51,-size*.67);c.lineTo(0,0);c.lineTo(size*.51,-size*.67);c.closePath();c.stroke();c.fill();
 if(gap<46 && sw>size*1.5){
   c.font='700 '+size+'px Body, sans-serif';c.textAlign='center';
   const wear=Math.round(o.damage?.total||0),text=(o.tag||(o.ghost?'GHOST':'RIVAL'))+(wear?' · '+wear+'% DMG':''),width=c.measureText(text).width+size*1.1;
   c.beginPath();c.roundRect(-width/2,-size*2.55,width,size*1.62,size*.3);
   if(wear>=35)c.fillStyle=wear>=60?'#ff9970':'#ffd36b';c.fill();c.fillStyle='#031725';c.fillText(text,0,-size*1.38)
 }
 c.restore()
}
