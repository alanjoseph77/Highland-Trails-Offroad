/* Consolidated vehicle geometry builders (Ridge X4, Toyota Land Cruiser, Ford Bronco, Mitsubishi Pajero) */
[
{
  name: "Ridge X4", spec: "4×4 · Trail SUV",
  create() {
    const roadWheels = [];
    const car = new THREE.Group();

const mat=(color,roughness=.55,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = new THREE.MeshPhysicalMaterial({color:0x526477,metalness:.57,roughness:.24,clearcoat:1,clearcoatRoughness:.145});
const dark=mat(0x161c20,.48,.24), rubber=mat(0x18191a,.85), tread=mat(0x191a1b,.84), alloy=mat(0x899196,.31,.79), rim=mat(0x40484b,.35,.72), gap=mat(0x101619), under=mat(0x26292b,.78);
const lens=mat(0xc8e8f6,.23,.27), red=mat(0x850f19,.26,.27), amber=mat(0xcc6e21,.33,.25), plate=mat(0xa9aaa1,.59);
lens.emissive.setHex(0xc6e8ff); red.emissive.setHex(0xff0913);
const reverseLens=lens.clone();reverseLens.emissiveIntensity=0;
lens.emissiveIntensity=0; red.emissiveIntensity=0; const cabinRed=red.clone();cabinRed.emissive.setHex(0);
function mesh(geometry, material, parent=car){
  const object=new THREE.Mesh(geometry,material); parent.add(object); return object;
}
function box(x,y,z,w,h,d,m,parent=car){
  const object=mesh(new THREE.BoxGeometry(w,h,d),m,parent); object.position.set(x,y,z); return object;
}
function poly(points,m,parent=car){
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
  const indices=[]; for(let i=1;i<points.length-1;i++)indices.push(0,i,i+1);
  geom.setIndex(indices);geom.computeVertexNormals();m.side=THREE.DoubleSide;
  return mesh(geom,m,parent);
}
function rod(a,b,r,m,parent=car,segments=8){
  const p=new THREE.Vector3(...a), q=new THREE.Vector3(...b), direction=q.clone().sub(p);
  const object=mesh(new THREE.CylinderGeometry(r,r,direction.length(),segments),m,parent);
  object.position.copy(p).addScaledVector(direction,.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return object;
}
function line(points,r,m,parent=car){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m,parent);
}
function loft(rings,m,parent=car){
  const n=rings[0].length, indices=[];
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){
    const a=i*n+j,b=i*n+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(rings.flat(2),3));
  geom.setIndex(indices);geom.computeVertexNormals();m.side=THREE.DoubleSide;mesh(geom,m,parent);
  poly(rings[0],m,parent); poly(rings[rings.length-1],m,parent);
}
const axle=[-1.43,1.48],wheelY=.475;
function archEdge(z){
  const distance=Math.min(...axle.map(v=>Math.abs(z-v)));
  const radius=.565;
  const drop=distance<radius ? Math.sqrt(radius*radius-distance*distance) : 0;
  return Math.max(.462,wheelY+drop);
}
function bodyWidth(z){
  const end=Math.max(0,Math.abs(z)-1.73)/.71;
  return .979-.035*end-.071*end*end;
}
const shoulder=z=>1.32+.037*Math.max(0,z-1.08)/1.36-.055*Math.max(0,Math.abs(z)-2.16)/.28;
function stations(a,b){
  const count=Math.ceil((b-a)/.032);
  const samples=Array.from({length:count+1},(_,i)=>THREE.MathUtils.lerp(a,b,i/count));
  for(const z of axle)for(const edge of [z-.565,z+.565])if(edge>a&&edge<b)samples.push(edge);
  return samples.sort((a,b)=>a-b);
}
function skin(z){
  const w=bodyWidth(z),h=shoulder(z),a=archEdge(z);
  return [[w-.056,a,z],[w-.023,Math.max(a+.028,h-.31),z],
    [w-.006,Math.max(a+.044,h-.205),z],[w+.003,h-.112,z],
    [w-.017,h-.059,z],[w-.043,h-.022,z],[w-.081,h,z]];
}
function bodyRing(z){
  const right=skin(z),a=archEdge(z),h=shoulder(z),left=right.map(([x,y,z])=>[-x,y,z]);
  const hoodBlend=THREE.MathUtils.smoothstep(z,.87,1.29);
  const crown=.022+.031*hoodBlend*(1-.75*THREE.MathUtils.smoothstep(z,2.12,2.44));
  const ring=[[-.77,a+.025,z],...left,[-.69,h+.013,z],[-.53,h+.024,z],
    [-.40,h+crown,z],[0,h+crown+.008,z],[.40,h+crown,z],
    [.53,h+.024,z],[.69,h+.013,z],...right.reverse(),[.77,a+.025,z]];
  const nose=THREE.MathUtils.smoothstep(z,2.12,2.44);
  return ring.map(([x,y,depth])=>[x,y,depth-nose*(
    .059*Math.pow(Math.abs(x)/.92,4)+.075*(1-THREE.MathUtils.smoothstep(y,.83,1.07))
  )]);
}
loft(stations(-2.40,-1.286).map(bodyRing),paint);
loft(stations(.872,2.44).map(bodyRing),paint);
box(0,.40,0,1.26,.16,4.15,under);

const cabinBottom=[[-.883,1.334,-2.19],[.883,1.334,-2.19],[.897,1.36,1.10],[-.897,1.36,1.10]];
const cabinTop=[[-.751,2.063,-2.04],[.751,2.063,-2.04],[.707,2.046,.40],[-.707,2.046,.40]];
loft([
  cabinTop.map(([x,y,z])=>[x*1.025,y-.018,z-.012]),
  cabinTop.map(([x,y,z])=>[x*.986,y+.034,z*.984-.014]),
  cabinTop.map(([x,y,z])=>[x*.928,y+.057,z*.954-.016])
],dark);
const mix=(a,b,t)=>a.map((v,i)=>THREE.MathUtils.lerp(v,b[i],t));
const paneMaterial = opacity=>new THREE.MeshPhysicalMaterial({
  color:0x7d9caa,roughness:.17,metalness:.20,envMapIntensity:.56,
  transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide
});
const clearGlass=paneMaterial(.17), tintedGlass=paneMaterial(.30);
function glazing(outline,material,parent=car){
  const pane=poly(outline,material,parent);
  // Draw panes after opaque trim and allow Three.js to sort the panes by position.
  pane.geometry.computeBoundingBox();
  return pane;
}
function frame(outline,r,m,parent=car){
  line([...outline,outline[0]],r,m,parent);
}
function endWindow(i,j,material){
  const sample=(u,v)=>mix(mix(cabinBottom[i],cabinBottom[j],u),mix(cabinTop[i],cabinTop[j],u),v);
  const outline=[sample(.035,.045),sample(.965,.045),sample(.965,.964),sample(.035,.964)];
  glazing(outline,material);
  frame(outline,.015,dark);
  for(const k of [i,j])rod(cabinBottom[k],cabinTop[k],.032,paint);
}
endWindow(2,3,clearGlass);
const rearGlass=paneMaterial(.5);rearGlass.color.setHex(0x2f3f48);rearGlass.roughness=.1;rearGlass.envMapIntensity=.9;
endWindow(0,1,rearGlass);
const doorSet=[];
function sideWindow(s,a,b,parent,material){
  const point=(u,v)=>{
    const p=mix(mix(cabinBottom[1],cabinBottom[2],u),mix(cabinTop[1],cabinTop[2],u),v);
    return [p[0]*s,p[1],p[2]];
  };
  const outline=[point(a,.027),point(b,.027),point(b,.945),point(a,.945)];
  glazing(outline,material,parent);
  frame(outline,.013,dark,parent);
}
function rounded(w,h,d,r){
  const x=w/2,y=h/2,shape=new THREE.Shape();
  shape.moveTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);
  shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);shape.closePath();
  const bevel=Math.min(r*.35,d*.28);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:8});
  geo.translate(0,0,bevel-d/2);return geo;
}
function cushion(x,y,z,w,h,d,r,m,parent=car,rx=0,ry=0){
  const object=mesh(rounded(w,h,d,r),m,parent);
  object.position.set(x,y,z);object.rotation.set(rx,ry,0);return object;
}
const trim=mat(0x292a2b,.68), trimInset=mat(0x514840,.74), leather=mat(0x514137,.71);
const stitch=mat(0x9b8171,.92);
function materialGrain(repeat,perforated=false){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const c=canvas.getContext('2d');
  const pixels=c.createImageData(128,128);
  let seed=809;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=116+Math.floor(seed/4294967296*24);
    pixels.data.set([value,value,value,255],i);
  }
  c.putImageData(pixels,0,0);
  if(perforated){
    c.fillStyle='#383838';
    for(let y=4;y<128;y+=16)for(let x=4;x<128;x+=16){
      c.beginPath();c.arc(x+(y%32===4?3:0),y,1.25,0,2*Math.PI);c.fill();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(repeat,repeat);texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return texture;
}
leather.bumpMap=materialGrain(4);leather.bumpScale=.0015;
trim.bumpMap=materialGrain(7);trim.bumpScale=.0011;
function makeDoor(s,label,z0,z1,a,b){
  const pivot=new THREE.Group();car.add(pivot);
  pivot.position.set(s*(bodyWidth(z1)-.076),1.17,z1-.025);
  const panel=new THREE.Group();pivot.add(panel);panel.position.copy(pivot.position).negate();
  loft(stations(z0,z1).map(z=>{
    const outer=skin(z).map(([x,y,z])=>[s*x,y,z]);
    const inner=[...outer].reverse().map(([x,y,z])=>[x-s*.057,y,z]);
    return [...outer,...inner];
  }),paint,panel);
  // A narrow painted belt rail connects the shaped lower skin to the window frame.
  const sample=u=>mix(cabinBottom[1],cabinBottom[2],u);
  const left=sample(a),right=sample(b);
  rod([s*left[0],1.326,left[2]],[s*right[0],1.35,right[2]],.023,dark,panel);
  sideWindow(s,a,b,panel,label.startsWith('Front')?clearGlass:tintedGlass);
  const handleZ=z0+.22, length=z1-z0, center=(z0+z1)/2;
  cushion(s*.976,1.206,handleZ,.158,.040,.014,.018,gap,panel,0,Math.PI/2);
  cushion(s*.986,1.211,handleZ,.126,.024,.015,.010,paint,panel,0,Math.PI/2);
  cushion(s*.891,1.153,center,length*.90,.215,.032,.045,trim,panel,0,Math.PI/2);
  cushion(s*.866,1.184,center+.048,length*.63,.127,.028,.038,trimInset,panel,0,Math.PI/2);
  cushion(s*.836,1.126,center-.014,length*.52,.044,.080,.021,trim,panel,0,Math.PI/2);
  cushion(s*.850,1.235,center+.265,.124,.029,.025,.012,alloy,panel,0,Math.PI/2);
  const speakerZ=center+.24;
  rod([s*.909,1.046,speakerZ],[s*.854,1.046,speakerZ],.050,dark,panel,24);
  for(let i=-2;i<=2;i++)box(s*.848,1.046+i*.014,speakerZ,.005,.003,.067,trimInset,panel);
  for(const y of [.99,1.24])
    rod([s*.88,y,z1-.035],[s*.88,y,z1+.014],.022,dark,panel);
  doorSet.push({label,pivot,target:0,max:-s*1.11});
  return panel;
}
for(const s of [-1,1]){
  const hand=s>0?'left':'right';
  const front=makeDoor(s,'Front '+hand,-.165,.863,.619,.924);
  makeDoor(s,'Rear '+hand,-1.275,-.178,.282,.608);
  sideWindow(s,.037,.254,car,tintedGlass);
  for(const u of [.262,.612]){
    const low=mix(cabinBottom[1],cabinBottom[2],u), high=mix(cabinTop[1],cabinTop[2],u);
    rod([s*(low[0]-.016),low[1],low[2]],[s*high[0],high[1],high[2]],.026,dark);
  }
  const frontPost=(u,v)=>{
    const p=mix(mix(cabinBottom[1],cabinBottom[2],u),mix(cabinTop[1],cabinTop[2],u),v);
    return [s*p[0],p[1],p[2]];
  };
  poly([frontPost(.933,.03),frontPost(1,0),frontPost(1,.96),frontPost(.933,.945)],dark);
  box(s*.835,.522,-.233,.177,.145,2.12,dark);
  box(s*.991,.462,.011,.091,.082,1.77,dark);
  box(s*1.043,.475,.011,.016,.026,1.68,rim);
  rod([s*.858,1.431,.748],[s*1.012,1.476,.77],.025,dark,front);
  cushion(s*1.073,1.503,.796,.210,.103,.164,.044,paint,front,0,-s*.15);
  cushion(s*1.075,1.503,.736,.205,.098,.061,.042,dark,front,0,-s*.15);
  cushion(s*1.072,1.504,.703,.169,.069,.014,.027,alloy,front,0,-s*.15);
}
for(const x of [-.637,.637]){
  cushion(x,2.105,-.84,.061,.040,2.14,.017,dark);
  for(const z of [-1.77,.12])cushion(x,2.096,z,.070,.059,.218,.021,dark);
}
for(const s of [-1,1]){
  for(const z of axle){
    const rings=[];
    for(let i=0;i<=42;i++){
      const t=Math.PI*i/42;
      rings.push([[s*.925,wheelY+.565*Math.sin(t),z+.565*Math.cos(t)],
                  [s*.993,wheelY+.563*Math.sin(t),z+.563*Math.cos(t)],
                  [s*1.023,wheelY+.598*Math.sin(t),z+.598*Math.cos(t)],
                  [s*.974,wheelY+.622*Math.sin(t),z+.622*Math.cos(t)]]);
    }
    loft(rings,dark);
    // Close the inboard side of the wheel tub, including the gap above a drooping tyre.
    const lip=rings.map(ring=>ring[0]);
    const inner=lip.map(([,y,depth])=>[s*.60,y,depth]);
    poly(inner,gap);
    const sides=[],indices=[];
    for(let i=0;i<lip.length;i++){
      sides.push(...inner[i],...lip[i]);
      const j=i*2;
      if(i>0)indices.push(j-2,j-1,j,j-1,j+1,j);
    }
    const tub=new THREE.BufferGeometry();
    tub.setAttribute('position',new THREE.Float32BufferAttribute(sides,3));
    tub.setIndex(indices);tub.computeVertexNormals();mesh(tub,gap);
  }
}
for(const s of [-1,1])for(const z of axle){
  const wheel=new THREE.Group(); car.add(wheel);wheel.position.set(s*.875,wheelY,z);
  roadWheels.push(wheel);
  const profile=[[.278,-.146],[.345,-.166],[.422,-.151],[.459,-.107],[.467,-.056],[.467,.056],[.459,.107],[.422,.151],[.345,.166],[.278,.146],[.278,-.146]];
  const tyre=mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),rubber,wheel);
  tyre.rotation.z=-Math.PI/2;
  const count=58;
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(.072,.009,.034),tread,count*4);
  wheel.add(blocks);
  const dummy=new THREE.Object3D();
  for(let row=0;row<4;row++)for(let i=0;i<count;i++){
    const t=2*Math.PI*(i+(row%2)*.44)/count, r=row===0||row===3?.446:.469;
    dummy.position.set((row-1.5)*.065,r*Math.sin(t),r*Math.cos(t));
    dummy.rotation.set(t-Math.PI/2,0,(row<2?1:-1)*.27);
    dummy.updateMatrix();blocks.setMatrixAt(row*count+i,dummy.matrix);
  }
  const torus=(r,t,x,m)=>{
    const ring=mesh(new THREE.TorusGeometry(r,t,10,64),m,wheel);
    ring.rotation.y=Math.PI/2;ring.position.x=s*x;
  };
  torus(.335,.0025,.165,tread);torus(.396,.002,.158,tread);
  torus(.280,.013,.151,alloy);torus(.256,.009,.148,rim);
  rod([s*.037,0,0],[s*.085,0,0],.249,rim,wheel,48);
  rod([s*.090,0,0],[s*.109,0,0],.187,alloy,wheel,48);
  cushion(s*.119,.124,.104,.081,.098,.042,.018,mat(0x664c32,.64,.38),wheel,0,Math.PI/2);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3;
    const p=(r,a,x)=>[s*x,r*Math.sin(t+a),r*Math.cos(t+a)];
    for(const sweep of [-1,1]){
      const a=p(.076,sweep*.090,.150),b=p(.259,sweep*.164,.149);
      const center=a.map((v,j)=>(v+b[j])/2);
      const spoke=cushion(...center,.026,Math.hypot(b[1]-a[1],b[2]-a[2]),.027,.010,alloy,wheel,0,Math.PI/2);
      spoke.rotateZ(Math.atan2(b[2]-a[2],b[1]-a[1]));
    }
    const lug=p(.067,.20,.175);rod(lug,[s*.185,lug[1],lug[2]],.011,alloy,wheel,6);
  }
  rod([s*.113,0,0],[s*.175,0,0],.100,rim,wheel,32);
  rod([s*.175,0,0],[s*.183,0,0],.036,alloy,wheel,24);
}
const bumper=mat(0x22272c,.66,.12), satin=mat(0x434b50,.59,.49);
const blackChrome=mat(0x252c31,.33,.66);
const lensCover=paneMaterial(.14);
lensCover.roughness=.09;
function fascia(z,w,h,d,y,m){
  return cushion(0,y,z,w,h,d,.075,m);
}
// The upper bumper wraps into the fender, with a separate textured lower valance.
function bumperShell(direction,sections,material){
  const rings=[];
  for(let i=0;i<=32;i++){
    const t=i/16-1, wrap=.15*Math.pow(Math.abs(t),4);
    rings.push(sections.map(([y,z])=>[t*.896,y+.047*t*t,direction*(z-wrap)]));
  }
  loft(rings,material);
}
bumperShell(1,[[.686,2.23],[.666,2.42],[.709,2.517],[.839,2.522],[.935,2.475],[.973,2.334]],paint);
// Ridge X4 accessory visibility anchors (identity transforms, stock visible by default).
const ridgeStock={front:new THREE.Group(),rear:new THREE.Group(),spare:new THREE.Group()};
for(const [key,g] of Object.entries(ridgeStock)){g.name='RidgeStock_'+key;car.add(g)}
let ridgeStart=car.children.length;
const ridgeCapture=key=>{for(const o of car.children.slice(ridgeStart))ridgeStock[key].add(o)};
bumperShell(1,[[.563,2.224],[.542,2.405],[.573,2.473],[.666,2.518],[.713,2.513],[.677,2.224]],bumper);
fascia(2.514,.911,.101,.023,.711,gap);
fascia(2.492,.704,.037,.034,.605,satin);
for(const y of [.680,.711,.741])box(0,y,2.530,.838,.009,.013,blackChrome);
ridgeCapture("front");
fascia(2.452,.988,.270,.043,1.082,blackChrome);
fascia(2.475,.934,.224,.017,1.082,gap);
for(let i=0;i<17;i++){
  const x=(i-8)*.053;
  for(let j=0;j<4;j++){
    const y=.998+j*.052;
    cushion(x,y,2.488,.039,.021,.015,.006,blackChrome);
  }
}
ridgeStart=car.children.length;
fascia(2.523,.303,.088,.014,.828,gap);
fascia(2.535,.266,.061,.009,.828,plate);
ridgeCapture("front");
for(const s of [-1,1]){
  const x=s*.698;
  const head=cushion(x,1.139,2.435,.317,.139,.071,.023,gap,car,0,-s*.16);
  const lamp=new THREE.Group();car.add(lamp);
  lamp.position.copy(head.position);lamp.rotation.copy(head.rotation);
  cushion(0,.036,.041,.277,.015,.013,.005,lens,lamp);
  cushion(-s*.118,-.007,.041,.011,.070,.013,.004,lens,lamp);
  for(const dx of [-.058,.056]){
    rod([dx,-.013,.024],[dx,-.013,.041],.032,blackChrome,lamp,32);
    rod([dx,-.013,.041],[dx,-.013,.047],.022,alloy,lamp,32);
    rod([dx,-.013,.047],[dx,-.013,.052],.015,lens,lamp,32);
  }
  cushion(s*.092,-.036,.040,.04,.011,.012,.004,amber,lamp);
  cushion(0,0,.056,.302,.131,.013,.022,lensCover,lamp);
  cushion(s*.692,.762,2.474,.158,.098,.046,.029,gap,ridgeStock.front,0,-s*.22);
  cushion(s*.686,.765,2.505,.101,.013,.015,.006,lens,ridgeStock.front,0,-s*.22);

  // V78 tall smoked LED tail cluster with a light-pipe outline
  const rearLamp=new THREE.Group();car.add(rearLamp);
  rearLamp.position.set(s*.752,1.05,-2.392);rearLamp.rotation.y=Math.PI-s*.21;
  const smoke=mat(0x0d1013,.12,.55);
  cushion(0,0,0,.175,.455,.06,.03,gap,rearLamp);
  cushion(0,0,.032,.152,.43,.02,.026,smoke,rearLamp);
  for(const x of [-.042,.042])cushion(x,.03,.046,.022,.30,.01,.008,red,rearLamp);
  cushion(0,.178,.046,.106,.022,.01,.008,red,rearLamp);
  cushion(0,.02,.045,.04,.12,.01,.008,reverseLens,rearLamp);
  cushion(0,-.182,.046,.13,.034,.01,.008,red,rearLamp);
  cushion(0,0,.058,.165,.445,.008,.03,lensCover,rearLamp);
  cushion(s*.676,.738,-2.466,.155,.021,.012,.008,red,ridgeStock.rear);
}
ridgeStart=car.children.length;
bumperShell(-1,[[.60,2.20],[.585,2.40],[.60,2.458],[.835,2.462],[.862,2.405],[.872,2.28]],paint);
bumperShell(-1,[[.50,2.20],[.488,2.36],[.515,2.425],[.575,2.438],[.598,2.425],[.598,2.22]],bumper);
fascia(-2.452,.902,.034,.02,.585,satin);
ridgeCapture("rear");
rod([.63,.530,-2.31],[.63,.530,-2.479],.034,satin,car,22);
rod([.63,.530,-2.479],[.63,.530,-2.483],.025,gap,car,22);
rod([-.17,1.535,-2.171],[.40,1.555,-2.176],.009,dark);
for(const x of [-.40,.34]){
  rod([x-.12,1.392,1.088],[x,1.489,.984],.0065,dark);
  rod([x-.217,1.476,.992],[x+.216,1.506,.962],.007,dark);
}
const carpet=mat(0x232120,.99), seatInsert=mat(0x6b5142,.97), headliner=mat(0x786b5e,.98), screenTrim=mat(0x101416,.3);
const footwell=mat(0x3b3a35,.98);
seatInsert.bumpMap=materialGrain(6,true);seatInsert.bumpScale=.0014;
box(0,.595,-.41,1.69,.14,2.57,carpet);
box(0,.68,-1.79,1.52,.11,.71,carpet);
box(0,.948,1.013,1.71,.55,.079,trim);
cushion(0,2.025,-.83,1.43,2.24,.045,.14,headliner,car,Math.PI/2);
for(const x of [-.44,.44]){
  cushion(x,.667,.48,.56,.50,.028,.048,footwell,car,Math.PI/2);
  for(let i=0;i<8;i++)box(x,.688,.31+i*.045,.43,.005,.005,gap);
  cushion(x,.66,-.58,.58,.49,.026,.035,footwell,car,Math.PI/2);
  cushion(x,1.985,.33,.36,.10,.025,.03,headliner,car,Math.PI/2-.08);
}
function makeSeat(x,z,w,rear=false){
  if(!rear){
  cushion(x,.728,z,w*.80,.12,.43,.049,under);
  for(const dx of [-w*.33,w*.33])box(x+dx,.686,z,.044,.041,.5,rim);
  cushion(x,.837,z,w,.57,.144,.097,leather,car,Math.PI/2);
  cushion(x,.905,z+.035,w*.64,.45,.036,.056,seatInsert,car,Math.PI/2);
  for(const s of [-1,1]){
    const dx=s*w*.405;
    cushion(x+dx,.894,z,.099,.48,.072,.044,leather,car,Math.PI/2);
    line([[x+s*w*.31,.925,z-.153],[x+s*w*.31,.927,z+.181]],.003,stitch);
  }
  }
  const back=new THREE.Group();car.add(back);back.position.set(x,rear?1.107:1.133,z-.239);back.rotation.x=-.16;
  cushion(0,0,0,w,.54,.145,.105,leather,back);
  cushion(0,-.022,.081,w*.64,.414,.029,.076,seatInsert,back);
  for(const s of [-1,1]){
    cushion(s*w*.402,-.015,.075,.089,.425,.065,.041,leather,back);
    line([[s*w*.313,-.172,.12],[s*w*.313,.165,.12]],.003,stitch,back);
  }
  for(const dx of [-.067,.067])rod([dx,.235,0],[dx,.335,0],.008,alloy,back);
  cushion(0,.365,.006,w*.57,.157,.123,.048,leather,back);
}
for(const x of [-.429,.429])makeSeat(x,.027,.529);
cushion(0,.837,-1.087,1.532,.53,.156,.091,leather,car,Math.PI/2);
for(const x of [-.51,0,.51]){
  const width=x===0?.39:.50;
  cushion(x,.910,-1.073,width*.82,.40,.028,.046,seatInsert,car,Math.PI/2);
  makeSeat(x,-1.087,width,true);
}
for(const x of [-.752,.752]){
  rod([x,1.750,-.260],[x*.985,1.02,-.285],.012,gap);
  box(x*.64,.929,.018,.044,.071,.064,dark);
  box(x*.64,.969,.018,.035,.009,.038,cabinRed);
}
cushion(0,1.207,.750,1.665,.227,.340,.066,trim);
cushion(0,1.313,.757,1.658,.088,.324,.041,dark);
cushion(-.435,1.364,.635,.388,.139,.202,.057,trim);
cushion(.443,1.205,.578,.568,.109,.028,.025,trimInset);
cushion(.445,1.15,.554,.544,.053,.028,.023,trim);
rod([.175,1.235,.568],[.71,1.235,.568],.009,alloy);
for(const x of [-.695,.695,-.173,.173]){
  cushion(x,1.26,.578,.144,.075,.034,.024,screenTrim);
  for(const y of [1.243,1.257,1.271])box(x,y,.557,.105,.004,.008,rim);
  box(x,1.254,.551,.009,.024,.006,alloy);
}
function displayTexture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.fillStyle='#111a21';c.fillRect(0,0,w,h);
  draw(c);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function display(x,y,z,w,h,texture){
  cushion(x,y,z+.018,w+.033,h+.028,.035,.023,screenTrim);
  const panel=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
  panel.position.set(x,y,z-.003);panel.rotation.y=Math.PI;
}
const gauges=displayTexture(512,212,c=>{
  for(const x of [113,399]){
    c.strokeStyle='#8296a1';c.lineWidth=4;
    c.beginPath();c.arc(x,113,68,.77*Math.PI,2.24*Math.PI);c.stroke();
    for(let i=0;i<=12;i++){
      const a=(.78+i*.12)*Math.PI;
      c.strokeStyle=i%2===0?'#ecf4f3':'#8c999b';
      c.lineWidth=i%2===0?3:2;c.beginPath();
      c.moveTo(x+59*Math.cos(a),113+59*Math.sin(a));c.lineTo(x+66*Math.cos(a),113+66*Math.sin(a));c.stroke();
    }
    c.strokeStyle='#f88154';c.lineWidth=4;c.beginPath();c.moveTo(x,113);c.lineTo(x-44,143);c.stroke();
    c.fillStyle='#f1f6ef';c.font='22px sans-serif';c.textAlign='center';c.fillText(x<200?'km/h':'RPM',x,175);
  }
  c.fillStyle='#f4fbf2';c.font='48px sans-serif';c.fillText('0',256,105);
  c.fillStyle='#91c8b0';c.font='24px sans-serif';c.fillText('P',256,150);
});
const infotainment=displayTexture(400,230,c=>{
  c.fillStyle='#273e41';c.fillRect(13,13,233,204);
  c.strokeStyle='#577876';c.lineWidth=5;
  for(let i=0;i<7;i++){c.beginPath();c.moveTo(17+i*32,15);c.lineTo(24+i*30,216);c.stroke();}
  c.strokeStyle='#9ba997';c.lineWidth=8;c.beginPath();c.moveTo(18,180);c.lineTo(89,146);c.lineTo(105,83);c.lineTo(228,46);c.stroke();
  c.strokeStyle='#62c1c1';c.lineWidth=5;c.beginPath();c.moveTo(38,170);c.lineTo(89,146);c.lineTo(105,83);c.lineTo(182,60);c.stroke();
  c.fillStyle='#edf5e9';c.font='18px sans-serif';c.fillText('RIDGE X4',265,44);
  c.fillStyle='#acbcba';c.font='15px sans-serif';c.fillText('Terrain',265,92);c.fillText('Drive mode',265,159);
  c.fillStyle='#edf5e9';c.font='20px sans-serif';c.fillText('Normal',265,120);c.fillText('Auto',265,187);
});
display(-.435,1.385,.523,.322,.113,gauges);
display(0,1.312,.530,.267,.138,infotainment);
for(const x of [-.093,0,.093]){
  rod([x,1.186,.559],[x,1.186,.531],.024,screenTrim,car,20);
  rod([x,1.186,.531],[x,1.186,.527],.018,alloy,car,20);
}
box(0,1.115,.552,.039,.020,.012,cabinRed);
cushion(0,.848,.163,.315,.224, .795,.064,trim);
cushion(0,1.005,-.155,.260,.069,.274,.039,leather);
cushion(0,.978,.306,.244,.038,.317,.036,rim);
rod([.054,.99,.318],[.054,1.085,.318],.019,dark);
cushion(.054,1.090,.308,.061,.043,.064,.018,leather);
for(const z of [.013,.142]){
  rod([-.044,.977,z],[-.044,.986,z],.051,dark,car,30);
  rod([-.044,.986,z],[-.044,.991,z],.043,gap,car,30);
}
const wheelGroup=new THREE.Group();car.add(wheelGroup);wheelGroup.position.set(-.435,1.222,.435);wheelGroup.rotation.x=-.27;
const steering=mesh(new THREE.TorusGeometry(.168,.025,12,54),trim,wheelGroup);
for(const angle of [-Math.PI/6,Math.PI/2,7*Math.PI/6])
  rod([0,0,0],[.148*Math.cos(angle),-.148*Math.sin(angle),0],.022,rim,wheelGroup);
cushion(0,0,-.012,.162,.112,.052,.038,trim,wheelGroup);
cushion(0,.001,-.042,.037,.021,.006,.008,alloy,wheelGroup);
rod([-.435,1.218,.422],[-.435,1.187,.688],.042,dark);
rod([-.435,1.221,.512],[-.570,1.211,.503],.008,dark);
for(const [x,y] of [[-.48,.785],[-.321,.751]]){
  cushion(x,y,.807,.058,.083,.022,.011,rim,car,-.34);
  for(let i=-1;i<=1;i++)box(x,y+i*.017,.791,.044,.005,.006,gap);
}
rod([0,1.943,.515],[0,1.876,.448],.012,dark);
cushion(0,1.87,.439,.235,.058,.031,.019,dark);
cushion(0,1.87,.419,.207,.043,.006,.012,alloy);
cushion(0,1.992,-.55,.25,.078,.026,.028,lens,car,Math.PI/2);
const dome=new THREE.PointLight(0xffddbb,.42,2.4,1.65);dome.position.set(0,1.91,-.41);car.add(dome);

const badgeCanvas=document.createElement('canvas');badgeCanvas.width=512;badgeCanvas.height=96;
const ctx=badgeCanvas.getContext('2d');ctx.font='600 51px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
ctx.fillStyle='#d1d5ce';ctx.fillText('R I D G E',256,48);
const badgeTexture=new THREE.CanvasTexture(badgeCanvas);badgeTexture.colorSpace=THREE.SRGBColorSpace;
const badge=new THREE.MeshBasicMaterial({map:badgeTexture,transparent:true,depthWrite:false});
const logo=mesh(new THREE.PlaneGeometry(.321,.054),badge);logo.position.set(0,1.278,2.449);
const rearLogo=mesh(new THREE.PlaneGeometry(.354,.068),badge);rearLogo.position.set(0,1.181,-2.403);rearLogo.rotation.y=Math.PI;

// V78 rear: side-hinged tailgate with a hard spare-wheel cover, bumper plate, reflectors.
{
  const zp=-2.404, seam=mat(0x0c1013,.9), smoke=mat(0x1c252b,.08,.75);
  // tailgate shut lines (side-hinged door)
  box(0,1.30,zp,1.16,.007,.006,seam);box(0,.86,zp,1.16,.007,.006,seam);
  for(const x of [-.58,.58])box(x,1.08,zp,.007,.44,.006,seam);
  // hinges on the right-hand edge
  for(const y of [.94,1.22]){cushion(-.53,y,-2.418,.12,.05,.03,.012,satin);rod([-.585,y,-2.43],[-.585,y+.001,-2.43],.016,blackChrome,car,16);rod([-.585,y-.032,-2.434],[-.585,y+.032,-2.434],.012,blackChrome,car,16);}
  // grab handle on the opening edge
  cushion(.54,1.08,-2.418,.035,.16,.03,.012,blackChrome);
  // hard square spare-wheel cover with a smoked window
  ridgeStart=car.children.length;
  cushion(.06,1.11,-2.43,.52,.52,.06,.05,blackChrome);
  cushion(.06,1.11,-2.50,.58,.58,.16,.09,paint);
  cushion(.06,1.11,-2.552,.545,.545,.06,.08,satin);
  cushion(.06,1.11,-2.588,.525,.525,.02,.075,paint);
  cushion(.06,1.13,-2.598,.32,.34,.012,.045,smoke);
  const em=mesh(new THREE.PlaneGeometry(.12,.06),(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#e8ecef';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HT',64,32);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})})());em.position.set(.06,1.22,-2.606);em.rotation.y=Math.PI;
  ridgeCapture("spare");
  // model badge low on the tailgate
  rearLogo.scale.setScalar(.45);rearLogo.position.set(-.40,.93,-2.407);
  // third brake lamp in the roof spoiler
  cushion(0,2.08,-2.07,.80,.04,.10,.02,dark);
  cushion(0,2.062,-2.122,.42,.018,.014,.006,red);
  // number plate in a black recess on the bumper
  ridgeStart=car.children.length;
  cushion(0,.70,-2.466,.33,.17,.012,.01,blackChrome);
  const pc=document.createElement('canvas');pc.width=256;pc.height=128;const px=pc.getContext('2d');
  px.fillStyle='#ecebe2';px.fillRect(0,0,256,128);px.strokeStyle='#1b1d1e';px.lineWidth=6;px.strokeRect(5,5,246,118);
  px.fillStyle='#1b3a8a';px.fillRect(10,10,32,108);px.fillStyle='#fff';px.font='bold 14px sans-serif';px.textAlign='center';px.fillText('IND',26,70);
  px.fillStyle='#16181a';px.font='bold 50px sans-serif';px.fillText('KL 07',150,58);px.font='bold 40px sans-serif';px.fillText('HT 4X4',150,104);
  const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=4;
  const plateTex=new THREE.Mesh(new THREE.PlaneGeometry(.30,.15),new THREE.MeshStandardMaterial({map:pt,roughness:.4}));
  plateTex.position.set(0,.70,-2.4735);plateTex.rotation.y=Math.PI;car.add(plateTex);
  // vertical bumper reflectors and fog/reverse pods
  for(const s of [-1,1]){cushion(s*.58,.70,-2.466,.05,.11,.012,.01,gap);cushion(s*.58,.70,-2.473,.034,.09,.008,.006,red);}
  // ribbed step pad
  const pad=cushion(0,.866,-2.355,.86,.014,.19,.006,satin);pad.rotation.x=-.14;
  for(let i=0;i<9;i++){const r=box(0,.875-i*.0035,-2.285-i*.0165,.82,.006,.007,blackChrome);r.rotation.x=-.14}
  ridgeCapture("rear");
  // exhaust tip under the right side
  rod([-.52,.47,-2.30],[-.52,.47,-2.52],.034,satin,car,18);rod([-.52,.47,-2.519],[-.52,.47,-2.523],.026,gap,car,18);
}


    const root = new THREE.Group();
    root.name = "Ridge X4";
    root.add(car);
    root.updateMatrixWorld(true);
    const wheelAssemblies = roadWheels.map(wheel => {
      const pivot = new THREE.Group();
      root.add(pivot);
      pivot.position.copy(wheel.getWorldPosition(new THREE.Vector3()));
      pivot.updateMatrixWorld(true);
      pivot.attach(wheel);
      return pivot;
    });
    if (wheelAssemblies.length !== 4) throw Error('Expected four road wheels');
    const radius = wheelY * car.scale.y;
    root.userData.upholstery = [leather, seatInsert];
    root.userData.ridgeStock = ridgeStock;
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(-0.433 * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      roof: {front: .40 * car.scale.z, rear: -2.04 * car.scale.z, half: .70 * car.scale.x},
      profile: {mass: 2240, power: 69, drive: 1.04, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, reverseLightLED: reverseLens, amberLED: amber},
    };
  }
},
{
  name: "Toyota Land Cruiser", spec: "4×4 · Expedition SUV",
  create() {
    const roadWheels = [];
    const car = new THREE.Group();
const offroadStock={car};for(const key of ['front','rear','spare','sliders','flares']){const g=new THREE.Group();g.name='Stock_'+key;car.add(g);offroadStock[key]=g}
function captureStock(key,fn){const count=car.children.length;fn();for(const o of car.children.slice(count))offroadStock[key].add(o)}

const mat=(color,roughness=.55,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = new THREE.MeshPhysicalMaterial({color:0xd3bb99,metalness:.57,roughness:.24,clearcoat:1,clearcoatRoughness:.145});
const dark=mat(0x161c20,.48,.24), rubber=mat(0x18191a,.85), tread=mat(0x191a1b,.84), alloy=mat(0x899196,.31,.79), rim=mat(0x40484b,.35,.72), gap=mat(0x101619), under=mat(0x26292b,.78);
const lens=mat(0xc8e8f6,.23,.27), red=mat(0x850f19,.26,.27), amber=mat(0xcc6e21,.33,.25), plate=mat(0xa9aaa1,.59);
lens.emissive.setHex(0xc6e8ff); red.emissive.setHex(0xff0913);
const reverseLens=lens.clone();reverseLens.emissiveIntensity=0;
lens.emissiveIntensity=0; red.emissiveIntensity=0; const cabinRed=red.clone();cabinRed.emissive.setHex(0);
function mesh(geometry, material, parent=car){
  const object=new THREE.Mesh(geometry,material); parent.add(object); return object;
}
function box(x,y,z,w,h,d,m,parent=car){
  const object=mesh(new THREE.BoxGeometry(w,h,d),m,parent); object.position.set(x,y,z); return object;
}
function poly(points,m,parent=car){
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
  const indices=[]; for(let i=1;i<points.length-1;i++)indices.push(0,i,i+1);
  geom.setIndex(indices);geom.computeVertexNormals();m.side=THREE.DoubleSide;
  return mesh(geom,m,parent);
}
function rod(a,b,r,m,parent=car,segments=8){
  const p=new THREE.Vector3(...a), q=new THREE.Vector3(...b), direction=q.clone().sub(p);
  const object=mesh(new THREE.CylinderGeometry(r,r,direction.length(),segments),m,parent);
  object.position.copy(p).addScaledVector(direction,.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return object;
}
function line(points,r,m,parent=car){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m,parent);
}
function loft(rings,m,parent=car){
  const n=rings[0].length, indices=[];
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){
    const a=i*n+j,b=i*n+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(rings.flat(2),3));
  geom.setIndex(indices);geom.computeVertexNormals();m.side=THREE.DoubleSide;mesh(geom,m,parent);
  poly(rings[0],m,parent); poly(rings[rings.length-1],m,parent);
}
const axle=[-1.45,1.48],wheelY=.475;
function archHeight(fraction){
  return Math.pow(Math.max(0,1-Math.pow(fraction,3.25)),.57);
}
function archEdge(z){
  const distance=Math.min(...axle.map(v=>Math.abs(z-v)));
  const radius=.565;
  const drop=distance<radius ? radius*archHeight(distance/radius) : 0;
  // Raise the rear overhang into the bumper so paint cannot poke through its lower corners.
  const rearSill=wheelY+.36*THREE.MathUtils.smoothstep(-z,2.015,2.23);
  return Math.max(rearSill,wheelY+drop);
}
function bodyWidth(z){
  const end=Math.max(0,Math.abs(z)-1.73)/.71;
  return .979-.035*end-.071*end*end;
}
const shoulder=z=>1.32+.037*Math.max(0,z-1.08)/1.36-.055*Math.max(0,Math.abs(z)-2.16)/.28;
function stations(a,b){
  const count=Math.ceil((b-a)/.032);
  const samples=Array.from({length:count+1},(_,i)=>THREE.MathUtils.lerp(a,b,i/count));
  for(const z of axle)for(const edge of [z-.565,z+.565])if(edge>a&&edge<b)samples.push(edge);
  return samples.sort((a,b)=>a-b);
}
function skin(z){
  const w=bodyWidth(z),h=shoulder(z),a=archEdge(z);
  return [[w-.056,a,z],[w-.023,Math.max(a+.028,h-.31),z],
    [w-.006,Math.max(a+.044,h-.205),z],[w+.003,h-.112,z],
    [w-.017,h-.059,z],[w-.043,h-.022,z],[w-.081,h,z]];
}
function bodyRing(z){
  const right=skin(z),a=archEdge(z),h=shoulder(z),left=right.map(([x,y,z])=>[-x,y,z]);
  const hoodBlend=THREE.MathUtils.smoothstep(z,.87,1.29);
  const crown=.022+.031*hoodBlend*(1-.75*THREE.MathUtils.smoothstep(z,2.12,2.44));
  const ring=[[-.77,a+.025,z],...left,[-.69,h+.013,z],[-.53,h+.024,z],
    [-.40,h+crown,z],[0,h+crown+.008,z],[.40,h+crown,z],
    [.53,h+.024,z],[.69,h+.013,z],...right.reverse(),[.77,a+.025,z]];
  const nose=THREE.MathUtils.smoothstep(z,2.12,2.44);
  return ring.map(([x,y,depth])=>[x,y,depth-nose*(
    .059*Math.pow(Math.abs(x)/.92,4)+.075*(1-THREE.MathUtils.smoothstep(y,.83,1.07))
  )]);
}
loft(stations(-2.40,-1.286).map(bodyRing),paint);
loft(stations(.872,2.44).map(bodyRing),paint);
box(0,.40,0,1.26,.16,4.15,under);

const cabinBottom=[[-.883,1.334,-2.19],[.883,1.334,-2.19],[.897,1.36,1.10],[-.897,1.36,1.10]];
const cabinTop=[[-.751,2.063,-2.04],[.751,2.063,-2.04],[.707,2.046,.40],[-.707,2.046,.40]];
loft([
  cabinTop.map(([x,y,z])=>[x*1.036,y-.018,z-.012]),
  cabinTop.map(([x,y,z])=>[x*.995,y+.034,z*.993-.014]),
  cabinTop.map(([x,y,z])=>[x*.960,y+.057,z*.973-.016])
],paint);
const mix=(a,b,t)=>a.map((v,i)=>THREE.MathUtils.lerp(v,b[i],t));
const paneMaterial = opacity=>new THREE.MeshPhysicalMaterial({
  color:0x7d9caa,roughness:.17,metalness:.20,envMapIntensity:.56,
  transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide
});
const clearGlass=paneMaterial(.17), tintedGlass=paneMaterial(.30);
function glazing(outline,material,parent=car){
  const pane=poly(outline,material,parent);
  // Draw panes after opaque trim and allow Three.js to sort the panes by position.
  pane.geometry.computeBoundingBox();
  return pane;
}
function frame(outline,r,m,parent=car){
  line([...outline,outline[0]],r,m,parent);
}
function endWindow(i,j,material){
  const sample=(u,v)=>mix(mix(cabinBottom[i],cabinBottom[j],u),mix(cabinTop[i],cabinTop[j],u),v);
  const outline=[sample(.035,.045),sample(.965,.045),sample(.965,.964),sample(.035,.964)];
  glazing(outline,material);
  frame(outline,.015,dark);
  for(const k of [i,j])rod(cabinBottom[k],cabinTop[k],.032,paint);
}
endWindow(2,3,clearGlass);
const rearGlass=paneMaterial(.64);rearGlass.color.setHex(0x2f3f48);rearGlass.roughness=.1;rearGlass.envMapIntensity=.9;
endWindow(0,1,rearGlass);
const terracotta=mat(0x9f3927,.61,.30), ochre=mat(0xd39537,.61,.30), copper=mat(0xbb592c,.62,.30);
function stripeSide(s,z0,z1,parent=car){
  const layers=[[0,.052,terracotta],[.052,.093,copper],[.093,.111,ochre]];
  for(const [low,high,material] of layers){
    const pos=[],indices=[];
    for(const z of stations(z0,z1)){
      const taper=1-.73*THREE.MathUtils.smoothstep(z,-.55,.9);
      const y=1.181+.032*THREE.MathUtils.smoothstep(z,-1.12,-.36);
      const profile=skin(z);
      for(const yy of [y+low*taper,y+high*taper]){
        let x=profile[profile.length-1][0];
        for(let i=1;i<profile.length;i++){
          const [x0,y0]=profile[i-1],[x1,y1]=profile[i];
          if(yy>=y0&&yy<=y1){x=THREE.MathUtils.lerp(x0,x1,(yy-y0)/(y1-y0));break;}
        }
        pos.push(s*(x+.011),yy,z);
      }
      const j=pos.length/3-2;
      if(j>0)indices.push(j-2,j-1,j,j-1,j+1,j);
    }
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geom.setIndex(indices);geom.computeVertexNormals();material.side=THREE.DoubleSide;
    mesh(geom,material,parent);
  }
}
function pillarDecal(s){
  for(const [a,b,m] of [[.016,.042,terracotta],[.042,.062,copper],[.062,.071,ochre]]){
    poly([[s*.886,1.301,-2.175+a*3],[s*.891,1.338,-2.175+b*3],
      [s*.769,2.034,-2.059+b*3],[s*.768,2.034,-2.059+a*3]],m);
  }
}

const doorSet=[];
function sideWindow(s,a,b,parent,material){
  const point=(u,v)=>{
    const p=mix(mix(cabinBottom[1],cabinBottom[2],u),mix(cabinTop[1],cabinTop[2],u),v);
    return [p[0]*s,p[1],p[2]];
  };
  const outline=[point(a,.027),point(b,.027),point(b,.945),point(a,.945)];
  glazing(outline,material,parent);
  frame(outline,.013,dark,parent);
}
function rounded(w,h,d,r){
  const x=w/2,y=h/2,shape=new THREE.Shape();
  shape.moveTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);
  shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);shape.closePath();
  const bevel=Math.min(r*.35,d*.28);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:8});
  geo.translate(0,0,bevel-d/2);return geo;
}
function cushion(x,y,z,w,h,d,r,m,parent=car,rx=0,ry=0){
  const object=mesh(rounded(w,h,d,r),m,parent);
  object.position.set(x,y,z);object.rotation.set(rx,ry,0);return object;
}
const trim=mat(0x292a2b,.68), trimInset=mat(0x514840,.74), leather=mat(0x514137,.71);
const stitch=mat(0x9b8171,.92);
function materialGrain(repeat,perforated=false){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const c=canvas.getContext('2d');
  const pixels=c.createImageData(128,128);
  let seed=809;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=116+Math.floor(seed/4294967296*24);
    pixels.data.set([value,value,value,255],i);
  }
  c.putImageData(pixels,0,0);
  if(perforated){
    c.fillStyle='#383838';
    for(let y=4;y<128;y+=16)for(let x=4;x<128;x+=16){
      c.beginPath();c.arc(x+(y%32===4?3:0),y,1.25,0,2*Math.PI);c.fill();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(repeat,repeat);texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return texture;
}
leather.bumpMap=materialGrain(4);leather.bumpScale=.0015;
trim.bumpMap=materialGrain(7);trim.bumpScale=.0011;
function makeDoor(s,label,z0,z1,a,b){
  const pivot=new THREE.Group();car.add(pivot);
  pivot.position.set(s*(bodyWidth(z1)-.076),1.17,z1-.025);
  const panel=new THREE.Group();pivot.add(panel);panel.position.copy(pivot.position).negate();
  loft(stations(z0,z1).map(z=>{
    const outer=skin(z).map(([x,y,z])=>[s*x,y,z]);
    const inner=[...outer].reverse().map(([x,y,z])=>[x-s*.057,y,z]);
    return [...outer,...inner];
  }),paint,panel);
  stripeSide(s,z0,z1,panel);
  // A narrow painted belt rail connects the shaped lower skin to the window frame.
  const sample=u=>mix(cabinBottom[1],cabinBottom[2],u);
  const left=sample(a),right=sample(b);
  rod([s*left[0],1.326,left[2]],[s*right[0],1.35,right[2]],.023,dark,panel);
  sideWindow(s,a,b,panel,label.startsWith('Front')?clearGlass:tintedGlass);
  const handleZ=z0+.22, length=z1-z0, center=(z0+z1)/2;
  cushion(s*.976,1.206,handleZ,.158,.040,.014,.018,gap,panel,0,Math.PI/2);
  cushion(s*.986,1.211,handleZ,.126,.024,.015,.010,paint,panel,0,Math.PI/2);
  cushion(s*.891,1.153,center,length*.90,.215,.032,.045,trim,panel,0,Math.PI/2);
  cushion(s*.866,1.184,center+.048,length*.63,.127,.028,.038,trimInset,panel,0,Math.PI/2);
  cushion(s*.836,1.126,center-.014,length*.52,.044,.080,.021,trim,panel,0,Math.PI/2);
  cushion(s*.850,1.235,center+.265,.124,.029,.025,.012,alloy,panel,0,Math.PI/2);
  const speakerZ=center+.24;
  rod([s*.909,1.046,speakerZ],[s*.854,1.046,speakerZ],.050,dark,panel,24);
  for(let i=-2;i<=2;i++)box(s*.848,1.046+i*.014,speakerZ,.005,.003,.067,trimInset,panel);
  for(const y of [.99,1.24])
    rod([s*.88,y,z1-.035],[s*.88,y,z1+.014],.022,dark,panel);
  doorSet.push({label,pivot,target:0,max:-s*1.11});
  return panel;
}
for(const s of [-1,1]){
  const hand=s>0?'left':'right';
  stripeSide(s,-2.326,-1.286);
  stripeSide(s,.874,1.060);
  pillarDecal(s);
  const front=makeDoor(s,'Front '+hand,-.165,.863,.619,.924);
  makeDoor(s,'Rear '+hand,-1.275,-.178,.282,.608);
  sideWindow(s,.037,.254,car,tintedGlass);
  for(const u of [.262,.612]){
    const low=mix(cabinBottom[1],cabinBottom[2],u), high=mix(cabinTop[1],cabinTop[2],u);
    rod([s*(low[0]-.016),low[1],low[2]],[s*high[0],high[1],high[2]],.026,dark);
  }
  const frontPost=(u,v)=>{
    const p=mix(mix(cabinBottom[1],cabinBottom[2],u),mix(cabinTop[1],cabinTop[2],u),v);
    return [s*p[0],p[1],p[2]];
  };
  poly([frontPost(.933,.03),frontPost(1,0),frontPost(1,.96),frontPost(.933,.945)],dark);
  box(s*.835,.522,-.233,.177,.145,2.12,dark);
  box(s*.991,.462,.011,.091,.082,1.77,dark,offroadStock.sliders);
  box(s*1.043,.475,.011,.016,.026,1.68,rim,offroadStock.sliders);
  rod([s*.858,1.431,.748],[s*1.012,1.476,.77],.025,dark,front);
  cushion(s*1.073,1.503,.796,.210,.103,.164,.044,paint,front,0,-s*.15);
  cushion(s*1.075,1.503,.736,.205,.098,.061,.042,dark,front,0,-s*.15);
  cushion(s*1.072,1.504,.703,.169,.069,.014,.027,alloy,front,0,-s*.15);
}
for(const x of [-.637,.637]){
  cushion(x,2.105,-.84,.061,.040,2.14,.017,dark);
  for(const z of [-1.77,.12])cushion(x,2.096,z,.070,.059,.218,.021,dark);
}
for(const s of [-1,1]){
  for(const z of axle){
    const rings=[];
    for(let i=0;i<=42;i++){
      const t=Math.PI*i/42, a=archHeight(Math.abs(Math.cos(t)));
      rings.push([[s*.925,wheelY+.565*a,z+.565*Math.cos(t)],
                  [s*.993,wheelY+.563*a,z+.563*Math.cos(t)],
                  [s*1.023,wheelY+.598*a,z+.598*Math.cos(t)],
                  [s*.974,wheelY+.622*a,z+.622*Math.cos(t)]]);
    }
    captureStock("flares",()=>loft(rings,dark));
    const liner=rings.map((r,i)=>{
      const t=Math.PI*i/(rings.length-1), rise=archHeight(Math.abs(Math.cos(t)));
      const [x,y,zz]=r[0];
      return [[s*.681,y,zz],[x,y,zz],[s*.916,wheelY+.490*rise,z+.503*Math.cos(t)],
        [s*.671,wheelY+.431*rise,z+.472*Math.cos(t)]];
    });
    loft(liner,gap);

  }
}
function buildWheel(s,wheel){
  const profile=[[.278,-.146],[.345,-.166],[.422,-.151],[.459,-.107],[.467,-.056],[.467,.056],[.459,.107],[.422,.151],[.345,.166],[.278,.146],[.278,-.146]];
  const tyre=mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),rubber,wheel);
  tyre.rotation.z=-Math.PI/2;
  const count=45;
  const blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(.079,.015,.042),tread,count*4);
  wheel.add(blocks);
  const dummy=new THREE.Object3D();
  for(let row=0;row<4;row++)for(let i=0;i<count;i++){
    const t=2*Math.PI*(i+(row%2)*.44)/count, r=row===0||row===3?.446:.466;
    dummy.position.set((row-1.5)*.065,r*Math.sin(t),r*Math.cos(t));
    dummy.rotation.set(t-Math.PI/2,0,(row<2?1:-1)*.27);
    dummy.updateMatrix();blocks.setMatrixAt(row*count+i,dummy.matrix);
  }
  const torus=(r,t,x,m)=>{
    const ring=mesh(new THREE.TorusGeometry(r,t,10,64),m,wheel);
    ring.rotation.y=Math.PI/2;ring.position.x=s*x;
  };
  torus(.335,.0025,.165,tread);torus(.396,.002,.158,tread);
  torus(.280,.013,.151,rim);torus(.256,.009,.148,rim);
  rod([s*.037,0,0],[s*.085,0,0],.249,rim,wheel,48);
  rod([s*.090,0,0],[s*.109,0,0],.187,alloy,wheel,48);
  cushion(s*.119,.124,.104,.081,.098,.042,.018,mat(0x664c32,.64,.38),wheel,0,Math.PI/2);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3;
    const p=(r,a,x)=>[s*x,r*Math.sin(t+a),r*Math.cos(t+a)];
    for(const sweep of [-1,1]){
      const a=p(.076,sweep*.090,.150),b=p(.259,sweep*.164,.149);
      const center=a.map((v,j)=>(v+b[j])/2);
      const spoke=cushion(...center,.026,Math.hypot(b[1]-a[1],b[2]-a[2]),.027,.010,rim,wheel,0,Math.PI/2);
      spoke.rotateZ(Math.atan2(b[2]-a[2],b[1]-a[1]));
    }
    const lug=p(.067,.20,.175);rod(lug,[s*.185,lug[1],lug[2]],.011,alloy,wheel,6);
  }
  rod([s*.113,0,0],[s*.175,0,0],.100,rim,wheel,32);
  rod([s*.175,0,0],[s*.183,0,0],.036,alloy,wheel,24);
}
for(const s of [-1,1])for(const z of axle){
  const wheel=new THREE.Group();car.add(wheel);
  wheel.position.set(s*.907,wheelY,z);
  roadWheels.push(wheel);buildWheel(s,wheel);
}
const bumper=mat(0x22272c,.66,.12), satin=mat(0x434b50,.59,.49);
const blackChrome=mat(0x252c31,.33,.66);
const lensCover=paneMaterial(.14);
lensCover.roughness=.09;
function fascia(z,w,h,d,y,m){
  return cushion(0,y,z,w,h,d,.075,m);
}
// The upper bumper wraps into the fender, with a separate textured lower valance.
function bumperShell(direction,sections,material){
  const rings=[];
  for(let i=0;i<=32;i++){
    const t=i/16-1, wrap=.15*Math.pow(Math.abs(t),4);
    rings.push(sections.map(([y,z])=>[t*.896,y+.047*t*t,direction*(z-wrap)]));
  }
  loft(rings,material);
}
captureStock("front",()=>{
bumperShell(1,[[.686,2.23],[.666,2.43],[.709,2.521],[.849,2.528],[.969,2.480],[1.034,2.334]],bumper);
bumperShell(1,[[.563,2.224],[.542,2.405],[.573,2.473],[.666,2.518],[.713,2.513],[.677,2.224]],bumper);
fascia(2.514,.911,.101,.023,.711,gap);
fascia(2.492,.704,.037,.034,.605,satin);
for(const y of [.680,.711,.741])box(0,y,2.530,.838,.009,.013,blackChrome);
});
fascia(2.452,1.054,.256,.043,1.151,satin);
fascia(2.475,.994,.212,.017,1.151,gap);
for(let i=0;i<=18;i++)box((i-9)*.053,1.151,2.489,.006,.204,.010,blackChrome);
for(let j=0;j<6;j++)box(0,1.061+j*.036,2.490,.981,.006,.010,blackChrome);
for(const s of [-1,1]){
  const x=s*.699;
  const head=cushion(x,1.155,2.448,.325,.150,.071,.023,gap,car,0,-s*.16);
  const lamp=new THREE.Group();car.add(lamp);
  lamp.position.copy(head.position);lamp.rotation.copy(head.rotation);
  cushion(0,.036,.041,.277,.015,.013,.005,lens,lamp);
  cushion(s*.128,.002,.045,.023,.097,.013,.004,amber,lamp);
  for(const dx of [-.078,0,.078]){
    cushion(dx,-.012,.033,.059,.054,.021,.010,alloy,lamp);
    cushion(dx,-.012,.048,.038,.035,.010,.008,gap,lamp);
    cushion(dx,-.012,.055,.023,.021,.010,.005,lens,lamp);
  }
  cushion(0,0,.063,.315,.142,.013,.022,lensCover,lamp);
  cushion(s*.696,.846,2.485,.202,.139,.042,.031,gap,offroadStock.front,0,-s*.22);
  cushion(s*.683,.833,2.509,.074,.037,.015,.008,lens,offroadStock.front,0,-s*.22);

  // V78 LC250-style tall corner lamp
  const rearLamp=new THREE.Group();car.add(rearLamp);
  rearLamp.position.set(s*.758,1.055,-2.392);rearLamp.rotation.y=Math.PI-s*.21;
  cushion(0,0,0,.172,.44,.06,.022,gap,rearLamp);
  cushion(0,.045,.034,.148,.31,.02,.018,red,rearLamp);
  for(const y of [.17,.10,.03,-.04])cushion(0,y,.047,.12,.014,.008,.004,mat(0xd01a22,.2,.2),rearLamp);
  cushion(0,-.15,.036,.148,.10,.02,.016,reverseLens,rearLamp);
  cushion(0,-.15,.048,.06,.05,.008,.008,alloy,rearLamp);
  cushion(0,0,.056,.162,.43,.008,.022,lensCover,rearLamp);
}
const rearBumper=[];
for(let i=0;i<=40;i++){
  const t=i/20-1, corner=THREE.MathUtils.smoothstep(Math.abs(t),.72,1);
  const back=2.505-.085*corner, front=2.26-.25*corner, x=.957*t;
  const lift=.028*corner;
  rearBumper.push([[x,.50+lift,-front],[x,.50+lift,-back+.065],
    [x,.57+lift,-back],[x,.816+lift,-back],[x,.854+lift,-back+.036],
    [x,.854+lift,-front]]);
}
captureStock("rear",()=>loft(rearBumper,bumper));
for(const side of [-1,1])
  cushion(side*.65,.72,-2.507,.15,.024,.012,.006,red,offroadStock.rear);
rod([-.17,1.535,-2.171],[.40,1.555,-2.176],.009,dark);
for(const x of [-.40,.34]){
  rod([x-.12,1.392,1.088],[x,1.489,.984],.0065,dark);
  rod([x-.217,1.476,.992],[x+.216,1.506,.962],.007,dark);
}
const rail=mat(0x323534,.44,.52), winchMetal=mat(0x8a8c83,.43,.68);
const safetyRed=mat(0xa52b21,.64,.28);
function guardPath(){
  const path=new THREE.CurvePath();
  const points=[[-.69,.577,2.51],[-.592,.760,2.602],[-.579,1.033,2.606],[-.50,1.104,2.614],[.50,1.104,2.614],[.579,1.033,2.606],[.592,.760,2.602],[.69,.577,2.51]]
    .map(p=>new THREE.Vector3(...p));
  path.add(new THREE.CatmullRomCurve3(points,false,'centripetal'));
  return path;
}
captureStock("front",()=>{
mesh(new THREE.TubeGeometry(guardPath(),76,.035,12,false),rail);
cushion(0,.779,2.573,.655,.111,.098,.029,rail);
cushion(0,.774,2.631,.280,.067,.025,.022,winchMetal);
cushion(0,.774,2.648,.189,.026,.014,.010,gap);
for(const x of [-.107,.107])rod([x,.774,2.639],[x,.774,2.653],.012,rim,car,7);
function strap(points,r,material){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'centripetal');
  mesh(new THREE.TubeGeometry(curve,30,r,8,false),material);
}
strap([[.028,.776,2.656],[.152,.736,2.657],[.245,.579,2.609],[.349,.536,2.574]],.008,rail);
for(const x of [-.37,.37]){
  cushion(x,.553,2.538,.106,.044,.036,.014,safetyRed);
  const eye=mesh(new THREE.TorusGeometry(.032,.007,9,22),safetyRed);eye.position.set(x,.521,2.553);
}
strap([[.37,.513,2.560],[.313,.452,2.594],[.338,.374,2.575]],.008,safetyRed);
cushion(0,.589,2.465,.883,.049,.282,.022,winchMetal,car,-.19);
for(const x of [-.343,-.17,.17,.343])cushion(x,.589,2.563,.036,.011,.020,.005,rim,car,-.19);
});

const gear=new THREE.Group();car.add(gear);offroadStock.rack=gear;
const powdercoat=mat(0x282b29,.58,.33), cargo=mat(0x343a32,.86), webbing=mat(0x1d211e,.93);
const traction=mat(0xc74e20,.66), canoePaint=new THREE.MeshPhysicalMaterial({color:0xc79b63,metalness:.08,roughness:.36,clearcoat:.53});
for(const s of [-1,1]){
  cushion(s*.656,2.164,-.82,.047,.080,2.57,.014,powdercoat,gear);
  for(const z of [-1.80,-.84,.20])cushion(s*.583,2.114,z,.082,.071,.151,.020,powdercoat,gear);
  cushion(s*.678,2.230,-1.313,.052,.137,.760,.025,traction,gear,0,.035*s);
  for(let i=0;i<12;i++){
    const z=-1.628+i*.058;
    for(const y of [2.189,2.258])box(s*.712,y,z,.015,.017,.024,traction,gear);
  }
  for(const z of [-1.55,-1.37,-1.20,-1.01])
    cushion(s*.711,2.210,z,.078,.022,.009,.008,gap,gear,0,Math.PI/2);
}
for(let i=0;i<7;i++)cushion(0,2.152,-1.93+i*.375,1.30,.033,.078,.013,powdercoat,gear);
for(const z of [-2.087,.453])cushion(0,2.172,z,1.35,.059,.044,.013,powdercoat,gear);
for(const [x,z,w,d] of [[-.355,-.78,.43,.80],[.496,-.19,.273,.64],[.495,-1.08,.267,.53]]){
  cushion(x,2.245,z,w,.150,d,.030,cargo,gear);
  cushion(x,2.324,z,w+.020,.026,d+.024,.015,powdercoat,gear);
  for(const xx of [x-w*.29,x+w*.29]){
    box(xx,2.346,z,.021,.010,d*.95,webbing,gear);
    box(xx,2.269,z+d*.51,.033,.037,.014,satin,gear);
  }
}
const hull=[];
for(let j=0;j<=36;j++){
  const t=j/18-1,z=.15+t*2.16,w=.284*(.18+.82*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),2.6)),.57));
  const center=-.083, y=2.346+Math.pow(Math.abs(t),3)*.085;
  hull.push([[center-w,y+.026,z],[center-w*.79,y+.129,z],[center-w*.40,y+.177,z],
    [center,y+.190,z],[center+w*.40,y+.177,z],[center+w*.79,y+.129,z],[center+w,y+.026,z],
    [center+w*.76,y,z],[center-w*.76,y,z]]);
}
loft(hull,canoePaint,gear);
for(const s of [-1,1])line(hull.filter((_,i)=>i%3===0).map(r=>r[s<0?0:6]),.010,terracotta,gear);
for(const z of [-.91,.16]){
  cushion(-.082,2.284,z,.652,.038,.127,.015,powdercoat,gear);
  for(const x of [-.278,.113])cushion(x,2.313,z,.086,.070,.113,.018,webbing,gear);
  const r=hull.reduce((a,b)=>Math.abs(a[3][2]-z)<Math.abs(b[3][2]-z)?a:b);
  line([[-.646,2.17,z],...r.slice(0,7).map(([x,y,z])=>[x,y+.008,z]),[.647,2.17,z]],.010,webbing,gear);
}
for(const s of [-1,1]){
  const y=1.130, path=[[-.98,y-.66,.79],[-1.036,y-.535,.46],[-1.041,y-.535,-.98],[-.989,y-.659,-1.17]];
  line(path.map(([x,y,z])=>[-x*s,y,z]),.027,powdercoat);
  for(const z of [-.84,.32])rod([s*.81,.571,z],[s*1.018,.589,z],.021,powdercoat);
}

const carpet=mat(0x232120,.99), seatInsert=mat(0x6b5142,.97), headliner=mat(0x786b5e,.98), screenTrim=mat(0x101416,.3);
const footwell=mat(0x3b3a35,.98);
seatInsert.bumpMap=materialGrain(6,true);seatInsert.bumpScale=.0014;
box(0,.595,-.41,1.69,.14,2.57,carpet);
box(0,.68,-1.79,1.52,.11,.71,carpet);
box(0,.948,1.013,1.71,.55,.079,trim);
cushion(0,2.025,-.83,1.43,2.24,.045,.14,headliner,car,Math.PI/2);
for(const x of [-.44,.44]){
  cushion(x,.667,.48,.56,.50,.028,.048,footwell,car,Math.PI/2);
  for(let i=0;i<8;i++)box(x,.688,.31+i*.045,.43,.005,.005,gap);
  cushion(x,.66,-.58,.58,.49,.026,.035,footwell,car,Math.PI/2);
  cushion(x,1.985,.33,.36,.10,.025,.03,headliner,car,Math.PI/2-.08);
}
function makeSeat(x,z,w,rear=false){
  if(!rear){
  cushion(x,.728,z,w*.80,.12,.43,.049,under);
  for(const dx of [-w*.33,w*.33])box(x+dx,.686,z,.044,.041,.5,rim);
  cushion(x,.837,z,w,.57,.144,.097,leather,car,Math.PI/2);
  cushion(x,.905,z+.035,w*.64,.45,.036,.056,seatInsert,car,Math.PI/2);
  for(const s of [-1,1]){
    const dx=s*w*.405;
    cushion(x+dx,.894,z,.099,.48,.072,.044,leather,car,Math.PI/2);
    line([[x+s*w*.31,.925,z-.153],[x+s*w*.31,.927,z+.181]],.003,stitch);
  }
  }
  const back=new THREE.Group();car.add(back);back.position.set(x,rear?1.107:1.133,z-.239);back.rotation.x=-.16;
  cushion(0,0,0,w,.54,.145,.105,leather,back);
  cushion(0,-.022,.081,w*.64,.414,.029,.076,seatInsert,back);
  for(const s of [-1,1]){
    cushion(s*w*.402,-.015,.075,.089,.425,.065,.041,leather,back);
    line([[s*w*.313,-.172,.12],[s*w*.313,.165,.12]],.003,stitch,back);
  }
  for(const dx of [-.067,.067])rod([dx,.235,0],[dx,.335,0],.008,alloy,back);
  cushion(0,.365,.006,w*.57,.157,.123,.048,leather,back);
}
for(const x of [-.429,.429])makeSeat(x,.027,.529);
cushion(0,.837,-1.087,1.532,.53,.156,.091,leather,car,Math.PI/2);
for(const x of [-.51,0,.51]){
  const width=x===0?.39:.50;
  cushion(x,.910,-1.073,width*.82,.40,.028,.046,seatInsert,car,Math.PI/2);
  makeSeat(x,-1.087,width,true);
}
for(const x of [-.752,.752]){
  rod([x,1.750,-.260],[x*.985,1.02,-.285],.012,gap);
  box(x*.64,.929,.018,.044,.071,.064,dark);
  box(x*.64,.969,.018,.035,.009,.038,cabinRed);
}
cushion(0,1.207,.750,1.665,.227,.340,.066,trim);
cushion(0,1.313,.757,1.658,.088,.324,.041,dark);
cushion(-.435,1.364,.635,.388,.139,.202,.057,trim);
cushion(.443,1.205,.578,.568,.109,.028,.025,trimInset);
cushion(.445,1.15,.554,.544,.053,.028,.023,trim);
rod([.175,1.235,.568],[.71,1.235,.568],.009,alloy);
for(const x of [-.695,.695,-.173,.173]){
  cushion(x,1.26,.578,.144,.075,.034,.024,screenTrim);
  for(const y of [1.243,1.257,1.271])box(x,y,.557,.105,.004,.008,rim);
  box(x,1.254,.551,.009,.024,.006,alloy);
}
function displayTexture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.fillStyle='#111a21';c.fillRect(0,0,w,h);
  draw(c);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function display(x,y,z,w,h,texture){
  cushion(x,y,z+.018,w+.033,h+.028,.035,.023,screenTrim);
  const panel=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
  panel.position.set(x,y,z-.003);panel.rotation.y=Math.PI;
}
const gauges=displayTexture(512,212,c=>{
  for(const x of [113,399]){
    c.strokeStyle='#8296a1';c.lineWidth=4;
    c.beginPath();c.arc(x,113,68,.77*Math.PI,2.24*Math.PI);c.stroke();
    for(let i=0;i<=12;i++){
      const a=(.78+i*.12)*Math.PI;
      c.strokeStyle=i%2===0?'#ecf4f3':'#8c999b';
      c.lineWidth=i%2===0?3:2;c.beginPath();
      c.moveTo(x+59*Math.cos(a),113+59*Math.sin(a));c.lineTo(x+66*Math.cos(a),113+66*Math.sin(a));c.stroke();
    }
    c.strokeStyle='#f88154';c.lineWidth=4;c.beginPath();c.moveTo(x,113);c.lineTo(x-44,143);c.stroke();
    c.fillStyle='#f1f6ef';c.font='22px sans-serif';c.textAlign='center';c.fillText(x<200?'km/h':'RPM',x,175);
  }
  c.fillStyle='#f4fbf2';c.font='48px sans-serif';c.fillText('0',256,105);
  c.fillStyle='#91c8b0';c.font='24px sans-serif';c.fillText('P',256,150);
});
const infotainment=displayTexture(400,230,c=>{
  c.fillStyle='#273e41';c.fillRect(13,13,233,204);
  c.strokeStyle='#577876';c.lineWidth=5;
  for(let i=0;i<7;i++){c.beginPath();c.moveTo(17+i*32,15);c.lineTo(24+i*30,216);c.stroke();}
  c.strokeStyle='#9ba997';c.lineWidth=8;c.beginPath();c.moveTo(18,180);c.lineTo(89,146);c.lineTo(105,83);c.lineTo(228,46);c.stroke();
  c.strokeStyle='#62c1c1';c.lineWidth=5;c.beginPath();c.moveTo(38,170);c.lineTo(89,146);c.lineTo(105,83);c.lineTo(182,60);c.stroke();
  c.fillStyle='#edf5e9';c.font='18px sans-serif';c.fillText('TOYOTA',265,44);
  c.fillStyle='#acbcba';c.font='15px sans-serif';c.fillText('Terrain',265,92);c.fillText('Drive mode',265,159);
  c.fillStyle='#edf5e9';c.font='20px sans-serif';c.fillText('Normal',265,120);c.fillText('Auto',265,187);
});
display(-.435,1.385,.523,.322,.113,gauges);
display(0,1.312,.530,.267,.138,infotainment);
for(const x of [-.093,0,.093]){
  rod([x,1.186,.559],[x,1.186,.531],.024,screenTrim,car,20);
  rod([x,1.186,.531],[x,1.186,.527],.018,alloy,car,20);
}
box(0,1.115,.552,.039,.020,.012,cabinRed);
cushion(0,.848,.163,.315,.224, .795,.064,trim);
cushion(0,1.005,-.155,.260,.069,.274,.039,leather);
cushion(0,.978,.306,.244,.038,.317,.036,rim);
rod([.054,.99,.318],[.054,1.085,.318],.019,dark);
cushion(.054,1.090,.308,.061,.043,.064,.018,leather);
for(const z of [.013,.142]){
  rod([-.044,.977,z],[-.044,.986,z],.051,dark,car,30);
  rod([-.044,.986,z],[-.044,.991,z],.043,gap,car,30);
}
const wheelGroup=new THREE.Group();car.add(wheelGroup);wheelGroup.position.set(-.435,1.222,.435);wheelGroup.rotation.x=-.27;
const steering=mesh(new THREE.TorusGeometry(.168,.025,12,54),trim,wheelGroup);
for(const angle of [-Math.PI/6,Math.PI/2,7*Math.PI/6])
  rod([0,0,0],[.148*Math.cos(angle),-.148*Math.sin(angle),0],.022,rim,wheelGroup);
cushion(0,0,-.012,.162,.112,.052,.038,trim,wheelGroup);
cushion(0,.001,-.042,.037,.021,.006,.008,alloy,wheelGroup);
rod([-.435,1.218,.422],[-.435,1.187,.688],.042,dark);
rod([-.435,1.221,.512],[-.570,1.211,.503],.008,dark);
for(const [x,y] of [[-.48,.785],[-.321,.751]]){
  cushion(x,y,.807,.058,.083,.022,.011,rim,car,-.34);
  for(let i=-1;i<=1;i++)box(x,y+i*.017,.791,.044,.005,.006,gap);
}
rod([0,1.943,.515],[0,1.876,.448],.012,dark);
cushion(0,1.87,.439,.235,.058,.031,.019,dark);
cushion(0,1.87,.419,.207,.043,.006,.012,alloy);
cushion(0,1.992,-.55,.25,.078,.026,.028,lens,car,Math.PI/2);
const dome=new THREE.PointLight(0xffddbb,.42,2.4,1.65);dome.position.set(0,1.91,-.41);car.add(dome);

const badgeCanvas=document.createElement('canvas');badgeCanvas.width=512;badgeCanvas.height=96;
const ctx=badgeCanvas.getContext('2d');ctx.font='800 64px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
ctx.fillStyle='#d1d5ce';ctx.fillText('T O Y O T A',256,48);
const badgeTexture=new THREE.CanvasTexture(badgeCanvas);badgeTexture.colorSpace=THREE.SRGBColorSpace;
const badge=new THREE.MeshBasicMaterial({map:badgeTexture,transparent:true,depthWrite:false});
const logo=mesh(new THREE.PlaneGeometry(.438,.086),badge);logo.position.set(0,1.159,2.502);
const rearLogo=mesh(new THREE.PlaneGeometry(.354,.068),badge);rearLogo.position.set(0,1.205,-2.428);rearLogo.rotation.y=Math.PI;

// V78 LC250-style rear: liftgate garnish with lettering, tailgate plate, rear wiper, black bumper with skid plate and hitch.
{
  const zp=-2.404, seam=mat(0x0c1013,.9), garnish=mat(0x15191c,.25,.4);
  // liftgate shut lines inside the lamps
  for(const x of [-.63,.63])box(x,1.05,zp,.007,.52,.006,seam);
  box(0,.79,zp,1.26,.007,.006,seam);box(0,1.312,zp,1.26,.006,.006,seam);
  // dark garnish bar with TOYOTA lettering
  cushion(0,1.205,-2.413,1.20,.105,.02,.02,garnish);
  cushion(0,1.155,-2.418,1.20,.008,.01,.004,satin);
  // number plate in the middle of the liftgate
  cushion(0,.99,-2.415,.40,.20,.02,.03,paint);
  cushion(0,.99,-2.424,.335,.175,.01,.012,gap);
  const pc=document.createElement('canvas');pc.width=256;pc.height=128;const px=pc.getContext('2d');
  px.fillStyle='#ecebe2';px.fillRect(0,0,256,128);px.strokeStyle='#1b1d1e';px.lineWidth=6;px.strokeRect(5,5,246,118);
  px.fillStyle='#1b3a8a';px.fillRect(10,10,32,108);px.fillStyle='#fff';px.font='bold 14px sans-serif';px.textAlign='center';px.fillText('IND',26,70);
  px.fillStyle='#16181a';px.font='bold 50px sans-serif';px.fillText('KL 11',150,58);px.font='bold 40px sans-serif';px.fillText('LC 4X4',150,104);
  const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=4;
  const plateTex=new THREE.Mesh(new THREE.PlaneGeometry(.30,.15),new THREE.MeshStandardMaterial({map:pt,roughness:.4}));
  plateTex.position.set(0,.99,-2.431);plateTex.rotation.y=Math.PI;car.add(plateTex);
  for(const x of [-.09,.09])cushion(x,1.09,-2.42,.05,.012,.012,.004,lens);
  // model script badges
  const lcb=mesh(new THREE.PlaneGeometry(.30,.04),(()=>{const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.fillStyle='#c9cdd0';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('LANDCRUISER',256,32);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})})());lcb.position.set(.43,1.095,-2.407);lcb.rotation.y=Math.PI;
  const lcg=mesh(new THREE.PlaneGeometry(.22,.04),(()=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#c9cdd0';g.font='italic bold 46px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ZX',128,32);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})})());lcg.position.set(-.44,.90,-2.407);lcg.rotation.y=Math.PI;
  // roof spoiler third brake lamp
  cushion(0,2.08,-2.07,.86,.04,.10,.02,dark);
  cushion(0,2.062,-2.122,.46,.018,.014,.006,red);
  captureStock("rear",()=>{
  // ribbed step pad on the bumper top
  cushion(0,.858,-2.431,.92,.012,.068,.006,satin);
  for(let i=-6;i<=6;i++)box(i*.069,.867,-2.431,.012,.006,.058,blackChrome);
  // A single lower guard follows the bevel under the bumper face.
  const silver=mat(0x9ea3a6,.38,.6);
  const guard=cushion(0,.545,-2.486,1.02,.075,.021,.013,silver);
  guard.rotation.x=-.74;
  box(0,.505,-2.488,.095,.082,.13,dark);
  box(0,.505,-2.555,.061,.053,.006,gap);
  });
  // spare tyre slung under the floor
  const spare=mesh(new THREE.CylinderGeometry(.36,.36,.26,28),mat(0x141414,.95),offroadStock.spare);spare.position.set(0,.48,-2.05);
  // exhaust tip
  rod([-.55,.46,-2.25],[-.55,.46,-2.47],.032,satin,car,18);rod([-.55,.46,-2.469],[-.55,.46,-2.473],.024,gap,car,18);
}
for(const s of [-1,1]){
  const sideBadge=mesh(new THREE.PlaneGeometry(.269,.045),badge);
  sideBadge.position.set(s*.993,1.216,-1.656);sideBadge.rotation.y=s*Math.PI/2;
}


    const root = new THREE.Group();
    root.name = "Toyota Land Cruiser";
    root.add(car);
    root.updateMatrixWorld(true);
    const wheelAssemblies = roadWheels.map(wheel => {
      const pivot = new THREE.Group();
      root.add(pivot);
      pivot.position.copy(wheel.getWorldPosition(new THREE.Vector3()));
      pivot.updateMatrixWorld(true);
      pivot.attach(wheel);
      return pivot;
    });
    if (wheelAssemblies.length !== 4) throw Error('Expected four road wheels');
    const radius = wheelY * car.scale.y;
    root.userData.upholstery = [leather, seatInsert];
    root.userData.offroadStock=offroadStock;
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(-0.433 * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      roof: {front: .40 * car.scale.z, rear: -2.04 * car.scale.z, half: .70 * car.scale.x},
      profile: {mass: 2570, power: 73, drive: 1.08, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, reverseLightLED: reverseLens, amberLED: amber},
    };
  }
},
{
  name: "Ford Bronco", spec: "4×4 · Technical trails",
  create() {
    const roadWheels = [];
    const car = new THREE.Group();
car.name='Ford_Bronco';
function component(name,parent=car){
  const group=new THREE.Group();group.name=name;parent.add(group);return group;
}
const body=component('Body'), chassis=component('Chassis'), wheels=component('Wheels'),
  doors=component('Doors'), interior=component('Interior'), lights=component('Lights'),
  suspension=component('Suspension'), hardtop=component('Removable_Hardtop');
let assembly=body;
const offroadStock={car,roof:hardtop,front:component('StockFront',car),rear:component('StockRear',car),spare:component('StockSpareMount',car),sliders:component('StockSliders',car),flares:component('StockFlares',car)};
function captureStock(key,fn){const parents=[car,body,chassis,lights,doors];const counts=parents.map(p=>p.children.length);fn();for(let i=0;i<parents.length;i++)for(const o of parents[i].children.slice(counts[i]))offroadStock[key].add(o)}

const mat=(color,roughness=.55,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = new THREE.MeshPhysicalMaterial({color:0x979e9f,metalness:.57,roughness:.24,clearcoat:1,clearcoatRoughness:.145});
const dark=mat(0x161c20,.48,.24), rubber=mat(0x18191a,.85), tread=mat(0x191a1b,.84), alloy=mat(0x899196,.31,.79), rim=mat(0x40484b,.35,.72), gap=mat(0x101619), under=mat(0x26292b,.78);
const lens=mat(0xe1e7e8,.23,.27), red=mat(0x850f19,.26,.27), amber=mat(0xcc6e21,.33,.25), plate=mat(0xa9aaa1,.59);
lens.emissive.setHex(0xe0e8ef); red.emissive.setHex(0xff0913);
lens.emissiveIntensity=0; red.emissiveIntensity=0; const cabinRed=red.clone();cabinRed.emissive.setHex(0);
function mesh(geometry, material, parent=assembly){
  const object=new THREE.Mesh(geometry,material); parent.add(object); return object;
}
function box(x,y,z,w,h,d,m,parent=assembly){
  const object=mesh(new THREE.BoxGeometry(w,h,d),m,parent); object.position.set(x,y,z); return object;
}
function poly(points,m,parent=assembly){
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
  const indices=[]; for(let i=1;i<points.length-1;i++)indices.push(0,i,i+1);
  geom.setIndex(indices);geom.computeVertexNormals();m.side=THREE.DoubleSide;
  return mesh(geom,m,parent);
}
function rod(a,b,r,m,parent=assembly,segments=8){
  const p=new THREE.Vector3(...a), q=new THREE.Vector3(...b), direction=q.clone().sub(p);
  const object=mesh(new THREE.CylinderGeometry(r,r,direction.length(),segments),m,parent);
  object.position.copy(p).addScaledVector(direction,.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return object;
}
function line(points,r,m,parent=assembly){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,m,parent);
}
function loft(rings,m,parent=assembly,caps=true){
  const n=rings[0].length, indices=[];
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){
    const a=i*n+j,b=i*n+(j+1)%n;indices.push(a,b,a+n,b,b+n,a+n);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(rings.flat(2),3));
  geom.setIndex(indices);geom.computeVertexNormals();m.side=THREE.DoubleSide;mesh(geom,m,parent);
  if(caps) {poly(rings[0],m,parent); poly(rings[rings.length-1],m,parent);}
}
const axle=[-1.632,1.642],wheelY=.475;
function archHeight(fraction){
  return Math.pow(Math.max(0,1-Math.pow(fraction,2.52)),.57);
}
function archEdge(z){
  const distance=Math.min(...axle.map(v=>Math.abs(z-v)));
  const radius=.565;
  const drop=distance<radius ? radius*archHeight(distance/radius) : 0;
  return Math.max(.550,wheelY+drop);
}
function bodyWidth(z){
  const end=Math.max(0,Math.abs(z)-1.73)/.71;
  return .979-.035*end-.071*end*end;
}
const shoulder=z=>1.32+.048*THREE.MathUtils.smoothstep(z,.85,1.38)-.069*THREE.MathUtils.smoothstep(z,2.04,2.44)-.036*THREE.MathUtils.smoothstep(-z,2.06,2.4);
function stations(a,b){
  const count=Math.ceil((b-a)/.032);
  const samples=Array.from({length:count+1},(_,i)=>THREE.MathUtils.lerp(a,b,i/count));
  for(const z of axle)for(const edge of [z-.565,z+.565])if(edge>a&&edge<b)samples.push(edge);
  return samples.sort((a,b)=>a-b);
}
function skin(z){
  const w=bodyWidth(z),h=shoulder(z),a=archEdge(z);
  return [[w-.056,a,z],[w-.023,Math.max(a+.028,h-.31),z],
    [w-.006,Math.max(a+.044,h-.205),z],[w+.003,h-.112,z],
    [w-.017,h-.059,z],[w-.043,h-.022,z],[w-.081,h,z]];
}
function bodyRing(z){
  const right=skin(z),a=archEdge(z),h=shoulder(z),left=right.map(([x,y,z])=>[-x,y,z]);
  const hoodBlend=THREE.MathUtils.smoothstep(z,.87,1.29);
  const crown=.019+.071*hoodBlend*(1-.86*THREE.MathUtils.smoothstep(z,1.94,2.43));
  const ring=[[-.77,a+.025,z],...left,[-.69,h+.013,z],[-.53,h+.024,z],
    [-.40,h+crown,z],[0,h+crown+.008,z],[.40,h+crown,z],
    [.53,h+.024,z],[.69,h+.013,z],...right.reverse(),[.77,a+.025,z]];
  const nose=THREE.MathUtils.smoothstep(z,2.12,2.44);
  return ring.map(([x,y,depth])=>[x,y,depth-nose*(
    .059*Math.pow(Math.abs(x)/.92,4)+.075*(1-THREE.MathUtils.smoothstep(y,.83,1.07))
  )]);
}
for(const side of [-1,1]){
  loft(stations(-2.225,-1.286).map(z=>{
    const outer=skin(z).map(([x,y,d])=>[side*x,y,d]);
    const inner=outer.slice().reverse().map(([x,y,d])=>[x-side*.050,y,d]);
    return [...outer,...inner];
  }),paint,body);
}
loft(stations(.872,2.44).map(bodyRing),paint);
cushion(0,.439,0,1.24,.127,3.96,.056,under,chassis);

const cabinBottom=[[-.883,1.334,-2.28],[.883,1.334,-2.28],[.897,1.36,1.10],[-.897,1.36,1.10]];
const cabinTop=[[-.776,2.068,-2.18],[.776,2.068,-2.18],[.707,2.046,.40],[-.707,2.046,.40]];
assembly=hardtop;
loft([
  cabinTop.map(([x,y,z])=>[x*1.029,y-.088,z-.013]),
  cabinTop.map(([x,y,z])=>[x*1.02,y+.036,z*.998-.014]),
  cabinTop.map(([x,y,z])=>[x*.938,y+.100,z*.981-.016])
],dark);
const roofSeal=mat(0x131617,.76);
for(const side of [-1,1]){
  rod([side*.589,2.165,-1.882],[side*.560,2.151,.249],.014,roofSeal);
  for(const z of [-1.80,-.62,.16])box(side*.58,2.160,z,.069,.037,.108,dark);
}
for(const z of [-.71,-.27]){
  rod([-.682,2.151,z],[0,2.165,z],.0035,roofSeal);
  rod([0,2.165,z],[.682,2.151,z],.0035,roofSeal);
}
for(const x of [-.47,-.26,.26,.47]){
  for(const [z,length] of [[-.018,.55],[-.536,.34],[-1.35,1.09]]){
    cushion(x,2.155+Math.max(0,-z)*.004,z,.034,.012,length,.005,roofSeal,hardtop);
  }
}
assembly=body;
const mix=(a,b,t)=>a.map((v,i)=>THREE.MathUtils.lerp(v,b[i],t));
const paneMaterial = opacity=>new THREE.MeshPhysicalMaterial({
  color:0x5a6264,roughness:.17,metalness:.20,envMapIntensity:.38,
  transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide
});
const clearGlass=paneMaterial(.20), tintedGlass=paneMaterial(.38);
function glazing(outline,material,parent=assembly){
  const pane=poly(outline,material,parent);
  // Draw panes after opaque trim and allow Three.js to sort the panes by position.
  pane.geometry.computeBoundingBox();
  return pane;
}
function frame(outline,r,m,parent=assembly){
  line([...outline,outline[0]],r,m,parent);
}
function endWindow(i,j,material){
  const sample=(u,v)=>mix(mix(cabinBottom[i],cabinBottom[j],u),mix(cabinTop[i],cabinTop[j],u),v);
  const outline=[sample(.035,.045),sample(.965,.045),sample(.965,.964),sample(.035,.964)];
  glazing(outline,material);
  frame(outline,.015,dark);
  for(const k of [i,j])rod(cabinBottom[k],cabinTop[k],.032,paint);
}
endWindow(2,3,clearGlass);
poly([[-.747,1.971,.475],[.747,1.971,.475],[.720,2.044,.418],[-.720,2.044,.418]],paint);
const rearGlass=paneMaterial(.31);
function rearWindow(){
  const point=(u,v)=>mix(mix(cabinBottom[0],cabinBottom[1],u),mix(cabinTop[0],cabinTop[1],u),v);
  const pane=[point(.083,.085),point(.917,.085),point(.917,.925),point(.083,.925)];
  glazing(pane,rearGlass);frame(pane,.012,gap);
  const outside=[point(.008,-.06),point(.992,-.06),point(.992,1.008),point(.008,1.008)];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    poly([outside[i],outside[j],pane[j],pane[i]],dark);
  }
  for(const u of [.22,.78]){
    const low=point(u,.880),top=point(u,.976);
    rod([low[0],low[1],low[2]-.013],[top[0],top[1],top[2]-.019],.020,dark);
  }
  for(const v of [.24,.35,.46,.57,.68]){
    const [x,y,z]=point(.10,v),right=point(.90,v);
    rod([x,y,z-.003],[right[0],right[1],right[2]-.003],.0008,rearDefroster);
  }
  const [x,y,z]=point(.51,.14);
  const end=point(.70,.25);
  rod([x,y,z-.024],[end[0],end[1],end[2]-.015],.008,dark);
}
const rearDefroster=mat(0x5b4938,.57);
assembly=hardtop;rearWindow();assembly=body;
const doorSet=[];
const windowTrim=mat(0x171a1b,.67,.14);
function sidePoint(side,u,v,depth=0){
  const top= u<.63 ? (.99*3.38*u-.10)/2.58 :
    THREE.MathUtils.lerp((.99*3.38*.63-.10)/2.58,1,(u-.63)/.37);
  const p=mix(mix(cabinBottom[1],cabinBottom[2],u),mix(cabinTop[1],cabinTop[2],Math.max(0,top)),v);
  return [(p[0]+depth)*side,p[1],p[2]];
}
function sideWindow(side,a,b,parent,material,isRearDoor=false){
  const point=(u,v)=>sidePoint(side,u,v);
  const inset=parent===hardtop?.026:.014;
  const outer=[point(a,-.012),point(b,-.012),point(b,.941),point(a,.941)];
  const lowerBack=a+inset+(isRearDoor?.034:0);
  const inner=[point(lowerBack,.095),point(b-inset,.095),point(b-inset,.798),point(a+inset,.798),point(a+inset,isRearDoor?.245:.095)];
  const border=outer.map(p=>[p[0]+side*.012,p[1],p[2]]);
  const cut=inner.map(p=>[p[0]+side*.012,p[1],p[2]]);
  const [bl,br,tr,tl]=border;
  const [il,ir,it,ii,ib]=cut;
  for(const strip of [[bl,br,ir,il],[br,tr,it,ir],[tr,tl,ii,it],[tl,bl,ib,ii],...(isRearDoor?[[bl,il,ib]]:[])])
    poly(strip,windowTrim,parent);
  glazing(inner,material,parent);
}
function rounded(w,h,d,r){
  const x=w/2,y=h/2,shape=new THREE.Shape();
  shape.moveTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
  shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
  shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);
  shape.lineTo(-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);shape.closePath();
  const bevel=Math.min(r*.35,d*.28);
  const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:8});
  geo.translate(0,0,bevel-d/2);return geo;
}
function cushion(x,y,z,w,h,d,r,m,parent=assembly,rx=0,ry=0){
  const object=mesh(rounded(w,h,d,r),m,parent);
  object.position.set(x,y,z);object.rotation.set(rx,ry,0);return object;
}
const trim=mat(0x292a2b,.68), trimInset=mat(0x343636,.74), leather=mat(0x3a3a38,.74);
const stitch=mat(0x9b8171,.92);
function materialGrain(repeat,perforated=false){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const c=canvas.getContext('2d');
  const pixels=c.createImageData(128,128);
  let seed=809;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const value=116+Math.floor(seed/4294967296*24);
    pixels.data.set([value,value,value,255],i);
  }
  c.putImageData(pixels,0,0);
  if(perforated){
    c.fillStyle='#383838';
    for(let y=4;y<128;y+=16)for(let x=4;x<128;x+=16){
      c.beginPath();c.arc(x+(y%32===4?3:0),y,1.25,0,2*Math.PI);c.fill();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(repeat,repeat);texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return texture;
}
leather.bumpMap=materialGrain(4);leather.bumpScale=.0015;
trim.bumpMap=materialGrain(7);trim.bumpScale=.0011;
function makeDoor(s,label,z0,z1,a,b){
  const pivot=component(label.replaceAll(" ","_"),doors);
  pivot.position.set(s*(bodyWidth(z1)-.076),1.17,z1-.025);
  const panel=component("Door_Panel",pivot);panel.position.copy(pivot.position).negate();
  loft(stations(z0,z1).map(z=>{
    const outer=skin(z).map(([x,y,z])=>[s*x,y,z]);
    const inner=[...outer].reverse().map(([x,y,z])=>[x-s*.057,y,z]);
    return [...outer,...inner];
  }),paint,panel);

  // A narrow painted belt rail connects the shaped lower skin to the window frame.
  const sample=u=>mix(cabinBottom[1],cabinBottom[2],u);
  const left=sample(a),right=sample(b);
  rod([s*left[0],1.326,left[2]],[s*right[0],1.35,right[2]],.023,dark,panel);
  sideWindow(s,a,b,panel,label.startsWith('Front')?clearGlass:tintedGlass,label.startsWith('Rear'));
  const handleZ=z0+.22, length=z1-z0, center=(z0+z1)/2;
  cushion(s*.951,.622,center,length*.86,.021,.013,.008,paint,panel,0,Math.PI/2);
  cushion(s*.976,1.206,handleZ,.158,.040,.014,.018,gap,panel,0,Math.PI/2);
  cushion(s*.986,1.211,handleZ,.126,.024,.015,.010,dark,panel,0,Math.PI/2);
  cushion(s*.891,1.153,center,length*.90,.215,.032,.045,trim,panel,0,Math.PI/2);
  cushion(s*.866,1.184,center+.048,length*.63,.127,.028,.038,trimInset,panel,0,Math.PI/2);
  cushion(s*.836,1.126,center-.014,length*.52,.044,.080,.021,trim,panel,0,Math.PI/2);
  cushion(s*.850,1.235,center+.265,.124,.029,.025,.012,alloy,panel,0,Math.PI/2);
  const speakerZ=center+.24;
  rod([s*.909,1.046,speakerZ],[s*.854,1.046,speakerZ],.050,dark,panel,24);
  for(let i=-2;i<=2;i++)box(s*.848,1.046+i*.014,speakerZ,.005,.003,.067,trimInset,panel);
  for(const y of [.99,1.24])
    rod([s*.88,y,z1-.035],[s*.88,y,z1+.014],.022,dark,panel);
  doorSet.push({label,pivot,target:0,max:-s*1.11});
  return panel;
}
for(const s of [-1,1]){
  const hand=s>0?'left':'right';
  const front=makeDoor(s,'Front '+hand,-.323,.863,.578,.934);
  makeDoor(s,'Rear '+hand,-1.275,-.336,.294,.565);
  sideWindow(s,.012,.279,hardtop,tintedGlass);
  for(const u of [.282,.571]){
    const low=sidePoint(s,u,0),high=sidePoint(s,u,.93);
    rod(low,high,.019,windowTrim,u<.3?hardtop:body);
  }
  const frontPost=(u,v)=>sidePoint(s,u,v);
  poly([frontPost(.933,.03),frontPost(1,0),frontPost(1,.96),frontPost(.933,.945)],dark);
  cushion(s*.912,.549,-.111,1.848,.086,.111,.020,paint,body,0,Math.PI/2);
  cushion(s*.965,.527,-.13,1.79,.036,.105,.014,dark,offroadStock.sliders,0,Math.PI/2);
  for(const z of [-.78,.56])rod([s*.796,.519,z],[s*.974,.519,z],.017,under,chassis);
  cushion(s*.803,.484,-1.42,.066,.065,.056,.015,paint,body);
  for(const z of [.842,-1.267]){
    cushion(s*.886,.621,z,.077,.152,.095,.023,paint,body,0,Math.PI/2);
    rod([s*.861,.628,z],[s*.855,1.270,z],.021,windowTrim,body);
  }
  cushion(s*.874,.502,-.111,1.90,.045,.123,.017,under,car,0,Math.PI/2);
  if(s>0){
    cushion(s*.931,1.145,-1.962,.181,.138,.009,.035,gap,car,0,Math.PI/2);
    cushion(s*.937,1.145,-1.962,.170,.127,.011,.032,paint,car,0,Math.PI/2);
  }
  rod([s*.858,1.431,.748],[s*1.012,1.476,.77],.025,dark,front);
  cushion(s*1.073,1.503,.796,.222,.124,.154,.030,dark,front,0,-s*.15);
  cushion(s*1.075,1.503,.736,.215,.117,.061,.030,dark,front,0,-s*.15);
  cushion(s*1.072,1.504,.703,.176,.080,.014,.022,alloy,front,0,-s*.15);
}
for(const s of [-1,1]){
  for(const z of axle){
    const rings=[];
    for(let i=0;i<=42;i++){
      const t=Math.PI*i/42, a=archHeight(Math.abs(Math.cos(t)));
      rings.push([[s*.925,wheelY+.565*a,z+.565*Math.cos(t)],
                  [s*.993,wheelY+.563*a,z+.563*Math.cos(t)],
                  [s*1.023,wheelY+.598*a,z+.598*Math.cos(t)],
                  [s*.974,wheelY+.651*a,z+.651*Math.cos(t)]]);
    }
    captureStock("flares",()=>loft(rings,dark));
    const liner=rings.map((r,i)=>{
      const t=Math.PI*i/(rings.length-1), rise=archHeight(Math.abs(Math.cos(t)));
      const [x,y,zz]=r[0];
      return [[s*.681,y,zz],[x,y,zz],[s*.916,wheelY+.490*rise,z+.503*Math.cos(t)],
        [s*.671,wheelY+.431*rise,z+.472*Math.cos(t)]];
    });
    loft(liner,gap);

  }
}
rod([-.48,.475,axle[0]],[.48,.475,axle[0]],.058,under,suspension,16);
const diff=mesh(new THREE.SphereGeometry(.146,18,12),under,suspension);
diff.position.set(0,.475,axle[0]);diff.scale.set(1.15,1,.80);
const wheelFinish=mat(0x26292b,.38,.69);
function buildWheel(s,wheel){
  const profile=[[.265,-.146],[.326,-.169],[.409,-.156],[.455,-.110],[.465,-.053],[.465,.053],[.455,.110],[.409,.156],[.326,.169],[.265,.146],[.265,-.146]];
  const tyre=mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),rubber,wheel);
  tyre.rotation.z=-Math.PI/2;
  const count=42,blocks=new THREE.InstancedMesh(new THREE.BoxGeometry(.083,.016,.051),tread,count*4);
  wheel.add(blocks);
  const dummy=new THREE.Object3D();
  for(let row=0;row<4;row++)for(let i=0;i<count;i++){
    const t=2*Math.PI*(i+(row%2)*.44)/count,r=row===0||row===3?.448:.462;
    dummy.position.set((row-1.5)*.065,r*Math.sin(t),r*Math.cos(t));
    dummy.rotation.set(t-Math.PI/2,0,(row<2?1:-1)*.22);
    dummy.updateMatrix();blocks.setMatrixAt(row*count+i,dummy.matrix);
  }
  const bead=mesh(new THREE.TorusGeometry(.258,.016,12,54),wheelFinish,wheel);
  bead.rotation.y=Math.PI/2;bead.position.x=s*.154;
  rod([s*.058,0,0],[s*.108,0,0],.246,gripRim,wheel,48);
  rod([s*.107,0,0],[s*.123,0,0],.173,alloy,wheel,48);
  cushion(s*.117,.097,.123,.075,.091,.047,.016,rim,wheel,0,Math.PI/2);
  for(const radius of [.329,.383]){
    const molding=mesh(new THREE.TorusGeometry(radius,.0025,6,64),rubber,wheel);
    molding.rotation.y=Math.PI/2;molding.position.x=s*(radius<.35?.168:.164);
  }
  const face=new THREE.Group();wheel.add(face);
  face.position.x=s*.158;face.rotation.y=s*Math.PI/2;
  const shape=new THREE.Shape();
  shape.moveTo(-.030,.081);shape.lineTo(-.025,.164);shape.lineTo(-.050,.226);
  shape.lineTo(-.041,.253);shape.lineTo(.034,.253);shape.lineTo(.055,.218);
  shape.lineTo(.038,.164);shape.lineTo(.030,.081);shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:.015,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:3,steps:1});
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3;
    const spoke=mesh(geo,wheelFinish,face);spoke.rotation.z=angle;
    const x=.068*Math.sin(angle),y=.068*Math.cos(angle);
    rod([x,y,.008],[x,y,.027],.011,alloy,face,6);
  }
  rod([0,0,-.010],[0,0,.019],.100,wheelFinish,face,36);
  rod([0,0,.019],[0,0,.027],.045,blackHub,face,24);
}
const gripRim=mat(0x171a1b,.53,.55),blackHub=mat(0x222320,.42,.34);
for(const s of [-1,1])for(const z of axle){
  const wheel=component((z>0?"Front":"Rear")+(s>0?"_Left":"_Right"),wheels);
  wheel.position.set(s*.914,wheelY,z);
  roadWheels.push(wheel);buildWheel(s,wheel);
  rod([s*.45,.47,z],[s*.903,.47,z],.036,under,suspension,12);
  rod([s*.65,.924,z-.037],[s*.84,.48,z],.035,rim,suspension,12);
  rod([s*.65,.835,z-.030],[s*.77,.59,z-.012],.062,under,suspension,12);
}
const bumper=mat(0x25282a,.68,.14), grille=mat(0x303432,.54,.26);
const blackChrome=mat(0x222627,.43,.41);
function bumperShell(direction,sections,material){
  const rings=[];
  for(let i=0;i<=36;i++){
    const t=i/18-1,wrap=.207*Math.pow(Math.abs(t),4);
    rings.push(sections.map(([y,z])=>[t*.936,y+.065*Math.pow(t,4),direction*(z-wrap)]));
  }
  loft(rings,material);
}
captureStock("front",()=>{
bumperShell(1,[[.585,2.223],[.544,2.333],[.575,2.476],[.684,2.549],[.813,2.527],[.878,2.432],[.851,2.262]],bumper);
cushion(0,.688,2.533,.778,.099,.034,.025,gap);
for(const y of [.660,.689,.719])box(0,y,2.555,.728,.010,.009,grille);
});
cushion(0,1.106,2.402,1.790,.392,.088,.101,paint);
cushion(0,1.119,2.447,1.718,.310,.070,.082,grille);
const grilleScreen=new THREE.Shape();
grilleScreen.moveTo(-.77,-.12);grilleScreen.lineTo(.77,-.12);grilleScreen.lineTo(.77,.12);
grilleScreen.lineTo(-.77,.12);grilleScreen.closePath();
for(const y of [-.074,.073])for(const x of [-.38,-.19,0,.19,.38]){
  const hole=new THREE.Path();
  hole.moveTo(x-.080,y-.027);hole.lineTo(x-.080,y+.027);
  hole.lineTo(x+.080,y+.027);hole.lineTo(x+.080,y-.027);hole.closePath();
  grilleScreen.holes.push(hole);
}
const grilleFace=mesh(new THREE.ExtrudeGeometry(grilleScreen,{depth:.013,bevelEnabled:true,bevelSegments:2,bevelThickness:.003,bevelSize:.003}),gap,body);
grilleFace.position.set(0,1.120,2.493);
for(const y of [1.051,1.183]){
  for(const x of [-.382,-.196,0,.196,.382])
    cushion(x,y,2.477,.156,.044,.014,.013,blackChrome);
}
cushion(0,1.116,2.520,1.238,.057,.025,.020,grille);
const lampGlass=paneMaterial(.085);
assembly=lights;
for(const s of [-1,1]){
  const x=s*.684;
  rod([x,1.122,2.492],[x,1.122,2.521],.137,blackChrome,car,48);
  rod([x,1.122,2.521],[x,1.122,2.528],.113,gap,car,48);
  rod([x,1.125,2.529],[x,1.125,2.547],.049,grille,car,32);
  rod([x,1.125,2.544],[x,1.125,2.552],.027,lens,car,28);
  const running=mesh(new THREE.TorusGeometry(.106,.0088,12,56),lens);
  running.position.set(x,1.122,2.535);
  rod([x,1.122,2.552],[x,1.122,2.561],.111,lampGlass,car,48);
  cushion(x-s*.080,1.122,2.565,.273,.019,.013,.006,lens);
  cushion(s*.848,1.116,2.465,.022,.093,.023,.009,amber,car,0,-s*.24);
  captureStock("front",()=>{
  cushion(s*.716,.726,2.492,.184,.099,.040,.030,gap,car,0,-s*.23);
  rod([s*.714,.723,2.511],[s*.714,.723,2.522],.028,lens,car,28);
  cushion(s*.451,.685,2.525,.197,.081,.025,.023,gap);
  const tow=mesh(new THREE.TorusGeometry(.037,.009,9,24,Math.PI*1.65),blackChrome,chassis);
  tow.position.set(s*.451,.673,2.544);tow.rotation.z=.68*Math.PI;
  cushion(s*.376,.602,2.508,.122,.024,.018,.007,grille);
  });
  cushion(s*.807,1.337,2.151,.071,.047,.159,.015,grille,car,.08,s*.12);
  cushion(s*.807,1.359,2.154,.031,.019,.088,.009,dark,car,.08,s*.12);
}
assembly=body;
cushion(0,.580,2.349,.834,.044,.353,.045,rim,chassis,-.23);
for(const x of [-.31,-.12,.12,.31])cushion(x,.562,2.39,.031,.020,.186,.008,under,chassis,-.23);
// Tailgate, spare carrier and corner lamps are modeled as separate assemblies.
const rearPlastic=mat(0x2e3233,.67,.15);
const reverseLens=mat(0xc3cbd0,.24,.30);reverseLens.emissive.setHex(0xeaf4ff);reverseLens.emissiveIntensity=0;
const rearLampCover=paneMaterial(.16);
function rearBumper(){
  const rings=[];
  for(let i=0;i<=40;i++){
    const t=i/20-1;
    const corner=THREE.MathUtils.smoothstep(Math.abs(t),.74,1);
    const pocket=1-THREE.MathUtils.smoothstep(Math.abs(t),.33,.59);
    const profile=[[.533,2.24],[.518,2.398],[.558,2.514],[.660,2.582],[.744,2.561],[.768,2.485],[.753,2.22]];
    rings.push(profile.map(([y,z],j)=>[t*.932,y+.042*corner-(j>=3?.052*pocket:0),-z+.17*corner]));
  }
  loft(rings,rearPlastic);
}
captureStock("rear",()=>rearBumper());
for(const side of [-1,1]){
  captureStock("rear",()=>{
  cushion(side*.657,.753,-2.445,.339,.023,.174,.026,gap);
  for(let i=0;i<7;i++)box(side*.657+(i-3)*.041,.768,-2.45,.012,.006,.120,rearPlastic);
  cushion(side*.735,.624,-2.534,.112,.026,.012,.009,red,car,0,-side*.16);
  });
  const lamp=component(side>0?"Tail_Lamp_Left":"Tail_Lamp_Right",lights);
  lamp.position.set(side*.800,1.067,-2.390);
  lamp.rotation.y=Math.PI+side*.215;
  cushion(0,0,0,.150,.295,.064,.035,rearPlastic,lamp);
  cushion(0,0,.036,.128,.266,.030,.027,red,lamp);
  for(const y of [-.083,.077]){
    cushion(0,y,.058,.089,.075,.014,.019,red,lamp);
    cushion(0,y,.068,.049,.049,.007,.010,reverseLens,lamp);
  }
  cushion(0,0,.061,.086,.024,.013,.008,reverseLens,lamp);
  cushion(0,0,.074,.107,.231,.009,.021,rearLampCover,lamp);
}
for(const side of [-1,1]){
  cushion(side*.780,1.018,-2.299,.188,.503,.234,.063,paint,body,0,side*.075);
  cushion(side*.687,1.010,-2.326,.044,.485,.113,.015,gap);
}
cushion(0,.761,-2.303,1.382,.059,.156,.022,under);
cushion(0,.733,-1.903,1.345,.080,.855,.038,under,interior);
for(const x of [-.679,.679])cushion(x,.933,-1.934,.702,.353,.054,.044,dark,interior,0,Math.PI/2);
const gatePivot=component('Rear_Swing_Gate',doors);
gatePivot.position.set(-.694,1.02,-2.458);
const gate=component('Gate_Panel',gatePivot);gate.position.copy(gatePivot.position).negate();
assembly=gate;
cushion(0,1.022,-2.395,1.365,.502,.060,.062,paint);
frame([[-.677,.766,-2.421],[.677,.766,-2.421],[.694,1.263,-2.421],[-.694,1.263,-2.421]],.006,gap);
for(const y of [.822,1.211]){
  cushion(-.637,y,-2.438,.181,.066,.052,.017,rearPlastic);
  rod([-.720,y,-2.469],[-.568,y,-2.469],.016,rearPlastic,gate,18);
  for(const x of [-.694,-.58])rod([x,y,-2.477],[x,y,-2.482],.008,alloy,gate,8);
}
cushion(.667,1.174,-2.427,.103,.046,.023,.015,gap);
cushion(.668,1.181,-2.445,.086,.019,.017,.009,rearPlastic);
cushion(.650,.674,-2.580,.251,.091,.018,.017,gap,body);

const spare=component("Full_Size_Spare",gate);
offroadStock.spare=spare;
spare.position.set(0,1.085,-2.594);spare.rotation.y=Math.PI/2;
buildWheel(1,spare);
rod([.032,1.134,-2.395],[.032,1.134,-2.636],.135,rearPlastic,gate,32);
for(const side of [-1,1])rod([side*.165,.925,-2.421],[.032+side*.103,1.134,-2.579],.027,rearPlastic);
cushion(.033,1.557,-2.484,.153,.230,.045,.020,rearPlastic);
cushion(.033,1.679,-2.512,.180,.050,.049,.016,rearPlastic);
cushion(.033,1.682,-2.542,.138,.019,.013,.007,red);
const horse=new THREE.Shape();
for(const [i,[x,y]] of [[0,0],[.09,5],[.18,11],[.26,11],[.31,16],[.37,18],[.39,15],[.46,14],[.42,11],[.36,10],[.33,5],[.38,0],[.34,-2],[.28,4],[.25,3],[.28,-4],[.25,-5],[.19,2],[.15,5],[.10,4],[.06,-3],[.02,-2],[.06,6]].entries()){
  if(i===0)horse.moveTo(x*.19,y*.0038);else horse.lineTo(x*.19,y*.0038);
}
horse.closePath();
const emblem=mesh(new THREE.ExtrudeGeometry(horse,{depth:.002,bevelEnabled:false}),blackChrome);
emblem.rotation.y=Math.PI;emblem.position.set(-.505,1.086,-2.433);
assembly=body;
rod([.083,.542,-2.343],[.083,.542,-2.512],.023,under,chassis,22);
for(const x of [-.40,.34]){
  rod([x-.12,1.392,1.088],[x,1.489,.984],.0065,dark);
  rod([x-.217,1.476,.992],[x+.216,1.506,.962],.007,dark);
}

assembly=interior;
const carpet=mat(0x232120,.99), seatInsert=mat(0x40413e,.91), headliner=mat(0x434643,.98), screenTrim=mat(0x101416,.3);
const footwell=mat(0x3b3a35,.98);
seatInsert.bumpMap=materialGrain(6,true);seatInsert.bumpScale=.0014;
box(0,.595,-.41,1.69,.14,2.57,carpet);
box(0,.68,-1.79,1.52,.11,.71,carpet);
box(0,.948,1.013,1.71,.55,.079,trim);
cushion(0,2.025,-.83,1.43,2.24,.045,.14,headliner,hardtop,Math.PI/2);
for(const x of [-.44,.44]){
  cushion(x,.667,.48,.56,.50,.028,.048,footwell,car,Math.PI/2);
  for(let i=0;i<8;i++)box(x,.688,.31+i*.045,.43,.005,.005,gap);
  cushion(x,.66,-.58,.58,.49,.026,.035,footwell,car,Math.PI/2);
  cushion(x,1.985,.33,.36,.10,.025,.03,headliner,car,Math.PI/2-.08);
}
function makeSeat(x,z,w,rear=false){
  if(!rear){
  cushion(x,.728,z,w*.80,.12,.43,.049,under);
  for(const dx of [-w*.33,w*.33])box(x+dx,.686,z,.044,.041,.5,rim);
  cushion(x,.837,z,w,.57,.144,.097,leather,car,Math.PI/2);
  cushion(x,.905,z+.035,w*.64,.45,.036,.056,seatInsert,car,Math.PI/2);
  for(const s of [-1,1]){
    const dx=s*w*.405;
    cushion(x+dx,.894,z,.099,.48,.072,.044,leather,car,Math.PI/2);
    line([[x+s*w*.31,.925,z-.153],[x+s*w*.31,.927,z+.181]],.003,stitch);
  }
  }
  const back=new THREE.Group();car.add(back);back.position.set(x,rear?1.107:1.133,z-.239);back.rotation.x=-.16;
  cushion(0,0,0,w,.54,.145,.105,leather,back);
  cushion(0,-.022,.081,w*.64,.414,.029,.076,seatInsert,back);
  for(const s of [-1,1]){
    cushion(s*w*.402,-.015,.075,.089,.425,.065,.041,leather,back);
    line([[s*w*.313,-.172,.12],[s*w*.313,.165,.12]],.003,stitch,back);
  }
  for(const dx of [-.067,.067])rod([dx,.235,0],[dx,.335,0],.008,alloy,back);
  cushion(0,.365,.006,w*.57,.157,.123,.048,leather,back);
}
for(const x of [-.429,.429])makeSeat(x,.027,.529);
cushion(0,.837,-1.087,1.532,.53,.156,.091,leather,car,Math.PI/2);
for(const x of [-.51,0,.51]){
  const width=x===0?.39:.50;
  cushion(x,.910,-1.073,width*.82,.40,.028,.046,seatInsert,car,Math.PI/2);
  makeSeat(x,-1.087,width,true);
}
for(const x of [-.752,.752]){
  rod([x,1.750,-.260],[x*.985,1.02,-.285],.012,gap);
  box(x*.64,.929,.018,.044,.071,.064,dark);
  box(x*.64,.969,.018,.035,.009,.038,cabinRed);
}
cushion(0,1.207,.750,1.665,.227,.340,.066,trim);
cushion(0,1.313,.757,1.658,.088,.324,.041,dark);
cushion(.435,1.364,.635,.388,.139,.202,.057,trim);
cushion(-.443,1.205,.578,.568,.109,.028,.025,trimInset);
cushion(-.445,1.15,.554,.544,.053,.028,.023,trim);
rod([-.175,1.235,.568],[-.71,1.235,.568],.009,alloy);
for(const x of [-.695,.695,-.173,.173]){
  cushion(x,1.26,.578,.144,.075,.034,.024,screenTrim);
  for(const y of [1.243,1.257,1.271])box(x,y,.557,.105,.004,.008,rim);
  box(x,1.254,.551,.009,.024,.006,alloy);
}
function displayTexture(w,h,draw){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');c.fillStyle='#111a21';c.fillRect(0,0,w,h);
  draw(c);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function display(x,y,z,w,h,texture){
  cushion(x,y,z+.018,w+.033,h+.028,.035,.023,screenTrim);
  const panel=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
  panel.position.set(x,y,z-.003);panel.rotation.y=Math.PI;
}
const gauges=displayTexture(512,212,c=>{
  for(const x of [113,399]){
    c.strokeStyle='#8296a1';c.lineWidth=4;
    c.beginPath();c.arc(x,113,68,.77*Math.PI,2.24*Math.PI);c.stroke();
    for(let i=0;i<=12;i++){
      const a=(.78+i*.12)*Math.PI;
      c.strokeStyle=i%2===0?'#ecf4f3':'#8c999b';
      c.lineWidth=i%2===0?3:2;c.beginPath();
      c.moveTo(x+59*Math.cos(a),113+59*Math.sin(a));c.lineTo(x+66*Math.cos(a),113+66*Math.sin(a));c.stroke();
    }
    c.strokeStyle='#f88154';c.lineWidth=4;c.beginPath();c.moveTo(x,113);c.lineTo(x-44,143);c.stroke();
    c.fillStyle='#f1f6ef';c.font='22px sans-serif';c.textAlign='center';c.fillText(x<200?'km/h':'RPM',x,175);
  }
  c.fillStyle='#f4fbf2';c.font='48px sans-serif';c.fillText('0',256,105);
  c.fillStyle='#91c8b0';c.font='24px sans-serif';c.fillText('P',256,150);
});
const infotainment=displayTexture(400,230,c=>{
  c.fillStyle='#273e41';c.fillRect(13,13,233,204);
  c.strokeStyle='#577876';c.lineWidth=5;
  for(let i=0;i<7;i++){c.beginPath();c.moveTo(17+i*32,15);c.lineTo(24+i*30,216);c.stroke();}
  c.strokeStyle='#9ba997';c.lineWidth=8;c.beginPath();c.moveTo(18,180);c.lineTo(89,146);c.lineTo(105,83);c.lineTo(228,46);c.stroke();
  c.strokeStyle='#62c1c1';c.lineWidth=5;c.beginPath();c.moveTo(38,170);c.lineTo(89,146);c.lineTo(105,83);c.lineTo(182,60);c.stroke();
  c.fillStyle='#edf5e9';c.font='18px sans-serif';c.fillText('BRONCO',265,44);
  c.fillStyle='#acbcba';c.font='15px sans-serif';c.fillText('Terrain',265,92);c.fillText('Drive mode',265,159);
  c.fillStyle='#edf5e9';c.font='20px sans-serif';c.fillText('Normal',265,120);c.fillText('Auto',265,187);
});
display(.435,1.385,.523,.322,.113,gauges);
display(0,1.312,.530,.267,.138,infotainment);
for(const x of [-.093,0,.093]){
  rod([x,1.186,.559],[x,1.186,.531],.024,screenTrim,car,20);
  rod([x,1.186,.531],[x,1.186,.527],.018,alloy,car,20);
}
box(0,1.115,.552,.039,.020,.012,cabinRed);
cushion(0,.848,.163,.315,.224, .795,.064,trim);
cushion(0,1.005,-.155,.260,.069,.274,.039,leather);
cushion(0,.978,.306,.244,.038,.317,.036,rim);
rod([.054,.99,.318],[.054,1.085,.318],.019,dark);
cushion(.054,1.090,.308,.061,.043,.064,.018,leather);
for(const z of [.013,.142]){
  rod([-.044,.977,z],[-.044,.986,z],.051,dark,car,30);
  rod([-.044,.986,z],[-.044,.991,z],.043,gap,car,30);
}
const wheelGroup=new THREE.Group();car.add(wheelGroup);wheelGroup.position.set(.435,1.222,.435);wheelGroup.rotation.x=-.27;
const steering=mesh(new THREE.TorusGeometry(.168,.025,12,54),trim,wheelGroup);
for(const angle of [-Math.PI/6,Math.PI/2,7*Math.PI/6])
  rod([0,0,0],[.148*Math.cos(angle),-.148*Math.sin(angle),0],.022,rim,wheelGroup);
cushion(0,0,-.012,.162,.112,.052,.038,trim,wheelGroup);
cushion(0,.001,-.042,.037,.021,.006,.008,alloy,wheelGroup);
rod([.435,1.218,.422],[.435,1.187,.688],.042,dark);
rod([.435,1.221,.512],[.570,1.211,.503],.008,dark);
for(const [x,y] of [[.48,.785],[.321,.751]]){
  cushion(x,y,.807,.058,.083,.022,.011,rim,car,-.34);
  for(let i=-1;i<=1;i++)box(x,y+i*.017,.791,.044,.005,.006,gap);
}
rod([0,1.943,.515],[0,1.876,.448],.012,dark);
cushion(0,1.87,.439,.235,.058,.031,.019,dark);
cushion(0,1.87,.419,.207,.043,.006,.012,alloy);
cushion(0,1.992,-.55,.25,.078,.026,.028,lens,car,Math.PI/2);
const dome=new THREE.PointLight(0xffddbb,.42,2.4,1.65);dome.position.set(0,1.91,-.41);car.add(dome);

for(const x of [-.71,.71])rod([x,1.932,-1.82],[x,1.925,.33],.040,trim,interior);
rod([-.71,1.944,-.585],[.71,1.944,-.585],.037,trim,interior);
for(const x of [-.079,-.052,.052,.079])cushion(x,.019,-.030,.020,.014,.010,.005,blackChrome,wheelGroup);
assembly=body;
const badgeCanvas=document.createElement('canvas');badgeCanvas.width=768;badgeCanvas.height=96;
const ctx=badgeCanvas.getContext('2d');ctx.font='900 64px sans-serif';
ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e8e9e7';
const lettering='BRONCO';
for(let i=0;i<lettering.length;i++)ctx.fillText(lettering[i],101+i*113,49);
const badgeTexture=new THREE.CanvasTexture(badgeCanvas);badgeTexture.colorSpace=THREE.SRGBColorSpace;
const badge=new THREE.MeshBasicMaterial({map:badgeTexture,transparent:true,depthWrite:false});
const logo=mesh(new THREE.PlaneGeometry(.829,.076),badge);logo.position.set(0,1.116,2.540);
function statePlate(x,y,z,rear){
  const texture=displayTexture(256,126,c=>{
    c.fillStyle='#d9dfe0';c.fillRect(0,0,256,126);
    c.strokeStyle='#8596a2';c.lineWidth=4;c.strokeRect(5,5,246,116);
    c.textAlign='center';c.fillStyle='#46718a';c.font='bold 18px sans-serif';c.fillText('COLORADO',128,28);
    c.fillStyle='#243e5a';c.font='bold 50px sans-serif';c.fillText('BRN  4X4',128,83);
    c.font='12px sans-serif';c.fillText('COLORFUL COLORADO',128,106);
  });
  const board=mesh(new THREE.PlaneGeometry(.244,.120),new THREE.MeshBasicMaterial({map:texture}));
  board.position.set(x,y,z);if(rear)board.rotation.y=Math.PI;
}
captureStock("front",()=>statePlate(0,.689,2.571,false));
captureStock("rear",()=>statePlate(.639,.674,-2.605,true));
// Reference-sheet fit. This is a composite reference, not a factory trim specification.
car.scale.set(1.685/(2*.914),.900,.901);
car.updateMatrixWorld(true);

    const root = new THREE.Group();
    root.name = "Ford Bronco";
    root.add(car);
    root.updateMatrixWorld(true);
    const wheelAssemblies = roadWheels.map(wheel => {
      const pivot = new THREE.Group();
      root.add(pivot);
      pivot.position.copy(wheel.getWorldPosition(new THREE.Vector3()));
      pivot.updateMatrixWorld(true);
      pivot.attach(wheel);
      return pivot;
    });
    if (wheelAssemblies.length !== 4) throw Error('Expected four road wheels');
    const radius = wheelY * car.scale.y;
    root.userData.upholstery = [leather, seatInsert];
    root.userData.offroadStock=offroadStock;
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(0.433 * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      roof: {front: .40 * car.scale.z, rear: -2.04 * car.scale.z, half: .70 * car.scale.x},
      profile: {mass: 2380, power: 84, drive: 1.1, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, reverseLightLED: reverseLens, amberLED: amber},
    };
  }
},
{
  name: "Mitsubishi Pajero", spec: "4×4 · Classic expedition",
  create() {
    const T = THREE;
    const roadWheels = [];
    function plateMesh(x,y,z,ry,l1,l2){
      const pc=document.createElement('canvas');pc.width=256;pc.height=110;const px=pc.getContext('2d');
      px.fillStyle='#ecebe2';px.fillRect(0,0,256,110);px.strokeStyle='#1b1d1e';px.lineWidth=6;px.strokeRect(5,5,246,100);
      px.fillStyle='#1b3a8a';px.fillRect(10,10,30,90);px.fillStyle='#fff';px.font='bold 13px sans-serif';px.textAlign='center';px.fillText('IND',25,60);
      px.fillStyle='#16181a';px.font='bold 44px sans-serif';px.fillText(l1,148,50);px.font='bold 34px sans-serif';px.fillText(l2,148,92);
      const t=new T.CanvasTexture(pc);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
      const m=new T.Mesh(new T.PlaneGeometry(.29,.115),new T.MeshStandardMaterial({map:t,roughness:.45}));m.position.set(x,y,z);m.rotation.y=ry;exterior.add(m);return m;
    }
    const mat=(c,metal=0,rough=.65,extra={})=>new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,...extra});
    const red=new T.MeshPhysicalMaterial({color:0xa32926,metalness:.48,roughness:.31,clearcoat:.85,clearcoatRoughness:.16,envMapIntensity:.95});const silver=mat(0x9b9d9a,.66,.37),silverDark=mat(0x6b7070,.55,.47),black=mat(0x141617,.07,.76),seal=mat(0x0e1010,0,.74),darkMetal=mat(0x34383a,.64,.52),steel=mat(0x8a8d8d,.78,.34),chrome=mat(0xcbd0cf,.9,.22),rubber=mat(0x1b1b19,0,.93),tread=mat(0x22221f,0,.89),seatMat=mat(0x333536,0,.85),seatInset=mat(0x424443,0,.89),dash=mat(0x282a2a,0,.74),glass=new T.MeshPhysicalMaterial({color:0x53666b,metalness:.12,roughness:.12,transparent:true,opacity:.56,depthWrite:false,side:T.DoubleSide,clearcoat:1,envMapIntensity:1.15}),darkGlass=mat(0x1e292c,.35,.19),amber=mat(0xb65b0b,.18,.25),tailRed=mat(0x7d0f13,.16,.24),clear=mat(0xd4d9d5,.24,.24),springMat=mat(0x6a2721,.5,.5);
    const car=new T.Group(),exterior=new T.Group(),cabin=new T.Group(),frame=new T.Group(),running=new T.Group();car.add(exterior,cabin,frame,running);exterior.name='Body panels';
    const safariTruckStock={car};for(const key of ['front','rear','spare','flares']){const group=new T.Group();group.name='PajeroStock_'+key;exterior.add(group);safariTruckStock[key]=group}
    function captureStock(key,fn){const count=exterior.children.length;fn();for(const o of exterior.children.slice(count))safariTruckStock[key].add(o)}cabin.name='Interior';frame.name='Chassis';running.name='Wheels and suspension';
    const cache=new Map();function mesh(g,m,p,x=0,y=0,z=0,shadow=true){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
    function roundedGeom(w,h,d,r=.035){r=Math.min(r,w/2-.0001,h/2-.0001,d/2-.0001);if(r<=.0001)return new T.BoxGeometry(w,h,d);const key=[w,h,d,r].join(',');if(cache.has(key))return cache.get(key);const g=new T.BoxGeometry(w,h,d,4,4,4),a=g.attributes.position;const v=new T.Vector3(),q=new T.Vector3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);q.set(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));v.sub(q).normalize().multiplyScalar(r).add(q);a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();cache.set(key,g);return g}
    function box(p,m,x,y,z,w,h,d,r=.015){return mesh(roundedGeom(w,h,d,r),m,p,x,y,z)}
    function cyl(p,m,x,y,z,r1,r2,h,axis='y',n=32){const o=mesh(new T.CylinderGeometry(r1,r2,h,n),m,p,x,y,z);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
    function sphere(p,m,x,y,z,sx,sy,sz){const o=mesh(new T.SphereGeometry(1,24,12),m,p,x,y,z);o.scale.set(sx,sy,sz);return o}
    function line(p,m,points,r=.008){const path=new T.CurvePath();for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(new T.Vector3(...points[i-1]),new T.Vector3(...points[i])));return mesh(new T.TubeGeometry(path,Math.max(5,points.length*3),r,6,false),m,p)}
    function rod(p,m,a,b,r=.018){const A=new T.Vector3(...a),B=new T.Vector3(...b),o=mesh(new T.CylinderGeometry(r,r,A.distanceTo(B),12),m,p);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o}
    function panel(p,m,pts,thick=0){const g=new T.BufferGeometry(),v=[];for(let i=1;i<pts.length-1;i++)v.push(...pts[0],...pts[i],...pts[i+1]);g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const o=mesh(g,m,p,0,0,0,m!==glass);return o}
    // All exterior dimensions in metres. Front +Z, wheelbase 2.725 m, reference body 4.565 m.
    const W=.817,ax=1.3625,wy=.389,arch=.463,base=.535;
    function sideProfile(top,low,rad){const s=new T.Shape();s.moveTo(-2.196,low);for(const q of top)s.lineTo(...q);s.lineTo(2.183,low);for(const z of [ax,-ax]){const a=Math.asin((low-wy)/rad),dx=rad*Math.cos(a);s.lineTo(z+dx,low);for(let i=0;i<=32;i++){const t=a+(Math.PI-2*a)*i/32;s.lineTo(z+rad*Math.cos(t),wy+rad*Math.sin(t))}}s.lineTo(-2.196,low);s.closePath();return s}
    function across(p,m,shape,x,depth,bevel){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,steps:1,curveSegments:28});const o=mesh(g,m,p,x,0,0);o.rotation.y=-Math.PI/2;return o}
    const mainTop=[[-2.196,.91],[-2.155,1.17],[-2.02,1.235],[.78,1.235],[1.27,1.218],[1.89,1.185],[2.13,1.135],[2.183,1.02]];
    {const shell=across(exterior,red,sideProfile(mainTop,base,arch),W-.021,2*(W-.021),.021);const g=shell.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,keep=[];
    const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
    for(let i=0;i<P.count;i+=3){A.fromBufferAttribute(P,i);B.fromBufferAttribute(P,i+1);C.fromBufferAttribute(P,i+2);const n=B.clone().sub(A).cross(C.clone().sub(A)).normalize();
     const top=A.y>1.2&&B.y>1.2&&C.y>1.2&&Math.abs(n.y)>.85&&Math.max(A.x,B.x,C.x)<.86&&Math.min(A.x,B.x,C.x)>-2.10;if(!top)keep.push(i,i+1,i+2)}
    const pick=(at)=>{const a=new Float32Array(keep.length*at.itemSize);keep.forEach((k,j)=>{for(let c=0;c<at.itemSize;c++)a[j*at.itemSize+c]=at.array[k*at.itemSize+c]});return new T.BufferAttribute(a,at.itemSize)};
    const ng=new T.BufferGeometry();ng.setAttribute('position',pick(P));if(N)ng.setAttribute('normal',pick(N));if(U)ng.setAttribute('uv',pick(U));g.dispose();shell.geometry=ng;}
    // Wide silver lower cladding, with the same physical openings as the metal shell.
    for(const s of [-1,1]){const low=base+.009,high=.755,rad=arch+.007;const boundary=(z,y,sign)=>z+sign*Math.sqrt(rad*rad-(y-wy)**2);const edges=[{a:y=>-2.196,b:y=>boundary(-ax,y,-1)},{a:y=>boundary(-ax,y,1),b:y=>boundary(ax,y,-1)},{a:y=>boundary(ax,y,1),b:y=>2.183}];for(const {a,b} of edges){const sh=new T.Shape();sh.moveTo(a(low),low);sh.lineTo(b(low),low);for(let i=1;i<=12;i++){let y=low+(high-low)*i/12;sh.lineTo(b(y),y)}sh.lineTo(a(high),high);for(let i=11;i>=0;i--){let y=low+(high-low)*i/12;sh.lineTo(a(y),y)}sh.closePath();across(exterior,silver,sh,s>0?.853:-.805,.048,.009);}for(let i=0;i<2;i++){const y=.594+i*.066;line(exterior,silverDark,[[s*.867,y,-.90],[s*.867,y,.90]],.005)}
    // Curved flared arch surface, with a rolled inner lip, tapering into the rocker.
    for(const z of [-ax,ax]){let v=[],ind=[];const rows=5,N=44;const t0=Math.asin((base-wy)/arch),t1=Math.PI-t0;for(let j=0;j<rows;j++){const rr=[arch-.013,arch+.007,arch+.058,arch+.105,arch+.124][j],xx=[.895,.936,.945,.877,.824][j];for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N;v.push(s*xx,Math.max(base,wy+rr*Math.sin(t)),z+rr*Math.cos(t))}}for(let j=0;j<rows-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ind.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ind);g.computeVertexNormals();const sm=silver.clone();sm.side=T.DoubleSide;mesh(g,sm,safariTruckStock.flares);const pts=[];for(let i=0;i<=40;i++){let t=t0+(t1-t0)*i/40;pts.push([s*.893,wy+(arch-.014)*Math.sin(t),z+(arch-.014)*Math.cos(t)])}line(safariTruckStock.flares,seal,pts,.012)}
    box(exterior,silverDark,s*.884,.51,0,.13,.072,1.84,.033);box(exterior,silver,s*.884,.551,0,.145,.026,1.77,.012);
    }
    // Sculpted hood and roof: variable-width transverse lofts, no box primitive.
    function loft(p,m,stations){const n=16,v=[],ind=[];for(const [z,w,y,drop] of stations)for(let j=0;j<=n;j++){let t=-1+2*j/n;v.push(w*t,y-drop*Math.pow(Math.abs(t),2.6),z)}for(let i=0;i<stations.length-1;i++)for(let j=0;j<n;j++){let a=i*(n+1)+j,b=a+n+1;ind.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ind);g.computeVertexNormals();const mm=m;mm.side=T.DoubleSide;return mesh(g,mm,p)}
    loft(exterior,red,[[.78,.805,1.293,.044],[1.0,.813,1.291,.055],[1.48,.81,1.27,.049],[1.91,.80,1.242,.05],[2.13,.767,1.193,.04],[2.18,.72,1.158,.026]]);for(const s of [-1,1]){line(exterior,red,[[s*.806,1.249,.78],[s*.812,1.236,1.48],[s*.80,1.192,1.91],[s*.767,1.153,2.13]],.014);line(exterior,seal,[[s*.65,1.26,.86],[s*.65,1.248,1.49],[s*.64,1.218,1.94],[s*.62,1.179,2.13]],.0035);line(exterior,red,[[s*.37,1.282,.93],[s*.40,1.269,1.49],[s*.43,1.235,1.96]],.013)}line(exterior,seal,[[-.62,1.18,2.13],[0,1.19,2.145],[.62,1.18,2.13]],.004);
    for(const sign of [-1,1]){const h=[[.78,.805,1.249],[1.0,.813,1.236],[1.48,.81,1.221],[1.91,.80,1.192],[2.13,.767,1.153],[2.18,.72,1.132]];for(let i=1;i<h.length;i++){let a=h[i-1],b=h[i];panel(exterior,red,[[sign*a[1],a[2],a[0]],[sign*b[1],b[2],b[0]],[sign*Math.min(b[1],.8),b[2]-.054,b[0]],[sign*Math.min(a[1],.8),a[2]-.054,a[0]]])}}
    // Hood scoop: low tapered scoop, open dark inlet.
    box(exterior,red,0,1.298,1.23,.31,.053,.38,.024);box(exterior,black,0,1.309,1.424,.25,.034,.008,.003);for(let i=0;i<5;i++)box(exterior,darkMetal,-.10+i*.05,1.309,1.43,.008,.031,.008,.002);
    // Cabin shell: roof with crown, glass apertures, individual metal pillars.
    loft(exterior,red,[[-2.015,.681,1.785,.038],[-1.94,.728,1.816,.037],[-1.68,.741,1.826,.035],[-.5,.747,1.829,.034],[.15,.738,1.817,.035],[.35,.711,1.785,.029]]);
    const red2=red; const double=(m)=>{m.side=T.DoubleSide;return m};double(red2);double(seal);double(silverDark);
    function sidePoint(s,z,y,offset=0){let x=.815-(y-1.235)*.155;return [s*(x+offset),y,z]}
    function sidePoly(s,m,coords,off=0){return panel(exterior,m,coords.map(q=>sidePoint(s,q[0],q[1],off)))}
    function sideWindow(s,coords){sidePoly(s,seal,coords,.003);const center=coords.reduce((a,q)=>[a[0]+q[0]/coords.length,a[1]+q[1]/coords.length],[0,0]);const inner=coords.map(([z,y])=>[center[0]+(z-center[0])*.969,center[1]+(y-center[1])*.94]);sidePoly(s,glass,inner,.009);}
    for(const s of [-1,1]){
    // Lower waist rail and roof drip edge.
    sidePoly(s,red,[[-2.155,1.235],[.84,1.235],[.77,1.285],[-2.095,1.285]],0);
    sidePoly(s,red,[[-2.015,1.768],[.35,1.768],[.29,1.81],[-1.94,1.81]],-.001);
    // A, B, C and D pillars.
    sidePoly(s,red,[[.84,1.235],[.36,1.78],[.27,1.78],[.70,1.255]],0);
    sidePoly(s,seal,[[-.33,1.26],[-.33,1.78],[-.39,1.78],[-.39,1.26]],.002);
    sidePoly(s,seal,[[-1.12,1.26],[-1.12,1.78],[-1.20,1.78],[-1.20,1.26]],.002);
    sidePoly(s,red,[[-2.155,1.235],[-2.015,1.78],[-1.91,1.78],[-2.04,1.235]],.001);
    sideWindow(s,[[.715,1.295],[.29,1.765],[-.318,1.765],[-.318,1.295]]);
    sideWindow(s,[[-.40,1.295],[-.40,1.765],[-1.11,1.765],[-1.11,1.295]]);
    sideWindow(s,[[-1.215,1.295],[-1.215,1.765],[-1.916,1.765],[-2.037,1.295]]);
    // Fine panel seams, handles, belt molding and gas flap.
    for(const z of [.665,-.37,-1.19]){const pts=[[s*.819,1.24,z],[s*.84,1.115,z-.012],[s*.84,.77,z-.02]];line(exterior,seal,pts,.0038)}
    line(exterior,seal,[[s*.84,.772,.64],[s*.84,.772,-.94]],.0035);
    line(exterior,black,[[s*.842,1.164,-2.10],[s*.845,1.164,.74]],.012);
    for(const z of [-.22,-1.01]){box(exterior,black,s*.846,1.125,z,.024,.056,.132,.018);box(exterior,silverDark,s*.859,1.129,z,.012,.022,.099,.007);cyl(exterior,chrome,s*.862,1.10,z+.05,.011,.011,.005,'x',12)}
    box(exterior,red,s*.829,1.044,-1.914,.015,.122,.133,.014);line(exterior,seal,[[s*.84,.987,-1.97],[s*.84,.987,-1.855],[s*.84,1.10,-1.855]],.0027);
    box(exterior,amber,s*.827,1.116,1.16,.023,.044,.055,.008);
    // Mirror housings on angled mounts.
    box(exterior,black,s*.825,1.355,.69,.08,.12,.15,.023);rod(exterior,black,[s*.835,1.37,.69],[s*.961,1.40,.71],.035);box(exterior,black,s*.999,1.424,.71,.189,.132,.156,.052);box(exterior,chrome,s*.999,1.424,.627,.152,.102,.009,.004);
    // Roof rails with discrete mounting feet (height close to 1.855 m reference).
    for(const z of [-1.62,-.98,-.36]){box(exterior,black,s*.57,1.838,z,.07,.06,.13,.014);box(exterior,seal,s*.57,1.811,z,.085,.012,.15,.004)}
    for(const z of [-1.83,-.17])box(exterior,black,s*.57,1.818,z,.062,.03,.085,.01);
    line(exterior,black,[[s*.57,1.838,-1.83],[s*.57,1.862,-1.76],[s*.57,1.878,-1.66],[s*.57,1.878,-.32],[s*.57,1.862,-.23],[s*.57,1.838,-.17]],.021);
    }
    // Front windscreen and backlight, framed in rubber, with real sloping geometry.
    function framedGlass(outer,inner){panel(exterior,seal,outer);panel(exterior,glass,inner)}
    framedGlass([[-.81,1.278,.815],[.81,1.278,.815],[.707,1.775,.35],[-.707,1.775,.35]],[[-.778,1.30,.803],[.778,1.30,.803],[.680,1.751,.373],[-.680,1.751,.373]]);
    framedGlass([[-.8,1.27,-2.149],[.8,1.27,-2.149],[.69,1.77,-2.015],[-.69,1.77,-2.015]],[[-.76,1.29,-2.150],[.76,1.29,-2.150],[.653,1.744,-2.034],[-.653,1.744,-2.034]]);
    // Glass backing is a perimeter only: replace black polygons with open trim below.
    // Remove solid backing meshes from each aperture, convert to strips to let the interior show.
    for(let i=exterior.children.length-1;i>=0;i--){const o=exterior.children[i];if(o.isMesh&&o.material===seal&&o.geometry.attributes.position.count===6&&exterior.children[i+1]?.material===glass){const g=o.geometry.attributes.position;const inner=exterior.children[i+1].geometry.attributes.position;const ids=[0,1,2,5];const op=ids.map(k=>[g.getX(k),g.getY(k),g.getZ(k)]),ip=ids.map(k=>[inner.getX(k),inner.getY(k),inner.getZ(k)]);exterior.remove(o);o.geometry.dispose();for(let j=0;j<4;j++)panel(exterior,seal,[op[j],op[(j+1)%4],ip[(j+1)%4],ip[j]])}}
    // Sunroof, flush with the crowned roof; subtle stamped roof ribs.
    box(exterior,seal,0,1.825,-.31,.72,.014,.66,.006);box(exterior,darkGlass,0,1.834,-.31,.677,.011,.615,.004);const roofY=(x,z)=>{const st=[[-2.015,.681,1.785,.038],[-1.94,.728,1.816,.037],[-1.68,.741,1.826,.035],[-.5,.747,1.829,.034],[.15,.738,1.817,.035]];let i=0;while(i<st.length-2&&z>st[i+1][0])i++;const a=st[i],b=st[i+1],f=Math.min(1,Math.max(0,(z-a[0])/(b[0]-a[0])));const w=a[1]+(b[1]-a[1])*f,y=a[2]+(b[2]-a[2])*f,d=a[3]+(b[3]-a[3])*f;return y-d*Math.pow(Math.abs(x)/w,2.6)};
    for(const x of [-.30,-.10,.10,.30]){const pts=[];for(let z=-1.82;z<=-.78;z+=.13)pts.push([x,roofY(x,z)+.002,z]);line(exterior,red,pts,.0065)}
    for(const s of [-1,1]){line(exterior,black,[[s*.13,1.323,.781],[s*.39,1.37,.742],[s*.59,1.37,.742]],.009)}
    // Front fascia: rectangular headlamp lenses with internal fluting, grille and chrome trim.
    function lensTexture(kind){let c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,128);g.addColorStop(0,kind==='amber'?'#eeb155':'#fafaf2');g.addColorStop(.5,kind==='amber'?'#9c430c':'#a9b1b1');g.addColorStop(1,kind==='amber'?'#d68528':'#e6e8e1');ctx.fillStyle=g;ctx.fillRect(0,0,256,128);for(let i=0;i<256;i+=9){ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(i,0,2,128);ctx.fillStyle='rgba(0,0,0,.14)';ctx.fillRect(i+3,0,1,128)}for(let i=0;i<128;i+=18){ctx.fillStyle='rgba(30,30,30,.13)';ctx.fillRect(0,i,256,1)}const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx}
    const headMat=mat(0xffffff,.28,.24,{map:lensTexture('clear'),emissive:0xffefcf,emissiveIntensity:0}),turnMat=mat(0xffffff,.15,.28,{map:lensTexture('amber')});tailRed.emissive.setHex(0xff0913);tailRed.emissiveIntensity=0;const passiveTailRed=tailRed.clone();passiveTailRed.emissive.setHex(0);const reverseMat=clear.clone();reverseMat.emissive.setHex(0xeaf4ff);reverseMat.emissiveIntensity=0;turnMat.emissive.setHex(0xff8a1a);turnMat.emissiveIntensity=0;
    box(exterior,black,0,1.022,2.183,1.565,.247,.079,.031);box(exterior,silverDark,0,1.027,2.228,.872,.207,.019,.009);box(exterior,black,0,1.027,2.241,.83,.174,.021,.008);for(let i=0;i<4;i++)box(exterior,silverDark,0,.957+i*.045,2.259,.813,.014,.025,.006);for(let j=0;j<5;j++)box(exterior,black,-.34+j*.17,1.026,2.248,.014,.174,.016,.002);
    // Three diamond emblem, separate geometry.
    const emblem=mat(0xbe2224,.48,.28);for(const [x,y,a] of [[0,1.062,0],[-.022,1.026,2.094],[.022,1.026,-2.094]]){const q=box(exterior,emblem,x,y,2.278,.024,.044,.008,.002);q.rotation.z=a}
    for(const s of [-1,1]){box(exterior,black,s*.589,1.023,2.214,.33,.211,.061,.02);box(exterior,chrome,s*.58,1.025,2.245,.267,.178,.016,.007);box(exterior,headMat,s*.58,1.025,2.257,.255,.166,.022,.01);box(exterior,turnMat,s*.761,1.056,2.222,.083,.098,.038,.009);box(exterior,clear,s*.761,.98,2.222,.083,.047,.035,.008)}
    // Bumper integrated around the nose, air inlet, fog lamps and number plate.
    captureStock('front',()=>{
    box(exterior,silver,0,.745,2.194,1.704,.252,.177,.06);box(exterior,black,0,.752,2.287,.816,.108,.023,.008);for(const s of [-1,1]){box(exterior,silver,s*.69,.747,2.18,.352,.263,.214,.075);cyl(exterior,black,s*.65,.754,2.294,.066,.066,.017,'z');cyl(exterior,clear,s*.65,.754,2.305,.052,.052,.014,'z');for(let i=0;i<3;i++)box(exterior,silverDark,s*.78,.70+i*.048,2.287,.105,.009,.008,.002)}
    box(exterior,darkMetal,0,.603,2.151,.92,.079,.21,.02);box(exterior,black,0,.766,2.31,.316,.129,.018,.006);plateMesh(0,.766,2.321,0,'KL 01','PJ 4X4');});
    // Rear tailgate, segmented vertical lamps, rear bumper and tow hitch.
    box(exterior,red,0,1.008,-2.164,1.51,.426,.091,.035);line(exterior,seal,[[-.72,.83,-2.215],[-.72,1.21,-2.215],[.72,1.21,-2.215],[.72,.83,-2.215]],.004);
    for(const s of [-1,1]){box(exterior,black,s*.767,1.023,-2.193,.148,.325,.062,.016);box(exterior,tailRed,s*.767,1.11,-2.23,.131,.14,.021,.009);box(exterior,turnMat,s*.767,1.015,-2.23,.131,.047,.022,.005);box(exterior,reverseMat,s*.767,.967,-2.23,.131,.043,.022,.004);box(exterior,tailRed,s*.767,.901,-2.23,.131,.079,.022,.005)}captureStock('rear',()=>{box(exterior,silver,0,.736,-2.194,1.714,.224,.177,.06);for(const s of [-1,1])box(exterior,passiveTailRed,s*.62,.723,-2.29,.137,.053,.013,.005);box(exterior,black,-.27,.742,-2.294,.316,.129,.019,.005);plateMesh(-.27,.742,-2.305,Math.PI,'KL 01','PJ 4X4');box(exterior,darkMetal,0,.51,-2.16,.14,.12,.19,.012);sphere(exterior,steel,0,.55,-2.3,.043,.043,.043);});box(exterior,black,-.27,1.06,-2.227,.17,.046,.026,.01);
    // Separate ladder-frame chassis, driveline, floor and interior components.
    for(const s of [-1,1]){box(frame,darkMetal,s*.39,.57,0,.106,.156,3.75,.02);box(frame,black,s*.65,.53,0,.086,.10,2.0,.015)}for(const z of [-1.77,-.9,.02,.95,1.79])box(frame,darkMetal,0,.565,z,.88,.102,.103,.017);box(frame,black,0,.729,-.15,1.35,.095,3.54,.035);box(frame,darkMetal,0,.657,1.17,.60,.35,.75,.06);box(frame,darkMetal,0,.57,.45,.34,.24,.48,.045);box(frame,black,-.31,.53,-.78,.38,.19,.67,.035);rod(frame,steel,[0,.51,.4],[0,.389,-ax],.038);rod(frame,steel,[0,.54,.4],[0,.389,ax],.032);line(frame,steel,[[.36,.49,1.19],[.38,.47,.65],[.44,.44,-.15],[.44,.45,-1.75],[.48,.50,-2.21]],.034);cyl(frame,silverDark,.44,.46,-.85,.083,.083,.36,'z');
    // ---- Cabin interior (right-hand drive). The body shell is hollow now, so every surface here is visible.
    const carpet=mat(0x262626,0,.97),trim=mat(0x3b3d3e,0,.82),trimLight=mat(0x55585a,0,.8),headliner=mat(0x8c8a84,0,.96),plasticGrain=mat(0x232526,0,.7);
    // floors: front footwell, raised rear floor over the axle, cargo deck
    box(cabin,carpet,0,.665,.12,1.52,.06,1.66,.01);
    box(cabin,carpet,0,.845,-1.36,1.52,.05,1.28,.01);
    box(cabin,carpet,0,.76,-.72,1.52,.19,.06,.01);
    box(cabin,carpet,0,.775,-.05,.26,.17,1.5,.05);
    box(cabin,trim,0,.875,-1.88,1.52,.012,.50,.004);
    for(let i=0;i<6;i++)box(cabin,trimLight,0,.884,-1.70-i*.07,1.40,.006,.012,.002);
    // firewall and toe board
    box(cabin,plasticGrain,0,.97,.95,1.56,.60,.04,.01);
    const toe=box(cabin,carpet,0,.76,.86,1.50,.05,.26,.01);toe.rotation.x=-.55;
    // door cards with armrests, pulls, speakers and window sill caps
    for(const s of [-1,1]){
      for(const [z0,z1] of [[-.37,.66],[-1.19,-.40]]){
        const zc=(z0+z1)/2,len=z1-z0-.03;
        box(cabin,trim,s*.772,.96,zc,.03,.56,len,.012);
        box(cabin,trimLight,s*.758,1.02,zc-.02,.04,.07,len*.62,.018);
        box(cabin,plasticGrain,s*.752,1.105,zc+len*.18,.03,.04,.12,.012);
        const spk=cyl(cabin,black,s*.756,.80,zc+len*.22,.06,.06,.012,'x',24);
        for(let k=0;k<4;k++)box(cabin,plasticGrain,s*.749,.77+k*.02,zc+len*.22,.004,.006,.1,.002);
        box(cabin,black,s*.785,1.245,zc,.06,.025,len,.01);
      }
      // cargo side trim and wheel tub
      box(cabin,trim,s*.772,1.03,-1.70,.03,.40,.85,.012);
      box(cabin,trim,s*.70,.93,-1.36,.14,.16,.62,.05);
      // B / C pillar inner trims
      for(const z of [-.36,-1.16])box(cabin,trim,s*.76,1.52,z,.04,.52,.09,.015);
      // A pillar trim and grab handle
      rod(cabin,trim,[s*.76,1.28,.72],[s*.665,1.76,.33],.03);
      box(cabin,black,s*.74,1.70,-.75,.03,.03,.22,.012);
    }
    // headliner, dome lamp, sun visors and interior mirror
    box(cabin,headliner,0,1.775,-.84,1.46,.018,2.34,.009);
    box(cabin,clear,0,1.762,-.62,.16,.012,.08,.006);
    for(const s of [-1,1]){const v=box(cabin,headliner,s*.36,1.745,.27,.50,.022,.16,.012);v.rotation.x=.12}
    box(cabin,black,0,1.715,.34,.05,.06,.03,.008);box(cabin,darkGlass,0,1.69,.33,.24,.07,.02,.012);
    // dashboard: padded top, instrument binnacle in front of the driver, centre stack, glovebox, vents
    box(cabin,dash,0,1.225,.69,1.52,.20,.41,.065);
    box(cabin,plasticGrain,0,1.338,.64,1.50,.04,.30,.02);
    box(cabin,plasticGrain,0,1.095,.62,1.48,.09,.16,.03);
    const bin=box(cabin,dash,-.41,1.37,.55,.44,.11,.20,.04);
    const gc=document.createElement('canvas');gc.width=512;gc.height=192;const gx=gc.getContext('2d');gx.fillStyle='#08090a';gx.fillRect(0,0,512,192);
    for(const [cx,lab,max] of [[150,'km/h',160],[362,'x1000 rpm',6]]){gx.strokeStyle='#c9ced1';gx.lineWidth=3;gx.beginPath();gx.arc(cx,96,78,0,7);gx.stroke();
     for(let k=0;k<=8;k++){const a=Math.PI*.75+k*Math.PI*1.5/8;gx.beginPath();gx.moveTo(cx+Math.cos(a)*66,96+Math.sin(a)*66);gx.lineTo(cx+Math.cos(a)*76,96+Math.sin(a)*76);gx.stroke();gx.fillStyle='#d7dcdf';gx.font='bold 15px sans-serif';gx.textAlign='center';gx.fillText(Math.round(k*max/8),cx+Math.cos(a)*52,101+Math.sin(a)*52)}
     gx.fillStyle='#9aa3a7';gx.font='12px sans-serif';gx.fillText(lab,cx,140);gx.strokeStyle='#ff6a2a';gx.lineWidth=4;gx.beginPath();gx.moveTo(cx,96);gx.lineTo(cx-48,130);gx.stroke();}
    const gt=new T.CanvasTexture(gc);gt.colorSpace=T.SRGBColorSpace;
    const gauges=new T.Mesh(new T.PlaneGeometry(.36,.135),new T.MeshBasicMaterial({map:gt}));gauges.position.set(-.41,1.325,.448);gauges.rotation.y=Math.PI;gauges.rotation.x=.12;cabin.add(gauges);
    box(cabin,black,-.41,1.40,.47,.42,.025,.08,.01);
    // centre stack: vents, radio, climate knobs
    box(cabin,black,0,1.176,.46,.40,.20,.11,.024);
    for(const x of [-.10,.10]){box(cabin,plasticGrain,x,1.255,.405,.15,.055,.012,.006);for(let k=0;k<4;k++)box(cabin,black,x,1.235+k*.013,.398,.13,.004,.008,.001)}
    box(cabin,darkGlass,0,1.172,.402,.22,.06,.01,.006);
    for(const x of [-.11,0,.11])cyl(cabin,silverDark,x,1.105,.405,.02,.02,.02,'z',16);
    // side vents and glovebox on the passenger side
    for(const s of [-1,1])box(cabin,plasticGrain,s*.66,1.27,.485,.12,.07,.012,.008);
    box(cabin,plasticGrain,.40,1.15,.485,.44,.13,.012,.012);box(cabin,silverDark,.40,1.19,.478,.08,.014,.006,.003);
    // centre console: gear lever, transfer lever, handbrake, cup holders, armrest
    box(cabin,plasticGrain,0,.93,.05,.26,.16,.62,.03);
    box(cabin,black,0,1.012,.18,.14,.01,.12,.004);
    rod(cabin,black,[0,1.012,.18],[0,1.15,.14],.012);sphere(cabin,black,0,1.165,.135,.03,.034,.03);
    rod(cabin,black,[.055,1.012,.08],[.055,1.10,.06],.009);sphere(cabin,black,.055,1.11,.058,.018,.022,.018);
    const hb=rod(cabin,black,[-.05,1.012,-.05],[-.05,1.06,-.20],.012);
    for(const z of [-.05,.04])cyl(cabin,black,.06,1.008,z,.03,.03,.012,'y',16);
    box(cabin,trim,0,1.035,-.33,.24,.06,.30,.03);
    // pedals in the driver footwell
    for(const [x,w,h] of [[-.30,.07,.07],[-.40,.09,.08],[-.52,.08,.07]]){box(cabin,black,x,.80,.76,w,h,.015,.006);rod(cabin,steel,[x,.80,.765],[x,.95,.84],.006)}
    // seats with bolsters, rails and pedestals
    function seat(x,z){
      box(cabin,darkMetal,x,.70,z,.36,.10,.38,.02);for(const dx of [-.15,.15])box(cabin,steel,x+dx,.69,z,.025,.02,.50,.005);
      box(cabin,seatMat,x,.82,z,.48,.14,.48,.06);box(cabin,seatInset,x,.895,z+.01,.32,.03,.38,.015);
      for(const s of [-1,1])box(cabin,seatMat,x+s*.205,.905,z,.07,.06,.44,.03);
      const back=new T.Group();back.position.set(x,.89,z-.21);back.rotation.x=-.16;cabin.add(back);
      box(back,seatMat,0,.27,0,.48,.56,.13,.055);box(back,seatInset,0,.25,.066,.30,.44,.01,.012);
      for(const s of [-1,1])box(back,seatMat,s*.205,.24,.05,.07,.46,.07,.03);
      box(back,seatMat,0,.66,-.01,.26,.15,.12,.04);for(const s of [-1,1])rod(back,steel,[s*.066,.53,-.01],[s*.066,.59,-.01],.008);
    }
    seat(-.40,-.14);seat(.40,-.14);
    // rear bench and backrest
    box(cabin,darkMetal,0,.89,-1.13,1.30,.06,.40,.015);
    box(cabin,seatMat,0,.98,-1.13,1.36,.14,.48,.065);for(const x of [-.45,0,.45])box(cabin,seatInset,x,1.054,-1.12,.36,.02,.38,.012);
    const rb=new T.Group();rb.position.set(0,1.05,-1.37);rb.rotation.x=-.12;cabin.add(rb);
    box(rb,seatMat,0,.22,0,1.36,.46,.14,.06);for(const x of [-.45,0,.45]){box(rb,seatInset,x,.21,.071,.36,.36,.01,.012);box(rb,seatMat,x,.53,-.01,.22,.12,.12,.035)}
    // steering column and wheel (right-hand drive)
    rod(cabin,black,[-.41,1.06,.62],[-.41,1.20,.37],.035);
    const wheelSteer=new T.Group();wheelSteer.name='SteeringWheelAssembly';wheelSteer.position.set(-.41,1.25,.33);wheelSteer.rotation.x=-.35;cabin.add(wheelSteer);
    mesh(new T.TorusGeometry(.17,.018,10,48),black,wheelSteer);
    for(const a of [0,Math.PI,-Math.PI/2])rod(wheelSteer,black,[0,0,0],[Math.cos(a)*.16,Math.sin(a)*.16,0],.016);
    cyl(wheelSteer,dash,0,0,-.01,.06,.06,.04,'z');box(wheelSteer,emblem,0,0,-.032,.03,.03,.004,.002);

    // Detailed tyre: rounded radial section, patterned tread blocks, inset alloy spokes and sidewall lettering.
    const tireProfile=[[.195,-.118],[.211,-.135],[.261,-.144],[.309,-.143],[.348,-.13],[.371,-.107],[.379,-.077],[.380,0],[.379,.077],[.371,.107],[.348,.13],[.309,.143],[.261,.144],[.211,.135],[.195,.118],[.195,-.118]].map(q=>new T.Vector2(...q));const tireGeo=new T.LatheGeometry(tireProfile,72);tireGeo.rotateZ(Math.PI/2);
    function sidewallTex(){const c=document.createElement('canvas');c.width=c.height=512;let x=c.getContext('2d');x.clearRect(0,0,512,512);x.textAlign='center';x.textBaseline='middle';x.font='bold 25px Arial';function arc(text,r,start){for(let i=0;i<text.length;i++){let a=start+(i-(text.length-1)/2)*.116;x.save();x.translate(256+Math.sin(a)*r,256-Math.cos(a)*r);x.rotate(a);x.fillStyle='#73716a';x.fillText(text[i],0,0);x.restore()}}arc('ALL TERRAIN',188,0);arc('265 / 70 R16',188,Math.PI);return new T.CanvasTexture(c)}const sideDecal=new T.MeshBasicMaterial({map:sidewallTex(),transparent:true,depthWrite:false,opacity:.43,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
    const treadGeom=roundedGeom(.061,.027,.061,.006);const lugGeom=roundedGeom(.043,.023,.053,.005);const dummy=new T.Object3D();
    function makeWheel(parent,s=1){const g=new T.Group();parent.add(g);mesh(tireGeo,rubber,g);const N=44,rows=5,t=new T.InstancedMesh(treadGeom,tread,N*3),l=new T.InstancedMesh(lugGeom,tread,N*2);let ti=0,li=0;for(let j=0;j<rows;j++)for(let i=0;i<N;i++){let a=(i+(j%2)*.5)*Math.PI*2/N,x=(j-2)*.052,r=j===0||j===4?.365:.378;dummy.position.set(x,Math.cos(a)*r,Math.sin(a)*r);dummy.rotation.set(a,0,(j%2?1:-1)*.19);dummy.updateMatrix();if(j===0||j===4)l.setMatrixAt(li++,dummy.matrix);else t.setMatrixAt(ti++,dummy.matrix)}t.castShadow=l.castShadow=true;t.receiveShadow=l.receiveShadow=true;g.add(t,l);
    // Wheel barrel, rear brake disc and outer alloy face.
    cyl(g,darkMetal,0,0,0,.205,.205,.222,'x',48);cyl(g,darkMetal,s*.085,0,0,.166,.166,.015,'x',48);cyl(g,steel,s*.107,0,0,.182,.182,.024,'x',48);cyl(g,black,s*.124,0,0,.158,.158,.012,'x',48);const ring=mesh(new T.TorusGeometry(.19,.013,10,64),steel,g,s*.141,0,0);ring.rotation.y=Math.PI/2;const innerRing=mesh(new T.TorusGeometry(.172,.006,8,48),silverDark,g,s*.143,0,0);innerRing.rotation.y=Math.PI/2;
    for(let k=0;k<6;k++){const a=k*Math.PI/3+.08;const spoke=box(g,steel,s*.147,Math.cos(a)*.109,Math.sin(a)*.109,.028,.13,.041,.008);spoke.rotation.x=a;const inset=box(g,silverDark,s*.164,Math.cos(a)*.109,Math.sin(a)*.109,.005,.073,.014,.002);inset.rotation.x=a;}
    cyl(g,steel,s*.154,0,0,.064,.068,.039,'x',32);cyl(g,darkMetal,s*.177,0,0,.034,.034,.011,'x',24);for(let k=0;k<6;k++){let a=k*Math.PI/3;cyl(g,chrome,s*.178,Math.cos(a)*.047,Math.sin(a)*.047,.009,.009,.012,'x',8)}const decal=mesh(new T.PlaneGeometry(.73,.73),sideDecal,g,s*.145,0,0,false);decal.rotation.y=s*Math.PI/2;return g}
    const wheels=[];for(const s of [-1,1])for(const z of [-ax,ax]){const pivot=new T.Group();pivot.position.set(s*.73,wy,z);running.add(pivot);const w=makeWheel(pivot,s);wheels.push({pivot,w,s,z});roadWheels.push(pivot);}
    const spareGroup=new T.Group();safariTruckStock.spare.add(spareGroup);spareGroup.position.set(.30,1.14,-2.375);spareGroup.rotation.y=Math.PI/2;makeWheel(spareGroup,1);box(safariTruckStock.spare,darkMetal,.30,1.14,-2.23,.28,.24,.14,.025);
    for(const x of [-.64,-.40]){line(exterior,steel,[[x,.88,-2.31],[x,1.16,-2.34],[x,1.66,-2.23],[x,1.79,-2.12],[x,1.826,-2.03],[x,1.826,-1.95]],.014);
     rod(exterior,steel,[x,.93,-2.318],[x,.93,-2.205],.012);box(exterior,darkMetal,x,.93,-2.212,.05,.06,.016,.004);
     rod(exterior,steel,[x,1.20,-2.325],[x,1.20,-2.205],.012);box(exterior,darkMetal,x,1.20,-2.212,.05,.06,.016,.004);
     box(exterior,black,x,1.812,-1.95,.05,.03,.07,.008);}
    for(const y of [.93,1.10,1.27,1.44,1.61]){const z=y<1.16?-2.31-(y-.88)*.107:-2.34+(y-1.16)*.22;rod(exterior,steel,[-.64,y,z],[-.40,y,z],.013)}
    // Visible front independent arms, rear solid axle, spring/damper assemblies.
    const susp=new T.Group();running.add(susp);function rebuildSusp(){for(const o of [...susp.children]){susp.remove(o);o.geometry?.dispose()}const rear=wheels.filter(w=>w.z<0);rod(susp,darkMetal,[rear[0].s*.73,rear[0].pivot.position.y,-ax],[rear[1].s*.73,rear[1].pivot.position.y,-ax],.064);sphere(susp,darkMetal,0,(rear[0].pivot.position.y+rear[1].pivot.position.y)/2,-ax,.133,.105,.127);for(const {pivot,s,z} of wheels){const y=pivot.position.y;if(z>0){for(const dz of [-.14,.14])rod(susp,darkMetal,[s*.30,.51,z+dz],[s*.67,y,z],.027);rod(susp,steel,[s*.11,.44,z],[s*.67,y,z],.025)}else rod(susp,darkMetal,[s*.46,.51,z+.47],[s*.60,y,z],.034);const low=y+.02,high=.69;rod(susp,steel,[s*.57,low,z],[s*.51,high,z],.018);rod(susp,darkMetal,[s*.57,low,z],[s*.545,(low+high)*.5,z],.034);const pts=[];for(let i=0;i<=72;i++){let f=i/72,a=f*Math.PI*2*6;pts.push(new T.Vector3(s*(.54-.05*f)+Math.cos(a)*.061,low+(high-low)*f,z+Math.sin(a)*.061))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),72,.010,6,false),springMat,susp)}}rebuildSusp();
    // Rubber mud flaps behind each wheel.
    for(const s of [-1,1])for(const z of [-ax,ax])box(exterior,black,s*.748,.44,z-.435,.253,.25,.026,.009);

    const root = new T.Group();
    root.name = "Mitsubishi Pajero";
    root.add(car);
    root.updateMatrixWorld(true);
    const wheelAssemblies = roadWheels.map(wheel => {
      const pivot = new T.Group();
      root.add(pivot);
      pivot.position.copy(wheel.getWorldPosition(new T.Vector3()));
      pivot.updateMatrixWorld(true);
      pivot.attach(wheel);
      return pivot;
    });
    if (wheelAssemblies.length !== 4) throw Error('Expected four road wheels');
    const radius = .38;
    root.userData.upholstery = [seatMat, seatInset];
    root.userData.safariTruckStock=safariTruckStock;
    return {
      root, wheelAssemblies, paint: red, rubber, steeringWheel: wheelSteer,
      eye: new T.Vector3(-.40, 1.56, -.18),
      roof: {front: .33, rear: -1.98, half: .66},
      profile: {mass: 2150, power: 72, drive: 1.05, halfLength: 2.0,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: headMat, taillightLED: tailRed, brakeLightLED: tailRed, reverseLightLED: reverseMat, amberLED: turnMat},
    };
  }
}
]
