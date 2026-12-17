const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const build=require('../scripts/build-mission-cards.cjs');
test('mission catalogue only shows playable challenges',()=>{
 const base={number:'01',blurb:'test',tags:[],difficulty:'Hard'};
 const html=build([{...base,title:'Ready',href:'mission-01.html'},{...base,title:'Unfinished',href:null},{...base,title:'World map',world:true,href:'world.html'}]);
 assert.match(html,/Play Ready/);assert.doesNotMatch(html,/Unfinished|Play World map/);
 const native=fs.readFileSync(path.join(__dirname,'../src/MissionsScreen.jsx'),'utf8');
 assert.ok(native.includes("!mission.world && typeof mission.build === 'function'"));assert.doesNotMatch(native,/COMING SOON/);
});
