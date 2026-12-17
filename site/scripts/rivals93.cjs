'use strict';
const assert=require('node:assert/strict');
const {ctx,cmd,story,career,setup}=require('./career91.cjs')(['missions']);
const mission=story.findJob('courier');
assert.equal(career.opponent(mission),undefined);
for(const [id,hits,reds] of [['isha',1,0],['tuhin',0,1],['kabir',0,0]]){
 cmd('rivals93');cmd('duel93-'+id);
 const duel=career.opponent(mission);assert.equal(duel.id,id);
 const race=setup({mission,time:100,dist:500,hits:0,reds:0});
 const win=career.award(race,mission,true);assert.match(win,/You win · \+₹600/);
 const next=career.opponent(mission);assert.ok(next.seconds<duel.seconds);
 const balance=career.read().cash;career.award(race,mission,true);assert.equal(career.read().cash,balance);
 const loss=setup({mission,time:id==='kabir'?next.seconds:30,dist:300,hits,reds});
 assert.match(career.award(loss,mission,true),/1 W \/ 1 L/);
 cmd('rivals93');assert.ok(ctx.html.includes(duel.won));cmd('duel93-off');
 assert.ok(!setup({mission}).clock93);
}
console.log('PASS V93 three opt-in rivals, independent result history, rule enforcement, adaptive targets and rewards');
