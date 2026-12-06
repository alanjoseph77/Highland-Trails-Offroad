// P11-G: run the actual recovery wrapper against dirty simulation state.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const start=src.indexOf('const resetBase=reset;reset=function(...a)'),end=src.indexOf('\n',start);
assert.ok(start>=0&&end>start);
const wrapper=src.slice(start,end);
test('recovery clears transient state and forwards spawn arguments',()=>{
 const hill={mode:'R',remaining:1,armed:true};
 let called=0,released=0,args;
 const ctx={overturned:true,tipTime:3,tipSide:-1,shiftWait:.4,shiftCut:.2,brakeApply:1,mudBogWarn:2,brakeNow:true,reverseNow:true,recoverOverlay:{hidden:false},getHillState:()=>hill,releaseInputs:()=>released++,reset:(...a)=>{called++;args=a;hill.remaining=0;hill.armed=false;return 'base';}};
 vm.runInNewContext(wrapper,ctx);
 assert.equal(ctx.reset('spawn',1.5),'base');
 assert.equal(called,1);assert.equal(released,1);assert.deepEqual(args,['spawn',1.5]);
 for(const k of ['tipTime','shiftWait','shiftCut','brakeApply','mudBogWarn'])assert.equal(ctx[k],0);
 for(const k of ['overturned','brakeNow','reverseNow'])assert.equal(ctx[k],false);
 assert.equal(ctx.tipSide,1);assert.equal(ctx.recoverOverlay.hidden,true);assert.equal(hill.mode,null);assert.equal(hill.remaining,0);assert.equal(hill.armed,false);
});
test('offline game contains the same recovery wrapper',()=>{
 const generated=fs.readFileSync(path.join(__dirname,'../src/game.generated.js'),'utf8');
 assert.ok(generated.includes(wrapper));
});
