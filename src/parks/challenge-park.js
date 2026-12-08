// ---- Challenge Park (V94): the full-size mission courses as open-world places, south of Cliffside's lake shore. ----
// Included by scripts/bundle-extensions.cjs inside the Cliffside extension's create() scope, so it shares Cliffside's
// helpers (THREE, fb, noise, hash, mix, smooth, clamp, rnd, pineT, broadleafT, trunkMat, needleMat, leafMat, rockM).
// World coordinates throughout. Courses are built only when the player drives near them (no extra start-up time).
async function createChallengePark(K){
 const api=K.api,mobile=api.mobile,HALF=api.HALF,PB=K.bounds,TOP=PB.zMax,lerp=mix,TAU=Math.PI*2;
 const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
 const group=new THREE.Group();group.name='challenge-park';api.scene.add(group);
 // Seam with Cliffside: sample its driving height just north of the seam, every 2 m.
 const EX0=PB.xMin-10,edgeN=Math.ceil((PB.xMax-PB.xMin+20)/2)+1,edgeY=new Float32Array(edgeN);
 for(let i=0;i<edgeN;i++)edgeY[i]=K.cliffGround(EX0+i*2,TOP+.6);
 const edgeAt=x=>{const u=clamp((x-EX0)/2,0,edgeN-1.001),i=Math.floor(u);return lerp(edgeY[i],edgeY[i+1],u-i)};
 function rawBase(x,z){
  let h=17+7*(fb(x*.006+4,z*.006-3)-.5)+3*(fb(x*.021,z*.021)-.5);
  const rim=Math.max(smooth(PB.xMin+110,PB.xMin+12,x),smooth(PB.xMax-110,PB.xMax-12,x),smooth(PB.zMin+110,PB.zMin+12,z));
  h+=rim*(12+26*fb(x*.012+9,z*.012+2));
  return mix(edgeAt(x),h,smooth(TOP-1,TOP-75,z));
 }
 // ---- Courses: each is a mission's own 240 x 300 m terrain, placed at (cx,cz) with base height oy. ----
 const courses=[];
 // Mission 01 Mud Quarry (ported terrain, mud mask, puddles and soft-mud zones).
 {const way=[[-18,126],[-23,105],[-23,83],[-12,57],[3,34],[14,10],[19,-15],[10,-40],[-12,-62],[-17,-83],[-8,-103],[13,-128]];
  const p01=new THREE.CatmullRomCurve3(way.map(([x,z])=>V3(x,0,z)),false,'catmullrom',.5).getPoints(200);
  const g01=(x,z,a,b,c,d)=>Math.exp(-(((x-a)/c)**2)-(((z-b)/d)**2));
  const cx01=new Float32Array(301);for(let j=0;j<=300;j++){let z=j-150,best=1e9;for(let i=0;i<p01.length;i++){let d=Math.abs(p01[i].z-z);if(d<best){best=d;cx01[j]=p01[i].x}}}
  const center01=z=>{let t=clamp(z+150,0,299.999),j=Math.floor(t);return lerp(cx01[j],cx01[j+1],t-j)},near01=(x,z)=>Math.abs(x-center01(z));
  const width01=z=>17+4*Math.sin(z*.048)+2.8*Math.sin(z*.11+.8);
  const base01=z=>1.9+2.0*Math.sin((z+120)*.017)+.55*Math.sin(z*.065)+7*smooth(0,37,-z-96);
  const m01=(x,z)=>{let d=near01(x,z),n=fb(x*.13+3,z*.13-4);return (1-smooth(width01(z)*.73,width01(z)+5,d))*clamp(.55+.7*n+.17*Math.sin(z*.058),.24,1)};
  const splitZone=(x,z)=>(1-smooth(94,100,z))*smooth(67,73,z)*(1-smooth(4,7,near01(x,z)));
  const extremeZone=(x,z)=>(1-smooth(-9,-3,z))*smooth(-32,-26,z)*(1-smooth(5,9,near01(x,z)));
  function softness(x,z){let d=near01(x,z);if(d>width01(z)+1||z<-116)return 0;let q=m01(x,z)*(1-smooth(106,123,z))*(.65+.35*fb(x*.17+11,z*.14));q=lerp(q,.34,smooth(99,104,z)*(1-smooth(112,119,z))*(1-smooth(4,8,d)));q=lerp(q,lerp(.22,1,smooth(-.25,.25,x-center01(z))),splitZone(x,z));q=lerp(q,.99,extremeZone(x,z));return clamp(q,0,1)}
  const pools=[[-20,105,4.3,7.5,.23],[-9,82,3.4,5,.39],[-5,50,6.4,8,.48],[10,26,6.8,8,.56],[18,0,6.0,9,.66],[13,-29,5.5,8,.48],[-4,-54,6,8,.58],[-16,-79,5.7,8,.43],[-9,-96,4,5,.30]].map(([x,z,rx,rz,depth])=>({x,z,rx,rz,depth,level:base01(z)-.10}));
  const pondShape=(x,z,p)=>{let dx=(x-p.x)/p.rx,dz=(z-p.z)/p.rz;return Math.hypot(dx,dz)+.16*(fb(x*.4+7,z*.4)-.5)+.08*Math.sin(x*1.1+z*.41)};
  function h01(x,z){const d=near01(x,z);
   let off=x-center01(z),w=width01(z),q=fb(x*.095,z*.095),rough=fb(x*.38+2,z*.38),large=fb(x*.024+12,z*.024+8);
   let bank=smooth(w-3,w+16,d),outer=smooth(w+10,w+45,d),scar=1.6*Math.sin(z*.11+x*.065)+2.4*(q-.5),bankH=4.6+5.8*large+scar;
   let h=base01(z)+bank*bankH+outer*(3.8+8*large)+(.85+bank*3.1)*(q-.5)+(rough-.5)*(.48+bank*1.05);
   let lane=off+1.15*Math.sin(z*.11)+.58*Math.sin(z*.29+off*.24)+(fb(x*.12+4,z*.15)-.5)*1.2,rut=0;
   for(let t of [-8.1,-6.5,-3.7,-2.1,-.82,.82,2.8,4.4,7.1,8.8]){let track=lane-t+(fb(z*.085,t*3)-.5)*.85,depth=.16+.29*fb(z*.055+12,t*3);rut+=Math.exp(-((track/(.39+.14*q))**2))*depth-.07*Math.exp(-(((Math.abs(track)-.68)/.24)**2))}
   let floor=1-smooth(w-2,w+3,d);h-=floor*rut;h+=floor*(.40*(fb(x*.46+7,z*.66)-.5)+.16*(fb(x*.92,z*.92)-.5));
   for(let p of pools){if(Math.abs(z-p.z)>p.rz*1.5||Math.abs(x-p.x)>p.rx*1.5)continue;let r=pondShape(x,z,p),blend=1-smooth(.62,1.34,r),bed=p.level-p.depth*(1-smooth(.30,1.02,r))+.045*(rough-.5);h=lerp(h,bed,blend)}
   h+=outer*(7*g01(x,z,-95,-77,30,42)+8*g01(x,z,88,-36,31,47)+5*g01(x,z,85,75,26,34));const lab=splitZone(x,z),off7=x-center01(z);return lerp(h,base01(84)+.035*Math.sin(z*.45)-.10*Math.exp(-(((off7-1.0)/.65)**2)),lab)}
  courses.push({id:'quarry',name:'Mud Quarry',short:'Mud Quarry',mission:'Mission 1',cx:-1300,cz:-420,oy:15,h:h01,lane:center01,
   start:[-18,136],marks:[[-12,57,'Deep ruts'],[19,0,'Flooded mud'],[10,-40,'Quarry bend'],[-17,-83,'Recovery zone'],[13,-128,'Rocky exit ridge']],
   water(lx,lz,gy){for(const p of pools)if(Math.abs(lx-p.x)<p.rx*1.24&&Math.abs(lz-p.z)<p.rz*1.24&&pondShape(lx,lz,p)<1.13)return Math.max(0,p.level+this.oy-gy);return 0},
   surface(lx,lz,wd){if(wd>.035)return 'Water';const d=near01(lx,lz);if(d>width01(lz)+3||lz<-116)return 'Rock';const q=softness(lx,lz);return q>.74?'Deep mud':q>.30?'Wet mud':'Dirt trail'},
   mapColor(lx,lz){const d=near01(lx,lz),w=width01(lz),e=Math.min(120-Math.abs(lx),150-Math.abs(lz));if(e<14)return [86,98,58];const pool=pools.some(p=>Math.hypot((lx-p.x)/p.rx,(lz-p.z)/p.rz)<1);return pool?[96,108,100]:d<w*.8?[96,84,68]:d<w+4?[122,110,92]:[150,140,120]},
   colorAt(lx,lz,col){const d=near01(lx,lz),m=softness(lx,lz),n=fb(lx*.48,lz*.48),w=width01(lz),bank=smooth(w-3,w+10,d),rock=bank*(.45+.55*fb(lx*.19+9,lz*.19)),green=smooth(w+18,w+38,d)*smooth(.53,.8,fb(lx*.065,lz*.065));
    col.setHex(0x9b9384).lerp(C_MUD01,m*.85).lerp(C_BANK01,bank*.94).lerp(C_ROCK01,rock*.20).lerp(C_GREEN01,green*.72);col.multiplyScalar(.70+.65*n);return [m*(1-bank),rock]},
   pools,near:near01,width:width01});
 }
 // Mission 02 River Crossing (ported braided river, shoals, scour holes and gorge banks).
 {const way=[[-16,118],[-22,94],[-28,68],[-4,44],[14,22],[26,-4],[-14,-28],[-26,-52],[-8,-78],[10,-102],[12,-124]];
  const p02=new THREE.CatmullRomCurve3(way.map(([x,z])=>V3(x,0,z)),false,'catmullrom',.5).getPoints(220);
  const cx02=new Float32Array(301);for(let j=0;j<=300;j++){let z=j-150,best=1e9;for(let i=0;i<p02.length;i++){let d=Math.abs(p02[i].z-z);if(d<best){best=d;cx02[j]=p02[i].x}}}
  const center02=z=>{let t=clamp(z+150,0,299.999),j=Math.floor(t);return lerp(cx02[j],cx02[j+1],t-j)},near02=(x,z)=>Math.abs(x-center02(z));
  const holes=[[10,66,11,11,1.20],[-18,12,11,11,1.25],[22,-38,11,11,1.22],[18,-76,10,11,1.18]];
  const holeDepth=(x,z)=>{let d=0;for(const [hx,hz,rx,rz,dep] of holes){const q=Math.hypot((x-hx)/rx,(z-hz)/rz)+.10*(fb(x*.18+5,z*.18)-.5);if(q<1.20)d=Math.max(d,dep*(1-smooth(.35,1.18,q)))}return d};
  function h02(x,z){const d=near02(x,z),valley=smooth(34,62,Math.abs(x)),noiseBig=fb(x*.028+14,z*.028+9),noiseMid=fb(x*.13+3,z*.13-7),rough=fb(x*.42,z*.42);
   const onShoal=1-smooth(7.5,16.0,d);let bed=lerp(-1.05+.18*(noiseMid-.5),-0.16+.04*(noiseMid-.5),onShoal);
   const isl=1-smooth(6.0,15.0,Math.hypot((x-14)/1.15,(z-22)/.95));bed=lerp(bed,0.42+.10*(noiseMid-.5),isl);
   for(const [bx,bz] of [[-28,68],[-14,-28],[-8,-78]]){const bar=1-smooth(4.5,11.5,Math.hypot(x-bx,z-bz));bed=lerp(bed,0.02+.05*(noiseMid-.5),bar*.75)}
   const hd=holeDepth(x,z)*(1-onShoal);if(hd>0)bed=Math.min(bed,-hd);bed+=0.035*(rough-.5);
   const southRamp=smooth(86,112,z)*2.4,northRamp=smooth(-86,-114,z)*3.5,bank=valley*(6.0+14*noiseBig+2.6*(noiseMid-.5)),apronFlat=smooth(90,114,z)+smooth(-92,-116,z);
   if(apronFlat>0)bed=lerp(bed,(z>0?southRamp:northRamp)+.14*(noiseMid-.5),clamp(apronFlat,0,1)*(1-valley*.4));return bed+bank}
  const LEVEL=.14;
  courses.push({id:'river',name:'River Ford',short:'River Ford',mission:'Mission 2',cx:-960,cz:-420,oy:14.5,h:h02,lane:center02,level:LEVEL,
   start:[-16,136],marks:[[-28,68,'Shallow Riffle Ford'],[14,22,'Gravel Island Bar'],[-14,-28,'Rapids Bend Shoal'],[-8,-78,'Boulder Spillway'],[12,-124,'High Bank Refuge']],
   water(lx,lz,gy){return Math.abs(lx)<86&&Math.abs(lz)<118?Math.max(0,LEVEL+this.oy-gy):0},
   surface(lx,lz,wd,gy){if(wd>.035)return 'Water';if(near02(lx,lz)<8.2)return 'Dirt trail';return gy-this.oy<.85?'Wet mud':'Rock'},
   mapColor(lx,lz){const d=near02(lx,lz),e=Math.min(120-Math.abs(lx),150-Math.abs(lz));if(e<14)return [86,98,58];return Math.abs(lx)<34&&Math.abs(lz)<112?(d<9?[150,140,112]:[70,118,128]):Math.abs(lx)<60?[112,108,94]:[74,92,54]},
   colorAt(lx,lz,col,gy){const h=gy-this.oy,d=near02(lx,lz),shoal=1-smooth(5.8,12.8,d),wet=1-smooth(.15,1.35,h),bank=smooth(28,50,Math.abs(lx)),onApproach=smooth(86,108,Math.abs(lz))*(1-smooth(3.2,8.5,d)),green=smooth(.36,.72,fb(lx*.055+3,lz*.055))*(bank*.92+smooth(1.0,2.6,h)*.45*(1-onApproach));
    col.setHex(0x413a2f).lerp(C_COBBLE,shoal*.85+(1-wet)*.28).lerp(C_TRAIL,onApproach*.82).lerp(C_RBANK,bank*.82).lerp(C_RGRASS,clamp(green,0,1)*.85);col.multiplyScalar(.74+.46*fb(lx*.38+2,lz*.38-4));return [wet,bank*.65]},
   near:near02});
 }
 // V95 Snow Rock Crawl: a snowy pine slope with granite ledges and a lane full of drivable boulders (low-range crawling).
 {const way=[[0,140],[-14,110],[-20,80],[-6,50],[16,18],[18,-10],[2,-40],[-16,-70],[-12,-100],[6,-125],[10,-148]];
  const p03=new THREE.CatmullRomCurve3(way.map(([x,z])=>V3(x,0,z)),false,'catmullrom',.5).getPoints(220);
  const cx03=new Float32Array(301);for(let j=0;j<=300;j++){let z=j-150,best=1e9;for(let i=0;i<p03.length;i++){let d=Math.abs(p03[i].z-z);if(d<best){best=d;cx03[j]=p03[i].x}}}
  const center03=z=>{let t=clamp(z+150,0,299.999),j=Math.floor(t);return lerp(cx03[j],cx03[j+1],t-j)},near03=(x,z)=>Math.abs(x-center03(z));
  const width03=z=>8.5+2.2*Math.sin(z*.05+1.3)+1.2*Math.sin(z*.13);
  const ledges=[[96,.42],[58,.62],[24,.48],[-4,.70],[-52,.58],[-84,.66],[-112,.74]];
  const ledgeH=z=>{let h=0;for(const [lz,dh] of ledges)h+=dh*smooth(lz+.9,lz-.9,z);return h};
  const ledgeNear=z=>{let m=99;for(const [lz] of ledges)m=Math.min(m,Math.abs(z-lz));return m};
  function h03(x,z){const d=near03(x,z),w=width03(z),q=fb(x*.07+21,z*.07-5),big=fb(x*.018+3,z*.018+11),rough=fb(x*.35+4,z*.35);
   const climb=13*smooth(150,-150,z)+ledgeH(z);
   const bank=smooth(w-1,w+12,d),outer=smooth(w+8,w+50,d);
   let h=climb+bank*(2.8+5.5*big+2*(q-.5))+outer*(6+16*big)+(rough-.5)*(.18+bank*.9);
   const slab=1-smooth(w-2,w+1,d);h+=slab*(.22*(fb(x*.22+9,z*.22)-.5));return h}
  let rs3=55021;const rr3=()=>{rs3=(Math.imul(rs3,1664525)+1013904223)>>>0;return rs3/4294967296};
  const bumps=[],BG=new Map(),BC=4;const addB=(x,z,rx,rz,h,rot)=>{const c=Math.cos(rot),s=Math.sin(rot),R=Math.max(rx,rz),o={x,z,rx,rz,ia:1/(rx*rx),ib:1/(rz*rz),h,c,s,rot};bumps.push(o);for(let i=Math.floor((x-R)/BC);i<=Math.floor((x+R)/BC);i++)for(let j=Math.floor((z-R)/BC);j<=Math.floor((z+R)/BC);j++){const k=i*1000+j;if(!BG.has(k))BG.set(k,[]);BG.get(k).push(o)}};
  const bump=(x,z)=>{const L=BG.get(Math.floor(x/BC)*1000+Math.floor(z/BC));if(!L)return 0;let b=0;for(const o of L){const dx=x-o.x,dz=z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,q=u*u*o.ia+v*v*o.ib;if(q<1){const y=o.h*Math.sqrt(1-q);if(y>b)b=y}}return b};
  for(let n=0,tries=0;n<(mobile?150:210)&&tries<4000;tries++){const z=-140+rr3()*268,w=width03(z),x=center03(z)+(rr3()*2-1)*(w-.6);if(ledgeNear(z)<2.2)continue;const rx=.5+rr3()*.9,rz=rx*(.75+rr3()*.5),h=Math.min(.8,.28+rr3()*.45+(rr3()<.15?.15:0));if(bumps.some(o=>Math.hypot(o.x-x,o.z-z)<(o.rx+rx)*.62))continue;addB(x,z,rx,rz,h,rr3()*TAU);n++}
  const tall=[];for(let i=0;i<(mobile?70:110);i++){const z=-146+rr3()*292,w=width03(z),side=rr3()<.5?-1:1,x=center03(z)+side*(w+.8+rr3()*9);const r=1.1+rr3()*1.6;tall.push({x,z,r,h:1.3+rr3()*1.6,rot:rr3()*TAU})}
  courses.push({id:'snow',name:'Snow Rock Crawl',short:'Snow Rock Crawl',mission:'Rock crawl',cx:-1120,cz:-800,oy:16,h:h03,lane:center03,bump,bumps,tall,ledges,
   start:[0,136],marks:[[-20,80,'Snow boulders'],[16,18,'Granite ledge'],[2,-40,'Boulder choke'],[-16,-70,'Twin ledges'],[8,-136,'Summit slab']],
   water(){return 0},
   surface(lx,lz,wd){if(bump(lx,lz)>.10)return 'Rock';const d=near03(lx,lz);if(d<width03(lz)&&ledgeNear(lz)<1.6)return 'Rock';return 'Snow'},
   mapColor(lx,lz){const d=near03(lx,lz),e=Math.min(120-Math.abs(lx),150-Math.abs(lz));if(e<14)return [86,98,58];return d<width03(lz)?[196,200,204]:[226,230,234]},
   colorAt(lx,lz,col,gy){const d=near03(lx,lz),w=width03(lz),lane=1-smooth(w-1,w+2,d),ledge=lane*(1-smooth(.6,2.2,ledgeNear(lz))),n=fb(lx*.3+5,lz*.3),sl=Math.abs(h03(lx+1,lz)-h03(lx-1,lz))*.5+Math.abs(h03(lx,lz+1)-h03(lx,lz-1))*.5,rocky=clamp(smooth(.55,1.1,sl)+ledge*.85+lane*smooth(.6,.8,n)*.5,0,1);
    col.setRGB(.93,.95,.98).lerp(C_GRANITE,rocky*.85).lerp(C_TRACK,lane*.22*(1-rocky));col.multiplyScalar(.86+.18*fb(lx*.6,lz*.6));return [0,rocky]},
   near:near03,width:width03});
 }
 const C_GRANITE=new THREE.Color(0x77767a),C_TRACK=new THREE.Color(0xb8bcc2);
 const C_MUD01=new THREE.Color(0x5f5446),C_BANK01=new THREE.Color(0xc0b39b),C_ROCK01=new THREE.Color(0x827d70),C_GREEN01=new THREE.Color(0x687353),C_COBBLE=new THREE.Color(0x9a8f7a),C_TRAIL=new THREE.Color(0x635542),C_RBANK=new THREE.Color(0x5d584d),C_RGRASS=new THREE.Color(0x364a2d);
 const toWorld=(c,lx,lz)=>[c.cx+lx,c.cz+lz];
 for(const c of courses){c.gate=toWorld(c,c.lane(150),150);c.exit=toWorld(c,c.lane(-150),-150);c.startW=toWorld(c,c.lane(c.start[1]),c.start[1]);c.ready=false;c.building=false;
  c.marksW=c.marks.map(([x,z,name])=>({x:c.cx+x,z:c.cz+z,name}));}
 // ---- Gravel roads joining the seam, the course gates and the course exits. ----
 const Q=courses[0],R=courses[1];
 const roadDefs=[
  {name:'Challenge Park road',pts:[[-1185,TOP+.5],[-1182,-180],[-1172,-218],[-1160,-238]]},
  {name:'Quarry approach',pts:[[-1160,-238],[-1205,-252],[-1262,-258],[Q.gate[0]+4,Q.gate[1]+14],[Q.gate[0],Q.gate[1]-6]]},
  {name:'River approach',pts:[[-1160,-238],[-1102,-252],[-1032,-256],[R.gate[0]-4,R.gate[1]+14],[R.gate[0],R.gate[1]-6]]},
  {name:'Snow crawl approach',pts:[[-1130,-623],[-1127,-634],[courses[2].gate[0]+2,courses[2].gate[1]+8],[courses[2].gate[0],courses[2].gate[1]-6]],late:true},
  {name:'Park south loop',pts:[[Q.exit[0],Q.exit[1]+6],[Q.exit[0]+6,Q.exit[1]-20],[-1240,-606],[-1130,-622],[-1030,-610],[R.exit[0]-6,R.exit[1]-20],[R.exit[0],R.exit[1]+6]]}];
 const RW=3.3,roads=[],RB=new Map(),RC=20;
 for(const def of [...roadDefs.filter(d=>!d.late),...roadDefs.filter(d=>d.late)]){const cur=new THREE.CatmullRomCurve3(def.pts.map(([x,z])=>V3(x,0,z)),false,'centripetal');const L=cur.getLength(),n=Math.max(2,Math.ceil(L/2));const P=cur.getSpacedPoints(n);
  // Height profile: smoothed terrain, grade-limited to 12 %, pinned to the course lanes at the gates.
  let y=P.map(p=>rawBase(p.x,p.z));const sm=y.slice();for(let i=0;i<y.length;i++){let s=0,k=0;for(let j=Math.max(0,i-8);j<=Math.min(y.length-1,i+8);j++){s+=y[j];k++}sm[i]=s/k}y=sm;
  const pin=[];const endIn=(p)=>courses.find(c=>Math.abs(p.x-c.cx)<121&&Math.abs(p.z-c.cz)<151);
  for(const [i,p] of [[0,P[0]],[P.length-1,P.at(-1)]]){const c=endIn(p);if(c){y[i]=c.h(p.x-c.cx,p.z-c.cz)+c.oy;pin.push(i)}else if(p.z>TOP-2){y[i]=edgeAt(p.x);pin.push(i)}else{const n=roadNear(p.x,p.z);if(n&&n.d<3){y[i]=n.y;pin.push(i)}}}
  const fixed=i=>pin.includes(i);for(let it=0;it<30;it++){for(let i=1;i<y.length;i++)if(!fixed(i))y[i]=clamp(y[i],y[i-1]-.24,y[i-1]+.24);for(let i=y.length-2;i>=0;i--)if(!fixed(i))y[i]=clamp(y[i],y[i+1]-.24,y[i+1]+.24)}
  const r={name:def.name,P,y,s:[0]};for(let i=1;i<P.length;i++)r.s.push(r.s[i-1]+P[i].distanceTo(P[i-1]));roads.push(r);
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];for(let gx=Math.floor((Math.min(a.x,b.x)-14)/RC);gx<=Math.floor((Math.max(a.x,b.x)+14)/RC);gx++)for(let gz=Math.floor((Math.min(a.z,b.z)-14)/RC);gz<=Math.floor((Math.max(a.z,b.z)+14)/RC);gz++){const k=gx+','+gz;if(!RB.has(k))RB.set(k,[]);RB.get(k).push([r,i])}}}
 function roadNear(x,z){let best=null,bd=1e9;for(const [r,i] of RB.get(Math.floor(x/RC)+','+Math.floor(z/RC))||[]){const a=r.P[i],b=r.P[i+1],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1),ox=x-a.x-dx*t,oz=z-a.z-dz*t,d=ox*ox+oz*oz;if(d<bd){bd=d;best={r,i,t,d:Math.sqrt(d),y:lerp(r.y[i],r.y[i+1],t)}}}return best}
 function baseWithRoads(x,z){let h=rawBase(x,z);const n=roadNear(x,z);if(n&&n.d<RW+9){const rough=.05*(fb(x*.6,z*.6)-.5);h=mix(h,n.y+rough-.02*Math.max(0,n.d-1),1-smooth(RW-.4,RW+8,n.d))}return h}
 const courseAt=(x,z)=>{for(const c of courses)if(Math.abs(x-c.cx)<120&&Math.abs(z-c.cz)<150)return c;return null};
 function compositeH(c,lx,lz){const m=Math.min(120-Math.abs(lx),150-Math.abs(lz)),wc=smooth(0,28,m),b=wc<1?baseWithRoads(c.cx+lx,c.cz+lz):0;return mix(b,c.h(lx,lz)+c.oy,wc)}
 // Triangle interpolation identical to the rendered PlaneGeometry split.
 function fieldY(a,n1,x0,z0,st,nx,nz,x,z,stz=st){const u=clamp((x-x0)/st,0,nx-.0001),v=clamp((z-z0)/stz,0,nz-.0001),i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,k=j*n1+i;return s+t<=1?a[k]+(a[k+1]-a[k])*s+(a[k+n1]-a[k])*t:a[k+n1+1]+(a[k+n1]-a[k+n1+1])*(1-s)+(a[k+1]-a[k+n1+1])*(1-t)}
 // ---- Lazy building (time-sliced so driving never hitches). ----
 const jobs=[];let baseReady=false,baseQueued=false;const BST=mobile?3.4:2.4,BNX=Math.ceil((PB.xMax-PB.xMin)/BST),BNZ=Math.ceil((PB.zMax-PB.zMin)/BST),BN1=BNX+1;let BH=null;
 const solids=[];const addSolid=(x,z,r)=>{const o={x,z,r};api.solid.push(o);solids.push(o)};
 function* buildBase(){
  BH=new Float32Array(BN1*(BNZ+1));const geo=new THREE.PlaneGeometry(BNX*BST,BNZ*BST,BNX,BNZ);geo.rotateX(-Math.PI/2);geo.translate(PB.xMin+BNX*BST/2,0,PB.zMin+BNZ*BST/2);
  const p=geo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color(),grass=new THREE.Color(0x56662f),dry=new THREE.Color(0x7d7650),dirt=new THREE.Color(0x8a7a5d),rock=new THREE.Color(0x8b8475);
  let t0=performance.now();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let h=baseWithRoads(x,z);const cc=courseAt(x,z);BH[i]=h;p.setY(i,cc&&Math.abs(x-cc.cx)<120-BST-.05&&Math.abs(z-cc.cz)<150-BST-.05?h-30:h);
   const n=roadNear(x,z),road=n?1-smooth(RW-.6,RW+1.4,n.d):0,sl=Math.abs(rawBase(x+2,z)-rawBase(x-2,z))/4+Math.abs(rawBase(x,z+2)-rawBase(x,z-2))/4;
   c.copy(grass).lerp(dry,smooth(.35,.75,fb(x*.02+5,z*.02)) *.6).lerp(rock,smooth(.45,.9,sl)).lerp(dirt,road*.92);c.multiplyScalar(.8+.35*fb(x*.3,z*.3));col.set([c.r,c.g,c.b],i*3);
   if((i&255)===0&&performance.now()-t0>7){yield;t0=performance.now()}}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const tex=api.rockTex.clone();tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(BNX*BST/7,BNZ*BST/7);tex.needsUpdate=true;
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,map:tex,roughness:1,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});
  const m=new THREE.Mesh(geo,mat);m.receiveShadow=!mobile;group.add(m);
  // Hide the valley's distant backdrop hills where the park now stands.
  if(api.outerLand&&!api.solo){const op=api.outerLand.attributes.position;for(let i=0;i<op.count;i++){const x=op.getX(i),z=op.getZ(i);if(x<-HALF-2&&z<-100)op.setY(i,-160)}op.needsUpdate=true;api.outerLand.computeVertexNormals();api.outerLand.computeBoundingSphere()}
  yield;
  // Scenery: trees on the open ground, stones along the roads, signs at every junction.
  const trees=[],pines=[];let rs=93117;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296};
  for(let i=0;i<(mobile?900:1800);i++){const x=PB.xMin+12+rr()*(PB.xMax-PB.xMin-24),z=PB.zMin+12+rr()*(TOP-PB.zMin-24);if(courseAt(x,z)&&Math.abs(x-courseAt(x,z).cx)<128)continue;
   if(z>TOP-14)continue;const n=roadNear(x,z);if(n&&n.d<RW+6)continue;if(fb(x*.011+2,z*.011)<.42&&rr()>.25)continue;const y=baseY(x,z),h=8+rr()*7;(rr()<.55?pines:trees).push({x,y:y-.12,z,sx:h*(.92+rr()*.16),sy:h,sz:h*(.92+rr()*.16),ry:rr()*TAU,c:new THREE.Color().setRGB(.78+rr()*.22,.86+rr()*.14,.72+rr()*.2)});addSolid(x,z,.14+h*.013+.05);
   if((i&63)===0)yield}
  plantTrees(trees,pines);yield;
  sign(-1169,-190,Math.PI*.92,'CHALLENGE PARK','QUARRY  ·  RIVER  ·  SNOW CRAWL');
  sign(-1150,-246,Math.PI*.5,'◀ MUD QUARRY','RIVER FORD ▶');sign(-1117,-630,Math.PI,'SNOW ROCK CRAWL','Use 4L + diff locks');
  baseReady=true}
 let vegKit=null;
 function plantTrees(trees,pines){if(!vegKit)vegKit={P:pineT(true,131,1.05),L:broadleafT(3,true)};const inst=(g,m,items,tint)=>{if(!items.length)return;const mesh=new THREE.InstancedMesh(g,m,items.length),o=new THREE.Object3D();items.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.scale.set(a.sx,a.sy,a.sz);o.rotation.set(0,a.ry,0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);if(tint)mesh.setColorAt(i,a.c)});mesh.castShadow=!mobile;mesh.receiveShadow=!mobile;group.add(mesh)};
  inst(vegKit.P.bark,trunkMat,pines,false);inst(vegKit.P.leaves,needleMat,pines,true);inst(vegKit.L.bark,trunkMat,trees,false);inst(vegKit.L.leaves,leafMat,trees,true)}
 function sign(x,z,yaw,label,sub){const cv=document.createElement('canvas');cv.width=512;cv.height=192;const g=cv.getContext('2d');g.fillStyle='#3a2a1a';g.fillRect(0,0,512,192);g.strokeStyle='#f0be72';g.lineWidth=8;g.strokeRect(5,5,502,182);g.fillStyle='#f6e9c8';g.textAlign='center';g.font='bold 44px sans-serif';g.fillText(label,256,80,480);g.font='26px sans-serif';g.fillText(sub,256,138,480);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const y=groundAt(x,z),post=new THREE.MeshStandardMaterial({color:0x6b5236,roughness:1});
  const s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=yaw;for(const k of [-1.35,1.35]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,2.9,7),post);p.position.set(k,1.45,0);s.add(p)}
  const b=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.27),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));b.position.y=2.35;s.add(b);group.add(s);addSolid(x,z,.5)}
 function* buildCourse(c){
  c.building=true;const nx=mobile?156:300,nz=mobile?188:372,n1=nx+1,st=240/nx,stz=300/nz;c.nx=nx;c.nz=nz;c.n1=n1;c.st=st;c.stz=stz;
  const H=new Float32Array(n1*(nz+1)),geo=new THREE.PlaneGeometry(240,300,nx,nz);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=new Float32Array(p.count*3),wet=new Float32Array(p.count),rk=new Float32Array(p.count),cc=new THREE.Color();
  let t0=performance.now();
  for(let i=0;i<p.count;i++){const lx=p.getX(i),lz=p.getZ(i),gy=compositeH(c,lx,lz);H[i]=gy;p.setY(i,gy-c.oy);const [w,r]=c.colorAt(lx,lz,cc,gy);
   const edge=1-smooth(0,26,Math.min(120-Math.abs(lx),150-Math.abs(lz)));cc.lerp(new THREE.Color(0x5b6a35),edge*.7);col.set([cc.r,cc.g,cc.b],i*3);wet[i]=w*(1-edge);rk[i]=r*(1-edge);
   if((i&127)===0&&performance.now()-t0>7){yield;t0=performance.now()}}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('wetness',new THREE.BufferAttribute(wet,1));geo.setAttribute('rockness',new THREE.BufferAttribute(rk,1));geo.computeVertexNormals();yield;
  const g=new THREE.Group();g.position.set(c.cx,c.oy,c.cz);group.add(g);c.root=g;
  const m=new THREE.Mesh(geo,c.id==='quarry'?quarryMat():c.id==='snow'?new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0}):riverGroundMat());m.receiveShadow=!mobile;g.add(m);c.H=H;
  yield;
  if(c.id==='quarry')yield* quarryDressing(c,g);else if(c.id==='snow')yield* snowDressing(c,g);else yield* riverDressing(c,g);
  // Start arch and course sign.
  const [sx,sz]=c.startW;sign(sx+9,sz+6,Math.PI,c.name.toUpperCase()+' · START',c.mission+' course · 5 checkpoints');
  c.ready=true;c.building=false}
 let mudTex=null;
 function mudTile(){const cv=document.createElement('canvas'),n=mobile?192:512;cv.width=cv.height=n;const ct=cv.getContext('2d'),im=ct.createImageData(n,n),wrap=(v,p)=>((v%p)+p)%p;
  const pn=(x,y,k)=>{let u=x/n*k,v=y/n*k,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return lerp(lerp(hash(wrap(i,k)+97,wrap(j,k)+31),hash(wrap(i+1,k)+97,wrap(j,k)+31),a),lerp(hash(wrap(i,k)+97,wrap(j+1,k)+31),hash(wrap(i+1,k)+97,wrap(j+1,k)+31),a),b)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let wx=(pn(x,y,7)-.5)*65,wy=(pn(x+157,y-93,7)-.5)*65,X=x+wx,Y=y+wy,low=pn(X,Y,8),medium=pn(X,Y,26),fine=pn(X,Y,82),grit=hash(x+8,y+83),seam=pn(X*2,Y,19),lump=pn(X+fine*9,Y+medium*7,41);
   let wet=smooth(.38,.76,low*.62+medium*.38),clod=smooth(.47,.67,lump)*(.35+.65*fine),channel=1-smooth(.23,.4,seam),v=clamp(186+72*(low-.5)+55*(medium-.5)+26*(fine-.5)+12*(grit-.5)+25*clod-36*wet-17*channel,72,244),k=(y*n+x)*4;
   im.data[k]=v;im.data[k+1]=v*(.975-.015*wet);im.data[k+2]=v*(.93-.015*wet);im.data[k+3]=255}
  ct.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(240/4.6,300/4.6);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(mobile?2:8,api.renderer.capabilities.getMaxAnisotropy());return t}
 function quarryMat(){if(!mudTex)mudTex=mudTile();const mat=new THREE.MeshStandardMaterial({vertexColors:true,map:mudTex,bumpMap:mobile?null:mudTex,bumpScale:.11,roughness:.92,metalness:0});
  mat.onBeforeCompile=sh=>{sh.uniforms.quarryRock={value:api.rockTex};sh.uniforms.quarryMud={value:mudTex};sh.vertexShader='attribute float wetness; attribute float rockness; varying float qWet; varying float qRock; varying vec3 qPos;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nqWet=wetness;qRock=rockness;qPos=position;');
   sh.fragmentShader='uniform sampler2D quarryRock; uniform sampler2D quarryMud; varying float qWet; varying float qRock; varying vec3 qPos;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 ${mobile?'vec3 stone=texture2D(quarryRock,qPos.xz*.38).rgb;':'vec3 w=abs(normalize(cross(dFdx(qPos),dFdy(qPos))));w=pow(w,vec3(4.));w/=max(.001,w.x+w.y+w.z);\n vec3 stone=texture2D(quarryRock,qPos.yz*.38).rgb*w.x+texture2D(quarryRock,qPos.xz*.38).rgb*w.y+texture2D(quarryRock,qPos.xy*.38).rgb*w.z;'}
 float band=.80+.20*sin(qPos.y*2.9+sin(qPos.z*.48)*1.9+sin(qPos.x*.65));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.65+stone*1.15)*band,qRock*.88);
 float macro=texture2D(quarryMud,qPos.xz*.037+vec2(.29,.71)).r;
 float micro=texture2D(quarryMud,qPos.xz*.44+vec2(macro*.17)).r;
 float film=smoothstep(.18,.52,macro*.65+micro*.35);
 diffuseColor.rgb*=mix(1.,mix(.60,1.12,film),qWet*.92);`);sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat puddleFilm=1.-smoothstep(.17,.52,texture2D(quarryMud,qPos.xz*.15).r);roughnessFactor=mix(roughnessFactor,mix(.66,.14,puddleFilm),qWet*.95);')};
  mat.customProgramCacheKey=()=>'park-quarry-mud';return mat}
 function riverGroundMat(){const t=api.rockTex.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(240/6,300/6);t.needsUpdate=true;return new THREE.MeshStandardMaterial({vertexColors:true,map:t,bumpMap:mobile?null:t,bumpScale:.08,roughness:.90,metalness:.02})}
 function* quarryDressing(c,g){
  const wmat=new THREE.MeshStandardMaterial({color:0x726e5f,roughness:.2,metalness:.30,transparent:true,opacity:.83,side:THREE.DoubleSide,depthWrite:false,normalMap:api.wnormal,normalScale:new THREE.Vector2(.19,.19)});
  for(const p of c.pools){const v=[p.x,p.level,p.z],idx=[],n=64;for(let i=0;i<=n;i++){const a=i/n*TAU,dx=Math.cos(a),dz=Math.sin(a);let r=1.13;for(let k=0;k<7;k++){const q=Math.hypot((p.x+dx*p.rx*r-p.x)/p.rx,(p.z+dz*p.rz*r-p.z)/p.rz)+.16*(fb((p.x+dx*p.rx*r)*.4+7,(p.z+dz*p.rz*r)*.4)-.5)+.08*Math.sin((p.x+dx*p.rx*r)*1.1+(p.z+dz*p.rz*r)*.41);r=clamp(r+(1.13-q)*.75,.84,1.24)}v.push(p.x+dx*p.rx*r,p.level,p.z+dz*p.rz*r);if(i<n)idx.push(0,i+2,i+1)}
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();const o=new THREE.Mesh(geo,wmat);o.renderOrder=2;g.add(o)}
  yield;let rs=14077;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296},r01=(a,b)=>lerp(a,b,rr());
  const trees=[],pines=[];const tree=(lx,lz,h,pine)=>{const gy=localY(c,lx,lz);(pine?pines:trees).push({x:c.cx+lx,y:gy-.1,z:c.cz+lz,sx:h,sy:h,sz:h,ry:r01(0,TAU),c:new THREE.Color().setRGB(r01(.78,1),r01(.88,1),r01(.73,.96))});addSolid(c.cx+lx,c.cz+lz,h*.013+.18)};
  for(const z of [110,82,48,12,-27,-59,-94,-122])for(const side of [-1,1]){const zz=z+r01(-6,6);tree(c.lane(zz)+side*(c.width(zz)+r01(8,17)),zz,r01(8,12.5),rr()<.18)}
  for(let i=0;i<(mobile?50:120);i++){const x=r01(-112,112),z=r01(-145,145);if(c.near(x,z)<c.width(z)+17)continue;tree(x,z,r01(7,13),rr()<.22)}
  plantTrees(trees,pines);yield;
  const rocks=[];for(let i=0;i<(mobile?320:900);i++){const x=r01(-118,118),z=r01(-148,148),d=c.near(x,z),w=c.width(z);const gy=localY(c,x,z);if(c.water(x,z,gy)>.04)continue;let r=d<w?r01(.045,.20):r01(.14,.82);if(d>w&&rr()<.12)r*=1.8;rocks.push([x,gy-c.oy+r*.08,z,r,r*r01(.32,.75),r*r01(.6,1.1),r01(0,TAU)]);if(r>.75)addSolid(c.cx+x,c.cz+z,r*.8)}
  const rb=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,mobile?0:1),api.rockMat,rocks.length),o=new THREE.Object3D();rocks.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.scale.set(a[3],a[4],a[5]);o.rotation.set(r01(-.35,.35),a[6],r01(-.3,.3));o.updateMatrix();rb.setMatrixAt(i,o.matrix);rb.setColorAt(i,new THREE.Color().setScalar(r01(.70,1.05)))});rb.receiveShadow=!mobile;g.add(rb)}
 function* snowDressing(c,g){
  const rg=new THREE.IcosahedronGeometry(1,mobile?1:2),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),a=.94+.12*(fb(x*2.1+3,z*2.1+y*2)-.5);rp.setXYZ(i,x*a,y*a,z*a)}rg.computeVertexNormals();
  const rmat=new THREE.MeshStandardMaterial({color:0x8a8a8e,map:api.rockTex,bumpMap:mobile?null:api.rockTex,bumpScale:.1,roughness:.9}),smat=new THREE.MeshStandardMaterial({color:0xf3f6fa,roughness:.75});
  const all=[...c.bumps.map(o=>({x:o.x,z:o.z,sx:o.rx,sy:o.h,sz:o.rz,rot:o.rot})),...c.tall.map(o=>({x:o.x,z:o.z,sx:o.r,sy:o.h,sz:o.r*.85,rot:o.rot}))];
  const rm=new THREE.InstancedMesh(rg,rmat,all.length),cap=new THREE.InstancedMesh(rg,smat,all.length),o=new THREE.Object3D();
  all.forEach((a,i)=>{const y=fieldOnly(c,a.x,a.z)-c.oy;o.position.set(a.x,y,a.z);o.rotation.set(0,a.rot,0);o.scale.set(a.sx,a.sy,a.sz);o.updateMatrix();rm.setMatrixAt(i,o.matrix);rm.setColorAt(i,new THREE.Color().setScalar(.8+((i*37)%17)/60));o.position.set(a.x,y+a.sy*.74,a.z);o.scale.set(a.sx*.6,a.sy*.3,a.sz*.6);o.updateMatrix();cap.setMatrixAt(i,o.matrix)});
  rm.castShadow=!mobile;rm.receiveShadow=!mobile;g.add(rm);g.add(cap);for(const t of c.tall)addSolid(c.cx+t.x,c.cz+t.z,t.r*.92);
  yield;
  let rs=71933;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296},r3=(a,b)=>lerp(a,b,rr());const pines=[];
  for(let i=0;i<(mobile?160:300);i++){const x=r3(-114,114),z=r3(-146,146);if(c.near(x,z)<c.width(z)+4)continue;if(c.tall.some(t=>Math.hypot(t.x-x,t.z-z)<t.r+2))continue;const gy=localY(c,x,z),h=r3(8,15);pines.push({x:c.cx+x,y:gy-.1,z:c.cz+z,sx:h*r3(.85,1.05),sy:h,sz:h*r3(.85,1.05),ry:r3(0,TAU),c:new THREE.Color().setRGB(r3(1.3,1.6),r3(1.35,1.6),r3(1.45,1.75))});addSolid(c.cx+x,c.cz+z,h*.013+.18)}
  plantTrees([],pines)}
 function* riverDressing(c,g){
  const wnX=mobile?76:112,wnZ=mobile?92:136,wg=new THREE.PlaneGeometry(176,240,wnX,wnZ);wg.rotateX(-Math.PI/2);const wp=wg.attributes.position,bed=new Float32Array(wp.count);for(let i=0;i<wp.count;i++)bed[i]=localY(c,wp.getX(i),wp.getZ(i))-c.oy;wg.setAttribute('bedY',new THREE.BufferAttribute(bed,1));
  const uLevel={value:c.level};const wm=new THREE.MeshStandardMaterial({color:0x234c49,roughness:.10,metalness:.18,transparent:true,opacity:.90,side:THREE.DoubleSide,depthWrite:false,normalMap:api.wnormal,normalScale:new THREE.Vector2(.55,.55)});
  wm.onBeforeCompile=sh=>{sh.uniforms.uFlood=uLevel;sh.uniforms.flowTime=api.waterClock;sh.vertexShader='attribute float bedY; varying float vBedY; varying vec3 vWPos;\n'+sh.vertexShader;sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBedY=bedY;vWPos=position;');
   sh.fragmentShader='uniform float uFlood; uniform float flowTime; varying float vBedY; varying vec3 vWPos;\n'+sh.fragmentShader;sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float dep=uFlood-vBedY;
  if(dep<0.004)discard;
  float shoal=1.-smoothstep(0.24,0.78,dep);
  float shore=smoothstep(0.004,0.12,dep);
  diffuseColor.rgb=mix(vec3(0.05,0.12,0.14),vec3(0.14,0.26,0.25),smoothstep(0.45,1.15,dep));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.31,0.38,0.33),shoal);
  float w1=sin(vWPos.x*6.8-flowTime*5.4+sin(vWPos.z*3.9-flowTime*2.1)*1.9);
  float w2=cos(vWPos.z*5.2+sin(vWPos.x*4.4-flowTime*3.6)*1.7);
  float shimmer=pow(max(0.,w1*w2),2.6);
  float riffle=shimmer*shoal*smoothstep(0.04,0.22,dep);
  float edgeFoam=(1.-smoothstep(0.004,0.09,dep))*(0.25+0.65*shimmer);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.85,0.83),clamp(riffle*0.36+edgeFoam*0.48,0.,0.68));
  diffuseColor.a=mix(0.42,0.94,smoothstep(0.02,0.52,dep))*shore+0.30*(1.-shore);`)};
  wm.customProgramCacheKey=()=>'park-river-v1';const w=new THREE.Mesh(wg,wm);w.position.y=c.level;w.renderOrder=3;g.add(w);yield;
  let rs=22089;const rr=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296},r02=(a,b)=>lerp(a,b,rr());
  const trees=[],pines=[];for(let i=0;i<(mobile?110:190);i++){const x=r02(-112,112),z=r02(-144,144);if(Math.abs(x)<30&&Math.abs(z)<88)continue;if(c.near(x,z)<9.2||solids.some(o=>Math.hypot(c.cx+x-o.x,c.cz+z-o.z)<5.8))continue;const gy=localY(c,x,z),h=r02(8,13);(rr()<.45?pines:trees).push({x:c.cx+x,y:gy-.08,z:c.cz+z,sx:h,sy:h,sz:h,ry:r02(0,TAU),c:new THREE.Color().setRGB(r02(.78,1),r02(.88,1),r02(.72,.95))});addSolid(c.cx+x,c.cz+z,h*.013+.18)}
  plantTrees(trees,pines);yield;
  const rocks=[];for(let i=0;i<(mobile?95:165);i++){const x=r02(-33,33),z=r02(-126,126);if(c.near(x,z)<6.8||Math.hypot(x-14,z-22)<11)continue;const s=r02(.4,1.45),gy=localY(c,x,z);rocks.push({x,y:gy-c.oy+s*.08,z,sx:s*r02(.85,1.25),sy:s*r02(.42,.78),sz:s*r02(.85,1.25),r:r02(0,TAU)});if(s>.85)addSolid(c.cx+x,c.cz+z,s*.8)}
  const rm=new THREE.MeshStandardMaterial({color:0x666258,map:api.rockTex,bumpMap:mobile?null:api.rockTex,bumpScale:.08,roughness:.92}),rb=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,1),rm,rocks.length),o=new THREE.Object3D();rocks.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.scale.set(a.sx,a.sy,a.sz);o.rotation.set(0,a.r,0);o.updateMatrix();rb.setMatrixAt(i,o.matrix)});g.add(rb);
  // Striped depth-gauge poles along the shallow line.
  const white=new THREE.MeshStandardMaterial({color:0xf2f4ef,roughness:.7}),red=new THREE.MeshStandardMaterial({color:0xd1382c,roughness:.7});
  for(const z of [78,56,36,8,-16,-40,-64,-86])for(const side of [-1,1]){const x=c.lane(z)+side*6.5,y=localY(c,x,z)-c.oy,pole=new THREE.Group();pole.position.set(x,y,z);const p0=new THREE.Mesh(new THREE.CylinderGeometry(.09,.10,.58,8),white);p0.position.y=.29;pole.add(p0);const p1=new THREE.Mesh(new THREE.CylinderGeometry(.095,.095,.68,8),red);p1.position.y=.92;pole.add(p1);g.add(pole);addSolid(c.cx+x,c.cz+z,.24)}}
 // Driving height inside a course before its field is ready (only if the player is already there, e.g. a restored save).
 function localY(c,lx,lz){return (c.H?fieldY(c.H,c.n1,-120,-150,c.st,c.nx,c.nz,lx,lz,c.stz):compositeH(c,lx,lz))+(c.bump?c.bump(lx,lz):0)}
 function fieldOnly(c,lx,lz){return c.H?fieldY(c.H,c.n1,-120,-150,c.st,c.nx,c.nz,lx,lz,c.stz):compositeH(c,lx,lz)}
 function baseY(x,z){return BH?fieldY(BH,BN1,PB.xMin,PB.zMin,BST,BNX,BNZ,x,z):baseWithRoads(x,z)}
 function groundAt(x,z){const c=courseAt(x,z);return c?localY(c,x-c.cx,z-c.cz):baseY(x,z)}
 function runJobs(budgetAll){const t0=performance.now();while(jobs.length){const j=jobs[0];const r=j.next();if(r.done)jobs.shift();if(!budgetAll&&performance.now()-t0>(mobile?6:8))break}}
 // ---- Course runs: start line, five checkpoints in order, timer and best times. ----
 let best={};try{best=JSON.parse(localStorage.getItem('ht-park-best')||'{}')}catch(e){}
 const ringMat=new THREE.MeshBasicMaterial({color:0xf0be72,transparent:true,opacity:.85}),ring=new THREE.Mesh(new THREE.TorusGeometry(3.4,.11,8,64),ringMat);ring.rotation.x=-Math.PI/2;ring.visible=false;group.add(ring);
 const poleM=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,3.2,8),ringMat);poleM.visible=false;group.add(poleM);
 let run=null,clock=0,lastSafeAt=null;const fmt=t=>{const m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+String(s).padStart(2,'0')};
 const toast=t=>{try{api.toast&&api.toast(t)}catch(e){}};
 function update(p,yaw,speed,dt,setSafe){clock+=dt;
  const inPark=p.z<TOP+40&&p.x<PB.xMax+20&&p.x>PB.xMin-20;
  if(!baseQueued&&(p.x<-560&&p.z<420||inPark)){baseQueued=true;jobs.push(buildBase())}
  for(const c of courses)if(!c.ready&&!c.building&&baseQueued&&Math.hypot(p.x-c.cx,p.z-c.cz)<480){c.building=true;jobs.push(buildCourse(c))}
  if(jobs.length){const inside=p.z<TOP-1&&(!baseReady||courses.some(c=>!c.ready&&Math.abs(p.x-c.cx)<125&&Math.abs(p.z-c.cz)<155));runJobs(inside)}
  // Checkpoint ring: next checkpoint of the active run, otherwise the start of the nearest course.
  let tgt=null;if(run){tgt=run.c.marksW[run.k]}else{let bc=null,bd=1e9;for(const c of courses){const d=Math.hypot(p.x-c.startW[0],p.z-c.startW[1]);if(d<bd){bd=d;bc=c}}if(bc&&bd<160&&bc.ready)tgt={x:bc.startW[0],z:bc.startW[1]}}
  if(tgt){const y=groundAt(tgt.x,tgt.z);ring.position.set(tgt.x,y+.14,tgt.z);poleM.position.set(tgt.x,y+1.6,tgt.z);ring.visible=poleM.visible=true;ring.rotation.z+=dt*.6}else ring.visible=poleM.visible=false;
  if(!run){for(const c of courses){if(!c.ready)continue;const d=Math.hypot(p.x-c.startW[0],p.z-c.startW[1]);if(d<6&&Math.abs(speed)>.5){run={c,k:0,t:0};toast(c.name.toUpperCase()+' · GO!  0 / '+c.marks.length+(best[c.id]?'  ·  Best '+fmt(best[c.id]):''))}}}
  else{run.t+=dt;const c=run.c,m=c.marksW[run.k];
   if(Math.abs(p.x-c.cx)>170||Math.abs(p.z-c.cz)>205){toast(c.name+' run cancelled');run=null}
   else if(Math.hypot(p.x-m.x,p.z-m.z)<8){run.k++;if(run.k>=c.marks.length){const t=run.t,pb=!best[c.id]||t<best[c.id];if(pb){best[c.id]=t;try{localStorage.setItem('ht-park-best',JSON.stringify(best))}catch(e){}}toast(c.name.toUpperCase()+' COMPLETE · '+fmt(t)+(pb?'  ·  NEW BEST!':'  ·  Best '+fmt(best[c.id])));run=null}
    else toast(m.name+'  ·  '+run.k+' / '+c.marks.length+'  ·  '+fmt(run.t))}}
  // Recovery points: last spot on a road or course lane.
  if(p.z<TOP-2&&Math.abs(speed)>1){const n=roadNear(p.x,p.z),c=courseAt(p.x,p.z),onLane=c&&Math.abs(p.x-c.cx-c.lane(p.z-c.cz))<6&&waterDepth(p.x,p.z)<.25;if((n&&n.d<RW-.6)||onLane){if(!lastSafeAt||Math.hypot(p.x-lastSafeAt.x,p.z-lastSafeAt.z)>25){lastSafeAt=p.clone();setSafe(p.clone(),yaw)}}}}
 function waterDepth(x,z){const c=courseAt(x,z);if(!c)return 0;const lx=x-c.cx,lz=z-c.cz;return c.water(lx,lz,localY(c,lx,lz))}
 function surface(x,z){const c=courseAt(x,z);if(c){const lx=x-c.cx,lz=z-c.cz,gy=localY(c,lx,lz),wd=c.water(lx,lz,gy);const m=Math.min(120-Math.abs(lx),150-Math.abs(lz));if(m>10)return c.surface(lx,lz,wd,gy)}
  const n=roadNear(x,z);if(n&&n.d<RW+.3)return 'Dirt trail';const h=baseY(x,z),sl=Math.hypot(baseY(x+1.5,z)-h,baseY(x,z+1.5)-h)/1.5;return sl>.8?'Rock':'Grass'}
 function zone(x,z){const c=courseAt(x,z);let s='Challenge Park';if(c)s+=' · '+c.name;if(run)s+='  ·  '+run.k+' / '+run.c.marks.length+'  ·  '+fmt(run.t);return s}
 function mapColor(x,z){const c=courseAt(x,z);if(c)return c.mapColor(x-c.cx,z-c.cz);const n=roadNear(x,z);if(n&&n.d<RW+1)return [200,176,128];const h=rawBase(x,z),sh=clamp(.82+(rawBase(x-6,z-6)-h)*.05+(h-17)*.006,.6,1.25),cl=h>30?[128,124,110]:fb(x*.011+2,z*.011)>.5?[58,78,44]:[86,98,58];return cl.map(v=>Math.min(255,v*sh))}
 const places=[{name:'Challenge Park gate',x:-1172,z:-218,prefix:'Challenge Park'},...courses.map(c=>({name:c.name+' ('+c.mission+')',x:c.startW[0],z:c.startW[1],prefix:'Challenge Park'}))];
 const routes=[...roads.map(r=>({name:'Challenge Park: '+r.name,type:'gravel',points:r.P.filter((q,i)=>i%3===0).map((q,i)=>[q.x,r.y[i*3]||r.y.at(-1),q.z])})),...courses.map(c=>{const pts=[];for(let z=c.start[1];z>=-145;z-=6)pts.push([c.cx+c.lane(z),c.oy+c.h(c.lane(z),z),c.cz+z]);return {name:'Challenge Park: '+c.name,type:'course',points:pts}})];
 function addNav(add,link,navN){const lines=[...roads.map(r=>r.P.filter((q,i)=>i%4===0||i===r.P.length-1).map(q=>add(q.x,q.z))),...courses.map(c=>{const ids=[];for(let z=155;z>=-155;z-=8)ids.push(add(c.cx+c.lane(clamp(z,-150,150)),c.cz+z));return ids})];
  for(const l of lines)for(let i=1;i<l.length;i++)link(l[i-1],l[i]);
  for(const l of lines)for(const end of [l[0],l.at(-1)]){let best=-1,bd=24;for(let id=0;id<navN.length;id++){if(l.includes(id))continue;const d=Math.hypot(navN[id].x-navN[end].x,navN[id].z-navN[end].z);if(d<bd){bd=d;best=id}}if(best>=0)link(end,best)}}
 return {bounds:PB,top:TOP,owns:(x,z)=>z<TOP&&x>PB.xMin&&x<PB.xMax,contains:(x,z)=>z<TOP+14&&x>PB.xMin+12&&x<PB.xMax-12&&z>PB.zMin+12,
  bound:(x,z)=>[clamp(x,PB.xMin+12,PB.xMax-12),clamp(z,PB.zMin+12,TOP+20)],
  ground:groundAt,surface,waterDepth,zone,mapColor,places,routes,addNav,update,roads,courses,
  test:{get baseReady(){return baseReady},courseReady:id=>courses.find(c=>c.id===id)?.ready,jobs:()=>jobs.length,buildAll(){baseQueued=true;jobs.push(buildBase());for(const c of courses){c.building=true;jobs.push(buildCourse(c))}runJobs(true)}}}
}
