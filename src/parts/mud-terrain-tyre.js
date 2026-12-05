/** Highland Trails — procedural mud-terrain wheel. Three.js r160 compatible.
 * Units: metres. Root origin: hub center. Axle: local X. Positive X = outer face.
 * Uses an injected THREE namespace so it shares the existing game renderer.
 */
const MT_LABELS=new Map(); // shared sidewall lettering textures (one per label + size)
export function createMudTerrainWheel(THREE, options = {}) {
 const diameter=options.diameter??0.873, width=options.width??0.315, rimDiameter=options.rimDiameter??0.4318;
 if(![diameter,width,rimDiameter].every(Number.isFinite)||diameter<=rimDiameter||width<=0||rimDiameter<=0)throw new RangeError('Invalid tyre dimensions');
 const R=diameter/2,W=width/2,B=rimDiameter/2,depth=Math.min(R*.046,W*.13),C=R-depth;
 const segments=options.lowDetail?64:112, rows=options.lowDetail?30:38;
 const root=new THREE.Group();root.name='Highland_MudTerrain_Wheel';
 const axis=new THREE.Group();axis.rotation.z=-Math.PI/2;root.add(axis);
 const rubber=new THREE.MeshStandardMaterial({color:0x222326,roughness:.91,metalness:0});
 const treadMat=new THREE.MeshStandardMaterial({color:0x292a2c,roughness:.88,metalness:0});
 const dark=new THREE.MeshStandardMaterial({color:0x17191b,metalness:.72,roughness:.33});
 const gunmetal=new THREE.MeshStandardMaterial({color:0x373b40,metalness:.78,roughness:.33});
 const silver=new THREE.MeshStandardMaterial({color:0xb4b8ba,metalness:.85,roughness:.28});
 const labelMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:THREE.DoubleSide});
 const tyre=new THREE.Group(),rim=new THREE.Group();tyre.name='Rubber_and_Tread';rim.name='Removable_Rim';axis.add(tyre,rim);
 const add=(parent,g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const lathe=(parent,points,m)=>add(parent,new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),segments),m);
 // Rounded shoulder, bulging sidewall and a real open bead (not a solid torus).
 const radial=[[B*.985,W*.74],[B*1.02,W*.87],[B+(C-B)*.16,W*.965],[B+(C-B)*.38,W],[B+(C-B)*.64,W*.96],[B+(C-B)*.83,W*.84],[C*.988,W*.68],[C,W*.47]];
 const profile=radial.map(([r,y])=>[r,-y]).concat([[C,0]],radial.slice().reverse(),[[B*.985,-W*.74]]);
 lathe(tyre,profile,rubber);
 // Crown radius follows the axial position; shoulder lugs wrap down the sidewall.
 const crown=u=>{const y=Math.abs(u);const outer=radial.slice(3).reverse();if(y<=outer[0][1])return C;for(let i=0;i<outer.length-1;i++){const [r0,y0]=outer[i],[r1,y1]=outer[i+1];if(y<=y1)return r0+(r1-r0)*(y-y0)/(y1-y0);}return outer.at(-1)[0];};
 const pos=[];
 function vertex(u,v,h,a){const r=crown(u)+h,t=a+v/C;return [r*Math.cos(t),u,r*Math.sin(t)];}
 function tri(a,b,c){pos.push(...a,...b,...c);}
 function lug(poly,a,height){
  // Beveled polygon extrusion mapped onto the cylinder; the base penetrates the carcass.
  let u=0,v=0;for(const p of poly){u+=p[0];v+=p[1];}u/=poly.length;v/=poly.length;
  let points=poly.map(([x,y])=>[x,y]);
  let area=0;for(let i=0;i<points.length;i++){const j=(i+1)%points.length;area+=points[i][0]*points[j][1]-points[j][0]*points[i][1];}if(area<0)points.reverse();
  const rings=[points.map(([x,y])=>vertex(x,y,-depth*.34,a)),points.map(([x,y])=>vertex(x,y,height*.67,a)),points.map(([x,y])=>vertex(u+(x-u)*.82,v+(y-v)*.82,height,a))];
  for(let k=0;k<2;k++)for(let i=0;i<points.length;i++){const j=(i+1)%points.length;tri(rings[k][i],rings[k][j],rings[k+1][j]);tri(rings[k][i],rings[k+1][j],rings[k+1][i]);}
  const faces=THREE.ShapeUtils.triangulateShape(points.map(p=>new THREE.Vector2(...p)),[]);
  for(const [i,j,k] of faces){const [x,y]=points[i],[a,b]=points[j],[c,d]=points[k];const forward=(a-x)*(d-y)-(b-y)*(c-x)>0;const q=forward?j:k,r=forward?k:j;tri(rings[2][i],rings[2][q],rings[2][r]);tri(rings[0][r],rings[0][q],rings[0][i]);}
 }
 const pitch=2*Math.PI*C/rows;
 for(let i=0;i<rows;i++){
  const a=i*2*Math.PI/rows;
  for(const s of [-1,1]){
   const c=s*W*.255, u=W*.205, v=pitch*.39, flip=i%2?1:-1;
   const center=[[-u,-v*.62],[-u*.20,-v],[u*.90,-v*.70],[u,v*.12],[u*.34,v*.94],[-u*.68,v*.75]];
   lug(center.map(([x,y])=>[c+s*x,y+s*flip*x*.34]),a+(s===1?.46:0)*2*Math.PI/rows,depth);
   const sh=[ [.48,-.34],[.69,-.45],[.88,-.27],[.94,.02],[.87,.35],[.69,.43],[.48,.22] ];
   lug(sh.map(([x,y])=>[s*x*W,y*pitch]),a+(s===1?.72:.22)*2*Math.PI/rows,depth*.91);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.computeBoundingSphere();add(tyre,g,treadMat).name='Merged_Beveled_Tread';
 // Molded sidewall ribs and lettering decals on a conforming annular surface.
 const torus=(parent,r,t,y,m,n=segments)=>{const o=add(parent,new THREE.TorusGeometry(r,t,6,n),m,0,y,0);o.rotation.x=Math.PI/2;return o;};
 const sideY=r=>{for(let i=0;i<radial.length-1;i++){const [a,b]=radial[i],[c,d]=radial[i+1];if(r>=a&&r<=c)return b+(d-b)*(r-a)/(c-a);}return W*.75;};
 for(const s of [-1,1])for(const q of [.10,.14,.18,.76,.79]){const r=B+(C-B)*q;torus(tyre,r,R*.002,s*(sideY(r)+R*.0005),rubber);}
 function sideLettering(){const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const ctx=canvas.getContext('2d');const LS=options.lowDetail?.5:1;if(LS<1){canvas.width=canvas.height=512;ctx.scale(.5,.5)}ctx.clearRect(0,0,1024,1024);
  function arc(str,angle,r,reverse,size){ctx.font='900 '+size+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';const ws=[...str].map(ch=>ctx.measureText(ch).width+2);let theta=angle-ws.reduce((a,b)=>a+b,0)/(2*r);[...str].forEach((ch,i)=>{theta+=ws[i]/(2*r);const t=reverse?Math.PI-theta:theta;ctx.save();ctx.translate(512+Math.cos(t)*r,512+Math.sin(t)*r);ctx.rotate(t+(reverse?-Math.PI/2:Math.PI/2));ctx.fillStyle='#a3a4a5';ctx.strokeStyle='#191919';ctx.lineWidth=1.8;ctx.strokeText(ch,0,0);ctx.fillText(ch,0,0);ctx.restore();theta+=ws[i]/(2*r);});}
  // Text sits halfway between the bead and shoulder, aligned with the wheel circumference.
  const textR=(B+(C-B)*.52)/R*512;arc('MUD-TERRAIN M/T',-Math.PI/2,textR,false,46);arc(options.label??'LT315/70R17',Math.PI/2,textR,true,42);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
 if(options.lettering!==false&&typeof document!=='undefined'){
  const lk=(options.label??'LT315/70R17')+'|'+(options.lowDetail?512:1024);if(!MT_LABELS.has(lk))MT_LABELS.set(lk,sideLettering());labelMat.map=MT_LABELS.get(lk);
  for(const s of [1,-1]){const p=[],uv=[],idx=[],rings=12,steps=segments;for(let j=0;j<=rings;j++){const r=B+(C-B)*(.20+.53*j/rings);for(let i=0;i<=steps;i++){const a=i/steps*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;p.push(x,s*(sideY(r)+R*.0025),z);uv.push(.5-s*z/(2*R),.5-x/(2*R));}}for(let j=0;j<rings;j++)for(let i=0;i<steps;i++){let a=j*(steps+1)+i,b=a+steps+1;idx.push(a,b,a+1,b,b+1,a+1);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();const o=add(tyre,geo,labelMat);o.castShadow=false;}
 }
 // Deep-dish rim: open barrel, stepped outer lip, six beveled spokes, center cap.
 const rimY=W*.87, lip=B*.987;
 lathe(rim,[[lip*.94,-rimY],[lip,-rimY],[lip,rimY],[lip*.95,rimY],[lip*.88,rimY*.88],[lip*.88,-rimY*.82],[lip*.94,-rimY]],dark);
 for(const s of [-1,1]){torus(rim,lip*.94,B*.026,s*rimY,gunmetal);torus(rim,lip*.83,B*.018,s*(rimY+.002),dark);}
 const faceY=rimY*.71,hub=B*.29;
 function cylinder(parent,r1,r2,h,y,m,n=48){return add(parent,new THREE.CylinderGeometry(r1,r2,h,n),m,0,y,0);}
 cylinder(rim,hub,hub*1.12,B*.25,faceY-B*.055,dark);
 cylinder(rim,hub*.77,hub*.77,B*.12,faceY+B*.10,gunmetal);
 cylinder(rim,hub*.61,hub*.61,B*.035,faceY+B*.177,dark);
 const shape=new THREE.Shape();[ [hub*.69,-B*.13],[B*.57,-B*.095],[B*.85,-B*.16],[B*.91,-B*.12],[B*.91,B*.115],[B*.82,B*.155],[B*.54,B*.075],[hub*.69,B*.13] ].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 const spokeGeo=new THREE.ExtrudeGeometry(shape,{depth:B*.105,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:B*.016,bevelThickness:B*.012,curveSegments:1});spokeGeo.rotateX(-Math.PI/2);
 for(let i=0;i<6;i++){const o=add(rim,spokeGeo,dark,0,faceY-B*.08,0);o.rotation.y=i*Math.PI/3;}
 const boltGeo=new THREE.CylinderGeometry(B*.034,B*.034,B*.034,6),bolts=new THREE.InstancedMesh(boltGeo,silver,24);const dummy=new THREE.Object3D();for(let i=0;i<24;i++){const a=i*Math.PI/12;dummy.position.set(Math.cos(a)*lip*.89,rimY+B*.017,Math.sin(a)*lip*.89);dummy.updateMatrix();bolts.setMatrixAt(i,dummy.matrix);}bolts.castShadow=true;rim.add(bolts);
 const lugGeo=new THREE.CylinderGeometry(B*.052,B*.052,B*.085,6),nuts=new THREE.InstancedMesh(lugGeo,silver,6);for(let i=0;i<6;i++){const a=i*Math.PI/3;dummy.position.set(Math.cos(a)*hub*.88,faceY+B*.17,Math.sin(a)*hub*.88);dummy.updateMatrix();nuts.setMatrixAt(i,dummy.matrix);}rim.add(nuts);
 root.userData={diameter,width,rimDiameter,axle:'X',treadBlocks:rows*4,tyre,rim};
 return root;
}
