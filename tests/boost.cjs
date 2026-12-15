// Run node tests/boost.cjs [public directory]. Exercise key and touch paths
// against the real boost meter, input listeners and HUD in the city harness.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const env=fs.readFileSync(__dirname+'/qa-city.cjs','utf8').split('const problems=[]')[0].replace("'missions','game'","'missions','instruments','game'");
const createBrowser=new Function('require',env+';return createBrowser')(require);
for(const touch of [false,true]){
 const b=createBrowser(),a=b.a;
 a.setup(0,0,0,1,'empty');b.startLine();
 const g=a.state;
 const boost=down=>touch?b.pointer('boost',6,down?'pointerdown':'pointerup'):b.key('Space',down);
 const gas=down=>touch?b.pointer('gas',7,down?'pointerdown':'pointerup'):b.key('KeyW',down);
 const button=b.el('#controls [data-control=boost]');
 const label=()=>b.el('#controls [data-control=boost] span').textContent;
 assert.equal(label(),'Speed mode');
 boost(true);b.tick(50);assert.ok(g.v>0&&g.boost&&g.charge<1);
 g.charge=.001;b.tick(50);assert.ok(!g.boost&&g.empty);
 assert.match(label(),touch?/Accelerate/:/W or ↑/);
 assert.ok(button.classList.contains('waiting'));
 assert.match(button['aria-label'],/recharge/);
 const charge=g.charge;b.wait(250);assert.equal(g.charge,charge);
 gas(true);b.wait(1500);assert.ok(g.v>22);assert.match(label(),/Recharging/);
 b.wait(5800);
 assert.ok(g.charge>.13&&!g.boost);assert.match(label(),touch?/Release boost/:/Release Space/);
 boost(false);b.tick(50);assert.equal(label(),'Speed mode');
 assert.ok(!button.classList.contains('waiting'));
 boost(true);b.tick(50);assert.ok(g.boost);
 b.key('ArrowDown');b.tick(50);assert.equal(label(),'Release brake');assert.ok(!g.boost);
 b.key('ArrowDown',false);b.tick(30);
 g.motorState.hot=true;a.updateHUD();assert.match(label(),/Engine hot/);
 g.motorState.hot=false;g.fuel={duration:2};a.updateHUD();assert.equal(label(),'Refuelling');
 g.fuel=null;a.updateHUD();assert.equal(label(),'Speed mode');
}
console.log('PASS Space and touch boost depletion, charging, release, restart, brakes, heat and pump hints.');
