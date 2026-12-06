// Procedural Bronco / Land Cruiser accessory kit. Local coordinates before model scaling.
// Game visuals only. All parts independently selectable. No dependency beyond supplied THREE.
const S=[-1,1],TAU=2*Math.PI;
const seq=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
export const configurations={
 bronco:{name:'Ford Bronco',axles:[-1.632,1.642],roof:2.19,roofZ:[-2.05,.29],nose:2.55,tail:-2.58,arch:2.52,archOuter:.651,sliderY:.53,sliderLength:1.96,accent:0xb82d25},
 toyota:{name:'Toyota Land Cruiser',axles:[-1.45,1.48],roof:2.14,roofZ:[-1.99,.29],nose:2.53,tail:-2.49,arch:3.25,archOuter:.622,sliderY:.475,sliderLength:1.82,accent:0xd79b35}
};
function kit(T,name,c){
 const g=new T.Group();g.name=name;
 const defs={steel:[0x24292d,.54,.65],gun:[0x41494e,.45,.72],silver:[0xb4bdc3,.32,.83],rubber:[0x17191a,.91,0],lug:[0x222426,.88,0],accent:[c.accent,.43,.4],bronze:[0x987342,.38,.72],sand:[0x988363,.88,0],olive:[0x48513a,.8,0],lamp:[0xf4f1dc,.23,.1],red:[0xb92520,.35,.3],seal:[0x101416,.89,0]};
 const mats={};const mat=k=>mats[k]||(mats[k]=new T.MeshStandardMaterial({color:defs[k][0],roughness:defs[k][1],metalness:defs[k][2],side:T.DoubleSide}));
 const add=(n,geo,k,p=[0,0,0],parent=g)=>{const o=new T.Mesh(geo,mat(k));o.name=n;o.position.set(...p);o.castShadow=o.receiveShadow=true;parent.add(o);return o};
 function outline(sh,pts){pts.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));sh.closePath();return sh}
 function rect(x,y,w,h,r=.008){r=Math.min(r,w*.24,h*.24);return [[x-w/2+r,y-h/2],[x+w/2-r,y-h/2],[x+w/2,y-h/2+r],[x+w/2,y+h/2-r],[x+w/2-r,y+h/2],[x-w/2+r,y+h/2],[x-w/2,y+h/2-r],[x-w/2,y-h/2+r]]}
 function plate(n,pts,d,k,p=[0,0,0],holes=[],b=.003,parent=g){const sh=outline(new T.Shape(),pts);for(const h of holes)sh.holes.push(outline(new T.Path(),[...h].reverse()));b=Math.min(b,d*.23);const geo=new T.ExtrudeGeometry(sh,{depth:d-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:5});geo.translate(0,0,-(d-2*b)/2);return add(n,geo,k,p,parent)}
 function box(n,p,w,h,d,k='steel',parent=g,b=.003){b=Math.min(b,w*.12,h*.12,d*.2);return plate(n,rect(0,0,w-2*b,h-2*b,b),d,k,p,[],b,parent)}
 function rod(n,a,b,r,k='steel',parent=g,N=12){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=add(n,new T.CylinderGeometry(r,r,v.length(),N),k,A.clone().add(B).multiplyScalar(.5).toArray(),parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function beam(n,a,b,w,d=w,k='steel',parent=g){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=box(n,A.clone().add(B).multiplyScalar(.5).toArray(),w,v.length(),d,k,parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function tube(n,pts,r,k='steel',parent=g,closed=false,steps){return add(n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed,'centripetal'),steps||pts.length*8,r,12,closed),k,[0,0,0],parent)}
 function surface(n,v,idx,k){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));geo.setIndex(idx);geo.computeVertexNormals();return add(n,geo,k)}
 function bolt(x,y,z){rod('Hex bolt',[x,y,z-.005],[x,y,z+.005],.008,'silver',g,6)}
 return {g,add,rect,plate,box,rod,beam,tube,surface,bolt};
}
function batch(T,g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),bins=new Map(),old=new Set();g.traverse(o=>{if(!o.isMesh)return;old.add(o.geometry);const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),tr=inv.clone().multiply(o.matrixWorld);q.applyMatrix4(tr);if(!q.getAttribute('normal'))q.computeVertexNormals();const p=q.getAttribute('position'),n=q.getAttribute('normal'),order=tr.determinant()<0?[0,2,1]:[0,1,2];if(!bins.has(o.material))bins.set(o.material,[[],[]]);const [a,b]=bins.get(o.material);for(let i=0;i<p.count;i+=3)for(const j of order){const z=i+j;a.push(p.getX(z),p.getY(z),p.getZ(z));b.push(n.getX(z),n.getY(z),n.getZ(z))}q.dispose()});g.clear();for(const q of old)q.dispose();for(const [m,[p,n]] of bins){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.computeBoundingSphere();const o=new T.Mesh(q,m);o.castShadow=o.receiveShadow=true;g.add(o)}return g}
function eye(k,x,y,z,s=1){k.box('Recovery tab',[x,y,z],.061,.104,.08,'gun');k.tube('Forged bow',[[x-.038,y,z+s*.055],[x-.05,y-.04,z+s*.055],[x,y-.10,z+s*.055],[x+.05,y-.04,z+s*.055],[x+.038,y,z+s*.055]],.013,'accent');k.rod('Pin',[x-.05,y,z+s*.055],[x+.05,y,z+s*.055],.012,'silver')}
export function front(T,c){const b=c.name==='Ford Bronco',k=kit(T,'Front armour',c),z=c.nose+.07,y=b?.82:.96,w=b?.53:.63,cut=k.rect(0,.70,.28,.065,.022);
 k.plate('Beveled central shell',[[-w,y],[w,y],[w+.035,.70],[w-.09,.56],[-w+.09,.56],[-w-.035,.70]],.055,'steel',[0,0,z],[cut,...S.map(s=>k.rect(s*.37,.69,.10,.048))]);
 k.plate('Hawse fairlead',k.rect(0,.70,.36,.105,.025),.027,'silver',[0,0,z+.042],[cut]);
 k.box('Winch deck',[0,y-.025,z-.13],w*2,.025,.24,'gun');
 for(const s of S){const wing=k.plate('Swept wing',[[0,y],[.27,y-.015],[.34,y-.075],[.30,.66],[.12,.57],[0,.56]],.045,'steel',[s*w,0,z-.02],[k.rect(.17,y-.095,.115,.039)]);wing.scale.x=s;wing.rotation.y=s*.55;k.box('Wing return',[s*.77,y-.07,z-.18],.28,.105,.19,'gun');k.box('Chassis mount',[s*.36,.66,z-.27],.115,.15,.28);eye(k,s*.41,.65,z+.04);k.bolt(s*.46,y-.045,z+.03);
 k.box('Recessed fog pod',[s*.74,y-.12,z-.15],.13,.083,.052,'seal');k.box('Fog lens',[s*.74,y-.12,z-.118],.106,.054,.009,'lamp');
 if(b)k.rod('Stinger brace',[s*.24,1.00,z+.13],[s*.14,y,z-.14],.019,'gun');
 else{k.tube('Outer headlamp protection',[[s*.50,y,z-.04],[s*.86,y,z-.15],[s*.91,1.02,z-.14],[s*.91,1.29,z-.16],[s*.83,1.35,z-.17],[s*.52,1.35,z-.10]],.025);k.rod('Wing brace',[s*.85,1.02,z-.14],[s*.56,1.02,z-.06],.018,'gun')}}
 k.tube(b?'Forward-leaning stinger':'Tall safari hoop',[[-.40,y,z-.07],[-.34,b?.96:1.24,z+.09],[-.25,b?1.02:1.39,z+.13],[.25,b?1.02:1.39,z+.13],[.34,b?.96:1.24,z+.09],[.40,y,z-.07]],b?.029:.033);
 const skid=k.plate('Vented bash panel',[[-.43,-.15],[.43,-.15],[.36,.15],[-.36,.15]],.025,'gun',[0,.54,z-.17],seq(-.27,.27,5).map(x=>k.rect(x,0,.053,.19)));skid.rotation.x=-.85;return batch(T,k.g)}
export function winch(T,c){const k=kit(T,'Compact winch',c),y=c.name==='Ford Bronco'?.884:1.024,z=c.nose-.08;
 k.box('Mount plate',[0,y-.065,z],.59,.024,.21,'gun');k.rod('Drum',[-.14,y,z],[.14,y,z],.055,'steel',k.g,32);
 for(const s of S){k.rod('Flange',[s*.14,y,z],[s*.155,y,z],.074,'gun',k.g,28);k.rod('Motor',[s*.17,y,z],[s*.28,y,z],.065,'steel',k.g,28);for(const x of [.19,.22,.26])k.rod('Motor rib',[s*x-.004,y,z],[s*x+.004,y,z],.071,'gun');k.box('Foot',[s*.21,y-.055,z],.11,.026,.16)}
 k.tube('Cable',seq(0,1,221).map(t=>[-.135+.27*t,y+.062*Math.cos(t*20*TAU),z+.062*Math.sin(t*20*TAU)]),.005,'silver',k.g,false,220);
 k.box('Control housing',[-.20,y+.085,z-.03],.15,.058,.095);k.tube('Fairlead rope',[[0,y,z+.06],[0,.76,c.nose+.04],[0,.70,c.nose+.13],[0,.65,c.nose+.15]],.006,'silver');return batch(T,k.g)}
export function rear(T,c){const k=kit(T,'Rear armour',c),z=c.tail-.05,y=c.name==='Ford Bronco'?.79:.85;const hole=k.rect(0,.61,.085,.072,.003);k.plate('Rear shell',[[-.59,y],[.59,y],[.64,.67],[.49,.51],[-.49,.51],[-.64,.67]],.055,'steel',[0,0,z],[hole,...S.map(s=>k.rect(s*.43,.69,.12,.05))]);k.box('Step deck',[0,y+.008,z+.13],1.18,.024,.26,'gun');
 for(const s of S){const p=k.plate('Dovetail corner',[[0,y],[.29,y-.02],[.35,.69],[.25,.58],[0,.51]],.045,'steel',[s*.57,0,z+.03]);p.scale.x=s;p.rotation.y=-s*.5;k.box('Corner return',[s*.87,.67,z+.21],.07,.19,.26,'gun');k.box('Reverse optic',[s*.43,.69,z-.034],.11,.044,.013,'lamp');eye(k,s*.34,.59,z-.04,-1);k.box('Reflector',[s*.77,.70,z+.10],.095,.025,.012,'red')}
 k.plate('Hollow receiver',k.rect(0,.61,.146,.12),.22,'gun',[0,0,z-.025],[hole]);for(const x of seq(-.51,.51,17))k.box('Grip rib',[x,y+.024,z+.13],.025,.006,.19,'rubber');return batch(T,k.g)}
export function wheel(T,c,type='mt',rim='beadlock'){const cfg={mt:[4,36,.025],at:[5,48,.015],ht:[5,66,.008]}[type],style={forged:[6,'silver'],beadlock:[8,'steel'],turbine:[12,'bronze']}[rim];if(!cfg||!style)throw Error('Invalid wheel option');const k=kit(T,'Wheel '+type+' '+rim,c),[rows,N,d]=cfg,[n,m]=style,R=.475,r=R-d;
 const lathe=(name,pts,mat)=>{const o=k.add(name,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),64),mat);o.rotation.z=-Math.PI/2;return o};
 lathe('Rubber carcass',[[.266,-.145],[.33,-.169],[.40,-.157],[r-.017,-.11],[r,-.055],[r,.055],[r-.017,.11],[.40,.157],[.33,.169],[.266,.145],[.266,-.145]],'rubber');
 const v=[],idx=[];for(let row=0;row<rows;row++)for(let i=0;i<N;i++){const a=(i+(row%2)*.5)*TAU/N,x=(row-(rows-1)/2)*(.25/rows),L=TAU*R/N*.82,W=.22/rows,sg=row<rows/2?1:-1,shoulder=row===0||row===rows-1,b=v.length;for(const [rr,f] of [[r-.012-(shoulder?.009:0),1],[R-.004-(shoulder?.006:0),1],[R-(shoulder?.004:0),.78]])for(const [u,t] of [[-.48,-.40],[-.1,-.5],[.48,-.27],[.46,.34],[.08,.5],[-.48,.28]]){const aa=a+(u*L+sg*t*W*.4)*f/R;v.push([x+t*W*f,rr*Math.sin(aa),rr*Math.cos(aa)])}for(let j=1;j<5;j++)idx.push(b,b+j+1,b+j,b+12,b+12+j,b+13+j);for(let l=0;l<2;l++)for(let j=0;j<6;j++){const a=b+l*6+j,z=b+l*6+(j+1)%6;idx.push(a,z,z+6,a,z+6,a+6)}}
 k.surface('Sculpted tread',v,idx,'lug');lathe('Rim barrel',[[.267,-.145],[.267,.149],[.252,.165],[.238,.151],[.232,-.13],[.267,-.145]],m);k.rod('Brake disc',[0,0,-.035],[0,0,-.012],.217,'gun',k.g,48);k.rod('Hub',[0,0,.035],[0,0,.16],.088,m,k.g,36);const face=new T.Group();face.rotation.y=Math.PI/2;k.g.add(face);
 for(let i=0;i<n;i++){const a=i*TAU/n,w=n===6?.037:.023;const pts=[[.075,-w*.7],[.17,-w],[.251,-w*.8],[.249,w*.65],[.16,w*.8],[.075,w*.7]].map(([r,t])=>[r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a)]);k.plate('Tapered spoke',pts,.045,m,[0,0,.126],[],.004,face)}
 for(let i=0;i<6;i++){const a=i*TAU/6;k.rod('Lug',[.16,.064*Math.sin(a),.064*Math.cos(a)],[.176,.064*Math.sin(a),.064*Math.cos(a)],.011,'silver',k.g,6)}
 if(rim==='beadlock')for(let i=0;i<24;i++){const a=i*TAU/24;k.rod('Bead bolt',[.166,.251*Math.sin(a),.251*Math.cos(a)],[.176,.251*Math.sin(a),.251*Math.cos(a)],.005,'silver',k.g,6)}return batch(T,k.g)}
export function carrier(T,c){const a=kit(T,'Fixed hinge',c),k=kit(T,'Swing frame',c),g=new T.Group(),dual=c.name==='Toyota Land Cruiser';g.name='Rear swing carrier';a.box('Hinge base',[0,-.04,0],.14,.10,.14);a.rod('Fixed spindle',[0,0,0],[0,.29,0],.034,'gun');a.box('Latch keeper',[1.22,.1,0],.11,.16,.10);k.rod('Hinge sleeve',[0,.06,0],[0,.25,0],.043,'steel');
 for(const [p,q,w] of [[[0,.07,0],[1.20,.07,0],.071],[[.07,.09,0],[.48,.46,0],.058],[[.48,.46,0],[1.14,.46,0],.06],[[1.14,.07,0],[1.14,.46,0],.06],[[.60,.07,0],[.60,.48,0],.08]])k.beam('Welded tube',p,q,w);
 k.box('Latch',[1.19,.10,.055],.09,.1,.07,'gun');k.box('Wheel plate',[dual?.41:.60,.47,-.08],.18,.18,.08,'gun');batch(T,a.g);batch(T,k.g);
 const w=wheel(T,c,'mt','beadlock');w.rotation.y=Math.PI/2;w.position.set(dual?.41:.60,.47,-.24);w.scale.setScalar(.89);k.g.add(w);
 if(dual){const cargo=kit(T,'Carrier jerry cans',c);for(const x of [.89,1.08]){cargo.box('Jerry can',[x,.31,-.13],.16,.36,.22,'olive',cargo.g,.012);cargo.box('Cap',[x,.51,-.13],.05,.035,.05,'gun');cargo.tube('Handle',[[x-.05,.49,-.13],[x-.05,.54,-.13],[x+.05,.54,-.13],[x+.05,.49,-.13]],.012)}k.g.add(batch(T,cargo.g))}
 g.position.set(-.61,c.name==='Ford Bronco'?.83:.89,c.tail-.18);g.add(a.g,k.g);g.userData.setAngle=d=>{k.g.rotation.y=Math.max(0,Math.min(100,d))*Math.PI/180};return g}
export function rack(T,c,type='normal'){if(!['normal','expedition','heavy'].includes(type))throw Error('Invalid rack');const k=kit(T,'Roof '+type,c),b=c.name==='Ford Bronco',y=c.roof+.085,[r,f]=c.roofZ,h=type==='heavy'?.17:.095;
 for(const s of S){for(const z of [r+.18,(r+f)/2,f-.15]){k.box('Rubber foot',[s*.58,c.roof-.017,z],.10,.045,.125,'rubber');k.box('Clamp',[s*.58,c.roof+.024,z],.085,.055,.09,'gun')}k.beam('Long rail',[s*.65,y,r],[s*.65,y,f],.045,.05)}
 for(const z of seq(r,f,type==='heavy'?12:8))k.beam('Cross slat',[-.64,y,z],[.64,y,z],.042,.048);
 if(b&&type!=='heavy'){for(const s of S)k.beam('Low-profile side rail',[s*.65,y+.038,r],[s*.65,y+.038,f],.036,.035)}
 else{k.tube('Basket perimeter',[[-.65,y+h,r+.08],[-.65,y+h,f-.08],[-.56,y+h,f],[.56,y+h,f],[.65,y+h,f-.08],[.65,y+h,r+.08],[.56,y+h,r],[-.56,y+h,r]],.023,'steel',k.g,true);for(const s of S)for(const z of [r+.18,(r+f)/2,f-.18])k.beam('Stanchion',[s*.65,y,z],[s*.65,y+h,z],.03)}
 if(type==='heavy'){k.box('LED bar',[0,y+.07,f+.065],1.12,.085,.08);for(const x of seq(-.51,.51,24))k.box('LED optic',[x,y+.07,f+.11],.033,.037,.009,'lamp')}
 if(type==='expedition'){if(!b){k.box('Folded rooftop tent',[0,y+.16,r+.66],1.25,.245,1.20,'sand',k.g,.026);for(const x of [-.40,.40])k.box('Tent retention strap',[x,y+.291,r+.66],.037,.014,1.18,'steel');k.box('Awning',[.73,y+.095,(r+f)/2],.12,.14,f-r-.12,'olive')}
 else{for(const s of S){k.box('Recovery equipment case',[s*.31,y+.14,r+.44],.55,.23,.73,'gun',k.g,.024);k.box('Case lid',[s*.31,y+.27,r+.44],.56,.035,.74,'steel');for(const z of [r+.20,r+.68])k.box('Case strap',[s*.31,y+.295,z],.55,.012,.035,'rubber')}}
 for(const x of [-.32,.32]){k.box('Cargo case',[x,y+.14,f-.32],.53,.23,.48,'olive',k.g,.018);k.box('Lid',[x,y+.27,f-.32],.54,.035,.49,'gun')}for(const s of S){k.box('Traction board',[s*.71,y+.10,(r+f)/2],.043,.14,.75,'accent');for(const z of seq((r+f)/2-.30,(r+f)/2+.30,9))k.box('Board cleat',[s*.743,y+.10,z],.018,.10,.029,'accent')}}
 return batch(T,k.g)}
export function sliders(T,c,type='tube'){if(!['tube','armour'].includes(type))throw Error('Invalid slider');const k=kit(T,'Side protection '+type,c),L=c.sliderLength/2,y=c.sliderY;for(const s of S){for(const z of [-L*.72,0,L*.72])k.beam('Frame bracket',[s*.70,y-.025,z],[s*1.04,y-.035,z],.055);
 if(type==='tube'){k.rod('Inner tube',[s*.99,y,-L],[s*.99,y,L],.033);k.tube('Kick-out tube',[[s*.99,y,-L],[s*1.15,y,-L+.12],[s*1.13,y,L-.16],[s*.99,y,L]],.029);for(const z of [-L*.55,0,L*.55])k.beam('Gusset',[s*.98,y,z],[s*1.12,y,z+.08],.026)}
 else{k.box('Armour step',[s*1.06,y,.0],.20,.065,2*L,'steel');for(const z of seq(-L+.12,L-.12,17))k.beam('Grip rib',[s*.985,y+.043,z],[s*1.13,y+.043,z],.012,.011,'gun');for(const z of [-L,L])k.beam('Angled end',[s*.99,y-.04,z],[s*1.15,y+.015,z*.86],.05,.06)}}
 return batch(T,k.g)}
export function snorkel(T,c){const k=kit(T,'Raised intake',c),s=c.name==='Ford Bronco'?1:-1;k.tube('Moulded HDPE duct',[[s*.92,1.25,1.33],[s*1.01,1.31,1.21],[s*.96,1.49,.98],[s*.90,1.73,.71],[s*.81,2.08,.42]],.047,'steel');for(const [x,y,z] of [[.91,1.70,.76],[.82,2.00,.47]])k.box('Pillar mount',[s*x,y,z],.115,.04,.065,'gun');k.box('Intake housing',[s*.81,2.15,.44],.17,.14,.22,'steel',k.g,.018);k.box('Intake recess',[s*.81,2.15,.559],.13,.09,.013,'seal');for(const x of seq(-.05,.05,5))for(const y of seq(2.12,2.18,3))k.box('Screen cell',[s*.81+x,y,.57],.009,.011,.007,'gun');return batch(T,k.g)}
export function flares(T,c){const k=kit(T,'Wide sculpted fenders',c);for(const s of S)for(const z of c.axles){const v=[],idx=[],section=[[.975,c.archOuter+.006],[1.03,c.archOuter+.025],[1.10,c.archOuter+.008],[1.115,.581],[1.061,.55],[.989,.56]],n=section.length;for(const t of seq(0,Math.PI,49)){const a=Math.pow(Math.max(0,1-Math.pow(Math.abs(Math.cos(t)),c.arch)),.57);for(const [x,r] of section)v.push([s*x,.475+r*a,z+r*Math.cos(t)])}for(let j=0;j<48;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,b,b+n,a,b+n,a+n)}k.surface('Fender shell',v,idx,'steel');for(const t of seq(.2,Math.PI-.2,7)){const a=Math.pow(Math.max(0,1-Math.pow(Math.abs(Math.cos(t)),c.arch)),.57),r=c.archOuter-.008,y=.475+r*a,zz=z+r*Math.cos(t);k.rod('Arch fastener',[s*1.10,y,zz],[s*1.111,y,zz],.008,'silver',k.g,8)}}return batch(T,k.g)}
export function seals(T,c){const k=kit(T,'Cabin seam backing',c),b=c.name==='Ford Bronco',zr=b?-2.28:-2.19,zt=b?-2.18:-2.04;
 for(const s of S){k.rod('Roof edge seal',[s*.74,2.064,zt],[s*.709,2.049,.4],.014,'seal');k.rod('Rear pillar gasket',[s*.878,1.335,zr],[s*.755,2.063,zt],.018,'seal');for(const z of [-1.28,-.17,.86])k.box('Inboard door jamb',[s*.86,1.04,z],.026,.51,.028,'seal');k.beam('Sill seam backing',[s*.84,.55,-1.23],[s*.84,.55,.86],.035,.032,'seal')}return batch(T,k.g)}
export const defaults=Object.freeze({front:false,winch:false,rear:false,carrier:false,angle:0,rack:'none',slider:'none',snorkel:false,flares:false,seals:false,tyre:'stock',rim:'stock'});
export const expedition=Object.freeze({...defaults,front:true,winch:true,rear:true,carrier:true,rack:'expedition',slider:'armour',snorkel:true,flares:true,seals:true,tyre:'at',rim:'forged'});
export const crawler=Object.freeze({...expedition,rack:'heavy',slider:'tube',tyre:'mt',rim:'beadlock'});
export function attachKit(T,vehicle,kind,initial={}){
 const c=configurations[kind],root=vehicle.root,stock=root.userData.offroadStock,pivots=vehicle.wheelAssemblies;
 if(!c||root.name!==c.name||!stock||!stock.car||pivots.length!==4)throw Error('Wrong or untagged vehicle');
 if(stock.car.getObjectByName('OffroadUpgradeKit'))throw Error('Already attached');
 const group=new T.Group();group.name='OffroadUpgradeKit';stock.car.add(group);
 const wheels=pivots.map(p=>{const g=new T.Group();g.name='OffroadWheel';g.scale.copy(stock.car.scale);g.rotation.y=p.position.x<0?Math.PI:0;p.add(g);return g});
 const original=pivots.map((p,i)=>p.children.filter(o=>o!==wheels[i]).map(o=>[o,o.visible]));
 const visibility=new Map(Object.values(stock).filter(o=>o?.isObject3D&&o!==stock.car&&o!==stock.roof).map(o=>[o,o.visible]));
 let state={...defaults},dead=false;const cache=new Map(),wheelCache=new Map();
 function show(key,make,parent=group){if(!cache.has(key)){const o=make();parent.add(o);cache.set(key,o)}return cache.get(key)}
 function update(delta={}){if(dead)throw Error('Disposed');const n={...state,...delta};for(const key of ['front','winch','rear','carrier','snorkel','flares','seals'])if(typeof n[key]!=='boolean')throw Error('Invalid '+key);if(!['none','normal','expedition','heavy'].includes(n.rack)||!['none','tube','armour'].includes(n.slider)||!['stock','mt','at','ht'].includes(n.tyre)||!['stock','forged','beadlock','turbine'].includes(n.rim)||!Number.isFinite(n.angle)||n.angle<0||n.angle>100||(n.tyre==='stock')!==(n.rim==='stock')||n.winch&&!n.front||n.carrier&&!n.rear)throw Error('Invalid options');
 const active=new Set();function use(key,fn,parent){const o=show(key,fn,parent);active.add(key);return o}
 if(n.front)use('front',()=>front(T,c));if(n.winch)use('winch',()=>winch(T,c));if(n.rear)use('rear',()=>rear(T,c));if(n.carrier)use('carrier',()=>carrier(T,c)).userData.setAngle(n.angle);
 if(n.rack!=='none')use('rack:'+n.rack,()=>rack(T,c,n.rack),stock.roof||group);
 if(n.slider!=='none')use('slider:'+n.slider,()=>sliders(T,c,n.slider));if(n.snorkel)use('snorkel',()=>snorkel(T,c));if(n.flares)use('flares',()=>flares(T,c));if(n.seals)use('seals',()=>seals(T,c));for(const [key,o] of cache)o.visible=active.has(key);
 const key=n.tyre+':'+n.rim;if(n.tyre!=='stock'&&!wheelCache.has(key)){const first=wheel(T,c,n.tyre,n.rim),os=wheels.map((p,i)=>{const o=i===0?first:first.clone(true);p.add(o);return o});wheelCache.set(key,os)}
 for(const [k,os] of wheelCache)for(const o of os)o.visible=k===key;
 for(const list of original)for(const [o,v] of list)o.visible=v&&n.tyre==='stock';
 for(const [k,enabled] of [['front',n.front],['rear',n.rear],['spare',n.carrier],['sliders',n.slider!=='none'],['flares',n.flares],['rack',n.rack!=='none']])if(stock[k])stock[k].visible=visibility.get(stock[k])&&!enabled;
 // Release inactive variants so browsing all options cannot permanently accumulate geometry.
 const retired=[];for(const [k,o] of cache)if(!active.has(k)){retired.push(o);cache.delete(k)}
 for(const [k,os] of wheelCache)if(k!==key){retired.push(...os);wheelCache.delete(k)}
 const gs=new Set(),ms=new Set();for(const o of retired){o.traverse(m=>{if(m.geometry)gs.add(m.geometry);if(m.material)for(const mat of [].concat(m.material))ms.add(mat)});o.removeFromParent()}for(const g of gs)g.dispose();for(const m of ms)m.dispose();
 state=n;return {...state}}
 function dispose(){if(dead)return;dead=true;const gs=new Set(),ms=new Set();for(const o of [...cache.values(),...wheels,group]){o.traverse(m=>{if(m.geometry)gs.add(m.geometry);if(m.material)for(const mat of [].concat(m.material))ms.add(mat)});o.removeFromParent()}for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const [o,v] of visibility)o.visible=v;for(const list of original)for(const [o,v] of list)o.visible=v}
 try{update(initial)}catch(e){dispose();throw e}return {group,update,restore:()=>update(defaults),dispose,getState:()=>({...state})}
}
