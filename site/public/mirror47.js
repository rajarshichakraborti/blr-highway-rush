'use strict';
// Reuse the cockpit projection. The instrument draws at up to 15 Hz.
const chaseMirror=(()=>{
 const states=['auto','on','off'];
 let choice,run,last=-Infinity,until=-1,pane,ctx;
 function setting(){
   if(!choice){const saved=storage.get('mirror47','auto');choice=states.includes(saved)?saved:'auto'}
   return choice
 }
 function interested(r){
   if(r.indicator)return true;
   const near=t=>t&&!t.hidden&&!t.finishTime&&!t.opposing&&t.z>r.dist-54&&t.z<=r.dist+1;
   if(near(r.rival)||r.extraRivals?.some(near))return true;
   return !!r.traffic?.some(t=>!t.ghost&&near(t))
 }
 function hud(r){
   if(!pane)pane=$('#rearGlass');
   if(!pane||!r)return;
   if(run!==r||r.time<last){run=r;last=-Infinity;until=-1;pane.hidden=true}
   const pref=setting();
   if(prefs.view==='cockpit'||pref==='off'||r.photo||r.arcade||typeof drawCockpit!=='function'||!drawCockpit.rearPane){
     pane.hidden=true;last=-Infinity;return
   }
   if(r.time-last<.065)return;
   last=r.time;
   if(pref==='auto'&&interested(r))until=r.time+1.4;
   if(pref==='auto'&&until<r.time){pane.hidden=true;return}
   ctx=ctx||pane.getContext?.('2d');if(!ctx)return;
   pane.hidden=false;
   drawCockpit.rearPane(ctx,pane.width,pane.height,r)
 }
 function set(value){
   if(!states.includes(value))return;
   choice=value;storage.set('mirror47',value);last=-Infinity;until=-1;
   if(typeof g!=='undefined'&&g)hud(g)
 }
 function cycle(){
   const next=states[(states.indexOf(setting())+1)%states.length];
   set(next);message('Chase mirror · '+({on:'Always',auto:'Auto',off:'Off'})[next],'bonus',.75)
 }
 const settings=()=>'<div class="region">Chase mirror</div>'+presets('rearGlass',[['auto','Auto'],['on','Always'],['off','Off']],setting())+
   '<p class="note">Auto shows traffic behind you and opens when you signal. Amber marks a car beside you. Press Y to switch or Z and T to signal.</p>';
 return {hud,set,cycle,settings,interested}
})();
