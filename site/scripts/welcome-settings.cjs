'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('public/welcome.js','utf8');
const {welcome,screen,selectors,prefs,stored,commands}=Function(`
const selectors=new Map();
function $(key){if(!selectors.has(key))selectors.set(key,{value:'',hidden:false,textContent:'',dataset:{},focus(){},before(){},after(){},setAttribute(){}});return selectors.get(key)}
const screen={dataset:{},hidden:true,querySelector:$,setAttribute(){},addEventListener(type,fn){this[type]=fn}};
const document={createElement(tag){return tag==='main'?screen:{addEventListener(){},focus(){}}},addEventListener(){},hidden:false};
const window={location:{href:'https://example.test/'},addEventListener(){}};
const routes=[{id:'east',city:'Bengaluru',stops:['A','B'],km:3}],cars=[{id:'a4',year:2014,name:'A4',engine:'TDI'}];
let ri=0,ci=0,mode='home',fromSetup=false;
const modal={open:false},prefs={drive:1,view:'chase',density:'live',light:'clock',rain:0,hour:-1},stored={quickDrive:{traffic:'light',weather:'night'}},commands=[];
const storage={get:(k,d)=>stored[k]??d,set:(k,v)=>stored[k]=structuredClone(v)};
const driveModes=[{name:'Comfort'},{name:'Auto'},{name:'Dynamic'}];
const icon=()=>'<svg></svg>',kmLabel=n=>n+' km',sound={sync(){}},revealCar=()=>{},showRoute=i=>ri=i,command=x=>commands.push(x),localClock=()=>'09:00',lighting=()=>prefs.light;
function changePref(key,value){prefs[key]=value;storage.set('prefs',prefs)}
`+src+'\nreturn {welcome,screen,selectors,prefs,stored,commands}')();
welcome.boot();
const get=id=>selectors.get(id);
assert.equal(screen.hidden,false);
assert.ok(screen.innerHTML.indexOf('id="startSettings"')<screen.innerHTML.indexOf('id="quickDrive"'));
assert.ok(screen.innerHTML.includes('data-cmd="settings"'));
assert.equal(prefs.density,'light');
assert.equal(prefs.light,'night');
assert.equal(get('#quickTraffic').value,'light');
assert.equal(get('#quickWeather').value,'night');
assert.equal(stored.unifiedDrivePrefs,true);
// Settings changed in the full dialog should appear in the shortcuts.
Object.assign(prefs,{drive:2,view:'cockpit',density:'jam',light:'dusk',hour:18,rain:1});
welcome.syncOptions();
assert.equal(get('#startSettingsSummary').textContent,'Dynamic · Cockpit');
assert.equal(get('#quickWeather').value,'rain');
assert.equal(get('#quickTraffic').value,'jam');
// A shortcut updates the shared preferences, not only the welcome UI.
screen.change({target:{name:'traffic',value:'empty'}});
assert.equal(prefs.density,'empty');
assert.equal(stored.prefs.density,'empty');
// Quick Drive must not override the advanced selections.
screen.click({target:{closest:()=>({dataset:{launch:'quick'}})},stopPropagation(){}});
assert.equal(commands.at(-1),'start');
assert.equal(prefs.hour,18);
assert.equal(prefs.light,'dusk');
assert.equal(prefs.rain,1);
assert.equal(prefs.drive,2);
assert.equal(prefs.view,'cockpit');
assert.equal(prefs.opponent,'solo');
welcome.show();
assert.equal(screen.hidden,false);
console.log('PASS drive settings upfront; legacy quick preferences migrate, shortcuts sync, Quick Drive retains full preferences');
