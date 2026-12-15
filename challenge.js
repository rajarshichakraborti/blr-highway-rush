'use strict';
function rivalHUD(g) {
 const o=g.rival,tag=$('#position'),mark=$('#rivalMark');
 tag.hidden=mark.hidden=!o;
 if(!o)return;
 const diff=g.dist-o.z,lead=diff>0;
 const gap=Math.abs(diff), level=o.pro?'Pro':'Club';
 tag.classList.toggle('leading',lead);
 $('#position strong').textContent=g.awaitThrottle?level:lead?'1 / 2':'2 / 2';
 $('#position span').textContent=o.car.name;
 $('#position b').textContent=g.awaitThrottle?'Rival':o.finishTime?'Finished':gap<1?'Level':formatDistance(gap)+(lead?' lead':' back');
 mark.style.left=o.z/g.route.length*100+'%';
}
function finishRival(g,dt){
 const rival=g.rival;
 if(!rival)return;
 const playerTime=g.time-Math.max(0,g.dist-g.route.length)*3.6/Math.max(1,g.v);
 const rawGap=rival.finishTime?playerTime-rival.finishTime:-(g.route.length-rival.z)*3.6/Math.max(1,rival.v)-(g.time-playerTime);
 const gap=rawGap+(g.reds||0)*5;
 g.victory=gap<0;
 g.margin=g.victory&&!g.reds?formatDistance(Math.max(1,Math.round((g.route.length-rival.z)+Math.min(dt,g.time-playerTime)*rival.v/3.6))):Math.abs(gap).toFixed(2)+' s';
 if(g.victory){
   const k=recordKey(g.route),won=storage.get('wins',{});
   if(!won[k]||rival.pro){won[k]=rival.pro?'Pro':'Club';storage.set('wins',won)}
 }
}
function rivalResult(){
 if(!g.rival)return '';
 return '<p class="outcome">'+(g.victory?'Beat the ':'Finished behind the ')+g.rival.car.name+' by '+g.margin+' · '+(g.rival.pro?'Pro':'Club')+(g.record?' · New best time':'')+'</p>'
}
function rivalTag(c,g,o,x,y,sw){
 const gap=o.z-g.dist;
 if(gap>134||gap<-.1||x<0||x>W)return;
 const size=clamp(H*.022,12*raster,19*raster);
 c.save();
 c.globalAlpha*=clamp((134-gap)/35,0,1);
 c.translate(x,y-size*.45);
 c.fillStyle='#5aeaff';c.strokeStyle='#071421';c.lineWidth=size*.16;
 c.beginPath();c.moveTo(-size*.51,-size*.67);c.lineTo(0,0);c.lineTo(size*.51,-size*.67);c.closePath();c.stroke();c.fill();
 if(gap<46 && sw>size*1.5){
   c.font='700 '+size+'px Body, sans-serif';c.textAlign='center';
   const text=o.ghost?'GHOST':'RIVAL',width=c.measureText(text).width+size*1.1;
   c.beginPath();c.roundRect(-width/2,-size*2.55,width,size*1.62,size*.3);
   c.fill();c.fillStyle='#031725';c.fillText(text,0,-size*1.38)
 }
 c.restore()
}
