// P11-H: execute every generated mission patch against the shared engine.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const raw=read('src/game.html');
const offline=JSON.parse(read('src/game.generated.js').trim().replace(/^export default /,'').replace(/;$/,''));
const catalogue=JSON.parse(read('src/mission-catalogue.json'));
const names=catalogue.map(m=>'buildMission'+m.number);
const builders=new Function(read('src/missions.generated.js').replace(/^export function /gm,'function ')+'\nreturn ['+names.join(',')+'];')();
const wrapper=raw.split('\n').find(l=>l.startsWith('const resetBase=reset;reset=function(...a)'));
assert.ok(wrapper);
const vehicles=['Jeep Rubicon','RAM TRX','Ridge X4','Toyota Land Cruiser','Ford Bronco','Mitsubishi Pajero','Highland Mammoth X6'];
for(const [i,m] of catalogue.entries()){
 test(m.title+' preserves shared physics in source and offline mission',()=>{
  for(const source of [raw,offline]){
   const page=builders[i](source);
   assert.ok(page.includes(wrapper),'recovery wrapper missing');
   assert.ok(page.includes('function configureVehicle(i,next)'));
   assert.ok(page.includes('drive=signedTractionLimit(drive,p03Capacity);'));
   assert.ok(page.includes('const p03Lateral='));
   assert.ok(page.includes('__HT_MISSION_ID'));
  }
 });
 test(m.title+' recovery state across seven vehicle slots (mocked base reset)',()=>{
  const page=builders[i](offline);
  for(const [vehicleIndex,name] of vehicles.entries()){
   assert.ok(page.includes(name),name+' missing from offline roster');
   const hill={mode:'R',remaining:1,armed:true};
   const ctx={vehicleIndex,overturned:true,tipTime:2,tipSide:-1,shiftWait:1,shiftCut:1,brakeApply:1,mudBogWarn:2,brakeNow:true,reverseNow:true,recoverOverlay:{hidden:false},getHillState:()=>hill,releaseInputs:()=>{},reset:()=>{hill.remaining=0;hill.armed=false;}};
   vm.runInNewContext(wrapper,ctx);ctx.reset();
   assert.equal(ctx.vehicleIndex,vehicleIndex);
   assert.equal(ctx.overturned,false);assert.equal(ctx.brakeApply,0);assert.equal(ctx.reverseNow,false);assert.equal(hill.mode,null);assert.equal(hill.remaining,0);
  }
 });
}
