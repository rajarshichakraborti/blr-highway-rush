const fs=require('node:fs'),assert=require('node:assert/strict');
const times={},wins={},stamps={},run={finishes:0,clean:0},visits=Array.from({length:7},()=>({stars:0,stamps:0,visited:0}));
const club=Function('events60','driverProfile','roam58','storage',fs.readFileSync('public/night98.js','utf8')+';return night98')({runs:['bluehour','trambell','yamuna'].map(id=>({id,night98:true})),read:()=>({times,wins,stamps})},{read:()=>run},{passport:()=>visits},{get:()=>({skin:0})});
assert.equal(club.cabinet().won,0);assert.equal(club.paint({paint:123}).paint,123);
Object.assign(run,{finishes:4,clean:3});Object.assign(times,{bluehour:50,trambell:60,yamuna:80});wins[1]=7;stamps[0]=7;
for(const v of visits)Object.assign(v,{stars:40,stamps:2,visited:18});
assert.equal(club.cabinet().won,8);assert.equal(club.paint({}).paint,0x142955);
console.log('PASS driver badges, night series and gated paint rewards')
