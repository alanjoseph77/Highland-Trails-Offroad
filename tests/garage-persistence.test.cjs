const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const code=source.split('/* GARAGE_PERSISTENCE_HELPERS_START */')[1].split('/* GARAGE_PERSISTENCE_HELPERS_END */')[0];
const {garageRevisionOf:rev,garageLatestSnapshot:latest,garageCommitVehicle:commit}=vm.runInNewContext(code+'\n({garageRevisionOf,garageLatestSnapshot,garageCommitVehicle})');
const sample=(selected,revision)=>({version:1,selected,revision,custom:Array.from({length:7},(_,i)=>({paint:i,rack:false}))});
test('latest valid snapshot wins regardless of source',()=>{
 const old=sample(1,10),newer=sample(6,11);
 assert.equal(latest([old,newer],7),newer);
 assert.equal(latest([newer,old],7),newer);
 assert.equal(latest([old,{...newer,selected:9}],7),old);
 assert.equal(latest([old,{...newer,custom:[42]}],7),old);
});
test('legacy version-one saves migrate without a revision',()=>{
 const old=sample(4,undefined);assert.equal(rev(old),0);assert.equal(latest([null,old],7),old);
});
test('all seven vehicles preserve other committed builds, ignoring unrelated previews',()=>{
 for(let selected=0;selected<7;selected++){
  const original=sample(selected,0).custom;
  const working=original.map(c=>({...c,rack:true}));
  const saved=commit(original,working,selected);
  for(let i=0;i<7;i++){assert.equal(saved[i].rack,i===selected);assert.equal(saved[i].paint,i)}
  working[selected].rack=false;assert.equal(saved[selected].rack,true);
 }
});
test('preview, revert, and closing replace rather than merge stale option keys',()=>{
 assert.ok(source.includes('function preview(){const c=custom[vehicleIndex]={...S.fitted};'));
 assert.ok(source.includes('function revert(){custom[vehicleIndex]={...S.fitted};'));
 assert.ok(source.includes('custom[vehicleIndex]={...wsState.fitted};applyCustom(false);'));
});
test('navigation and host protect the committed snapshot',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../app/index.jsx'),'utf8');
 const entry=fs.readFileSync(path.join(__dirname,'../scripts/missions-entry.js'),'utf8');
 assert.ok(source.includes('if(garageRevisionOf(newest)>garageRevision)return newest;'));
 assert.ok(app.includes('revision(state)>=revision(garageSnapshot.current)'));
 assert.ok(app.includes('activeViewKey.current !== key'));
 assert.equal(entry.split('window.__htSaveGarage?.();').length-1,3);
});
