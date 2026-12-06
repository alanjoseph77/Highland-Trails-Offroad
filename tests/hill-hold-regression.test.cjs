// P11-B: exercise the live hill state and brake impulse blocks without WebGL.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
function between(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,'physics block missing');return src.slice(i,j)}
const hillCode=between('if(hill.mode!==driveMode||winching||slopeAngle','brake=serviceBrake||flatHold;')+'return {hold,flatHold};';
const brakeCode=between('if(brake||hold){\n const pressure=hold?','// V64: Progressive cornering assistance');
const hillStep=vm.runInNewContext('(function(hill,driveMode,winching,slopeAngle,slow,serviceBrake,rawGas,rawBack,dt){let hold=false;'+hillCode+'})');
const brakeStep=vm.runInNewContext('(function({hold=false,brake=true,hill={remaining:2},brakeApply=1,v=0,lat=0,Fz=0,Fx=0,mass=2000,dt=1/60,p02Grip=5}){let p03BrakeUsed=0,brakeHolds=false;'+brakeCode+'return {v:v+Fz/mass*dt,lat:lat+Fx/mass*dt,brakeHolds,p03BrakeUsed};})');
test('flat idle hold only with no input, low speed and no winch',()=>{
 for(const mode of ['D','R']){const h={mode,remaining:0,armed:false};
 assert.equal(hillStep(h,mode,false,0,true,false,false,false,1/60).flatHold,true);
 assert.equal(hillStep(h,mode,false,0,true,false,true,false,1/60).flatHold,false);
 assert.equal(hillStep(h,mode,true,0,true,false,false,false,1/60).flatHold,false);
 assert.equal(hillStep(h,mode,false,0,false,false,false,false,1/60).flatHold,false);}
});
test('hill hold arms under braking and expires after release',()=>{
 const h={mode:'D',remaining:0,armed:false},dt=1/60;
 hillStep(h,'D',false,.2,true,true,false,true,dt);assert.equal(h.armed,true);
 assert.equal(hillStep(h,'D',false,.2,true,false,false,false,dt).hold,true);
 for(let i=0;i<121;i++)hillStep(h,'D',false,.2,true,false,false,false,dt);
 assert.equal(h.remaining,0);
});
test('hill hold clears on gear change, winch or flat ground',()=>{
 for(const [mode,winch,slope] of [['R',false,.2],['D',true,.2],['D',false,0]]){
 const h={mode:'D',remaining:1,armed:true};
 assert.equal(hillStep(h,mode,winch,slope,true,false,false,false,1/60).hold,false);
 assert.equal(h.armed,false);}
});
test('brake impulse holds only within available friction and never reverses velocity',()=>{
 for(const dt of [1/30,1/60,1/120])for(const sign of [-1,1]){
 const held=brakeStep({Fz:sign*2000,dt});assert.ok(Math.abs(held.v)<1e-12);assert.equal(held.brakeHolds,true);
 const slip=brakeStep({Fz:sign*20000,dt});assert.ok(sign*slip.v>0);assert.equal(slip.brakeHolds,false);
 const airborne=brakeStep({Fz:sign*2000,dt,p02Grip:0});assert.ok(sign*airborne.v>0);
 }
});
