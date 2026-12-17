'use strict';
const assert=require('node:assert/strict');
const {career,cmd,ctx,setup}=require('./career91.cjs')();
ctx.data.careerV1={cash:10000};
const mission={id:'courier'},stock=setup(),car=stock.car;
const run=setup({mission,hits:3,dist:5400});
career.award(run,mission,false);
const b=career.book(car);assert.equal(b.metres,5400);assert.ok(b.drive<100&&b.tyre<100&&b.brake<100);
const worn=setup({mission});assert.ok(worn.stats.accel<stock.stats.accel);
assert.ok(worn.upgrades.tyres<0&&worn.upgrades.brakes<0);
cmd('careerGarage');cmd('careerWorkshop');
for(const part of ['drive','brake','tyre','gears','guard']){
 cmd('fit92-'+part);const wallet=career.read().cash;
 cmd('fit92-'+part);assert.equal(career.read().cash,wallet);
}
assert.equal(career.book(car).services,3);
const tuned=setup({mission,dist:5400,hits:3});
assert.ok(tuned.stats.accel>stock.stats.accel&&tuned.stats.top<stock.stats.top);
assert.deepEqual(tuned.upgrades,career.upgrades(car));
for(const mode of ['daily','multi','tharRun'])assert.deepEqual(setup({mission,[mode]:true}).stats,stock.stats);
assert.deepEqual(setup().stats,stock.stats);
career.award(tuned,mission,true);
assert.ok(career.book(car).drive>b.drive);
ctx.data.careerV1.cash=0;cmd('fit92-drive');assert.ok(career.book(car).drive<100);
console.log('PASS V92 private handling, wear, no duplicate charges, parts, service, insufficient balance and competitive isolation');
