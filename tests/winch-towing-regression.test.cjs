// P11-K: test the actual shared winch and tow logic, plus Night Rescue force helpers.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),raw=read('src/game.html');
const cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)};
test('winch selects nearest eligible dry anchor and releases on second press',async()=>{
 const {Vector3}=await import('three');const V=(...a)=>new Vector3(...a);
 const ctx={pos:V(),winching:false,winchTarget:null,solid:[{x:2,z:0,r:1},{x:5,z:0,r:.1},{x:6,z:0,r:1},{x:8,z:0,r:1},{x:12,z:0,r:1},{x:25,z:0,r:1}],waterDepth:x=>x===6?.2:0,ground:()=>2,V,toast(){}};
 vm.createContext(ctx);vm.runInContext(cut(raw,'function toggleWinch()','// V65:'),ctx);
 ctx.toggleWinch();assert.equal(ctx.winching,true);assert.equal(ctx.winchTarget.x,8);assert.equal(ctx.winchTarget.y,2.6);
 ctx.toggleWinch();assert.equal(ctx.winching,false);assert.equal(ctx.winchTarget,null);
 ctx.solid=[];ctx.toggleWinch();assert.equal(ctx.winching,false);
});
test('winch pull is directed, speed limited, and cancelled by braking or reaching anchor',async()=>{
 const {Vector3}=await import('three');const V=(...a)=>new Vector3(...a);
 const snippet=cut(raw,'if(winching&&winchTarget){let delta=','// Suppress excessive sideways velocity');
 const ctx={pos:V(),velocity:V(),winching:true,winchTarget:V(10,3,0),brake:false,dt:1/60};vm.createContext(ctx);
 for(let i=0;i<180;i++)vm.runInContext(snippet,ctx);
 assert.ok(ctx.velocity.x>0&&ctx.velocity.length()<=3+1e-9);assert.equal(ctx.velocity.y,0);
 ctx.brake=true;vm.runInContext(snippet,ctx);assert.equal(ctx.winching,false);assert.equal(ctx.winchTarget,null);
 ctx.brake=false;ctx.winching=true;ctx.winchTarget=V(3,0,0);vm.runInContext(snippet,ctx);assert.equal(ctx.winching,false);
});
test('base towing pauses cleanly, follows ground and awards rescue only once',async()=>{
 const {Vector3}=await import('three');const V=(...a)=>new Vector3(...a);
 const rescued={stuck:true,parked:false,g:{position:V(0,0,-12),rotation:{}}};
 const ctx={tow:rescued,towDistance:39,towLast:V(-1,0,0),pos:V(),yaw:0,speed:0,lastSafe:V(),V,ground:()=>2,towLine:{},towGeo:{attributes:{position:{setXYZ(){}}}},career:{cash:0},saveCareer(){},careerUI(){},towBtn:{},toast(){}};
 vm.createContext(ctx);vm.runInContext(cut(raw,'function towTick(dt){','\nconst missions='),ctx);
 ctx.towTick(0);assert.equal(ctx.towDistance,39);assert.equal(ctx.career.cash,0);
 ctx.speed=3;ctx.towTick(1/60);assert.equal(ctx.career.cash,0);assert.equal(rescued.g.position.y,2);
 ctx.speed=0;ctx.towTick(1/60);assert.equal(ctx.career.cash,250);assert.equal(ctx.tow,null);assert.equal(rescued.stuck,false);assert.equal(ctx.towLine.visible,false);
 ctx.towTick(1/60);assert.equal(ctx.career.cash,250);
});
test('Night Rescue cable tension and drag are bounded and terrain dependent',()=>{
 const src=read('missions/mission-4/Mission04_Night_Rescue.html');
 const p=vm.runInNewContext(cut(src,'function createNightRescuePhysics4(){','function installNightRescue(){')+'\ncreateNightRescuePhysics4()');
 assert.equal(p.cableTension(4,6.6),0);assert.equal(p.cableTension(100,6.6),9800);
 assert.ok(p.cableTension(8,6.6)>p.cableTension(7,6.6));
 assert.equal(p.towDragForce(1850,0,0,false),0);
 assert.ok(p.towDragForce(1850,2,0,true)>p.towDragForce(1850,2,0,false));
 assert.ok(p.towDragForce(1850,-2,0,false)<0);
 assert.ok(p.nightAssist(true,.3,true)>p.nightAssist(false,.3,true));assert.equal(p.nightAssist(true,.3,false),1);
});
