const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const code=src.split('/* SIX_LOCK_HELPERS_START */')[1].split('/* SIX_LOCK_HELPERS_END */')[0];
const {mammothAxleGroups,mammothAxleCapacity,mammothCouplePair}=vm.runInNewContext(code+'\n({mammothAxleGroups,mammothAxleCapacity,mammothCouplePair})');
const wheels=[-2.27,-.94,2.05].flatMap(z=>[-.955,.955].map((x,i)=>({x,z,omega:i?8:2})));
test('three independent axle roles and locks',()=>{
 const groups=mammothAxleGroups(wheels);assert.equal(groups.map(a=>a.role).join(','),'front,middle,rear');assert.ok(groups.every(a=>a.wheels.length===2));
 for(const role of ['front','middle','rear']){
  const local=mammothAxleGroups(wheels.map(w=>({...w})));
  for(const a of local){assert.equal(mammothAxleCapacity([0,1000],a.role===role,0,1),a.role===role?1000:0);mammothCouplePair(a.wheels,a.role===role,1);}
  assert.ok(local.every(a=>a.wheels[0].omega===(a.role===role?5:2)&&a.wheels[1].omega===(a.role===role?5:8)));
 }
});
test('high speed fade, open TC, airborne axle',()=>{assert.equal(mammothAxleCapacity([0,1000],true,0,0),0);assert.equal(mammothAxleCapacity([0,1000],false,.7,1),700);assert.equal(mammothAxleCapacity([0,0],true,0,1),0)});
