'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync('public/'+p+'.js','utf8');
let week=0,ledger={},panelChoice,html;
const storage={get:(k,d)=>structuredClone(ledger[k]??d),set:(k,v)=>ledger[k]=structuredClone(v)};
const roam=Function('storage',read('roam58')+';return roam58')(storage);
const game=Function('storage','events60','roam58','display',`
let mode='home',panel='';
const driverProfile={read:()=>({lv:1})},night98={cabinet:()=>({won:0})},season97={standings:()=>({score:0,badge:'Contender'})};
const btn=(cmd,label)=>cmd+' '+label,sheet=display;
`+read('india100')+';return india100')(storage,{weekAt:()=>week,read:()=>({})},{...roam,open:(...a)=>panelChoice=a},(t,s)=>html=s);
for(week=0;week<54;week++){
 const plan=game.plan();assert.equal(plan.length,7);assert.equal(game.status(),'0/7 cities');
 for(const t of plan){
   const s=roam.create(t.i,t.zone);
   assert.equal(s.stops[t.pin].name,t.stop);
   game.open();assert.ok(html.includes(t.stop));assert.ok(game.action('tour100-'+t.i));
   assert.deepEqual(panelChoice,[t.city,t.pin,t.zone]);
   assert.equal(game.visit(s,0),'');assert.equal(game.visit({...s,zone:1-s.zone},t.pin),'');
   assert.ok(game.visit(s,t.pin));assert.equal(game.visit(s,t.pin),'')
 }
 game.open();assert.match(html,/Tour complete/);assert.equal(game.status(),'7/7 cities')
}
assert.equal(Object.keys(game.history()).length,52);
assert.equal(Object.keys(ledger.india100).length,52);
ledger.india100={54:128,55:0,56:1.5,bogus:127};assert.deepEqual(game.history(),{});
console.log('PASS all seven tour pickers and parking targets over 54 weeks, repeat visits, bounded history, invalid saves')
