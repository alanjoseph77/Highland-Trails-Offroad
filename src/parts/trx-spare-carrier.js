/** Highland Trails swing-away spare carrier. Units: metres. X across, Y up,
 * +Z rearward. Origin: middle of rear bumper top. Game geometry, not fabrication data.
 * No external assets. Pass the game's THREE namespace; optional existing wheel has +X face.
 */
export function buildSpareCarrierData({lowDetail=false,includeBumper=true}={}){
 const items=[], hinge=[-.73,.0,.35];
 const materials={steel:[.17,.19,.20],edge:[.235,.255,.27],silver:[.65,.69,.72],black:[.075,.08,.085],rubber:[.10,.105,.11],tread:[.135,.14,.145],rim:[.15,.17,.19],red:[.68,.045,.035]};
 const vec=(a,b)=>a.map((v,i)=>b[i]-v), norm=a=>{let n=Math.hypot(...a)||1;return a.map(v=>v/n)}, cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function mesh(name,mat,group,p,idx){items.push({name,mat,group,p,idx});}
 // Convex chamfered rectangular cross section, in the plane normal to a beam.
 function beam(name,a,b,w,h,mat='steel',group='arm',ch=.006){
  const d=norm(vec(a,b)), ref=Math.abs(d[2])>.91?[0,1,0]:[0,0,1], u=norm(cross(ref,d)),v=cross(d,u),c=Math.min(ch,w/4,h/4),x=w/2,y=h/2;
  const poly=[[-x+c,-y],[x-c,-y],[x,-y+c],[x,y-c],[x-c,y],[-x+c,y],[-x,y-c],[-x,-y+c]],p=[],idx=[];
  for(const q of [a,b])for(const [s,t] of poly)p.push(...q.map((z,i)=>z+s*u[i]+t*v[i]));
  for(let j=0;j<8;j++){let k=(j+1)%8;idx.push(j,k,k+8,j,k+8,j+8);}for(let j=1;j<7;j++){idx.push(0,j+1,j,8,8+j,8+j+1);}mesh(name,mat,group,p,idx);
 }
 function box(name,x,y,z,w,h,d,mat='steel',group='arm',ch=.004){beam(name,[x-w/2,y,z],[x+w/2,y,z],h,d,mat,group,ch);}
 function cylinder(name,a,b,r1,r2=r1,mat='silver',group='arm',n=24){const d=norm(vec(a,b)),ref=Math.abs(d[2])>.91?[0,1,0]:[0,0,1],u=norm(cross(ref,d)),v=cross(d,u),p=[],idx=[];for(let j=0;j<2;j++)for(let i=0;i<n;i++){const t=i/n*Math.PI*2,q=j?b:a,r=j?r2:r1;p.push(...q.map((z,k)=>z+r*(Math.cos(t)*u[k]+Math.sin(t)*v[k])));}for(let i=0;i<n;i++){let j=(i+1)%n;idx.push(i,j,j+n,i,j+n,i+n);}for(let i=1;i<n-1;i++)idx.push(0,i+1,i,n,n+i,n+i+1);mesh(name,mat,group,p,idx);}
 const bolt=(name,x,y,z,group='arm')=>cylinder(name,[x,y,z],[x,y,z+.014],.014,.014,'silver',group,6);
 // Fixed hinge bracket and optional reference bumper; attach fixed group to chassis.
 if(includeBumper){box('Reference rear bumper',0,-.108,.16,1.88,.21,.32,'black','fixed',.032);box('Hitch receiver',0,-.27,.24,.16,.13,.25,'steel','fixed',.01);box('Receiver opening',0,-.27,.372,.085,.075,.012,'black','fixed');}
 box('Hinge mounting plate',-.73,.21,.28,.19,.49,.085,'edge','fixed',.012);
 box('Latch receiver plate',.76,.24,.28,.125,.32,.075,'edge','fixed');
 for(const x of [-.795,-.665])for(const y of [.025,.40])bolt('Hinge bracket bolt',x,y,.327,'fixed');
 for(const y of [.12,.36])bolt('Receiver bolt',.76,y,.323,'fixed');
 cylinder('Hinge pin',[hinge[0],-.015,hinge[2]],[hinge[0],.46,hinge[2]],.026,.026,'silver','fixed',24);
 for(const [lo,hi,g] of [[.02,.12,'fixed'],[.14,.27,'arm'],[.29,.39,'fixed'],[.405,.45,'arm']])cylinder('Hinge barrel',[hinge[0],lo,hinge[2]],[hinge[0],hi,hinge[2]],.048,.048,'steel',g,28);
 cylinder('Hinge cap',[hinge[0],.45,hinge[2]],[hinge[0],.48,hinge[2]],.038,.038,'silver','fixed',24);
 // Welded swing frame. Offset rail forward of wheel face so rim remains readable.
 box('Hinge upright',-.63,.23,.385,.105,.43,.105,'steel');
 beam('Lower carrier crossbar',[-.67,.095,.405],[.72,.095,.405],.105,.09);
 beam('Latch upright',[.72,.105,.405],[.72,.51,.405],.071,.08);
 beam('Upper crossbar',[-.11,.51,.405],[.72,.51,.405],.063,.075);
 beam('Diagonal brace',[-.48,.11,.405],[-.11,.51,.405],.068,.075);
 beam('Short hinge rail',[-.64,.29,.405],[-.32,.29,.405],.065,.075);
 beam('Wheel support post',[.13,.11,.392],[.13,.58,.392],.07,.07);
 box('Wheel mounting plate',.13,.58,.355,.19,.17,.035,'edge');
 cylinder('Hub spindle',[.13,.58,.18],[.13,.58,.385],.055,.055,'steel');
 for(const x of [-.66,.66])for(const y of [.095])bolt('Frame end bolt',x,y,.46);
 box('Latch base',.68,.34,.46,.12,.12,.035,'edge');
 beam('Latch handle',[.65,.36,.488],[.83,.36,.488],.039,.026,'silver');
 for(const x of [.645,.715])bolt('Latch fastener',x,.30,.483);
 // Default spare: the same 315/70R17 class as the previous tyre. Optional supplied wheel overrides it.
 const cx=.13,cy=.58,cz=.155,R=.4365,W=.1575,B=.2159,C=.4175,steps=lowDetail?64:96,rows=lowDetail?28:38;
 function lathe(name,profile,mat){const p=[],idx=[];for(const [r,z] of profile)for(let j=0;j<steps;j++){const a=j/steps*2*Math.PI;p.push(cx+r*Math.cos(a),cy+r*Math.sin(a),cz+z);}for(let i=0;i<profile.length-1;i++)for(let j=0;j<steps;j++){let a=i*steps+j,b=i*steps+(j+1)%steps;idx.push(a,b,b+steps,a,b+steps,a+steps);}mesh(name,mat,'wheel',p,idx);}
 const half=[[B*.98,W*.72],[B*1.02,W*.88],[.27,W*.98],[.32,W],[.37,W*.91],[.405,W*.71],[C,W*.43],[C,0]];
 lathe('Rounded rubber carcass',half.concat(half.slice(0,-1).reverse().map(([r,z])=>[r,-z]),[half[0]]),'rubber');
 function crown(u){let q=Math.abs(u);const s=half.slice().reverse();for(let i=0;i<s.length-1;i++){const [r,z]=s[i],[r2,z2]=s[i+1];if(q<=z2)return r+(r2-r)*(q-z)/(z2-z||1);}return .32;}
 const pitch=2*Math.PI*C/rows;
 const p=[],idx=[];
 function lug(poly,a,h){let n=poly.length,base=p.length/3,mu=poly.reduce((s,q)=>s+q[0],0)/n,mv=poly.reduce((s,q)=>s+q[1],0)/n;for(const [scale,d] of [[1,-.007],[1,h*.65],[.80,h]])for(const [x,y] of poly){let u=mu+(x-mu)*scale,v=mv+(y-mv)*scale,r=crown(u)+d,t=a+v/C;p.push(cx+r*Math.cos(t),cy+r*Math.sin(t),cz+u);}for(let k=0;k<2;k++)for(let i=0;i<n;i++){let j=(i+1)%n,o=base+k*n;idx.push(o+i,o+j,o+j+n,o+i,o+j+n,o+i+n);}for(let i=1;i<n-1;i++)idx.push(base,base+i+1,base+i,base+2*n,base+2*n+i,base+2*n+i+1);}
 for(let j=0;j<rows;j++)for(const s of [-1,1]){const a=j/rows*Math.PI*2,flip=j%2?1:-1;lug([[-.028,-.024],[-.005,-.028],[.028,-.020],[.031,.005],[.010,.029],[-.027,.021]].map(([u,v])=>[s*(.040+u),v+flip*u*.35]),a+(s===1?.48:0)*2*Math.PI/rows,.019);lug([[.48,-.33],[.72,-.44],[.92,-.20],[.95,.10],[.75,.40],[.48,.25]].map(([u,v])=>[s*u*W,v*pitch]),a+(s===1?.72:.22)*2*Math.PI/rows,.018);}
 mesh('Merged tread lugs','tread','wheel',p,idx);
 lathe('Rim barrel',[[B*.98,-.13],[B,.13],[B*.92,.145],[B*.84,.126],[B*.84,-.13],[B*.98,-.13]],'rim');
 lathe('Beadlock ring',[[.186,.142],[.213,.142],[.215,.153],[.209,.158],[.185,.158],[.186,.142]],'rim');
 cylinder('Center hub',[cx,cy,cz+.075],[cx,cy,cz+.151],.07,.056,'rim','wheel');
 for(let i=0;i<6;i++){let a=i*Math.PI/3;beam('Rim spoke',[cx+.054*Math.cos(a),cy+.054*Math.sin(a),cz+.105],[cx+.188*Math.cos(a+.07),cy+.188*Math.sin(a+.07),cz+.122],.045,.033,'rim','wheel',.008);cylinder('Lug nut',[cx+.045*Math.cos(a),cy+.045*Math.sin(a),cz+.147],[cx+.045*Math.cos(a),cy+.045*Math.sin(a),cz+.165],.009,.009,'silver','wheel',6);}
 for(let i=0;i<24;i++){let a=i*Math.PI/12,x=cx+.2*Math.cos(a),y=cy+.2*Math.sin(a);cylinder('Beadlock bolt',[x,y,cz+.155],[x,y,cz+.164],.006,.006,'silver','wheel',6);}
 return {items,materials,hinge,wheelCenter:[cx,cy,cz]};
}
export function createSpareCarrier(THREE,options={}){
 const data=buildSpareCarrierData(options),root=new THREE.Group(),fixed=new THREE.Group(),arm=new THREE.Group(),wheelGroup=new THREE.Group();root.name='HT_SpareCarrier';fixed.name='ChassisMount';arm.name='SwingAwayPivot';wheelGroup.name='SpareWheel';root.add(fixed,arm);arm.position.set(...data.hinge);arm.add(wheelGroup);
 const mats={};for(const [name,c] of Object.entries(data.materials))mats[name]=new THREE.MeshStandardMaterial({color:new THREE.Color(...c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)),metalness:['rubber','tread','black'].includes(name)?0:.67,roughness:['rubber','tread'].includes(name)?.92:.46,side:THREE.DoubleSide});
 for(const o of data.items){if(o.group==='wheel'&&options.wheel)continue;const g=new THREE.BufferGeometry();const offset=o.group==='fixed'?[0,0,0]:data.hinge;g.setAttribute('position',new THREE.Float32BufferAttribute(o.p.map((v,i)=>v-offset[i%3]),3));g.setIndex(o.idx);g.computeVertexNormals();const mesh=new THREE.Mesh(g,mats[o.mat]);mesh.name=o.name;mesh.castShadow=mesh.receiveShadow=true;(o.group==='fixed'?fixed:o.group==='wheel'?wheelGroup:arm).add(mesh);}
 if(options.wheel){const mount=new THREE.Group();mount.position.set(...data.wheelCenter.map((v,i)=>v-data.hinge[i]));mount.rotation.y=-Math.PI/2;mount.add(options.wheel);wheelGroup.add(mount);}
 let angle=0;const setOpenAngle=degrees=>{angle=Math.max(0,Math.min(105,Number(degrees)||0));arm.rotation.y=-angle*Math.PI/180;return angle;};
 root.userData={fixed,arm,wheelGroup,setOpenAngle,getOpenAngle:()=>angle,units:'metres',rearAxis:'+Z'};
 return root;
}
