import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Standalone browser/WebView garage. Requires a sized DOM container and Three.js 0.160.1. */
export function createVehicleGarage(container,options={}){
if(!container?.appendChild)throw TypeError('A DOM container is required');
const rng=(()=>{let n=8411;return()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296})();
const rr=(a,b)=>a+(b-a)*rng();
const scene=new THREE.Scene();scene.background=new THREE.Color(0x252a2b);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.setSize(Math.max(1,container.clientWidth),Math.max(1,container.clientHeight));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';container.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(51,Math.max(1,container.clientWidth)/Math.max(1,container.clientHeight),.1,110);const defaultPos=new THREE.Vector3(0,3.65,12.6), defaultTarget=new THREE.Vector3(.45,2.05,-2.3);camera.position.copy(defaultPos);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(defaultTarget);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=false;controls.minDistance=6;controls.maxDistance=16;controls.minPolarAngle=.65;controls.maxPolarAngle=1.51;controls.minAzimuthAngle=-.47;controls.maxAzimuthAngle=.47;controls.update();
const pmrem=new THREE.PMREMGenerator(renderer);const envRoom=new RoomEnvironment();const env=pmrem.fromScene(envRoom,.045);scene.environment=env.texture;envRoom.dispose();pmrem.dispose();
const garage=new THREE.Group();garage.name='HighlandTrailsGarage';scene.add(garage);
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');draw(ctx,w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
function grunge(base,kind='concrete'){return canvasTex(512,512,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<18000;i++){const v=rng()<.5?0:255;c.fillStyle=`rgba(${v},${v},${v},${rr(.015,.13)})`;c.fillRect(rr(0,w),rr(0,h),rr(1,4),rr(1,4));}for(let i=0;i<350;i++){let x=rr(0,w),y=rr(0,h),r=rr(3,65);let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rng()<.55?'0,0,0':'190,171,136'},${rr(.015,.15)})`);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}if(kind==='floor'){for(let i=0;i<140;i++){c.strokeStyle=`rgba(10,10,10,${rr(.03,.18)})`;c.beginPath();let x=rr(0,w),y=rr(0,h);c.moveTo(x,y);for(let j=0;j<4;j++){x+=rr(-18,18);y+=rr(-18,18);c.lineTo(x,y);}c.stroke();}}else{for(let i=0;i<130;i++){c.fillStyle=`rgba(112,74,39,${rr(.03,.2)})`;c.fillRect(rr(0,w),rr(0,h),rr(1,5),rr(8,95));}}});}
const floorTex=grunge('#454441','floor');floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat.set(8,8);const wallTex=grunge('#424545');wallTex.wrapS=wallTex.wrapT=THREE.RepeatWrapping;wallTex.repeat.set(3,2);const rough=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#797979';c.fillRect(0,0,w,h);for(let i=0;i<1100;i++){let x=rr(0,w),y=rr(0,h),r=rr(1,24),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rng()<.5?'#333333':'#bbbbbb');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}},false);rough.wrapS=rough.wrapT=THREE.RepeatWrapping;rough.repeat.set(8,8);
const steel=canvasTex(256,256,(c,w,h)=>{c.fillStyle='#44484a';c.fillRect(0,0,w,h);for(let i=0;i<2500;i++){c.fillStyle=rng()<.5?'#ffffff0d':'#00000018';c.fillRect(rr(0,w),rr(0,h),rr(1,5),rr(1,2));}for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){let a=x+((y/32)%2)*16;for(const d of [-1,1]){c.save();c.translate(a+7,y+10);c.rotate(d*.65);c.fillStyle='#15191b';c.fillRect(-2,-8,5,16);c.fillStyle='#898b86';c.fillRect(-1,-8,2,14);c.restore();}}});steel.wrapS=steel.wrapT=THREE.RepeatWrapping;steel.repeat.set(10,10);
const mat=(color,roughness=.7,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
const M={wall:mat(0xffffff,.93,.03,{map:wallTex}),floor:mat(0xffffff,.35,.25,{map:floorTex,roughnessMap:rough,bumpMap:floorTex,bumpScale:.055}),beam:mat(0x212326,.52,.7),black:mat(0x151819,.62,.45),metal:mat(0x52575a,.42,.75),silver:mat(0xa0a3a0,.34,.8),rubber:mat(0x151617,.94,0),red:mat(0x83251d,.39,.55),yellow:mat(0xb97d24,.62,.4),wood:mat(0x6b5136,.82,.05),glass:mat(0x7397a3,.15,.15,{transparent:true,opacity:.11,depthWrite:false}),deck:mat(0xffffff,.43,.65,{map:steel,bumpMap:steel,bumpScale:.06}),amber:mat(0xff9b29,.35,.1,{emissive:0xff8b12,emissiveIntensity:3}),whiteLight:mat(0xffd6a0,.3,.0,{emissive:0xffb655,emissiveIntensity:5}),case:mat(0x363e38,.8,.2)};
function mesh(g,m,x=0,y=0,z=0,parent=garage,shadow=true){let o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
const unit=new THREE.BoxGeometry(1,1,1);function box(w,h,d,x,y,z,m,parent=garage,shadow=true){let o=mesh(unit,m,x,y,z,parent,shadow);o.scale.set(w,h,d);return o;}
function cyl(r1,r2,h,x,y,z,m,parent=garage,n=32){return mesh(new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z,parent);}
function torus(r,t,x,y,z,m,parent=garage,seg=64){return mesh(new THREE.TorusGeometry(r,t,10,seg),m,x,y,z,parent);}
function bar(a,b,r,m,parent=garage){let A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),o=cyl(r,r,d.length(),...A.clone().add(B).multiplyScalar(.5).toArray(),m,parent,8);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function decal(w,h,x,y,z,texture,parent=garage){let m=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});return mesh(new THREE.PlaneGeometry(w,h),m,x,y,z,parent,false);}
// Structure. Positive Z is the open camera side of the workshop.
box(22,.24,24,0,-.14,1,M.floor);box(21,7.2,.32,0,3.6,-8,M.wall);box(.32,7.2,19,-10.4,3.6,1.2,M.wall);box(.32,7.2,19,10.4,3.6,1.2,M.wall);box(21,.25,19,0,7.25,1.2,M.black);
// A real reflection pass, blended over the textured concrete. Low quality disables it.
const reflector=new Reflector(new THREE.PlaneGeometry(21,22),{textureWidth:768,textureHeight:768,color:0x77736c,clipBias:.003});reflector.rotation.x=-Math.PI/2;reflector.position.set(0,-.012,1);reflector.material.transparent=true;reflector.material.depthWrite=false;reflector.material.fragmentShader=reflector.material.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );','gl_FragColor = vec4( blendOverlay( base.rgb, color ), 0.27 );');reflector.renderOrder=1;garage.add(reflector);
// Wall panels, steel columns, ceiling trusses, conduits and bolts.
for(let x=-10;x<=10;x+=3.35){box(.27,7.2,.42,x,3.6,-7.72,M.beam);box(.47,.14,.68,x,.08,-7.65,M.metal);for(let y=.45;y<7;y+=1.1)for(let dx of [-.07,.07]){let b=cyl(.035,.035,.03,x+dx,y,-7.47,M.silver,garage,6);b.rotation.x=Math.PI/2;}}
for(let z=-7.7;z<10;z+=3.8){box(20.5,.32,.28,0,6.99,z,M.beam);box(.26,7,.35,-10.08,3.5,z,M.beam);box(.26,7,.35,10.08,3.5,z,M.beam);for(let x=-9.7;x<10;x+=2.8)bar([x,6.55,z],[x+1.4,6.95,z],.045,M.metal);}
for(let x of [-8,-4,0,4,8])box(.17,.18,19,x,7.04,1.2,M.beam);
for(let y of [1.1,3.35,5.55]){box(20,.045,.045,0,y,-7.8,M.black);}
for(let x of [-9.7,1.0,9.6]){bar([x,.35,-7.38],[x,6.65,-7.38],.045,M.metal);bar([x,6.65,-7.38],[x,6.65,3],.045,M.black);for(let y=1;y<6;y+=1.35)box(.15,.1,.07,x,y,-7.36,M.beam);}
const hazardTex=canvasTex(128,256,(c,w,h)=>{c.fillStyle='#242627';c.fillRect(0,0,w,h);c.fillStyle='#ce922e';for(let y=-h;y<h*2;y+=65){c.beginPath();c.moveTo(0,y);c.lineTo(w,y-85);c.lineTo(w,y-49);c.lineTo(0,y+36);c.fill();}for(let i=0;i<1200;i++){c.fillStyle='#00000025';c.fillRect(rr(0,w),rr(0,h),rr(1,3),rr(1,5));}});
// Rolling door, guide channels, warning stickers and vision slits.
box(5.35,5.55,.25,-7.05,2.8,-7.47,M.black);for(let i=0;i<23;i++){let y=.19+i*.232;box(4.95,.207,.12,-7.05,y,-7.28,M.metal);box(4.98,.024,.14,-7.05,y-.104,-7.20,M.black);}
for(let x of [-9.64,-4.46]){box(.22,5.65,.32,x,2.82,-7.22,M.beam);decal(.23,1.75,x,.93,-7.04,hazardTex);}
box(5.3,.45,.48,-7.05,5.66,-7.19,M.beam);for(let x=-8.85;x<-5;x+=1.2){box(1.04,.43,.12,x,3.85,-7.13,M.black);box(.9,.3,.11,x,3.85,-7.06,mat(0x52634a,.4,.3));}box(1.05,.09,.13,-7.05,.44,-7.08,M.black);
// Distressed wall brand, painted rather than a floating UI label.
const logo=canvasTex(1024,640,(c,w,h)=>{c.textAlign='center';c.fillStyle='#c4b8a4';c.beginPath();c.moveTo(195,275);c.lineTo(386,91);c.lineTo(435,140);c.lineTo(530,37);c.lineTo(825,267);c.lineTo(690,195);c.lineTo(532,91);c.lineTo(472,169);c.lineTo(435,152);c.lineTo(381,203);c.lineTo(366,178);c.closePath();c.fill();c.font='900 italic 122px Arial';c.fillText('HIGHLAND',512,387);c.fillStyle='#d98d2d';c.font='900 italic 124px Arial';c.fillText('TRAILS',512,508);c.font='bold 24px Arial';c.letterSpacing='6px';c.fillStyle='#b4a994';c.fillText('OFFROAD EXPEDITIONS',512,558);c.globalCompositeOperation='destination-out';for(let i=0;i<6500;i++){c.fillStyle=`rgba(0,0,0,${rr(.15,.85)})`;c.fillRect(rr(140,900),rr(20,575),rr(1,7),rr(1,3));}c.globalCompositeOperation='source-over';});decal(4.2,2.63,-2.05,4.65,-7.61,logo);
function sign(text,sub,w,h,x,y,z,bg='#cf9d39',fg='#191c1b'){const tex=canvasTex(512,256,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=8;c.strokeRect(8,8,W-16,H-16);c.textAlign='center';c.fillStyle=fg;c.font='900 57px Arial';c.fillText(text,W/2,111);c.font='bold 26px Arial';c.fillText(sub,W/2,172);for(let i=0;i<700;i++){c.fillStyle='#00000015';c.fillRect(rr(0,W),rr(0,H),rr(1,5),rr(1,3));}});return decal(w,h,x,y,z,tex);}
sign('CAUTION','VEHICLE LIFT',.75,.4,-4.1,2.5,-7.56);sign('4×4 SERVICE','AUTHORIZED PERSONNEL',1.02,.42,8.5,6.05,-7.56,'#d2c7a8');sign('KEEP CLEAR','WORK AREA',.85,.4,-9.9,5.8,-7.46);
// Procedural forest-view texture behind a multi-pane 3D window.
// Wall is opaque; the window is a shallow scenic box placed just in front of it.
const forestTex=canvasTex(1024,768,(c,w,h)=>{let sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#b7d4dc');sky.addColorStop(.58,'#d7d5ad');sky.addColorStop(1,'#6b7452');c.fillStyle=sky;c.fillRect(0,0,w,h);for(let layer=0;layer<4;layer++){for(let i=0;i<43;i++){let x=rr(-50,w+50),y=rr(h*.79,h*1.12),ht=rr(120,310)+layer*50,wd=ht*rr(.18,.34);c.fillStyle=['#788f84','#536d58','#3d573f','#2a422d'][layer];c.fillRect(x-ht*.016,y-ht,ht*.032,ht);for(let j=0;j<7;j++){let top=y-ht+j*ht*.105,ww=wd*(.16+j*.13);c.beginPath();c.moveTo(x,top);c.lineTo(x-ww,top+ht*.26);c.lineTo(x-ww*.22,top+ht*.19);c.lineTo(x+ww,top+ht*.27);c.closePath();c.fill();}}}for(let i=0;i<13000;i++){c.fillStyle=['#eeeeaa20','#25402528','#b8cb8730','#191e1230'][Math.floor(rr(0,4))];c.fillRect(rr(0,w),rr(h*.23,h),rr(1,5),rr(1,4));}});
const windowBack=mesh(new THREE.PlaneGeometry(4.82,4.48),new THREE.MeshBasicMaterial({map:forestTex,color:0xe4e7d8}),4.25,3.38,-7.50,garage,false);
box(5.1,.22,.38,4.25,1.12,-7.26,M.metal);box(5.1,.2,.32,4.25,5.63,-7.26,M.beam);for(let x=1.77;x<6.85;x+=.99)box(.12,4.52,.24,x,3.37,-7.27,M.beam);for(let y=1.18;y<5.7;y+=1.1)box(5.05,.105,.24,4.25,y,-7.27,M.beam);mesh(new THREE.PlaneGeometry(4.84,4.45),M.glass,4.25,3.38,-7.15,garage,false);
// Workbench and cabinets.
box(3.95,.17,1.04,-2.0,1.28,-6.93,M.wood);box(4.05,.09,1.10,-2.0,1.21,-6.93,M.metal);box(1.85,1.06,.91,-3.01,.65,-6.88,M.red);box(1.4,1.06,.9,-.73,.65,-6.88,M.black);for(let j=0;j<6;j++){let y=.25+j*.16;box(1.72,.136,.07,-3.01,y,-6.37,M.red);box(1.39,.038,.055,-3.01,y+.025,-6.30,M.silver);}for(let x of [-3.8,-2.2,-1.34,-.13]){let wheel=cyl(.095,.095,.07,x,.1,-6.56,M.rubber);wheel.rotation.z=Math.PI/2;}
const pegTex=canvasTex(512,256,(c,w,h)=>{c.fillStyle='#383b38';c.fillRect(0,0,w,h);for(let y=5;y<h;y+=12)for(let x=5;x<w;x+=12){c.fillStyle='#111414';c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill();}});decal(3.88,1.65,-2,2.18,-7.44,pegTex);box(4.0,.1,.20,-2,3.04,-7.36,M.black);box(3.45,.055,.12,-2,2.97,-7.20,M.whiteLight);
// Individual tools: spanners, screwdrivers, hammer, pliers, ratchets.
for(let i=0;i<10;i++){let x=-3.7+i*.22,y=2.17+rr(-.16,.15),len=rr(.29,.52);let g=new THREE.Group();g.position.set(x,y,-7.30);garage.add(g);box(.05,len,.045,0,0,0,M.silver,g);let r=torus(.067,.018,0,len/2,0,M.silver,g,16);let r2=torus(.052,.017,0,-len/2,0,M.silver,g,16);g.rotation.z=rr(-.12,.12);}
for(let i=0;i<7;i++){let x=-1.25+i*.19,y=2.12;box(.026,.34,.035,x,y+.14,-7.30,M.silver);cyl(.048,.04,.22,x,y-.12,-7.30,i%2?M.red:M.yellow,garage,10);}
for(let i=0;i<3;i++){let x=-3.55+i*.27;bar([x-.09,1.58,-7.29],[x+.07,1.91,-7.29],.035,M.red);bar([x+.09,1.58,-7.29],[x-.07,1.91,-7.29],.035,M.metal);}
box(.09,.43,.075,-.17,2.46,-7.29,M.wood);box(.28,.12,.12,-.17,2.69,-7.29,M.silver);
for(let i=0;i<8;i++){let x=rr(-3.7,-.2),z=rr(-7.12,-6.55),h=rr(.13,.34);cyl(.055,.06,h,x,1.37+h/2,z,[M.red,M.yellow,M.metal,M.black][i%4],garage,12);cyl(.045,.045,.045,x,1.39+h,z,M.black,garage,12);}
// Locker and oil drums.
box(1.05,2.58,.62,.42,1.29,-7.01,M.metal);box(.92,2.42,.05,.42,1.29,-6.67,M.black);box(.045,.31,.07,.75,1.35,-6.62,M.silver);for(let i=0;i<5;i++)box(.52,.026,.035,.42,2.22-i*.075,-6.61,M.metal);
function drum(x,z,color){let m=mat(color,.58,.5);cyl(.43,.43,1.02,x,.51,z,m);for(let y of [.05,.28,.78,1]){let t=torus(.43,.026,x,y,z,M.metal,garage,48);t.rotation.x=Math.PI/2;}cyl(.11,.11,.035,x+.16,1.04,z,M.black,garage,12);}drum(1.42,-6.25,0x753a22);
// Tire rack and storage. Tread is instanced per tire to avoid dozens of draw calls.
const treadG=new THREE.BoxGeometry(.12,.13,.17);function tire(x,y,z,r=.48,width=.29,parent=garage,angle=0){let g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);let t=torus(r*.72,r*.28,0,0,0,M.rubber,g,36);t.scale.z=width/(r*.56);let count=32*3,inst=new THREE.InstancedMesh(treadG,M.rubber,count),o=new THREE.Object3D(),k=0;for(let i=0;i<32;i++){let a=i*Math.PI*2/32;for(let j=-1;j<=1;j++){let b=a+j*.025;o.position.set(Math.cos(b)*r*.95,Math.sin(b)*r*.95,j*width*.31);o.rotation.set(0,0,b+Math.PI/2+(j%2)*.15);o.scale.set(r/.48,1,.65);o.updateMatrix();inst.setMatrixAt(k++,o.matrix);}}inst.castShadow=true;inst.receiveShadow=true;g.add(inst);return g;}
function crate(x,y,z,w=.8,h=.46,d=.55,color=M.case,parent=garage){let g=new THREE.Group();g.position.set(x,y,z);parent.add(g);box(w,h,d,0,h/2,0,color,g);box(w+.035,.07,d+.035,0,h-.025,0,M.black,g);for(let dx of [-w*.34,w*.34]){box(.045,h-.08,d+.02,dx,h/2,0,M.metal,g);box(.1,.10,.035,dx,h*.72,d/2+.025,M.yellow,g);}box(w*.35,.045,.045,0,h*.55,d/2+.02,M.black,g);return g;}
for(let x of [7.15,8.55,9.95]){box(.13,4.9,.14,x,2.45,-6.96,M.yellow);box(.13,4.9,.14,x,2.45,-5.91,M.yellow);}for(let y of [.12,1.58,3.08,4.68]){box(2.92,.11,1.18,8.55,y,-6.43,M.yellow);box(2.82,.045,1.08,8.55,y+.075,-6.43,M.metal);}for(let x of [7.67,8.68,9.52])for(let y of [2.14,3.65])tire(x,y,-6.44,.47,.36);crate(7.7,.21,-6.45,1.0,.48,.65);crate(8.8,.21,-6.45,.91,.52,.62);crate(9.5,.22,-6.1,.68,.48,.6,M.red);crate(8.6,.05,-4.8,1.1,.58,.74,M.red);crate(9.2,0,3.5,1.3,.72,.8,M.yellow);crate(-.45,0,-5.95,.76,.53,.58,M.case);crate(-3.76,0,-5.75,.74,.42,.57,M.black);
// Side wall extras, wall vents, and spare stacked tires.
for(let x of [-9.15,-8.9]){let g=tire(x,.48,-4.4,.49,.37);g.rotation.x=Math.PI/2;}for(let i=0;i<3;i++){let g=tire(-8.8,.22+i*.33,-3.6,.49,.36);g.rotation.x=Math.PI/2;}box(1.6,.13,.7,-8.7,1.27,-4.4,M.wood);
for(let i=0;i<5;i++)box(.96,.025,.07,9.12,5.75+i*.11,-7.59,M.black);
// Circular turntable: independently rotating deck, edge rim, segmented real emissive lights.
const platform=new THREE.Group();platform.name='VehicleTurntable';platform.position.set(.65,0,.0);garage.add(platform);const radius=4.45;
cyl(radius,radius,.18,0,.09,0,M.black,platform,100);cyl(radius-.075,radius-.075,.055,0,.197,0,M.deck,platform,100);
for(let r of [4.33,4.17]){let ring=torus(r,.018,0,.231,0,M.silver,platform,100);ring.rotation.x=-Math.PI/2;}
for(let i=0;i<22;i++){let a=i*Math.PI*2/22;const g=new THREE.Group();g.position.set(Math.cos(a)*4.43,.105,Math.sin(a)*4.43);g.rotation.y=Math.PI/2-a;platform.add(g);box(.83,.081,.035,0,0,0,M.amber,g);let a0=a+.015,a1=a+.20;let arc=mesh(new THREE.RingGeometry(4.31,4.37,8,1,a0,a1-a0),M.amber,0,.233,0,platform,false);arc.rotation.x=-Math.PI/2;}
for(let i=0;i<32;i++){let a=i*Math.PI*2/32;let b=cyl(.035,.035,.014,Math.cos(a)*4.08,.238,Math.sin(a)*4.08,M.silver,platform,8);}
const vehicleRoot=new THREE.Group();vehicleRoot.name='VehicleMount';vehicleRoot.position.y=.237;platform.add(vehicleRoot);
// Floor lane markings, worn caution decals.
const stripe=mat(0x866632,.93,.04);for(let i=0;i<9;i++){box(.1,.005,.58,-6.6,.003,-4.2+i*1.15,stripe,garage,false);box(.1,.005,.58,6.9,.003,-4.2+i*1.15,stripe,garage,false);}
// Lighting: warm hanging workshop fixtures and cool window daylight.
const ambient=new THREE.HemisphereLight(0xb9d1e3,0x5b4632,1.55);scene.add(ambient);const lamps=[];
function lamp(x,z,rot=0){let g=new THREE.Group();g.position.set(x,6.52,z);g.rotation.y=rot;garage.add(g);for(let dx of [-.55,.55])bar([dx,0,0],[dx,.65,0],.023,M.black,g);box(1.65,.12,.59,0,-.05,0,M.beam,g);box(1.50,.035,.43,0,-.128,0,M.whiteLight,g);for(let k=-1;k<=1;k++)box(1.43,.015,.016,0,-.15,k*.15,M.metal,g);let l=new THREE.PointLight(0xffad5d,42,13,2);l.position.set(x,6.2,z);scene.add(l);lamps.push(l);}
lamp(-5,-4.5,.08);lamp(-.6,-1.8,-.08);lamp(4.7,-4.5,.03);lamp(6.2,4.2);lamp(-3.4,5.1);const workLight=new THREE.PointLight(0xffaa45,9,5,2);workLight.position.set(-2,2.8,-6.95);scene.add(workLight);lamps.push(workLight);
const key=new THREE.SpotLight(0xffd3a1,180,28,Math.PI*.27,.65,2);key.position.set(-4,6.4,4.4);key.target.position.set(.3,0,-.3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0002;key.shadow.normalBias=.035;scene.add(key,key.target);lamps.push(key);
const daylight=new THREE.DirectionalLight(0xc2ddff,2.35);daylight.position.set(5.5,6,-6.5);daylight.target.position.set(-1,.3,4);scene.add(daylight,daylight.target);const fill=new THREE.DirectionalLight(0xabbfd1,.65);fill.position.set(1,3,10);scene.add(fill);
// Soft pools of amber light from the platform, painted via additive texture rather than expensive extra shadow lights.
const glow=canvasTex(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,145,35,.35)');g.addColorStop(.45,'rgba(255,110,15,.13)');g.addColorStop(1,'rgba(255,100,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});const glowMat=new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});for(let i=0;i<16;i++){let a=i*Math.PI*2/16;let o=mesh(new THREE.PlaneGeometry(2.0,1.1),glowMat,.65+Math.cos(a)*4.6,.006,Math.sin(a)*4.6,garage,false);o.rotation.x=-Math.PI/2;o.rotation.z=-a;o.renderOrder=2;}

let high=true, lightsOn=true, spin=false, disposed=false, frame=0, last=performance.now();
let attached=null, owned=false, requestId=0;
const modelHolder=new THREE.Group();
vehicleRoot.add(modelHolder);
function disposeObject(root){
  const geometries=new Set(), materials=new Set(), textures=new Set();
  root.traverse(o=>{
    if(o.geometry)geometries.add(o.geometry);
    for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){
      materials.add(m);
      for(const t of Object.values(m))if(t?.isTexture)textures.add(t);
    }
  });
  geometries.forEach(g=>g.dispose());
  materials.forEach(m=>m.dispose());
  textures.forEach(t=>t.dispose());
}
function clearVehicle(){
  requestId++;
  if(!attached)return null;
  const old=attached;
  modelHolder.remove(old);
  if(owned)disposeObject(old);
  attached=null;owned=false;
  modelHolder.position.set(0,0,0);
  modelHolder.scale.setScalar(1);
  return old;
}
function setVehicle(object,{fit=true,disposeOnClear=false}={}){
  if(disposed)throw Error('Garage is disposed');
  if(!object?.isObject3D)throw TypeError('Expected a THREE.Object3D');
  if(object===attached)return object;
  clearVehicle();
  attached=object;owned=disposeOnClear;
  modelHolder.add(object);
  // Normalize only the wrapper; retain the original model's local transforms.
  if(fit){
    modelHolder.updateWorldMatrix(true,true);
    // Use a detached wrapper temporarily so the bounds are in platform coordinates.
    vehicleRoot.remove(modelHolder);
    modelHolder.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(modelHolder);
    if(!bounds.isEmpty()){
      const size=bounds.getSize(new THREE.Vector3());
      const center=bounds.getCenter(new THREE.Vector3());
      const scale=5.8/Math.max(size.x,size.z,.01);
      modelHolder.scale.setScalar(scale);
      modelHolder.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    }
    vehicleRoot.add(modelHolder);
  }
  return object;
}
async function loadGLB(source){
  if(disposed)throw Error('Garage is disposed');
  const id=++requestId;
  const loader=new GLTFLoader();
  const data=typeof source==='string'?null:source instanceof ArrayBuffer?source:await source.arrayBuffer();
  const gltf=data?await new Promise((resolve,reject)=>loader.parse(data,'',resolve,reject)):await loader.loadAsync(source);
  if(disposed||id!==requestId){disposeObject(gltf.scene);return null;}
  gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return setVehicle(gltf.scene,{disposeOnClear:true});
}
function resetView(){camera.position.copy(defaultPos);controls.target.copy(defaultTarget);controls.update();}
function resize(){
  if(disposed)return;
  const width=Math.max(1,container.clientWidth),height=Math.max(1,container.clientHeight);
  camera.aspect=width/height;camera.updateProjectionMatrix();
  renderer.setSize(width,height,false);
}
function setQuality(quality){
  high=quality!=='low';reflector.visible=high;renderer.shadowMap.enabled=high;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,high?1.65:1));resize();
}
function setLights(enabled){
  lightsOn=!!enabled;lamps.forEach(l=>l.visible=lightsOn);
  M.whiteLight.emissiveIntensity=lightsOn?5:0;M.amber.emissiveIntensity=lightsOn?3:.1;
}
function setSpin(enabled){spin=!!enabled;}
const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
if(observer)observer.observe(container);else window.addEventListener('resize',resize);
function animate(now){
  if(disposed)return;
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(spin)platform.rotation.y+=dt*.22;
  controls.update();renderer.render(scene,camera);
  frame=requestAnimationFrame(animate);
}
function dispose(){
  if(disposed)return;
  disposed=true;cancelAnimationFrame(frame);observer?.disconnect();
  window.removeEventListener('resize',resize);controls.dispose();clearVehicle();
  reflector.getRenderTarget().dispose();
  scene.traverse(o=>{if(o.isLight&&o.shadow)o.shadow.dispose();});
  disposeObject(scene);scene.environment=null;env.dispose();
  renderer.dispose();renderer.domElement.remove();
}
setQuality(options.quality??'high');
setLights(options.lights!==false);
setSpin(options.spin===true);
frame=requestAnimationFrame(animate);
return {scene,camera,renderer,controls,garage,platform,vehicleRoot,setVehicle,clearVehicle,loadGLB,resetView,resize,setQuality,setLights,setSpin,dispose};
}
