const assert=require('node:assert/strict'),fs=require('node:fs');
const {standings}=Function(fs.readFileSync('public/season97.js','utf8')+';return season97')();
const full={wins:{0:7,1:7,2:7,3:7},stamps:{0:7,1:7,2:7,3:7}};
for(let i=0;i<4;i++){
 const s=standings(i,full);
 assert.equal(s.score,40*(i+1));assert.equal(s.badge,['Bronze','Silver','Gold','Platinum'][i])
}
assert.equal(standings(4,full).score,0);assert.equal(standings(-1,full).first,-4);
assert.equal(standings(0,{wins:{0:3},stamps:{0:4}}).score,22);
console.log('PASS championship, partial scores, rollover, season boundaries and trophies');
