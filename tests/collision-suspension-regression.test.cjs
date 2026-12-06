// P11-E: continuous collision and analytic suspension regression checks.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
function helper(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\n}',i);assert.ok(i>=0&&j>i);return src.slice(i,j+2)}
const dampStart=src.indexOf('function damp('),dampEnd=src.indexOf('\n',dampStart);
const names=['sweptCircleTime','sweepVehicleObstacle','collisionOffsets','chassisDamp'];
const h=vm.runInNewContext(src.slice(dampStart,dampEnd)+'\n'+names.map(helper).join('\n')+'\n({'+names.join(',')+'})');
test('high-speed sweep detects obstacles even when endpoints are clear',()=>{
 for(const travel of [10,20,40]){const t=h.sweptCircleTime(-travel/2,0,travel,0,0,0,1);assert.ok(Math.abs(t-(travel/2-1)/travel)<1e-12)}
 assert.equal(h.sweptCircleTime(-5,3,10,0,0,0,1),Infinity);
});
test('touching obstacle allows retreat, but blocks inward motion',()=>{
 assert.equal(h.sweptCircleTime(-1,0,-3,0,0,0,1),Infinity);
 assert.equal(h.sweptCircleTime(-1,0,3,0,0,0,1),0);
});
test('4x4 and 6x6 swept footprints stop at first obstacle with unit normal',()=>{
 for(const half of [1.8,2.65]){
 const hit={t:Infinity,nx:0,nz:0};
 h.sweepVehicleObstacle(0,-10,0,10,0,1,h.collisionOffsets(half,1),1,{x:0,z:0,r:.5},hit);
 assert.ok(Math.abs(hit.t-(10-half-1.5)/20)<1e-12);
 assert.ok(Math.abs(Math.hypot(hit.nx,hit.nz)-1)<1e-12);
 assert.ok(hit.nz<0);
 }
});
test('damped chassis converges without runaway bounce',()=>{
 for(const zeta of [.88,1])for(const dt of [1/30,1/60,1/120]){
 let y=1.5,v=0;
 for(let i=0;i<Math.round(2/dt);i++){[y,v]=h.chassisDamp(y,v,1,12,zeta,dt);assert.ok(Number.isFinite(y)&&Number.isFinite(v));assert.ok(y>.98&&y<=1.500001)}
 assert.ok(Math.abs(y-1)<1e-6&&Math.abs(v)<1e-5);
 }
});
test('analytic suspension response agrees across physics time steps',()=>{
 const results=[30,60,120].map(hz=>{let y=1.5,v=-.3;for(let i=0;i<hz/2;i++)[y,v]=h.chassisDamp(y,v,1,12,.88,1/hz);return [y,v]});
 for(const p of results)assert.ok(Math.abs(p[0]-results[0][0])<1e-10&&Math.abs(p[1]-results[0][1])<1e-10);
});
