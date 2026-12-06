// P11-I: exercise actual model geometry and shared vehicle physics helpers.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const raw=read('src/game.html');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const section=(a,b)=>{const i=raw.indexOf(a),j=raw.indexOf(b,i);assert.ok(i>=0&&j>i,a);return raw.slice(i,j)};
const helperCode=section('function speedSteering(','let driveMode=')+section('function sixWheelLongitudinalWeights(','/* MAMMOTH_PHYSICS_HELPERS_END */')+section('function updateTyreLoads(','/* SIX_LOCK_HELPERS_START */')+section('function mammothAxleGroups(','function mammothAxleCapacity(');
const configureCode=section('function configureVehicle(i,next)','function animateGuest(');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(b)),a+' != '+b);
test('all seven model profiles drive geometry, steering, power cap and tyre load',async()=>{
 const THREE=await import('three');
 const gradient={addColorStop(){}};
 const document={createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext(){return new Proxy({}, {get(o,k){if(k in o)return o[k];if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='getImageData'||k==='createImageData')return (a,b,c,d)=>({data:new Uint8ClampedArray(4*(c||a)*(d||b))});return ()=>{};}});}};}};
 const defs=new Function('THREE','document','renderer','return ('+read('models/vehicles.js')+')')(THREE,document,{capabilities:{getMaxAnisotropy:()=>1}});
 const mammoth=await import('../models/mammoth-x6.mjs');
 // Use explicit stock Jeep/TRX geometry fixtures; four guest SUVs and Mammoth use real model factories.
 const jeepWheels=[-1,1].flatMap(side=>[-1.505,1.505].map(z=>({x:side*.83,z,front:z>0,contact:true,load:1})));
 const guest=(root,positions,profile)=>({root,profile,wheelBase:positions.map(p=>{const w=new THREE.Group();w.position.set(...p);root.add(w);return {w};})});
 const trx=guest(new THREE.Group(),[-.94,.94].flatMap(x=>[-1.78,1.82].map(z=>[x,.48,z])),undefined);
 const models=[['Jeep Rubicon',null],['RAM TRX',trx],...defs.map(d=>{const v=d.create();return [d.name,{...v,wheelBase:v.wheelAssemblies.map(w=>({w}))}]}),['Highland Mammoth X6',(()=>{const v=mammoth.createMammothX6(THREE);const p=raw.match(/v\.profile=(\{mass:3750[^;]+\});/);assert.ok(p);return {...v,profile:vm.runInNewContext('('+p[1]+')'),wheelBase:v.wheelAssemblies.map(w=>({w}))}})()]];
 assert.equal(models.length,7);
 const powers=[];
 const ctx={clamp,lerp,gravity:9.81,tyreLoadAx:0,tyreLoadAy:0,stabilityCG:()=>.8,wheels:jeepWheels,originalModel:{position:{}},$:()=>null,V:()=>new THREE.Vector3(),driveProfile:null,R:0,CH:0,WB:0,WHEEL_Y:0,contacts:[]};
 vm.createContext(ctx);vm.runInContext(helperCode+configureCode,ctx);
 const powerExpression=raw.match(/const powerCap=([^;]+);/)[1];
 for(const [i,[name,model]] of models.entries()){
  ctx.configureVehicle(i,model);const {driveProfile:p,contacts,WB}=ctx;
  for(const key of ['mass','power','drive','r','ch','width','halfLength'])assert.ok(Number.isFinite(p[key])&&p[key]>0,name+' '+key);
  assert.ok(Number.isFinite(WB)&&WB>=2,name+' wheelbase');
  assert.equal(contacts.length,i===6?6:4,name);
  assert.equal(contacts.filter(w=>w.front).length,2,name);
  if(i===6)assert.equal(new Set(contacts.map(w=>w.axleRole)).size,3);
  const low=ctx.speedSteering(0,WB,.8),high=ctx.speedSteering(25,WB,.8);
  near(low.curvature,Math.tan(.76)/WB);assert.ok(high.curvature<low.curvature);
  assert.ok(high.curvature*625<=high.budget+1e-9);
  ctx.tyreLoadAx=0;ctx.tyreLoadAy=0;ctx.updateTyreLoads(p.mass,1);
  near(contacts.reduce((n,w)=>n+w.tyreDynamicLoad,0),p.mass*9.81);
  const frontLoad=()=>contacts.filter(w=>w.front).reduce((n,w)=>n+w.tyreDynamicLoad,0);
  const staticFront=frontLoad();ctx.tyreLoadAx=3;ctx.updateTyreLoads(p.mass,1);assert.ok(frontLoad()<staticFront,name+' acceleration load transfer');
  ctx.tyreLoadAx=-3;ctx.updateTyreLoads(p.mass,1);assert.ok(frontLoad()>staticFront,name+' braking load transfer');
  near(contacts.reduce((n,w)=>n+w.tyreDynamicLoad,0),p.mass*9.81);
  contacts[0].contact=false;ctx.updateTyreLoads(p.mass,1);assert.equal(contacts[0].tyreDynamicLoad,0);contacts[0].contact=true;
  const power=vm.runInNewContext(powerExpression,{mass:p.mass,driveProfile:p,custom:[{power:0}],vehicleIndex:0,v:20,low:false});near(power,p.mass*p.power/20);powers.push(power/p.mass);
 }
 assert.equal(new Set(powers).size,7);
});
