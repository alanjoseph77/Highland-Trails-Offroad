// P11-L: numerical stress matrix for the actual mission terrain models.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const model=(file,name)=>{const s=fs.readFileSync(path.join(__dirname,'../missions',file),'utf8'),a=s.indexOf('function '+name+'(){'),b=s.indexOf('function install',a);assert.ok(a>=0&&b>a);return vm.runInNewContext(s.slice(a,b)+'\n'+name+'()')};
const mud=model('mission-1/Mission01_Mud_Quarry_V7_Force_Balance.html','createSoilModel7');
const river=model('mission-2/Mission02_River_Crossing.html','createRiverPhysics2');
const rock=model('mission-3/Mission03_Rock_Garden.html','createRockPhysics3');
const rain=model('mission-5/Mission05_Monsoon_Ghat_Climb.html','createMonsoonPhysics5');
const forest=model('mission-6/Mission06_Forest_Expedition.html','createForestPhysics6');
const masses=[2250,2900,2240,2570,2380,2150,3750];
const finite=(x,min,max)=>assert.ok(Number.isFinite(x)&&x>=min&&x<=max,String(x));
test('deep soil stress: sink, shear, resistance and drag stay bounded across pressure and wheel loads',()=>{
 for(const q of [0,.15,.5,.85,1])for(const psi of [14,28,40])for(const load of [0,.35,1,1.8,3]){
  const sink=mud.sink(q,load,psi);finite(sink,0,.32);
  for(const low of [false,true])for(const locked of [false,true])finite(mud.grip(q,.5,.4,psi,low,locked,locked),.14,1.35);
  finite(mud.resistance(q,sink,load,1,psi),0,1);
 }
 assert.ok(mud.sink(1,1,40)>mud.sink(1,1,14));assert.ok(mud.sink(1,1,28)>mud.sink(.5,1,28));
 assert.ok(mud.grip(1,.2,.2,14,true,true,true)>mud.grip(1,.2,.2,40,false,false,false));
 for(const mass of masses)for(const dt of [1/120,1/60,1/30])for(const v of [-20,-.01,0,.01,20]){
  const drag=mud.drag(v,1e7,mass,dt);const after=v-drag/mass*dt;
  assert.ok(Math.abs(after)<=Math.abs(v)+1e-9);assert.ok(v*after>=-1e-9);
 }
});
test('river stress: drag opposes motion and scales with mass, depth and speed',()=>{
 for(const mass of masses)for(const depth of [0,.12,.4,1,2])for(const speed of [-25,-5,0,5,25]){
  const drag=river.waterDragForce(speed,depth,mass);
  assert.ok(Number.isFinite(drag)&&drag*speed>=0);
  assert.ok(Math.abs(drag+river.waterDragForce(-speed,depth,mass))<1e-8);
  finite(river.riverCurrentForce(depth,1,mass),0,mass);
  for(const limit of [.4,.86,1.04]){const d=river.effectiveDepth(depth,speed,limit);finite(d.effDepth,0,depth+.141);finite(d.ratio,0,6);}
 }
 assert.ok(river.waterDragForce(5,1,2250)>river.waterDragForce(5,.4,2250));
 assert.ok(river.effectiveDepth(.8,9,.86).splashPenalty>river.effectiveDepth(.8,2,.86).splashPenalty);
 assert.ok(river.effectiveDepth(.8,2.5,.86).bowBonus>0);
});
test('rock crawl: grip, low-range pull and cross-axle support under extreme grades',()=>{
 for(const psi of [14,28,40])for(const grade of [-1,-.5,0,.5,1])for(const low of [false,true]){
  finite(rock.rockGrip(psi,low,grade),.74,1.28);
  for(const speed of [-15,0,2,15])for(const drive of [-1000,0,1000]){
   const f=rock.crawlDriveScale(drive,speed,low,grade);assert.ok(Number.isFinite(f)&&f*drive>=0);finite(Math.abs(f),0,1380.001);
  }
 }
 for(const total of [4,6])for(let loaded=0;loaded<=total;loaded++){
  const open=rock.crossAxlePenalty(loaded,total,false,false,false),locked=rock.crossAxlePenalty(loaded,total,true,true,true);
  finite(open,0,1);finite(locked,0,1);assert.ok(locked>=open);
 }
 assert.ok(rock.rockGrip(14,true,.5)>rock.rockGrip(40,false,.5));
});
test('monsoon grip and hill torque stay finite at wet hairpins and steep inclines',()=>{
 for(const surface of ['Asphalt','Rock','Dirt trail','Wet mud','Deep mud','Water','Grass'])for(const grade of [-1,-.2,0,.2,1])for(const psi of [14,28,40])for(const low of [false,true]){
  const dry=rain.wetGrip(surface,grade,0,low,psi,true),wet=rain.wetGrip(surface,grade,.5,low,psi,true);
  finite(dry,.46,1.18);finite(wet,.46,1.18);assert.ok(wet<=dry);
  for(const v of [-10,0,2,10]){const f=rain.driveAdjust(1000,v,grade,true,low);finite(f,839,1161);}
 }
 assert.ok(rain.driveAdjust(1000,1,.3,true,true)>rain.driveAdjust(1000,1,.3,true,false));
});
test('forest terrain transitions prioritize flooded and deep mud sections',()=>{
 for(const kind of [0,1,2,3])for(const ratio of [0,1,1.5,2]){
  assert.equal(forest.surfaceFor(kind,ratio,1,.1),'Water');
  assert.equal(forest.surfaceFor(kind,ratio,.8,0),'Deep mud');
  assert.equal(forest.surfaceFor(kind,ratio,.4,0),'Wet mud');
 }
 assert.equal(forest.surfaceFor(1,.5,0,0),'Rock');assert.equal(forest.surfaceFor(0,.5,0,0),'Dirt trail');
 assert.equal(forest.surfaceFor(0,2,0,0),'Grass');
});
