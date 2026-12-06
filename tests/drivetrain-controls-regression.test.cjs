// P11-J: drivetrain controls and traction allocation, using the real engine helpers.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const raw=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const cut=(a,b)=>{const i=raw.indexOf(a),j=raw.indexOf(b,i);assert.ok(i>=0&&j>i,a);return raw.slice(i,j)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const code=cut('function mammothAxleCapacity(','/* SIX_LOCK_HELPERS_END */')+cut('function isSixDrive()','// P06:')+cut('function mudAssist(','let brakeApply=')+cut('function gearboxRatio(','function engineTorqueFactor(')+cut('function setAxleLock(','\n$(\'psi\').oninput');
const ctx={clamp,lerp,smooth,contacts:Array(4).fill({}),vehicleIndex:0,setup:{psi:28,front:false,middle:false,rear:false},speed:0,low:false,syncMain4x4(){},toast(){}};
vm.createContext(ctx);vm.runInContext(code,ctx);
test('open, assisted and locked axle capacities respect available contact grip',()=>{
 for(const grip of [[0,1000],[200,900],[500,500],[0,0]]){
  const sum=grip.reduce((a,b)=>a+b,0),open=2*Math.min(...grip);
  assert.equal(ctx.mammothAxleCapacity(grip,false,0,1),open);
  const assisted=ctx.mammothAxleCapacity(grip,false,.35,1);
  assert.ok(assisted>=open&&assisted<=sum);
  assert.equal(ctx.mammothAxleCapacity(grip,true,.35,1),sum);
  assert.equal(ctx.mammothAxleCapacity(grip,true,.35,0),assisted);
 }
});
test('lock eligibility and switching speed for every vehicle slot',()=>{
 for(let i=0;i<7;i++){
  ctx.vehicleIndex=i;ctx.contacts=Array(i===6?6:4).fill({});ctx.speed=0;ctx.setup={psi:28,front:false,middle:false,rear:false};
  assert.equal(ctx.setAxleLock('front',true),i===0||i===6);
  assert.equal(ctx.setAxleLock('middle',true),i===6);
  assert.equal(ctx.setAxleLock('rear',true),true);
  for(const speed of [-4,4]){ctx.speed=speed;assert.equal(ctx.setAxleLock('rear',false),false);assert.equal(ctx.axleLocked('rear'),true);}
  ctx.speed=0;assert.equal(ctx.setAxleLock('rear',false),true);
 }
});
test('wheel speed coupling conserves pair mean in either direction',()=>{
 for(const sign of [-1,1]){
  const pair=[{omega:10*sign},{omega:2*sign}];
  ctx.mammothCouplePair(pair,false,1);assert.equal(pair[0].omega,10*sign);
  ctx.mammothCouplePair(pair,true,.5);assert.equal(pair[0].omega,8*sign);assert.equal(pair[1].omega,4*sign);
  ctx.mammothCouplePair(pair,true,1);assert.equal(pair[0].omega,6*sign);assert.equal(pair[1].omega,6*sign);
 }
});
test('4L increases gearing in both directions and mud bite remains bounded',()=>{
 for(const reverse of [false,true])for(let g=1;g<=6;g++)assert.ok(Math.abs(ctx.gearboxRatio(g,reverse,true)/ctx.gearboxRatio(g,reverse,false)-2.7)<1e-10);
 ctx.vehicleIndex=6;ctx.contacts=Array(6).fill({});ctx.speed=0;ctx.setup={psi:28,front:false,middle:false,rear:false};
 ctx.low=false;const high=ctx.mudAssist(1,0);ctx.low=true;const low=ctx.mudAssist(1,0);
 assert.ok(low.rangeBite>high.rangeBite);
 ctx.setup.front=ctx.setup.middle=ctx.setup.rear=true;const locked=ctx.mudAssist(1,0);assert.ok(locked.lockBite>low.lockBite);assert.equal(locked.lockedCount,3);
 ctx.speed=12;assert.equal(ctx.mudAssist(1,0).lockBite,1);
 assert.equal(ctx.mudAssist(0,0).rangeBite,1);
});
