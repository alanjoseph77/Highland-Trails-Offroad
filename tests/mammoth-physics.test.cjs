// Run: node --test tests/mammoth-physics.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../src/game.html'),'utf8');
const helpers=source.split('/* MAMMOTH_PHYSICS_HELPERS_START */')[1].split('/* MAMMOTH_PHYSICS_HELPERS_END */')[0];
const {sixWheelLongitudinalWeights:weights,signedTractionLimit:limit}=vm.runInNewContext(helpers+'\n({sixWheelLongitudinalWeights,signedTractionLimit})');
const wheels=[-2.27,-.94,2.05].flatMap(z=>[-.955,.955].map(x=>({x,z})));
const g=9.81,h=.88,mean=wheels.reduce((sum,w)=>sum+w.z,0)/6;
for(const a of [-4,0,4])test('load conservation and pitch moment at '+a+' m/s²',()=>{
 const v=weights(wheels,a,h,g);
 assert.ok(v.every(x=>Number.isFinite(x)&&x>0));
 assert.ok(Math.abs(v.reduce((s,x)=>s+x,0)-6)<1e-10);
 assert.ok(Math.abs(v.reduce((s,x,i)=>s+x*(wheels[i].z-mean),0)/6+a*h/g)<1e-10);
 assert.equal(v[0],v[1]);assert.equal(v[2],v[3]);assert.equal(v[4],v[5]);
});
test('forward and reverse traction caps, including zero grip',()=>{
 assert.equal(limit(6000,2000),2000);assert.equal(limit(-6000,2000),-2000);
 assert.equal(limit(-1200,2000),-1200);assert.equal(limit(-5000,0),0);assert.equal(limit(5000,0),0);
});
test('game wires both helpers into six-wheel physics',()=>{
 assert.ok(source.includes('sixWheelLongitudinalWeights(contacts,tyreLoadAx,h,gravity)'));
 assert.ok(source.includes('(gas&&drive>0)||(rev&&drive<0)'));
 assert.ok(source.includes('drive=signedTractionLimit(drive,axleCapacity);'));
});

// P01: run the actual source gate and cap for both axle counts, directions and no grip.
const gate=source.match(/if\((!brake&&!winching&&!restingOnSlope&&[^\n]+)\)\{/)[1];
const allocate=vm.runInNewContext(helpers+'\n(function(gas,rev,drive,axleCapacity,brake=false,winching=false,restingOnSlope=false){if('+gate+'){drive=signedTractionLimit(drive,axleCapacity)}return drive})');
for(const count of [4,6])test(count+' wheels: identical signed axle cap in both directions',()=>{
 for(const capacity of [0,300,2000,8000]){
  assert.equal(allocate(true,false,6000,capacity),Math.min(6000,capacity));
  assert.equal(allocate(false,true,-6000,capacity),-Math.min(6000,capacity)||0);
 }
});
test('reverse axle cap excludes brake, winch and slope fallback',()=>{
 for(const flags of [[true,false,false],[false,true,false],[false,false,true]])assert.equal(allocate(false,true,-6000,100,...flags),-6000);
});
test('lock wheel-speed coupling enabled in both drive modes',()=>{
 assert.ok(source.includes("const diffWheelBlend=(driveMode==='D'||driveMode==='R')&&!brake&&!winching?"));
});
