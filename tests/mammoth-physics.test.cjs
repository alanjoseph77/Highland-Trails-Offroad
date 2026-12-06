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

// P01: exercise the actual in-game allocator rather than duplicating its formula.
const axleHelpers=source.split('/* SIX_LOCK_HELPERS_START */')[1].split('/* SIX_LOCK_HELPERS_END */')[0];
const allocatorStart=source.indexOf("if(!brake&&!winching&&!restingOnSlope&&((gas&&drive>0)||(rev&&drive<0))){");
assert.ok(allocatorStart>=0);
const allocatorEnd=source.indexOf("let grade=",allocatorStart);
assert.ok(allocatorEnd>allocatorStart);
const allocator=source.slice(allocatorStart,allocatorEnd);
const runAllocator=vm.runInNewContext(helpers+axleHelpers+'\n(function(contacts,gas,rev,drive,setup,vehicleIndex,brake=false,winching=false,restingOnSlope=false){'+
 'const grip={mud:1},tractionMultiplier=1,v=0,lat=0,turnRate=0;'+
 'const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};'+
 'const axleRole=w=>w.axleRole,axleLocked=r=>!!setup[r];'+allocator+'return drive;})');
function fixture(count,condition){
 return Array.from({length:count},(_,i)=>({contact:condition==='grounded'||condition==='one-lifted'&&i!==0,tyreDynamicLoad:1000,stepSurface:'mud',front:i<2,x:i%2?1:-1,z:i<2?2:-2,axleRole:i<2?'front':count===6&&i<4?'middle':'rear'}));
}
for(const count of [4,6])for(const condition of ['grounded','one-lifted','airborne'])for(const locked of [false,true]){
 test('P01 '+count+' wheels '+condition+' locks '+locked,()=>{
  const wheels=fixture(count,condition),setup={front:locked,middle:locked,rear:locked};
  const expected=condition==='grounded'?count*1000:condition==='one-lifted'?(count-2)*1000+(locked?1000:700):0;
  assert.equal(runAllocator(wheels,true,false,10000,setup,0),expected);
  assert.equal(runAllocator(wheels,false,true,-10000,setup,0),-expected||0);
 });
}
test('P01 allocator preserves brake, winch and slope-fallback exclusions',()=>{
 const wheels=fixture(4,'grounded'),setup={};
 for(const flags of [[true,false,false],[false,true,false],[false,false,true]])assert.equal(runAllocator(wheels,false,true,-6000,setup,0,...flags),-6000);
});
test('P01 wheel-speed coupling enabled in both drive modes',()=>{
 assert.ok(source.includes("const diffWheelBlend=(driveMode==='D'||driveMode==='R')&&!brake&&!winching?"));
});
