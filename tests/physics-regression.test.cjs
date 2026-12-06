// P11: numerical regression checks against the actual game helpers.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
function helper(name){
 const start=src.indexOf('function '+name+'(');
 assert.ok(start>=0,name+' missing');
 const end=src.indexOf('\n}',start);
 assert.ok(end>start);
 return src.slice(start,end+2);
}
const names=['speedSteering','mudBreakaway','signedTractionLimit','mammothAxleCapacity'];
const {speedSteering,mudBreakaway,signedTractionLimit,mammothAxleCapacity}=vm.runInNewContext(names.map(helper).join('\n')+'\n({'+names.join(',')+'})',{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
test('4x4 and 6x6 symmetric forward/reverse axle capacity',()=>{
 for(const axles of [[[1000,1000],[0,1000]],[[1000,1000],[0,1000],[500,900]]]){
  for(const locked of [false,true]){
   const cap=axles.reduce((sum,a)=>sum+mammothAxleCapacity(a,locked,.35,1),0);
   assert.ok(cap<=axles.flat().reduce((a,b)=>a+b,0));
   assert.equal(signedTractionLimit(10000,cap),cap);
   assert.equal(signedTractionLimit(-10000,cap),-cap);
  }
 }
});
test('lock increases usable split grip but cannot generate airborne traction',()=>{
 assert.ok(mammothAxleCapacity([0,1000],true,.35,1)>mammothAxleCapacity([0,1000],false,.35,1));
 assert.equal(mammothAxleCapacity([0,0],true,.35,1),0);
 assert.equal(mammothAxleCapacity([0,1000],true,.35,0),350);
});
test('mud breakaway resists both directions without generating motion',()=>{
 for(const dt of [1/30,1/60,1/120]){
  for(const sign of [-1,1]){
   const mass=2000,v=sign*.1,force=sign*300,capacity=50000;
   const predicted=v+force/mass*dt;
   const after=predicted-mudBreakaway(v,force,mass,dt,capacity)/mass*dt;
   assert.ok(Math.abs(after)<1e-10);
   assert.equal(mudBreakaway(0,sign*100,mass,dt,500),sign*100);
  }
  assert.equal(Math.abs(mudBreakaway(0,0,2000,dt,500)),0);
 }
});
test('steering radius increases with speed in forward and reverse',()=>{
 for(const wb of [2.5,3.7,4.32])for(const mu of [.3,.8,1.2]){
  let previous=Infinity;
  for(const v of [0,5,10,20,30]){
   const e=speedSteering(v,wb,mu);
   assert.ok(e.curvature>0&&e.curvature<=previous);
   assert.ok(v*v*e.curvature<=e.budget+1e-9);
   assert.equal(e.curvature,speedSteering(-v,wb,mu).curvature);
   previous=e.curvature;
  }
 }
});
