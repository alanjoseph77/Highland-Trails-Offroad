// Procedural Pajero / RAM TRX accessory kit. Local coordinates before model scaling.
// Game visuals only. All parts independently selectable. No dependency beyond supplied THREE.
const S=[-1,1],TAU=2*Math.PI;
const seq=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1));
export const configurations={
 pajero:{name:'Mitsubishi Pajero',axles:[-1.3625,1.3625],wheelY:.389,R:.38,nose:2.30,tail:-2.30,roof:1.88,roofZ:[-1.84,.17],half:.86,arch:.50,sliderY:.52,sliderLength:1.69,accent:0xd5a34a},
 ram:{name:'Original TRX exterior and interior',axles:[-1.78,1.82],wheelY:.48,R:.475,nose:2.85,tail:-2.84,roof:1.944,roofZ:[-.80,.55],half:1.0,arch:.63,sliderY:.62,sliderLength:2.02,accent:0x287fc4}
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
export function front(T,c){
 const ram=c===configurations.ram,k=kit(T,ram?'TRX desert race bumper':'Pajero safari bar',c),z=c.nose+.06,w=ram?.67:.56,top=ram?.94:.86,low=ram?.68:.60,mid=(top+low)/2,cut=k.rect(0,mid,.29,.06,.018);
 k.plate('Folded winch shell',[[-w,top],[w,top],[w+.04,mid],[w-.10,low],[-w+.10,low],[-w-.04,mid]],.06,'steel',[0,0,z],[cut,...S.map(s=>k.rect(s*.35,mid,.12,.048))]);
 k.plate('Machined fairlead',k.rect(0,mid,.36,.10,.022),.026,'silver',[0,0,z+.043],[cut]);k.box('Winch mounting deck',[0,top-.035,z-.17],w*2,.035,.29,'gun');
 for(const s of S){const span=c.half-w+.035;
 const wing=k.plate('Tapered side wing',[[0,top],[span,top-.03],[span+.025,mid+.01],[span-.03,low+.05],[0,low]],.055,'steel',[s*w,0,z-.02]);wing.scale.x=s;wing.rotation.y=s*(ram?.80:.42);
 k.box('Wing return',[s*(c.half-.10),mid,z-.20],.20,top-low-.06,.27,'gun');
 k.beam('Chassis bracket',[s*.40,mid,z-.38],[s*.40,mid,z-.07],.09,.12,'gun');eye(k,s*.40,low+.055,z+.045);
 if(ram){k.tube('Outer impact tube',[[s*.43,top,z-.07],[s*.66,top+.05,z-.08],[s*.91,top+.025,z-.24]],.032);for(const x of [.69,.81]){k.box('Recessed LED pod',[s*x,mid+.03,z-.135],.10,.063,.075,'seal');k.box('LED optic',[s*x,mid+.03,z-.093],.081,.046,.009,'lamp')}}
 else{k.tube('Polished corner loop',[[s*.49,top,z-.08],[s*.80,top+.03,z-.14],[s*.82,1.15,z-.12],[s*.75,1.19,z-.10],[s*.47,1.19,z-.04]],.027,'silver');k.rod('Rally lamp housing',[s*.26,1.00,z-.025],[s*.26,1.00,z+.041],.095,'steel',k.g,32);k.rod('Round fluted lamp face',[s*.26,1.00,z+.041],[s*.26,1.00,z+.051],.083,'lamp',k.g,32);for(const x of [-.035,0,.035])k.box('Lens rib',[s*.26+x,1.00,z+.055],.003,.125,.004,'silver')}}
 k.tube(ram?'Low desert hoop':'Raised chrome safari hoop',[[-.43,top,z-.07],[-.33,ram?1.06:1.21,z+.07],[-.25,ram?1.09:1.29,z+.08],[.25,ram?1.09:1.29,z+.08],[.33,ram?1.06:1.21,z+.07],[.43,top,z-.07]],ram?.035:.031,ram?'steel':'silver');
 const skid=k.plate('Angled vented bash plate',[[-.43,-.15],[.43,-.15],[.36,.15],[-.36,.15]],.028,'gun',[0,low-.005,z-.17],seq(-.28,.28,5).map(x=>k.rect(x,0,.054,.18)));skid.rotation.x=-.85;
 return batch(T,k.g)
}
export function winch(T,c){const ram=c===configurations.ram,k=kit(T,'Winch module',c),z=c.nose-.10,y=ram?.99:.90,mid=ram?.81:.73;
 k.box('Cradle',[0,y-.065,z],.59,.024,.21,'gun');k.rod('Drum',[-.14,y,z],[.14,y,z],.055,'steel',k.g,32);
 for(const s of S){k.rod('Flange',[s*.14,y,z],[s*.155,y,z],.074,'gun',k.g,28);k.rod('Motor',[s*.17,y,z],[s*.28,y,z],.065,'steel',k.g,28);for(const x of [.19,.22,.26])k.rod('Motor rib',[s*x-.004,y,z],[s*x+.004,y,z],.071,'gun');k.box('Foot',[s*.21,y-.055,z],.11,.026,.16)}
 k.tube('Synthetic rope',seq(0,1,221).map(t=>[-.135+.27*t,y+.062*Math.cos(t*20*TAU),z+.062*Math.sin(t*20*TAU)]),.005,'silver',k.g,false,220);
 k.box('Control housing',[-.20,y+.085,z-.03],.15,.058,.095);k.tube('Rope to fairlead',[[0,y,z+.06],[0,mid,c.nose+.08],[0,mid,c.nose+.13],[0,mid-.05,c.nose+.16]],.006,'silver');k.tube('Hook',[[0,mid-.05,c.nose+.16],[-.026,mid-.08,c.nose+.16],[-.017,mid-.115,c.nose+.16],[.025,mid-.11,c.nose+.16],[.033,mid-.075,c.nose+.16]],.01,'accent');return batch(T,k.g)}
export function rear(T,c){const k=kit(T,'Armour rear bumper',c),ram=c===configurations.ram,z=c.tail-.06,top=ram?.85:.84,low=ram?.65:.60,w=ram?.69:.58,mid=(top+low)/2,receiver=k.rect(0,low+.015,.085,.072,.004);
 k.plate('Rear centre shell',[[-w,top],[w,top],[w+.03,mid],[w-.10,low],[-w+.10,low],[-w-.03,mid]],.056,'steel',[0,0,z],[receiver,...S.map(s=>k.rect(s*.43,mid,.12,.048))]);k.box('Top step deck',[0,top+.008,z+.13],w*2,.025,.26,'gun');
 for(const s of S){const span=c.half-w+.02,p=k.plate('Swept corner',[[0,top],[span,top-.02],[span+.025,mid],[span-.05,low+.035],[0,low]],.045,'steel',[s*w,0,z+.03]);p.scale.x=s;p.rotation.y=-s*.55;k.box('Corner wrap',[s*(c.half-.06),mid,z+.22],.065,top-low,.25,'gun');k.box('Reverse lamp',[s*.43,mid,z-.035],.11,.043,.015,'lamp');eye(k,s*.34,low+.04,z-.055,-1);k.box('Reflector',[s*(c.half-.12),mid,z+.10],.09,.025,.012,'red')}
 k.plate('Hollow tow receiver',k.rect(0,low+.015,.145,.11),.22,'gun',[0,0,z-.025],[receiver]);for(const x of seq(-w+.08,w-.08,18))k.box('Step tread',[x,top+.025,z+.13],.025,.007,.18,'rubber');
 k.box('Registration plate mount',[ram?0:-.27,mid,z-.034],.27,.09,.012,'silver');return batch(T,k.g)}
export function carrier(T,c){const ram=c===configurations.ram,a=kit(T,'Carrier fixed mount',c),k=kit(T,'Carrier moving assembly',c),g=new T.Group();g.name=ram?'TRX bed tilt-up spare cradle':'Pajero swing-away spare and ladder';
 if(ram){
  // Low bed mount near the rear half; tyre tilted above bed floor, below rack cargo.
  a.box('Bed load spreader',[0,.035,0],1.34,.07,.38,'gun');for(const s of S){a.box('Hinge bracket',[s*.52,.13,0],.12,.19,.15);a.rod('Hinge pin',[s*.52-.07,.18,0],[s*.52+.07,.18,0],.023,'silver');k.beam('Cradle rail',[s*.41,0,.02],[s*.41,.42,-.60],.06,.055)}k.beam('Cradle cross rail',[-.42,.42,-.60],[.42,.42,-.60],.065);
  k.box('Wheel mounting plate',[0,.21,-.31],.24,.07,.23,'gun');batch(T,a.g);batch(T,k.g);const w=wheel(T,c,'mt','beadlock');w.rotation.z=Math.PI/2;w.position.set(0,.35,-.30);k.g.add(w);k.g.position.y=.18;g.position.set(0,.95,-1.90);g.add(a.g,k.g);g.userData.setAngle=d=>{k.g.rotation.x=Math.min(65,Math.max(0,d))*Math.PI/180};
 }else{
  a.box('Bumper hinge base',[0,-.03,0],.14,.10,.14);a.rod('Fixed spindle',[0,0,0],[0,.29,0],.034,'gun');a.box('Latch receiver',[1.20,.12,0],.11,.18,.1);
  k.rod('Moving sleeve',[0,.06,0],[0,.25,0],.043,'steel');for(const [p,q,w] of [[[0,.07,0],[1.18,.07,0],.071],[[.07,.09,0],[.48,.46,0],.058],[[.48,.46,0],[1.12,.46,0],.06],[[1.12,.07,0],[1.12,.46,0],.06],[[.60,.07,0],[.60,.48,0],.08]])k.beam('Reinforced frame',p,q,w);
  k.box('Wheel plate',[.69,.38,-.09],.18,.18,.08,'gun');k.box('Locking latch',[1.18,.12,.03],.09,.10,.07,'gun');
  // Compact ladder sits on the moving frame beside the wheel.
  for(const x of [.10,.30])k.tube('Rear ladder rail',[[x,.08,-.06],[x,.38,-.09],[x,.72,-.04],[x,1.04,.01]],.018,'silver');
  for(const y of [.18,.37,.56,.75,.94])k.rod('Ladder rung',[.10,y,-.065],[.30,y,-.065],.015,'silver');
  batch(T,a.g);batch(T,k.g);const w=wheel(T,c,'at','forged');w.rotation.y=Math.PI/2;w.position.set(.69,.38,-.23);k.g.add(w);g.position.set(-.60,.87,c.tail-.14);g.add(a.g,k.g);g.userData.setAngle=d=>{k.g.rotation.y=Math.max(0,Math.min(100,d))*Math.PI/180}
 }return g
}
export function rack(T,c,type='normal'){if(!['normal','expedition','heavy'].includes(type))throw Error('Invalid rack');const ram=c===configurations.ram,k=kit(T,ram?'TRX rack '+type:'Pajero safari rack '+type,c),[r,f]=c.roofZ,y=c.roof+.08;
 if(ram&&type!=='normal'){
  const top=2.06,zr=-2.53,zf=-1.12;
  for(const s of S){for(const z of [zr+.10,zf-.07]){k.box('Bed rail foot',[s*.80,1.445,z],.18,.045,.17,'gun');k.beam('Angled chase upright',[s*.81,1.47,z],[s*.63,top,z+(z< -2?.10:-.06)],.075,.055)}k.beam('Bed rack side rail',[s*.63,top,zr],[s*.63,top,zf],.064,.055);k.beam('Side diagonal',[s*.80,1.48,zr+.15],[s*.63,top,zf-.10],.04,.045)}
  for(const z of seq(zr,zf,7))k.beam('Bed crossbar',[-.63,top,z],[.63,top,z],.05,.055);
  if(type==='expedition'){k.box('Folded expedition tent',[0,top+.16,-1.82],1.32,.26,1.27,'sand',k.g,.025);for(const x of S)k.box('Tent strap',[x*.42,top+.30,-1.82],.038,.012,1.22,'rubber');k.box('Awning',[.74,top+.03,-1.82],.14,.15,1.32,'olive');for(const s of S){k.box('Jerry can',[s*.70,1.75,-1.28],.18,.33,.24,'olive');k.box('Cap',[s*.70,1.94,-1.28],.05,.035,.05,'gun')}}
  else {k.box('Chase light bar',[0,top+.08,zf+.08],1.08,.095,.085);for(const x of seq(-.47,.47,22))k.box('LED optic',[x,top+.08,zf+.127],.035,.043,.012,'lamp');for(const s of S){k.box('Recovery board',[s*.71,1.77,-1.84],.06,.18,.80,'accent');for(const z of seq(-2.14,-1.54,10))k.box('Board cleat',[s*.75,1.77,z],.025,.11,.03,'accent')}}
 }else{
  const width=ram?.64:.62,h=type==='heavy'?.18:.10;
  for(const s of S){for(const z of [r+.15,(r+f)/2,f-.14]){k.box('Rail clamp',[s*.57,y-.045,z],.10,.085,.115,'gun')}k.beam('Long rail',[s*width,y,r],[s*width,y,f],.049,.05)}
  for(const z of seq(r,f,8))k.beam('Slat',[-width,y,z],[width,y,z],.042,.045);
  k.tube('Rounded basket perimeter',[[-width,y+h,r+.07],[-width,y+h,f-.07],[-width+.08,y+h,f],[width-.08,y+h,f],[width,y+h,f-.07],[width,y+h,r+.07],[width-.08,y+h,r],[-width+.08,y+h,r]],.019,'steel',k.g,true);for(const s of S)for(const z of [r+.15,(r+f)/2,f-.14])k.beam('Stanchion',[s*width,y,z],[s*width,y+h,z],.028);
  if(type==='expedition'){for(const s of S){k.box('Safari cargo trunk',[s*.30,y+.14,r+.39],.52,.23,.65,'olive',k.g,.02);k.box('Trunk lid',[s*.30,y+.27,r+.39],.54,.035,.67,'gun')}k.box('Canvas bag',[0,y+.13,f-.32],1.08,.23,.49,'sand',k.g,.045);for(const x of S)k.box('Bag strap',[x*.32,y+.25,f-.32],.035,.01,.48,'rubber');for(const s of S){k.box('Recovery board',[s*.69,y+.07,(r+f)/2],.052,.14,.76,'accent');for(const z of seq((r+f)/2-.30,(r+f)/2+.30,10))k.box('Board cleat',[s*.723,y+.07,z],.018,.09,.027,'accent')}}
  if(type==='heavy')for(const x of [-.42,-.14,.14,.42]){k.rod('Round roof rally light',[x,y+.16,f],[x,y+.16,f+.075],.077,'steel',k.g,28);k.rod('Rally lens',[x,y+.16,f+.075],[x,y+.16,f+.084],.064,'lamp',k.g,28)}
 }return batch(T,k.g)
}
export function sliders(T,c,type='tube'){if(!['tube','armour'].includes(type))throw Error('Invalid slider');const k=kit(T,'Rock slider '+type,c),L=c.sliderLength/2,y=c.sliderY,x=c.half+.035,ram=c===configurations.ram,z0=ram?.12:0;
 for(const s of S){for(const z of [-L*.72,0,L*.72])k.beam('Frame mount',[s*(c.half-.22),y-.03,z+z0],[s*x,y-.04,z+z0],.06);
 if(type==='tube'){k.rod('Inner tube',[s*x,y,-L+z0],[s*x,y,L+z0],.034);k.tube('Kickout rail',[[s*x,y,-L+z0],[s*(x+.14),y,-L+.12+z0],[s*(x+.115),y,L-.15+z0],[s*x,y,L+z0]],.029,ram?'steel':'silver');for(const z of [-L*.55,0,L*.55])k.beam('Gusset',[s*x,y,z+z0],[s*(x+.12),y,z+.08+z0],.025)}
 else{k.box('Box-section armour',[s*(x+.06),y,z0],.19,.065,L*2,'steel');for(const z of seq(-L+.12,L-.12,18))k.beam('Step rib',[s*x,y+.041,z+z0],[s*(x+.135),y+.041,z+z0],.012,.011,'gun');if(ram)for(const z of [-.40,.50])k.box('Amber rock light',[s*(x+.16),y,z],.012,.027,.29,'lamp')}}
 return batch(T,k.g)
}
export function snorkel(T,c){const ram=c===configurations.ram,k=kit(T,'Raised intake',c),s=ram?1:-1,pts=ram?[[.91,1.37,1.51],[1.02,1.43,1.39],[.99,1.57,1.19],[.88,1.78,.94],[.78,1.96,.69]]:[[.78,1.22,1.13],[.90,1.29,1.02],[.87,1.44,.77],[.79,1.64,.54],[.73,1.85,.36]];
 k.tube('Moulded intake tube',pts.map(([x,y,z])=>[s*x,y,z]),ram?.053:.043,'steel');const [x,y,z]=pts.at(-1);for(const [a,b,d] of pts.slice(2,4))k.box('Pillar bracket',[s*a,b,d],.11,.033,.06,'gun');k.box('Air ram cap',[s*x,y+.055,z+.03],.16,.14,.21,'steel',k.g,.02);k.box('Intake recess',[s*x,y+.055,z+.143],.12,.085,.013,'seal');for(const xx of seq(-.04,.04,5))for(const yy of seq(-.025,.025,3))k.box('Grille cell',[s*x+xx,y+.055+yy,z+.154],.009,.011,.006,'gun');return batch(T,k.g)
}
export function flares(T,c){const ram=c===configurations.ram,k=kit(T,'Wider arch kit',c),x=ram?1.03:.84,r=c.arch;
 for(const s of S)for(const z of c.axles){const v=[],ind=[],profile=[[x-.02,r+.035],[x+.03,r+.065],[x+.11,r+.038],[x+.13,r-.01],[x+.09,r-.045],[x-.015,r-.03]],N=profile.length,ts=seq(ram?.16:.31,Math.PI-(ram?.16:.31),43);
 for(const a of ts)for(const [xx,rr] of profile)v.push([s*xx,c.wheelY+rr*Math.sin(a),z+rr*Math.cos(a)]);
 for(let j=0;j<ts.length-1;j++)for(let i=0;i<N;i++){const a=j*N+i,b=j*N+(i+1)%N;ind.push(a,b,b+N,a,b+N,a+N)}k.surface('Rolled arch flare',v,ind,'steel');
 for(const t of seq(.38,Math.PI-.38,8)){const yy=c.wheelY+(r+.015)*Math.sin(t),zz=z+(r+.015)*Math.cos(t);k.rod('Recessed bolt',[s*(x+.118),yy,zz],[s*(x+.133),yy,zz],.008,'silver',k.g,8)}}return batch(T,k.g)
}
export function seals(T,c){const ram=c===configurations.ram,k=kit(T,'Aperture gap backing',c);for(const s of S){if(ram){k.rod('Roof edge gasket',[s*.705,1.885,-.88],[s*.705,1.895,.62],.014,'seal');for(const z of [-.91,-.13,1.19])k.box('Inboard door seam',[s*.83,1.12,z],.035,.48,.026,'seal');k.beam('Sill backing',[s*.82,.72,-.92],[s*.82,.72,1.16],.035,.033,'seal')}
 else{k.rod('Roof drip gasket',[s*.716,1.776,-1.98],[s*.711,1.776,.34],.012,'seal');for(const z of [-1.19,-.37,.665])k.box('Door seam backing',[s*.815,1.03,z],.025,.47,.025,'seal');k.beam('Lower sill backing',[s*.80,.77,-1.15],[s*.80,.77,.67],.028,.026,'seal')}}return batch(T,k.g)
}
export function wheel(T,c,type='mt',rim='beadlock'){const cfg={mt:[4,36,.025],at:[5,48,.015],ht:[5,66,.008]}[type],style={forged:[6,'silver'],beadlock:[8,'steel'],turbine:[12,'bronze']}[rim];if(!cfg||!style)throw Error('Invalid wheel option');const k=kit(T,'Wheel '+type+' '+rim,c),[rows,N,d]=cfg,[n,m]=style,R=.475,r=R-d;
 const lathe=(name,pts,mat)=>{const o=k.add(name,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),64),mat);o.rotation.z=-Math.PI/2;return o};
 lathe('Rubber carcass',[[.266,-.145],[.33,-.169],[.40,-.157],[r-.017,-.11],[r,-.055],[r,.055],[r-.017,.11],[.40,.157],[.33,.169],[.266,.145],[.266,-.145]],'rubber');
 const v=[],idx=[];for(let row=0;row<rows;row++)for(let i=0;i<N;i++){const a=(i+(row%2)*.5)*TAU/N,x=(row-(rows-1)/2)*(.25/rows),L=TAU*R/N*.82,W=.22/rows,sg=row<rows/2?1:-1,shoulder=row===0||row===rows-1,b=v.length;for(const [rr,f] of [[r-.012-(shoulder?.009:0),1],[R-.004-(shoulder?.006:0),1],[R-(shoulder?.004:0),.78]])for(const [u,t] of [[-.48,-.40],[-.1,-.5],[.48,-.27],[.46,.34],[.08,.5],[-.48,.28]]){const aa=a+(u*L+sg*t*W*.4)*f/R;v.push([x+t*W*f,rr*Math.sin(aa),rr*Math.cos(aa)])}for(let j=1;j<5;j++)idx.push(b,b+j+1,b+j,b+12,b+12+j,b+13+j);for(let l=0;l<2;l++)for(let j=0;j<6;j++){const a=b+l*6+j,z=b+l*6+(j+1)%6;idx.push(a,z,z+6,a,z+6,a+6)}}
 k.surface('Sculpted tread',v,idx,'lug');lathe('Rim barrel',[[.267,-.145],[.267,.149],[.252,.165],[.238,.151],[.232,-.13],[.267,-.145]],m);k.rod('Brake disc',[-.035,0,0],[-.012,0,0],.217,'gun',k.g,48);k.rod('Hub',[.035,0,0],[.16,0,0],.088,m,k.g,36);const face=new T.Group();face.rotation.y=Math.PI/2;k.g.add(face);
 for(let i=0;i<n;i++){const a=i*TAU/n,w=n===6?.037:.023;const pts=[[.075,-w*.7],[.17,-w],[.251,-w*.8],[.249,w*.65],[.16,w*.8],[.075,w*.7]].map(([r,t])=>[r*Math.cos(a)-t*Math.sin(a),r*Math.sin(a)+t*Math.cos(a)]);k.plate('Tapered spoke',pts,.045,m,[0,0,.126],[],.004,face)}
 for(let i=0;i<6;i++){const a=i*TAU/6;k.rod('Lug',[.16,.064*Math.sin(a),.064*Math.cos(a)],[.176,.064*Math.sin(a),.064*Math.cos(a)],.011,'silver',k.g,6)}
 if(rim==='beadlock')for(let i=0;i<24;i++){const a=i*TAU/24;k.rod('Bead bolt',[.166,.251*Math.sin(a),.251*Math.cos(a)],[.176,.251*Math.sin(a),.251*Math.cos(a)],.005,'silver',k.g,6)}batch(T,k.g);k.g.scale.setScalar(c.R/.475);return k.g}
export const defaults=Object.freeze({front:false,winch:false,rear:false,carrier:false,angle:0,rack:'none',slider:'none',snorkel:false,flares:false,seals:false,tyre:'stock',rim:'stock'});
export const expedition=Object.freeze({...defaults,front:true,winch:true,rear:true,carrier:true,rack:'expedition',slider:'armour',snorkel:true,flares:true,seals:true,tyre:'at',rim:'forged'});
export const desert=Object.freeze({...expedition,rack:'heavy',slider:'tube',tyre:'mt',rim:'beadlock'});
export function attachKit(T,vehicle,kind,initial={}){
 const c=configurations[kind],root=vehicle.root,stock=root.userData.safariTruckStock,pivots=vehicle.wheelAssemblies;
 if(!c||root.name!==c.name||!stock||!stock.car||pivots.length!==4)throw Error('Wrong or untagged vehicle');
 if(stock.car.getObjectByName('SafariTruckUpgradeKit'))throw Error('Already attached');
 const group=new T.Group();group.name='SafariTruckUpgradeKit';stock.car.add(group);
 const wheels=pivots.map(p=>{const g=new T.Group();g.name='SafariTruckWheel';g.scale.copy(stock.car.scale);g.rotation.y=p.position.x<0?Math.PI:0;p.add(g);return g});
 const original=pivots.map((p,i)=>p.children.filter(o=>o!==wheels[i]).map(o=>[o,o.visible]));
 const visibility=new Map(Object.values(stock).filter(o=>o?.isObject3D&&o!==stock.car&&o!==stock.roof).map(o=>[o,o.visible]));
 let state={...defaults},dead=false;const cache=new Map(),wheelCache=new Map();
 function show(key,make,parent=group){if(!cache.has(key)){const o=make();parent.add(o);cache.set(key,o)}return cache.get(key)}
 function update(delta={}){if(dead)throw Error('Disposed');const n={...state,...delta};for(const key of ['front','winch','rear','carrier','snorkel','flares','seals'])if(typeof n[key]!=='boolean')throw Error('Invalid '+key);if(!['none','normal','expedition','heavy'].includes(n.rack)||!['none','tube','armour'].includes(n.slider)||!['stock','mt','at','ht'].includes(n.tyre)||!['stock','forged','beadlock','turbine'].includes(n.rim)||!Number.isFinite(n.angle)||n.angle<0||n.angle>(kind==='ram'?65:100)||(n.tyre==='stock')!==(n.rim==='stock')||n.winch&&!n.front||n.carrier&&!n.rear)throw Error('Invalid options');
 const active=new Set();function use(key,fn,parent){const o=show(key,fn,parent);active.add(key);return o}
 if(n.front)use('front',()=>front(T,c));if(n.winch)use('winch',()=>winch(T,c));if(n.rear)use('rear',()=>rear(T,c));if(n.carrier)use('carrier',()=>carrier(T,c)).userData.setAngle(n.angle);
 if(n.rack!=='none')use('rack:'+n.rack,()=>rack(T,c,n.rack),group);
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
