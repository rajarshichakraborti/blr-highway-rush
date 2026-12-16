'use strict';
// Photo mode freezes only a local run. Compositing is synchronous with
// the WebGL draw, so normal driving doesn't need preserveDrawingBuffer.
const drivePhoto=(()=>{
 let sheetNode,gesture,session,redraw=0,playFrame=0;
 function stopReplay(){
   if(playFrame)cancelAnimationFrame(playFrame);
   playFrame=0;
   sheetNode.querySelector('[data-photo=replay]').textContent='Replay'
 }
 function replay(){
   if(playFrame)return stopReplay();
   if(!session?.frames)return;
   if(!session.offset)session.offset=session.frames;
   const button=sheetNode.querySelector('[data-photo=replay]');
   button.textContent='Stop';
   paint();
   let start;
   const next=t=>{
    if(!session)return;
    start??=t;
    if(t-start>=98){
     start=t;session.offset--;paint()
    }
    if(session.offset>0&&!document.hidden)playFrame=requestAnimationFrame(next);
    else stopReplay()
   };
   playFrame=requestAnimationFrame(next)
 }
 function flush(){
   if(!session)return;
   const gl=world.dataset.renderer==='webgl2';
   if(session.gl&&!gl){
     session.gl=false;session.zoom=1;session.cockpit=false;
     sheetNode.querySelector('.orbitOptions').hidden=true;
     sheetNode.querySelector('.classicOptions').hidden=false;
     sheetNode.querySelector('#zoomLens').value='100'
   }
   world.style.transformOrigin=session.cockpit?'50% 50%':'50% 65%';
   world.style.transform=gl?'':'scale('+session.zoom+')';
   sheetNode.querySelector('#scaleText').textContent=session.zoom.toFixed(1)+'×';
   sheetNode.querySelector('.imageStamp').hidden=!session.stamp;
   for(const el of sheetNode.querySelectorAll('[data-angle]'))
     el.setAttribute('aria-pressed',String(Math.abs(session.yaw-Number(el.dataset.angle))<.1));
   for(const el of sheetNode.querySelectorAll('[data-seat]'))
     el.setAttribute('aria-pressed',String(session.cockpit===(el.dataset.seat==='inside')))
 }
 function paint(){
   if(!session||!g)return;
   if(!session.gl)prefs.view=session.cockpit?'cockpit':'chase';
   const pose=session.offset?driveMemory.at(g,session.offset):g;
   session.metres=Math.round(pose.dist);
   session.caption=pose.car.year+' '+pose.car.name+'   /   '+pose.route.name+'   /   '+Math.round(pose.v)+' km/h';
   sheetNode.querySelector('.imageStamp span').textContent=session.caption;
   const stamp=session.offset?'−'+Math.max(.1,g.time-pose.time).toFixed(1)+' s':'Now';
   const slider=sheetNode.querySelector('#reviewLens');
   slider.value=String(session.frames-session.offset);
   slider.setAttribute('aria-valuetext',stamp);
   sheetNode.querySelector('#momentText').textContent=stamp;
   try{drawFrame(pose);flush()}finally{prefs.view=session.oldView}
 }
 function schedule(){
   if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;paint()})
 }
 function close(){
   if(!session)return;
   if(redraw)cancelAnimationFrame(redraw);
   redraw=0;gesture=null;stopReplay();
   sheetNode.close();$('#race').classList.remove('framing');
   prefs.view=session.oldView;
   world.style.transform='';world.style.transformOrigin='';const page=session.returnPage;delete g.photo;session=null;
   drawFrame(g);openPage(page)
 }
 function capture(){
   if(!session)return;
   const notice=sheetNode.querySelector('[role=status]');
   const job=session;
   try{
    stopReplay();paint();
    const filename='BLR-Rush-'+g.route.id+'-'+g.car.id+'-'+job.metres+'m.jpg';
    const photo=makeTile(W,H,c=>{
      if(job.gl){
        c.drawImage($('#horizon3d'),0,0,W,H);c.drawImage($('#track3d'),0,0,W,H)
      }
      const z=job.gl?1:job.zoom;
      c.drawImage(world,(1-z)*W/2,(1-z)*H*(job.cockpit?.5:.65),W*z,H*z);
      if(job.stamp){
       const unit=Math.min(H,W);
       c.fillStyle=ramp(c,0,0,0,unit*.18,['#080e19ad','#080e1900']);c.fillRect(0,0,W,unit*.18);
       c.font='700 '+Math.round(unit*.049)+'px Race, sans-serif';
       c.fillStyle='#c1ff29';c.fillText('BLR HIGHWAY RUSH',unit*.04,unit*.075);
       c.fillStyle='#fff';c.font='700 '+Math.round(unit*.023)+'px Body, sans-serif';
       c.fillText(job.caption,unit*.04,unit*.114,W-unit*.08)
      }
    });
    notice.textContent='Preparing photo…';
    photo.toBlob(blob=>{
      if(session!==job)return;
      if(!blob){notice.textContent='Couldn’t create photo. Try again.';return}
      const a=document.createElement('a'),url=URL.createObjectURL(blob);
      a.href=url;a.download=filename;
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      notice.textContent='Photo ready · Check downloads'
    },'image/jpeg',.965)
   }catch{notice.textContent='Your browser could not export this photo.'}
 }
 function controls(){
   const d=document.createElement('dialog');
   d.id='photoStudio';d.setAttribute('aria-label','Photo mode');
   d.innerHTML='<div class="lensFrame" aria-hidden="true"></div>'+
    '<div class="imageStamp"><b>BLR HIGHWAY RUSH</b><span></span></div>'+
    '<button class="photoBack" data-photo="close">Back to pause</button>'+
    '<div class="memoryBar"><button data-photo="replay">Replay</button>'+
    '<input type="range" id="reviewLens" aria-label="Recent drive" min="0" max="80" step="1" value="80">'+
    '<span id="momentText">Now</span></div>'+
    '<div class="lensTools"><div class="orbitOptions"><small>Drag the scene to orbit</small>'+
    '<div><button data-angle="0">Rear</button><button data-angle="90">Side</button><button data-angle="145">Front</button></div></div>'+
    '<div class="classicOptions"><small>Camera</small><div><button data-seat="outside">Chase</button><button data-seat="inside">Cockpit</button></div></div>'+
    '<label class="zoomLine"><span>Zoom <output id="scaleText"></output></span><input type="range" value="100" min="100" max="180" step="5" id="zoomLens"></label>'+
    '<div class="printOptions"><button data-photo="stamp" aria-pressed="true">Caption</button><button data-photo="save">'+icon('camera')+' Save photo</button></div></div>'+
    '<p role="status"></p>';
   document.body.append(d);
   d.addEventListener('cancel',e=>{e.preventDefault();close()});
   d.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||!session)return;
    const cmd=b.dataset.photo;
    e.stopPropagation();
    if(cmd==='close')return close();
    if(cmd==='replay')return replay();
    if(cmd==='save')return capture();
    if(cmd==='stamp'){session.stamp=!session.stamp;b.setAttribute('aria-pressed',String(session.stamp))}
    if(b.hasAttribute('data-angle')){session.yaw=Number(b.dataset.angle);session.elevation=.18}
    if(b.hasAttribute('data-seat'))session.cockpit=b.dataset.seat==='inside';
    paint()
   });
   d.addEventListener('input',e=>{
     if(!session)return;
     if(e.target.id==='reviewLens'){
      stopReplay();session.offset=clamp(session.frames-Number(e.target.value),0,session.frames)
     }else session.zoom=Number(e.target.value)/100;
     schedule()
   });
   document.addEventListener('visibilitychange',()=>{if(session&&document.hidden)stopReplay()});
   d.addEventListener('pointerdown',e=>{
    if(!session?.gl||!e.target.closest('.lensFrame'))return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:session.yaw,elevation:session.elevation};
    d.setPointerCapture(e.pointerId)
   });
   d.addEventListener('pointermove',e=>{
    if(!session||gesture?.id!==e.pointerId)return;
    session.yaw=(gesture.yaw+(gesture.x-e.clientX)/innerWidth*310+360)%360;
    session.elevation=clamp(gesture.elevation+(e.clientY-gesture.y)/innerHeight*1.22,-.036,.84);
    schedule()
   });
   d.addEventListener('lostpointercapture',()=>{gesture=null});
   d.addEventListener('keydown',e=>{
    if(!session||e.target.tagName==='INPUT'||!session.gl)return;
    if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault();session.yaw=(session.yaw+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0)+360)%360;
     session.elevation=clamp(session.elevation+(e.key==='ArrowUp'?.03:e.key==='ArrowDown'?-.03:0),-.036,.84);schedule()
    }
   });
   return d
 }
 function open(){
   if(!['paused','done'].includes(mode)||!g||g.multi||session)return;
   dismiss();panel='photo';
   sheetNode??=controls();
   session=g.photo={returnPage:mode==='done'?'result':'pause',gl:world.dataset.renderer==='webgl2',yaw:325,elevation:.19,zoom:1,
    cockpit:prefs.view==='cockpit',oldView:prefs.view,stamp:true,
    frames:typeof driveMemory!=='undefined'?driveMemory.length(g):0,offset:0};
   sheetNode.querySelector('.memoryBar').hidden=!session.frames;
   sheetNode.querySelector('#reviewLens').max=String(session.frames);
   sheetNode.querySelector('.orbitOptions').hidden=!session.gl;
   sheetNode.querySelector('.classicOptions').hidden=session.gl;
   sheetNode.querySelector('[data-photo=stamp]').setAttribute('aria-pressed','true');
   sheetNode.querySelector('[role=status]').textContent='';
   sheetNode.querySelector('#zoomLens').value='100';
   $('#race').classList.add('framing');
   sheetNode.showModal();paint()
 }
 return {open,close,paint,active:()=>!!session}
})();
