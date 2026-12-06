// P11-C: actual mud and tyre setup helpers under controlled terrain inputs.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
function helper(name){const start=src.indexOf('function '+name+'(');assert.ok(start>=0);const end=src.indexOf('\n}',start);if(['terrainSink','terrainResistance','tractionSetup'].includes(name))return src.slice(start,src.indexOf('\n',start));return src.slice(start,end+2)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const setup={psi:28},custom=[{tyre:0}],contacts=[{contact:true,wx:0,wz:0},{contact:false,wx:0,wz:0}];
let sf='Deep mud',locks=[];
const ctx={clamp,lerp,smooth,setup,custom,contacts,vehicleIndex:0,surface:()=>sf,mudMask:()=>.95,axleLocked:r=>locks.includes(r),low:false,speed:0};
const names=['terrainSink','terrainResistance','tractionSetup','mudAssist','mudBreakaway'];
const h=vm.runInNewContext(names.map(helper).join('\n')+'\n({'+names.join(',')+'})',ctx);
test('deep mud sinks more than wet mud and firm ground',()=>{setup.psi=28;sf='Deep mud';const deep=h.terrainSink(0,0);sf='Wet mud';assert.ok(deep>h.terrainSink(0,0));sf='Asphalt';assert.equal(h.terrainSink(0,0),0)});
test('lower tyre pressure reduces sinking and improves mud traction',()=>{sf='Deep mud';setup.psi=28;const sink=h.terrainSink(0,0),grip=h.tractionSetup(1,0);setup.psi=16;assert.ok(h.terrainSink(0,0)<sink);assert.ok(h.tractionSetup(1,0)>grip)});
test('airborne tyres do not contribute terrain sink resistance',()=>{sf='Deep mud';setup.psi=28;const sink=h.terrainSink(0,0);assert.ok(Math.abs(h.terrainResistance()-sink*1.15/2)<1e-12)});
test('low range and locks improve deep mud assistance without infinite grip',()=>{setup.psi=28;ctx.low=false;locks=[];const base=h.mudAssist(1.6,0);ctx.low=true;locks=['front','rear'];const aided=h.mudAssist(1.6,0);assert.ok(aided.rangeBite>base.rangeBite&&aided.lockBite>base.lockBite&&aided.mudMax>base.mudMax);assert.ok(aided.rangeBite*aided.lockBite<2)});
test('soil resistance stalls insufficient torque but allows breakaway above capacity',()=>{for(const sign of [-1,1]){const m=2000,dt=1/60;assert.ok(Math.abs(h.mudBreakaway(0,sign*1000,m,dt,2000)-sign*1000)<1e-9);assert.equal(h.mudBreakaway(0,sign*4000,m,dt,2000),sign*2000)}});
