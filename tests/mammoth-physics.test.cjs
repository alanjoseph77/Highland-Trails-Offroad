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
 assert.ok(source.includes('if(!brake&&!winching&&Math.abs(drive)>1e-6)'));
 assert.ok(source.includes('drive=signedTractionLimit(drive,axleCapacity)'));
 assert.ok(source.includes('drive=signedTractionLimit(drive,p03Capacity)'));
});
