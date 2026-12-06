// Ridge X4 procedural upgrades — metres, +Y up, +Z forward.
// Re-authored from the P01/P02/P09/P10 and customization preview generator dimensions.
// No encoded meshes, textures, CDN or native dependencies. Visual parts only.
const S=[-1,1], TAU=Math.PI*2;
const range=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/Math.max(1,n-1));
const palette={steel:[0x30363b,.48,.68],tube:[0x282d31,.39,.62],dark:[0x15191c,.65,.4],alloy:[0x90999f,.36,.83],bolt:[0x828a90,.28,.9],orange:[0xf18a22,.32,.45],rope:[0x858b90,.44,.78],rubber:[0x151719,.88,0],tread:[0x1c1e20,.9,0],trim:[0x24292d,.64,.05],seal:[0x121517,.88,0],silver:[0xb0b7bd,.3,.77],rimblack:[0x30363b,.32,.72],bronze:[0x927249,.36,.74],lamp:[0xf7f1d9,.22,.12],olive:[0x46543a,.79,0],tan:[0x927048,.94,0],red:[0xc22620,.52,.08],strap:[0x242720,.97,0]};
function kit(T,root){
 const materials=new Map();
 const mat=k=>{if(!materials.has(k)){const [color,roughness,metalness]=palette[k];materials.set(k,new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide}));}return materials.get(k)};
 const mesh=(name,g,k,p=[0,0,0],parent=root)=>{const o=new T.Mesh(g,mat(k));o.name=name;o.position.set(...p);o.castShadow=o.receiveShadow=true;parent.add(o);return o};
 const path=(p,pts)=>{pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
 const rect=(x,y,w,h,r=0)=>{r=Math.min(r,w/2,h/2);return [[x-w/2+r,y-h/2],[x+w/2-r,y-h/2],[x+w/2,y-h/2+r],[x+w/2,y+h/2-r],[x+w/2-r,y+h/2],[x-w/2+r,y+h/2],[x-w/2,y+h/2-r],[x-w/2,y-h/2+r]]};
 function plate(name,pts,z,d,k='steel',holes=[],bev=.002,parent=root){const shape=path(new T.Shape(),pts);for(const h of holes)shape.holes.push(path(new T.Path(),[...h].reverse()));const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:6});return mesh(name,g,k,[0,0,z],parent)}
 function box(name,p,w,h,d,k='steel',bev=.003,parent=root){const b=Math.min(bev,w*.15,h*.15,d*.2);const o=plate(name,rect(0,0,w-2*b,h-2*b,Math.min(b,w*.05,h*.05)),0,d-2*b,k,[],b,parent);o.geometry.translate(0,0,-(d-2*b)/2);o.position.set(...p);return o}
 function rod(name,a,b,r,k='tube',n=12,parent=root){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=mesh(name,new T.CylinderGeometry(r,r,v.length(),n),k,A.clone().add(B).multiplyScalar(.5).toArray(),parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function beam(name,a,b,w,d=w,k='steel',parent=root){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=box(name,A.clone().add(B).multiplyScalar(.5).toArray(),w,v.length(),d,k,.003,parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function tube(name,pts,r,k='tube',n=12,closed=false,parent=root,steps){const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'centripetal');return mesh(name,new T.TubeGeometry(curve,steps||Math.max(12,pts.length*8),r,n,closed),k,[0,0,0],parent)}
 function surface(name,v,idx,k,parent=root){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));g.setIndex(idx);g.computeVertexNormals();return mesh(name,g,k,[0,0,0],parent)}
 function rings(name,profile,k,parent=root,n=64){const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n);g.rotateX(Math.PI/2);return mesh(name,g,k,[0,0,0],parent)}
 function bolt(x,y,z,parent=root){rod('Hex fastener',[x,y,z],[x,y,z+.008],.008,'bolt',6,parent)}
 return {mat,mesh,rect,plate,box,rod,beam,tube,surface,rings,bolt};
}
// Batch static meshes by material; preserve moving assemblies by calling on each separately.
// Generated geometry remains local to its owning group. No per-frame merging.
function batch(T,g){
 const bins=new Map();g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert();
 g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const src=o.geometry;const geom=src.index?src.toNonIndexed():src.clone();geom.applyMatrix4(inv.clone().multiply(o.matrixWorld));const p=geom.getAttribute('position');if(!geom.getAttribute('normal'))geom.computeVertexNormals();const n=geom.getAttribute('normal');let b=bins.get(o.material);if(!b){b={p:[],n:[]};bins.set(o.material,b)};const mirror=o.matrixWorld.determinant()*inv.determinant()<0;for(let i=0;i<p.count;i+=3)for(const j of (mirror?[0,2,1]:[0,1,2])){const a=i+j;b.p.push(p.getX(a),p.getY(a),p.getZ(a));b.n.push(n.getX(a),n.getY(a),n.getZ(a))}geom.dispose();src.dispose()});
 g.clear();for(const [m,b] of bins){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.computeBoundingSphere();const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o)}return g;
}
function recovery(k,x,y,z){for(const s of S)k.box('Clevis lug',[x+s*.034,y,z-.035],.04,.115,.052,'steel');k.tube('Forged recovery bow',[[x-.043,y,z],[x-.055,y-.045,z],[x-.04,y-.10,z],[x,y-.126,z],[x+.04,y-.10,z],[x+.055,y-.045,z],[x+.043,y,z]],.014,'orange',16);k.rod('Shackle pin',[x-.061,y,z],[x+.061,y,z],.014,'bolt',16)}
export function createRidgeX4Bullbar(T,{mount=true}={}){
 const g=new T.Group();g.name='RidgeX4_P01_Bullbar';const k=kit(T,g);
 const holes=[k.rect(0,-.018,.31,.073,.022)];for(const s of S)holes.push(k.rect(s*.265,-.015,.075,.082,.012),k.rect(s*.31,-.108,.105,.034,.01));
 k.plate('Formed centre fascia',[[-.62,.135],[.62,.135],[.63,-.025],[.48,-.18],[-.48,-.18],[-.63,-.025]],.245,.035,'steel',holes,.003);
 k.plate('Fairlead surround',k.rect(0,-.018,.37,.103,.034),.281,.018,'alloy',[holes[0]],.001);
 k.box('Folded deck',[0,.128,.148],1.24,.016,.195);
 k.plate('Inner reinforcement',[[-.57,.12],[.57,.12],[.53,-.12],[-.53,-.12]],.105,.022,'dark',[holes[0]],.002);
 for(const s of S){
 const wing=k.plate('Swept wing',[[0,.135],[.24,.12],[.275,.075],[.26,-.015],[.09,-.135],[-.12,-.18],[-.01,-.025]],0,.035,'steel',[k.rect(.137,.042,.15,.043,.009)],.002);wing.position.set(s*.60,0,.245);wing.rotation.y=s*Math.atan(.62);wing.scale.x=s*Math.hypot(1,.62);
 {const th=Math.atan(.62),r=k.box('Wing top return',[s*.685,.12,.075],.33,.016,.2);r.rotation.y=s*th}  // follows the swept wing so no blade sticks out past it
 k.box('Frame bracket',[s*.39,-.03,-.07],.13,.19,.09,'dark');
 k.tube('Side protection',[[s*.48,.155,.185],[s*.56,.255,.18],[s*.79,.255,.105],[s*.83,.22,.08],[s*.83,.145,.07]],.026,'tube',16);
 k.box('Hoop foot',[s*.465,.146,.17],.13,.018,.115);
 recovery(k,s*.48,-.014,.345);for(const [x,y] of [[.36,.086],[.57,.086],[.36,-.139],[.20,.083],[.59,-.045]])k.bolt(s*x,y,.282);
 // Corner infill follows source lower nose coordinates; stock upper bumper remains.
 const v=[[.48,.59,2.71],[.70,.635,2.58],[.91,.77,2.53],[.89,.73,2.35],[.91,.55,2.30],[.86,.485,2.33],[.68,.465,2.40],[.49,.47,2.51]].map(([x,y,z])=>[s*x,y-.77,z-2.51]);
 k.surface('Corner return',v,[0,1,7,1,6,7,1,2,6,2,5,6,2,3,5,3,4,5],'steel');
 }
 k.tube('Main mandrel hoop',[[-.465,.151,.18],[-.40,.31,.18],[-.30,.435,.175],[.30,.435,.175],[.40,.31,.18],[.465,.151,.18]],.032,'tube',20);
 const slots=range(-.30,.30,6).map(x=>[[x-.027,.045],[x+.015,.045],[x+.036,.188],[x-.006,.188]]);
 const skid=k.plate('Slotted bash panel',[[-.46,0],[.46,0],[.40,.24],[-.40,.24]],0,.019,'alloy',slots,.002);skid.position.set(0,-.16,.245);skid.rotation.x=-Math.atan2(.8,-.6);
 batch(T,g);if(mount){g.position.set(0,.77,2.51);g.scale.x=1.04}return g;
}
export function createRidgeX4Winch(T,{mount=true}={}){
 const g=new T.Group();g.name='RidgeX4_P02_Winch';const k=kit(T,g),y=.235,z=.145;
 k.box('Mounting cradle',[0,.143,.15],.57,.014,.19);
 k.rod('Drum core',[-.135,y,z],[.135,y,z],.058,'dark',32);
 for(const s of S){k.box('Mounting foot',[s*.208,.161,.15],.11,.024,.162,'dark');k.rod('Drum flange',[s*.123,y,z],[s*.151,y,z],.074,'steel',32);k.box('Cast end support',[s*.16,.22,z],.025,.167,.157,'steel');k.rod('Motor / gearbox',[s*.173,y,z],[s*.283,y,z],.065,s<0?'steel':'dark',32);for(const x of [.178,.211,.268])k.rod('Cast rib band',[s*x-.004,y,z],[s*x+.004,y,z],.074,'bolt',24)}
 const pts=range(0,1,277).map(t=>[-.119+.238*t,y+.063*Math.cos(t*23*TAU),z+.063*Math.sin(t*23*TAU)]);k.tube('Helical cable winding',pts,.0047,'rope',8,false,g,276);
 for(const [yy,zz] of [[y+.066,z-.048],[y-.055,z+.050]])k.rod('Drum tie bar',[-.16,yy,zz],[.16,yy,zz],.008,'alloy');
 k.box('Contactor housing',[-.19,.322,.142],.155,.06,.105,'dark');k.box('Contactor lid',[-.19,.355,.142],.15,.009,.10);
 k.rod('Clutch stem',[.245,.289,.145],[.245,.326,.145],.01,'bolt');k.box('Clutch handle',[.245,.329,.145],.064,.012,.026,'dark');
 k.tube('Fairlead rope',[[0,-.018,.298],[0,-.018,.335],[0,-.052,.358]],.006,'rope');k.tube('Forged hook',[[0,-.084,.353],[-.025,-.095,.36],[-.04,-.122,.36],[-.028,-.153,.36],[0,-.16,.36],[.026,-.142,.36],[.027,-.119,.36]],.01,'alloy',16);k.rod('Safety gate',[.026,-.12,.36],[.003,-.09,.355],.004,'bolt');
 batch(T,g);if(mount)g.position.set(0,.77,2.51);return g;
}
export function createRidgeX4RearBumper(T,{mount=true}={}){
 const g=new T.Group();g.name='RidgeX4_P09_RearBumper';const k=kit(T,g),holes=[k.rect(0,.064,.33,.126,.014),k.rect(0,-.075,.115,.095,.006),...S.map(s=>k.rect(s*.42,.063,.21,.074,.013))];
 k.plate('Rear formed fascia',[[-.62,.165],[.62,.165],[.67,.055],[.58,-.135],[-.58,-.135],[-.67,.055]],.186,.035,'steel',holes,.003);
 k.box('Upper step deck',[0,.164,.08],1.3,.026,.211);k.box('Lower return beam',[0,-.122,.125],1.14,.025,.13);
 k.plate('Inner support',[[-.6,.148],[.6,.148],[.54,-.115],[-.54,-.115]],.04,.022,'dark',[holes[1]],.002);
 for(const s of S){
 const o=k.plate('Rear wing',[[0,.165],[.29,.15],[.335,.092],[.313,-.018],[.18,-.071],[-.02,-.135],[.04,.035]],0,.035,'steel',[k.rect(.20,.067,.135,.043,.009)],.002);o.position.set(s*.60,0,.186);o.rotation.y=s*Math.atan(.48);o.scale.x=s*Math.hypot(1,.48);
 k.box('Wraparound return',[s*.90,.015,-.10],.045,.22,.30);k.box('Wing deck',[s*.76,.153,.023],.32,.025,.22);k.box('Chassis rail',[s*.38,0,-.12],.065,.17,.44);
 k.box('Reverse pocket',[s*.42,.063,.143],.22,.082,.024,'dark');for(const row of S)for(let i=0;i<4;i++)k.box('LED segment',[s*.42+(i-1.5)*.043,.063+row*.015,.163],.033,.021,.014,'lamp',.001);
 k.box('Red reflector',[s*.8,.067,.115],.121,.03,.012,'red');recovery(k,s*.39,-.044,.282);
 for(const [x,y] of [[.56,.128],[.26,.132],[.54,-.08],[.23,-.11]])k.bolt(s*x,y,.222)
 }
 k.plate('Hollow tow receiver',k.rect(0,-.081,.137,.118,.009),.035,.232,'steel',[k.rect(0,-.081,.088,.075,.003)],.001);k.plate('Receiver collar',k.rect(0,-.081,.151,.129,.008),.267,.02,'alloy',[k.rect(0,-.081,.088,.075,.003)],.001);
 k.box('Plate pocket',[0,.064,.139],.335,.13,.025,'dark');k.box('Blank number plate',[0,.064,.159],.28,.099,.009,'alloy');k.box('Rubber step',[0,.183,.083],.98,.013,.153,'rubber');for(const x of range(-.423,.423,19))k.box('Step rib',[x,.193,.083],.023,.006,.124,'tread',.001);
 batch(T,g);if(mount){g.position.set(0,.66,-2.42);g.rotation.y=Math.PI}return g;
}
export function createRidgeX4Tyre(T,type='mt'){
 const spec={mt:[4,38,.023],at:[5,48,.014],ht:[5,66,.007]}[type];if(!spec)throw Error('Invalid tyre');
 const [rows,count,depth]=spec,R=.475,crown=R-depth,g=new T.Group(),k=kit(T,g);g.name='RidgeX4_Tyre_'+type;
 k.rings('Curved rubber carcass',[[.278,-.141],[.332,-.166],[.410,-.154],[crown-.018,-.119],[crown,-.072],[crown,.072],[crown-.018,.119],[.410,.154],[.332,.166],[.278,.141],[.278,-.141]],'rubber',g,80);
 for(const s of S)for(const [r,z] of [[.345,.166],[.396,.156]])k.rings('Sidewall ribs',[[r-.0015,s*z],[r+.0015,s*z],[r+.0015,s*(z+.002)],[r-.0015,s*(z+.002)],[r-.0015,s*z]],'tread');
 const v=[],idx=[];
 for(let j=0;j<count;j++)for(let row=0;row<rows;row++){
 const shoulder=row===0||row===rows-1,a=(j+(row%2)*.45)*TAU/count,zc=(row-(rows-1)/2)*(rows===4?.063:.052),r=crown-(shoulder?.008:0),h=depth+(shoulder?.006:0),L=TAU*R/count*(type==='mt'?.78:.86),W=rows===4?.058:.048,sg=row<rows/2?1:-1;
 const poly=[[-.48,-.36],[-.14,-.50],[.48,-.32],[.43,.34],[.08,.50],[-.48,.30]].map(([t,u])=>[t*L+sg*u*W*(type==='mt'?.34:.17),u*W]);const base=v.length,n=6;
 for(const [rr,f] of [[r-.009,1],[r+h*.68,1],[Math.min(R,r+h),.78]])for(const [t,u] of poly)v.push([rr*Math.cos(a+t*f/R),rr*Math.sin(a+t*f/R),zc+u*f]);
 for(let i=1;i<n-1;i++)idx.push(base,base+i+1,base+i,base+2*n,base+2*n+i,base+2*n+i+1);
 for(let l=0;l<2;l++)for(let i=0;i<n;i++){const aa=base+l*n+i,bb=base+l*n+(i+1)%n;idx.push(aa,bb,bb+n,aa,bb+n,aa+n)}
 }
 k.surface('Bevelled curved tread blocks',v,idx,'tread');return batch(T,g);
}
export function createRidgeX4Rim(T,type='beadlock'){
 const cfg={alloy:[6,'silver'],beadlock:[6,'rimblack'],multi:[12,'bronze']}[type];if(!cfg)throw Error('Invalid rim');const [count,m]=cfg,g=new T.Group(),k=kit(T,g);g.name='RidgeX4_Rim_'+type;
 k.rings('Open rim barrel',[[.278,-.14],[.278,.142],[.267,.159],[.245,.156],[.239,.137],[.233,-.116],[.278,-.14]],m);k.rings('Machined lip',[[.25,.142],[.275,.146],[.277,.158],[.264,.168],[.249,.164],[.25,.142]],m);
 k.rod('Brake rotor',[0,0,-.035],[0,0,-.013],.218,'alloy',48);k.rod('Hub',[0,0,.053],[0,0,.136],.095,m,40);k.rod('Hub cap',[0,0,.136],[0,0,.158],.048,'rimblack',32);
 for(let i=0;i<count;i++){const a=i*TAU/count,w=count===6?.032:.016,pts=[[.067,-w*.75],[.14,-w*.58],[.25,-w],[.254,w*.35],[.19,w*.86],[.1,w*.70],[.067,w*.75]].map(([r,t])=>[r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a)]);k.plate('Tapered spoke',pts,.097,.045,m,[],.002)}
 for(let i=0;i<6;i++){const a=i*TAU/6;k.rod('Lug nut',[.069*Math.cos(a),.069*Math.sin(a),.138],[.069*Math.cos(a),.069*Math.sin(a),.15],.012,'silver',6)}
 if(type==='beadlock')for(let i=0;i<24;i++){const a=i*TAU/24,x=.261*Math.cos(a),y=.261*Math.sin(a);k.rod('Beadlock bolt',[x,y,.168],[x,y,.175],.005,'bronze',6)}
 return batch(T,g);
}
export function createRidgeX4SpareCarrier(T,{mount=true,angle=0}={}){
 const g=new T.Group(),fixed=new T.Group(),swing=new T.Group();g.name='RidgeX4_P10_SpareCarrier';fixed.name='Hinge and latch receiver';swing.name='Swing-out frame';g.add(fixed,swing);const a=kit(T,fixed),k=kit(T,swing);
 a.box('Hinge base',[0,-.025,-.015],.15,.105,.155);a.box('Hinge upright',[0,.13,-.025],.115,.30,.065);for(const y of [.045,.245])a.rod('Fixed knuckle',[0,y-.034,0],[0,y+.034,0],.039,'steel',24);a.rod('Hinge pin',[0,-.016,0],[0,.314,0],.020,'bolt');a.box('Latch keeper',[1.18,.115,-.018],.075,.19,.064);a.box('Latch base',[1.18,-.02,-.02],.135,.095,.145);a.rod('Keeper pin',[1.14,.145,.029],[1.22,.145,.029],.012,'silver');
 k.rod('Moving sleeve',[0,.088,0],[0,.211,0],.036,'tube',24);
 for(const [p,q,w] of [[ [.025,.066,.047],[1.16,.066,.047],.071],[[.055,.08,.047],[.055,.265,.047],.064],[[.10,.10,.048],[.49,.475,.048],.062],[[.47,.475,.048],[1.10,.475,.048],.062],[[1.10,.08,.048],[1.10,.475,.048],.061],[[.60,.10,.055],[.60,.53,.055],.085]])k.beam('Reinforced frame',p,q,w,w);
 k.box('Wheel mount',[.60,.53,.108],.19,.19,.055);k.box('Mount standoff',[.60,.53,.145],.12,.12,.085);k.rod('Mount flange',[.60,.53,.187],[.60,.53,.214],.082,'steel');k.box('Latch body',[1.155,.145,.064],.095,.095,.07);k.beam('Latch release',[1.10,.147,.112],[1.235,.147,.112],.023,.025,'silver');
 batch(T,fixed);batch(T,swing);const wheel=new T.Group();wheel.position.set(.60,.53,.243);wheel.scale.setScalar(.431/.475);wheel.add(createRidgeX4Tyre(T,'mt'),createRidgeX4Rim(T,'beadlock'));swing.add(wheel);
 function setOpenAngle(d){if(!Number.isFinite(d))throw Error('Finite angle required');d=Math.max(0,Math.min(100,d));swing.rotation.y=-d*Math.PI/180;return d}
 if(mount){g.position.set(.60,.85,-2.60);g.rotation.y=Math.PI}g.userData={fixed,swing,setOpenAngle};setOpenAngle(angle);return g;
}
export function createRidgeX4RoofRack(T,type='normal'){
 if(!['normal','expedition','heavy'].includes(type))throw Error('Invalid roof rack');const g=new T.Group(),k=kit(T,g),heavy=type==='heavy';g.name='RidgeX4_Rack_'+type;
 for(const s of S){const x=s*.63;for(const z of [-1.76,-.78,.10]){k.box('Rubber foot',[x,2.133,z],.104,.045,.13,'seal');k.box('Clamp',[x,2.174,z],.08,.045,.095)}k.beam('Long rail',[s*.66,2.205,-1.91],[s*.66,2.205,.22],.065,.058)}
 for(const z of range(-1.87,.18,heavy?12:9))k.beam('Cross slat',[-.64,2.207,z],[.64,2.207,z],.041,.052);
 for(const z of [-1.93,.24])k.beam('End rail',[-.66,2.205,z],[.66,2.205,z],.058);
 if(!heavy){k.tube('Rounded perimeter',[[-.64,2.29,-1.87],[-.64,2.29,.16],[-.56,2.29,.24],[.56,2.29,.24],[.64,2.29,.16],[.64,2.29,-1.87],[.56,2.29,-1.95],[-.56,2.29,-1.95]],.019,'tube',12,true);for(const s of S)for(const z of [-1.79,-.78,.10])k.beam('Short stanchion',[s*.64,2.22,z],[s*.64,2.29,z],.028)}
 else{for(const s of S){k.beam('Raised rail',[s*.65,2.37,-1.94],[s*.65,2.37,.15],.044,.042);for(const z of [-1.87,-1.30,-.67,-.08,.15])k.beam('Gusset',[s*.65,2.21,z],[s*.65,2.37,z-.025],.04,.035)}for(const z of [-1.94,.15])k.beam('Raised end rail',[-.65,2.37,z],[.65,2.37,z],.044,.042);k.box('LED housing',[0,2.27,.282],1.07,.095,.09,'rimblack',.012);for(const x of range(-.48,.48,22))k.box('LED optic',[x,2.27,.332],.034,.045,.013,'lamp',.002)}
 if(type==='expedition'){
 for(const [x,z,w,d,m] of [[-.31,-1.48,.53,.69,'olive'],[.30,-1.49,.52,.65,'rimblack'],[-.33,-.68,.56,.70,'rimblack']]){k.box('Cargo case',[x,2.365,z],w,.245,d,m,.025);k.box('Lid',[x,2.50,z],w+.014,.044,d+.016,m,.012);for(const s of S){k.box('Case rib',[x+s*w*.3,2.529,z],.033,.018,d*.87,m);k.box('Latch',[x+s*w*.3,2.426,z+d/2+.008],.056,.067,.018)}}
 for(const x of [.18,.43]){k.box('Jerry can',[x,2.42,-.61],.21,.34,.32,'red',.022);k.box('Filler cap',[x+.058,2.61,-.57],.055,.035,.055,'dark');k.tube('Jerry handle',[[x-.07,2.59,-.66],[x-.07,2.65,-.66],[x+.07,2.65,-.66],[x+.07,2.59,-.66]],.016,'red')}
 const bag=k.mesh('Canvas duffel',new T.LatheGeometry([[-.55,.005],[-.54,.093],[-.515,.139],[-.47,.157],[-.38,.16],[.38,.16],[.47,.157],[.515,.139],[.54,.093],[.55,.005]].map(([x,r])=>new T.Vector2(r,x)),32),'tan',[0,2.39,-.03]);bag.rotation.z=-Math.PI/2;
 for(const x of [-.29,.29]){k.tube('Duffel retention strap',range(0,TAU,33).slice(0,-1).map(a=>[x,2.39+.166*Math.cos(a),-.03+.166*Math.sin(a)]),.012,'strap',8,true);k.box('Buckle',[x,2.558,-.03],.044,.014,.037,'bolt')}
 for(const s of S){k.box('Recovery board',[s*.71,2.32,-.77],.055,.17,.96,'orange',.012);for(const z of range(-1.17,-.37,12))k.box('Board cleat',[s*.742,2.32,z],.025,.10,.032,'orange')}
 }return batch(T,g);
}
export function createRidgeX4RockSliders(T,type='tube'){
 if(!['tube','armour'].includes(type))throw Error('Invalid sliders');const g=new T.Group(),k=kit(T,g);g.name='RidgeX4_Sliders_'+type;
 for(const s of S){for(const z of [-.81,-.16,.51])k.beam('Chassis arm',[s*.72,.48,z],[s*1.035,.46,z],.055);
 if(type==='tube'){k.rod('Main rail',[s*.98,.475,-.97],[s*.98,.475,.92],.036);k.tube('Outer rub rail',[[s*.98,.47,-.95],[s*1.12,.46,-.83],[s*1.12,.46,.77],[s*.98,.47,.91]],.029,'tube',16);for(const z of [-.57,.04,.57])k.beam('Triangulation',[s*.99,.46,z],[s*1.10,.46,z+.08],.026)}
 else{const o=k.plate('Slotted armour sill',[[-.97,-.041],[.91,-.041],[.84,.035],[-.85,.035]],0,.025,'steel',range(-.72,.67,8).map(z=>k.rect(z,0,.115,.029,.012)),.001);o.position.set(s*1.10,.47,0);o.rotation.y=s*Math.PI/2;o.scale.x=-s;
 k.box('Grip deck',[s*1.045,.52,0],.16,.018,1.64);for(const z of range(-.72,.72,18))k.beam('Grip rib',[s*.99,.534,z],[s*1.11,.534,z],.011,.011,'alloy');for(const z of [-.94,.88])k.beam('Angled end brace',[s*.97,.41,z],[s*1.11,.48,z*.90],.055,.053)}
 }return batch(T,g);
}
export function createRidgeX4Snorkel(T){const g=new T.Group(),k=kit(T,g);g.name='RidgeX4_Snorkel';k.tube('Moulded intake',[[.935,1.24,1.29],[1.005,1.29,1.19],[1.008,1.39,1.03],[.955,1.66,.78],[.853,1.96,.49],[.826,2.15,.36]],.047,'rimblack',20);for(const p of [[.92,1.68,.73],[.82,1.96,.46]])k.box('Pillar bracket',p,.115,.038,.065);k.box('Ram intake cap',[.828,2.20,.395],.17,.14,.22,'rimblack',.025);k.box('Recessed opening',[.828,2.20,.51],.13,.094,.013,'seal');for(const x of range(.779,.877,5))for(const y of range(2.17,2.23,3))k.box('Intake grille cell',[x,y,.52],.01,.011,.009,'steel',.001);return batch(T,g)}
export function createRidgeX4FenderFlares(T){const g=new T.Group(),k=kit(T,g);g.name='RidgeX4_WideFlares';const section=[[.972,.612],[1.023,.636],[1.077,.620],[1.087,.578],[1.048,.550],[.983,.561]];
 for(const s of S)for(const z of [-1.43,1.48]){const v=[],idx=[],n=section.length;for(const t of range(0,Math.PI,49))for(const [x,r] of section)v.push([s*x,.475+r*Math.sin(t),z+r*Math.cos(t)]);for(let j=0;j<48;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,b+n,a,b+n,a+n)}k.surface('Sculpted arch',v,idx,'trim');for(const t of range(.16,Math.PI-.16,8)){const y=.475+.606*Math.sin(t),zz=z+.606*Math.cos(t);k.rod('Arch fastener',[s*1.079,y,zz],[s*1.090,y,zz],.009,'bolt',12)}}return batch(T,g)}
export function createRidgeX4Seals(T){
 const g=new T.Group(),k=kit(T,g);g.name='RidgeX4_ApertureTrim';const B=[[-.883,1.334,-2.19],[.883,1.334,-2.19],[.897,1.36,1.10],[-.897,1.36,1.10]],H=[[-.751,2.063,-2.04],[.751,2.063,-2.04],[.707,2.046,.40],[-.707,2.046,.40]];
 const p=(i,j,u,v)=>B[i].map((x,a)=>((x*(1-u)+B[j][a]*u)*(1-v)+(H[i][a]*(1-u)+H[j][a]*u)*v));
 for(const [i,j] of [[0,1],[1,2],[2,3],[3,0]]){const strip=(u0,u1,v0,v1)=>k.surface('Inboard aperture backing',[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(([u,v])=>{const [x,y,z]=p(i,j,u,v);return [x*.991,y,z+(i===0?.015:i===2?-.015:0)]}),[0,1,2,0,2,3],'trim');strip(0,1,-.045,.05);strip(0,1,.933,1.015);let spans=i===0||i===2?[[0,.042],[.958,1]]:[[0,.045],[.25,.285],[.603,.625],[.916,1]];if(i===3)spans=spans.map(([a,b])=>[1-b,1-a]);for(const [a,b] of spans)strip(a,b,.03,.97)}
 for(const s of S){for(const z of [-1.281,-.171,.867])k.box('Door jamb backing',[s*.894,1.05,z],.035,.52,.033,'seal',.002);k.beam('Inboard sill',[s*.85,.54,-1.28],[s*.85,.54,.88],.035,.032,'seal')}return batch(T,g);
}
