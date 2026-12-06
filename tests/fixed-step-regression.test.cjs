// P11-F: run the actual frame accumulator with synthetic display schedules.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const start=src.indexOf('function frame(now)'),end=src.indexOf('effects(dt,now/1000)',start);
assert.ok(start>=0&&end>start);
const prefix=src.slice(start,end);
const frame=vm.runInNewContext('(function(){let last=0,acc=0,steps=0,seconds=0,paused=false,garageOpen=false,overturned=false;const document={hidden:false},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const noop=()=>{};const requestAnimationFrame=noop,dynResTick=noop,audioTick=noop,renderGarage=noop,careerTick=noop,conditionTick=noop,rolloverTick=noop,cockpitRead={};function stepPhysics(dt){steps++;seconds+=dt;}'+prefix+'}else acc=0;}return {frame,state:()=>({steps,seconds,acc}),hidden:v=>document.hidden=v,pause:v=>paused=v,garage:v=>garageOpen=v};})');
function run(hz,duration=4){const r=frame();for(let i=1;i<=hz*duration;i++)r.frame(i*1000/hz);return r.state();}
test('30, 60 and 120 FPS keep the 60 Hz simulation clock within one tick',()=>{for(const hz of [30,60,120]){const r=run(hz);assert.ok(Math.abs(r.steps-240)<=1);assert.ok(Math.abs(r.seconds-4)<=1/60+1e-10);assert.ok(r.acc>=-1e-10&&r.acc<1/60+1e-10)}});
test('irregular frame pacing above 20 FPS does not change total simulation time',()=>{const r=frame();let now=0;while(now<4000){now=Math.min(4000,now+([11,24,37,16][Math.floor(now)%4]));r.frame(now)}assert.ok(Math.abs(r.state().steps-240)<=1)});
test('hidden tab discards elapsed time instead of catching up in a burst',()=>{const r=frame();r.frame(1000/60);const before=r.state().steps;r.hidden(true);r.frame(10000);r.hidden(false);r.frame(10000+1000/60);assert.ok(r.state().steps-before<=1)});
test('pause and garage discard pending physics ticks',()=>{for(const mode of ['pause','garage']){const r=frame();r.frame(10);r[mode](true);r.frame(20);assert.equal(r.state().acc,0);assert.equal(r.state().steps,0);r[mode](false);r.frame(30);assert.equal(r.state().steps,0)}});
test('long stall is bounded to three physics ticks rather than a spiral of death',()=>{const r=frame();r.frame(5000);assert.ok(r.state().steps<=3);assert.ok(r.state().seconds<=.05+1e-10)});
