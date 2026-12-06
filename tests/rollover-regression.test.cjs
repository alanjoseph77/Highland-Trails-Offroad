// P11-D: execute the actual rollover logic in a controlled physics context.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
function helper(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\n}',i);assert.ok(i>=0&&j>i);return src.slice(i,j+2)}
function rig({slope=0,ay=0,cg=.9,grounded=true,axles=2}={}){
 const contacts=Array.from({length:axles},(_,i)=>[-.9,.9].map(x=>({x,z:i*1.8-(axles-1)*.9,h:x*Math.tan(slope),contact:grounded}))).flat();
 const ctx={contacts,gravity:9.81,tyreLoadAx:0,tyreLoadAy:ay,tipTime:0,overturned:false,tipSide:1,speed:10,throttle:1,turnRate:0,rpm:3000,roll:0,velocity:{set(){}},recoverOverlay:{hidden:true},releaseInputs(){},toast(){},stabilityCG:()=>cg,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),lerp:(a,b,t)=>a+(b-a)*t};
 const h=vm.runInNewContext(helper('stabilityProjection')+'\n'+helper('rolloverTick')+'\n({stabilityProjection,rolloverTick})',ctx);
 return {ctx,h};
}
test('flat stationary and moderate cornering remain stable for 4x4 and 6x6',()=>{for(const axles of [2,3])for(const ay of [0,-3,3]){const {ctx,h}=rig({axles,ay});for(let i=0;i<180;i++)h.rolloverTick(1/60);assert.equal(ctx.overturned,false)}});
test('sustained dangerous cross slope tips downhill on either side',()=>{for(const sign of [-1,1])for(const axles of [2,3]){const {ctx,h}=rig({slope:sign*1.0,axles});for(let i=0;i<120;i++)h.rolloverTick(1/60);assert.equal(ctx.overturned,true);assert.equal(ctx.tipSide,sign);assert.equal(ctx.recoverOverlay.hidden,false)}});
test('airborne and brief transient contact cannot trigger rollover',()=>{const {ctx,h}=rig({slope:1.1,grounded:false});for(let i=0;i<180;i++)h.rolloverTick(1/60);assert.equal(ctx.overturned,false);ctx.contacts[0].contact=true;for(let i=0;i<180;i++)h.rolloverTick(1/60);assert.equal(ctx.overturned,false);for(const w of ctx.contacts)w.contact=true;h.rolloverTick(1/60);assert.equal(ctx.overturned,false)});
test('higher center of gravity increases lateral load projection',()=>{const {h}=rig();const low=h.stabilityProjection(.2,0,0,4,.65),high=h.stabilityProjection(.2,0,0,4,1.2);assert.ok(Math.abs(high.x)>Math.abs(low.x));assert.equal(Math.abs(h.stabilityProjection(0,0,0,0,.9).x),0)});
test('dangerous cornering requires sustained lateral loading',()=>{const {ctx,h}=rig({ay:15});for(let i=0;i<5;i++)h.rolloverTick(1/60);assert.equal(ctx.overturned,false);for(let i=0;i<120;i++)h.rolloverTick(1/60);assert.equal(ctx.overturned,true)});
