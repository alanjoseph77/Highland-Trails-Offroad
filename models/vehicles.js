/* Consolidated vehicle geometry builders (Ridge X4, Toyota Land Cruiser, Ford Bronco) */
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
lens.emissiveIntensity=.075; red.emissiveIntensity=.055;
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
bumperShell(1,[[.563,2.224],[.542,2.405],[.573,2.473],[.666,2.518],[.713,2.513],[.677,2.224]],bumper);
fascia(2.514,.911,.101,.023,.711,gap);
fascia(2.492,.704,.037,.034,.605,satin);
for(const y of [.680,.711,.741])box(0,y,2.530,.838,.009,.013,blackChrome);
fascia(2.452,.988,.270,.043,1.082,blackChrome);
fascia(2.475,.934,.224,.017,1.082,gap);
for(let i=0;i<17;i++){
  const x=(i-8)*.053;
  for(let j=0;j<4;j++){
    const y=.998+j*.052;
    cushion(x,y,2.488,.039,.021,.015,.006,blackChrome);
  }
}
fascia(2.523,.303,.088,.014,.828,gap);
fascia(2.535,.266,.061,.009,.828,plate);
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
  cushion(s*.692,.762,2.474,.158,.098,.046,.029,gap,car,0,-s*.22);
  cushion(s*.686,.765,2.505,.101,.013,.015,.006,lens,car,0,-s*.22);

  // V78 tall smoked LED tail cluster with a light-pipe outline
  const rearLamp=new THREE.Group();car.add(rearLamp);
  rearLamp.position.set(s*.752,1.05,-2.392);rearLamp.rotation.y=Math.PI-s*.21;
  const smoke=mat(0x0d1013,.12,.55);
  cushion(0,0,0,.175,.455,.06,.03,gap,rearLamp);
  cushion(0,0,.032,.152,.43,.02,.026,smoke,rearLamp);
  for(const x of [-.042,.042])cushion(x,.03,.046,.022,.30,.01,.008,red,rearLamp);
  cushion(0,.178,.046,.106,.022,.01,.008,red,rearLamp);
  cushion(0,.02,.045,.04,.12,.01,.008,lens,rearLamp);
  cushion(0,-.182,.046,.13,.034,.01,.008,red,rearLamp);
  cushion(0,0,.058,.165,.445,.008,.03,lensCover,rearLamp);
  cushion(s*.676,.738,-2.463,.155,.021,.014,.008,red);
}
bumperShell(-1,[[.624,2.20],[.603,2.40],[.651,2.489],[.783,2.486],[.852,2.420],[.872,2.275]],paint);
bumperShell(-1,[[.526,2.20],[.503,2.368],[.542,2.446],[.615,2.488],[.649,2.470],[.633,2.215]],bumper);
fascia(-2.498,.902,.058,.034,.608,satin);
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
  cushion(x,1.904,.502,.39,.11,.035,.036,headliner,car,.30);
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
  rod([x,1.750,-.260],[x*.66,.851,-.257],.014,gap);
  box(x*.64,.929,.018,.044,.071,.064,dark);
  box(x*.64,.969,.018,.035,.009,.038,red);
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
box(0,1.115,.552,.039,.020,.012,red);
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
  cushion(.06,1.11,-2.43,.52,.52,.06,.05,blackChrome);
  cushion(.06,1.11,-2.50,.58,.58,.16,.09,paint);
  cushion(.06,1.11,-2.552,.545,.545,.06,.08,satin);
  cushion(.06,1.11,-2.588,.525,.525,.02,.075,paint);
  cushion(.06,1.13,-2.598,.32,.34,.012,.045,smoke);
  const em=mesh(new THREE.PlaneGeometry(.12,.06),(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#e8ecef';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HT',64,32);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})})());em.position.set(.06,1.22,-2.606);em.rotation.y=Math.PI;
  // model badge low on the tailgate
  rearLogo.scale.setScalar(.45);rearLogo.position.set(-.40,.93,-2.407);
  // third brake lamp in the roof spoiler
  cushion(0,2.08,-2.07,.80,.04,.10,.02,dark);
  cushion(0,2.062,-2.122,.42,.018,.014,.006,red);
  // number plate in a black recess on the bumper
  cushion(0,.70,-2.494,.33,.17,.012,.01,blackChrome);
  const pc=document.createElement('canvas');pc.width=256;pc.height=128;const px=pc.getContext('2d');
  px.fillStyle='#ecebe2';px.fillRect(0,0,256,128);px.strokeStyle='#1b1d1e';px.lineWidth=6;px.strokeRect(5,5,246,118);
  px.fillStyle='#1b3a8a';px.fillRect(10,10,32,108);px.fillStyle='#fff';px.font='bold 14px sans-serif';px.textAlign='center';px.fillText('IND',26,70);
  px.fillStyle='#16181a';px.font='bold 50px sans-serif';px.fillText('KL 07',150,58);px.font='bold 40px sans-serif';px.fillText('HT 4X4',150,104);
  const pt=new THREE.CanvasTexture(pc);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=4;
  const plateTex=new THREE.Mesh(new THREE.PlaneGeometry(.30,.15),new THREE.MeshStandardMaterial({map:pt,roughness:.4}));
  plateTex.position.set(0,.70,-2.502);plateTex.rotation.y=Math.PI;car.add(plateTex);
  // vertical bumper reflectors and fog/reverse pods
  for(const s of [-1,1]){cushion(s*.58,.70,-2.494,.05,.11,.012,.01,gap);cushion(s*.58,.70,-2.501,.034,.09,.008,.006,red);}
  // ribbed step pad
  const pad=cushion(0,.866,-2.355,.86,.014,.19,.006,satin);pad.rotation.x=-.14;
  for(let i=0;i<9;i++){const r=box(0,.875-i*.0035,-2.285-i*.0165,.82,.006,.007,blackChrome);r.rotation.x=-.14}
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
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(-0.433 * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      profile: {mass: 2240, power: 69, drive: 1.04, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, amberLED: amber},
    };
  }
},
{
  name: "Toyota Land Cruiser", spec: "4×4 · Expedition SUV",
  create() {
    const roadWheels = [];
    const car = new THREE.Group();

const mat=(color,roughness=.55,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = new THREE.MeshPhysicalMaterial({color:0xd3bb99,metalness:.57,roughness:.24,clearcoat:1,clearcoatRoughness:.145});
const dark=mat(0x161c20,.48,.24), rubber=mat(0x18191a,.85), tread=mat(0x191a1b,.84), alloy=mat(0x899196,.31,.79), rim=mat(0x40484b,.35,.72), gap=mat(0x101619), under=mat(0x26292b,.78);
const lens=mat(0xc8e8f6,.23,.27), red=mat(0x850f19,.26,.27), amber=mat(0xcc6e21,.33,.25), plate=mat(0xa9aaa1,.59);
lens.emissive.setHex(0xc6e8ff); red.emissive.setHex(0xff0913);
lens.emissiveIntensity=.075; red.emissiveIntensity=.055;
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
      const t=Math.PI*i/42, a=archHeight(Math.abs(Math.cos(t)));
      rings.push([[s*.925,wheelY+.565*a,z+.565*Math.cos(t)],
                  [s*.993,wheelY+.563*a,z+.563*Math.cos(t)],
                  [s*1.023,wheelY+.598*a,z+.598*Math.cos(t)],
                  [s*.974,wheelY+.622*a,z+.622*Math.cos(t)]]);
    }
    loft(rings,dark);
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
bumperShell(1,[[.686,2.23],[.666,2.43],[.709,2.521],[.849,2.528],[.969,2.480],[1.034,2.334]],bumper);
bumperShell(1,[[.563,2.224],[.542,2.405],[.573,2.473],[.666,2.518],[.713,2.513],[.677,2.224]],bumper);
fascia(2.514,.911,.101,.023,.711,gap);
fascia(2.492,.704,.037,.034,.605,satin);
for(const y of [.680,.711,.741])box(0,y,2.530,.838,.009,.013,blackChrome);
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
  cushion(s*.696,.846,2.485,.202,.139,.042,.031,gap,car,0,-s*.22);
  cushion(s*.683,.833,2.509,.074,.037,.015,.008,lens,car,0,-s*.22);

  // V78 LC250-style tall corner lamp
  const rearLamp=new THREE.Group();car.add(rearLamp);
  rearLamp.position.set(s*.758,1.055,-2.392);rearLamp.rotation.y=Math.PI-s*.21;
  cushion(0,0,0,.172,.44,.06,.022,gap,rearLamp);
  cushion(0,.045,.034,.148,.31,.02,.018,red,rearLamp);
  for(const y of [.17,.10,.03,-.04])cushion(0,y,.047,.12,.014,.008,.004,mat(0xd01a22,.2,.2),rearLamp);
  cushion(0,-.15,.036,.148,.10,.02,.016,lens,rearLamp);
  cushion(0,-.15,.048,.06,.05,.008,.008,alloy,rearLamp);
  cushion(0,0,.056,.162,.43,.008,.022,lensCover,rearLamp);
  cushion(s*.676,.738,-2.463,.155,.021,.014,.008,red);
}
bumperShell(-1,[[.624,2.20],[.603,2.40],[.651,2.489],[.783,2.486],[.852,2.420],[.872,2.275]],bumper);
bumperShell(-1,[[.526,2.20],[.503,2.368],[.542,2.446],[.615,2.488],[.649,2.470],[.633,2.215]],bumper);
fascia(-2.498,.902,.058,.034,.608,satin);
rod([.63,.530,-2.31],[.63,.530,-2.479],.034,satin,car,22);
rod([.63,.530,-2.479],[.63,.530,-2.483],.025,gap,car,22);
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

const gear=new THREE.Group();car.add(gear);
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
  cushion(x,1.904,.502,.39,.11,.035,.036,headliner,car,.30);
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
  rod([x,1.750,-.260],[x*.66,.851,-.257],.014,gap);
  box(x*.64,.929,.018,.044,.071,.064,dark);
  box(x*.64,.969,.018,.035,.009,.038,red);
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
box(0,1.115,.552,.039,.020,.012,red);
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
  // ribbed step pad on the bumper top
  const pad=cushion(0,.866,-2.355,.86,.014,.19,.006,satin);pad.rotation.x=-.14;
  for(let i=0;i<9;i++){const r=box(0,.875-i*.0035,-2.285-i*.0165,.82,.006,.007,blackChrome);r.rotation.x=-.14}
  // silver skid plate and a square hitch receiver
  const silver=mat(0x9ea3a6,.38,.6);
  cushion(-.33,.60,-2.505,.40,.10,.02,.02,silver);cushion(.33,.60,-2.505,.40,.10,.02,.02,silver);
  cushion(0,.64,-2.50,.24,.16,.03,.02,bumper);
  box(0,.55,-2.49,.075,.075,.10,dark);box(0,.55,-2.541,.05,.05,.004,gap);
  rod([-.03,.55,-2.535],[.03,.55,-2.535],.008,silver,car,8);
  // spare tyre slung under the floor
  const spare=mesh(new THREE.CylinderGeometry(.36,.36,.26,28),mat(0x141414,.95));spare.position.set(0,.48,-2.05);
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
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(-0.433 * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      profile: {mass: 2570, power: 73, drive: 1.08, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, amberLED: amber},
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

const mat=(color,roughness=.55,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = new THREE.MeshPhysicalMaterial({color:0x979e9f,metalness:.57,roughness:.24,clearcoat:1,clearcoatRoughness:.145});
const dark=mat(0x161c20,.48,.24), rubber=mat(0x18191a,.85), tread=mat(0x191a1b,.84), alloy=mat(0x899196,.31,.79), rim=mat(0x40484b,.35,.72), gap=mat(0x101619), under=mat(0x26292b,.78);
const lens=mat(0xe1e7e8,.23,.27), red=mat(0x850f19,.26,.27), amber=mat(0xcc6e21,.33,.25), plate=mat(0xa9aaa1,.59);
lens.emissive.setHex(0xe0e8ef); red.emissive.setHex(0xff0913);
lens.emissiveIntensity=.075; red.emissiveIntensity=.055;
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
  cushion(s*.965,.527,-.13,1.79,.036,.105,.014,dark,body,0,Math.PI/2);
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
    loft(rings,dark);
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
bumperShell(1,[[.585,2.223],[.544,2.333],[.575,2.476],[.684,2.549],[.813,2.527],[.878,2.432],[.851,2.262]],bumper);
cushion(0,.688,2.533,.778,.099,.034,.025,gap);
for(const y of [.660,.689,.719])box(0,y,2.555,.728,.010,.009,grille);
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
  cushion(s*.716,.726,2.492,.184,.099,.040,.030,gap,car,0,-s*.23);
  rod([s*.714,.723,2.511],[s*.714,.723,2.522],.028,lens,car,28);
  cushion(s*.451,.685,2.525,.197,.081,.025,.023,gap);
  const tow=mesh(new THREE.TorusGeometry(.037,.009,9,24,Math.PI*1.65),blackChrome,chassis);
  tow.position.set(s*.451,.673,2.544);tow.rotation.z=.68*Math.PI;
  cushion(s*.376,.602,2.508,.122,.024,.018,.007,grille);
  cushion(s*.807,1.337,2.151,.071,.047,.159,.015,grille,car,.08,s*.12);
  cushion(s*.807,1.359,2.154,.031,.019,.088,.009,dark,car,.08,s*.12);
}
assembly=body;
cushion(0,.580,2.349,.834,.044,.353,.045,rim,chassis,-.23);
for(const x of [-.31,-.12,.12,.31])cushion(x,.562,2.39,.031,.020,.186,.008,under,chassis,-.23);
// Tailgate, spare carrier and corner lamps are modeled as separate assemblies.
const rearPlastic=mat(0x2e3233,.67,.15);
const reverseLens=mat(0xc3cbd0,.24,.30);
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
rearBumper();
for(const side of [-1,1]){
  cushion(side*.657,.753,-2.445,.339,.023,.174,.026,gap);
  for(let i=0;i<7;i++)box(side*.657+(i-3)*.041,.768,-2.45,.012,.006,.120,rearPlastic);
  cushion(side*.735,.624,-2.534,.112,.026,.012,.009,red,car,0,-side*.16);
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
  cushion(x,1.904,.502,.39,.11,.035,.036,headliner,car,.30);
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
  rod([x,1.750,-.260],[x*.66,.851,-.257],.014,gap);
  box(x*.64,.929,.018,.044,.071,.064,dark);
  box(x*.64,.969,.018,.035,.009,.038,red);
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
box(0,1.115,.552,.039,.020,.012,red);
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
statePlate(0,.689,2.571,false);
statePlate(.639,.674,-2.605,true);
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
    return {
      root, wheelAssemblies, paint, rubber, steeringWheel: wheelGroup,
      eye: new THREE.Vector3(0.433 * car.scale.x, 1.663 * car.scale.y, -.203 * car.scale.z),
      profile: {mass: 2380, power: 84, drive: 1.1, halfLength: 1.90 * car.scale.z,
        width: wheelAssemblies[0].position.x * -1, r: radius, ch: radius + .27},
      lamps: {headlightLED: lens, taillightLED: red, brakeLightLED: red, amberLED: amber},
    };
  }
}
]
