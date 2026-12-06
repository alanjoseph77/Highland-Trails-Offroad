const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const helpers=src.split('/* MP_SYNC_HELPERS_START */')[1].split('/* MP_SYNC_HELPERS_END */')[0];
const {mpVehicleIndex,mpValidDrive,mpFrontMask,mpResetHistory,mpCollision}=vm.runInNewContext(helpers+'\n({mpVehicleIndex,mpValidDrive,mpFrontMask,mpResetHistory,mpCollision})');
test('stable vehicle identity with legacy fallback',()=>{const names=['Jeep','RAM','Ridge','Toyota','Bronco','Pajero','Highland Mammoth X6'];assert.equal(mpVehicleIndex({v:6},names),6);assert.equal(mpVehicleIndex({v:1,vn:names[6]},names),6);assert.equal(mpVehicleIndex({v:0,vn:'unknown'},names),-1)});
test('reject malformed drive packets',()=>{const p={x:0,y:1,z:0,yw:1,p:0,r:0,sp:5,st:.1};assert.ok(mpValidDrive(p));assert.ok(!mpValidDrive({...p,x:null}));assert.ok(!mpValidDrive({...p,sp:Infinity}));assert.ok(!mpValidDrive({...p,z:1e9}))});
test('only the two front Mammoth wheels steer',()=>assert.deepEqual(Array.from(mpFrontMask([-2.27,-.94,2.05,-2.27,-.94,2.05])),[false,false,true,false,false,true]));
test('clear interpolation on context changes',()=>{const p={map:'valley',want:6,garage:false};assert.ok(mpResetHistory(p,'mission06',6,false));assert.ok(mpResetHistory(p,'valley',6,true));assert.ok(mpResetHistory(p,'valley',2,false));assert.ok(!mpResetHistory(p,'valley',6,false))});
test('length-aware collision and coincident positions',()=>{const a={x:0,z:0,yaw:0,length:3.5,width:1.13},b={...a,z:5};assert.ok(mpCollision(a,b).pen>0);assert.equal(mpCollision(a,{...b,z:9}),null);assert.ok(Number.isFinite(mpCollision(a,a).nx))});
