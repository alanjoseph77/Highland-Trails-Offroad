const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const code=src.split('/* COLLISION_PERF_HELPERS_START */')[1].split('/* COLLISION_PERF_HELPERS_END */')[0];
const {collisionQuery,collisionOffsets,obstaclePenetration}=vm.runInNewContext(code+'\n({collisionQuery,collisionOffsets,obstaclePenetration})');
test('radius-aware broadphase matches brute force including large and negative-cell obstacles',()=>{
 const grid=new Map(),objects=[{x:8.1,z:0,r:1},{x:17,z:0,r:13},{x:-7,z:-7,r:.5},{x:40,z:40,r:1},{x:0,z:0,r:.2}];
 for(const o of objects){let k=Math.floor(o.x/8)+','+Math.floor(o.z/8);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o)}
 const out=[];for(const [x,z,r] of [[0,0,4],[7.9,0,4],[-8,-8,2],[15,0,3],[0,0,0]]){const q=collisionQuery(grid,x,z,r,13,out),brute=objects.filter(o=>Math.hypot(x-o.x,z-o.z)<=r+o.r);assert.equal(q,out);assert.equal(q.length,brute.length);assert.ok(brute.every(o=>q.includes(o)))}
});
test('Mammoth shape has overlapping circles and detects between-axle obstacles',()=>{
 const off=collisionOffsets(2.65,1.017);assert.ok(off.length>=5);assert.equal(off[0],-2.65);assert.equal(off.at(-1),2.65);assert.ok(off.slice(1).every((v,i)=>v-off[i]<=1.017*1.65+1e-9));
 const hit={pen:0,nx:0,nz:0};obstaclePenetration(0,0,0,1,off,1.017,{x:0,z:1.325,r:.1},hit);assert.ok(hit.pen>0);
 const miss={pen:0,nx:0,nz:0};obstaclePenetration(0,0,0,1,off,1.017,{x:20,z:20,r:.1},miss);assert.equal(miss.pen,0);
});
test('coincident obstacle normal remains finite',()=>{const hit={pen:0,nx:0,nz:0};obstaclePenetration(0,0,0,1,[-1.5,0,1.5],.747,{x:0,z:0,r:.1},hit);assert.ok(hit.pen>0&&Number.isFinite(hit.nx))});
test('mobile river effects have an actual 100ms update interval',()=>assert.ok(src.includes('now-lastRiverFx>=100')));
