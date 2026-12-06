// Reversible controller for the procedural Ridge X4 kit. Pass existing game Three.js namespace.
// Original root and four road-wheel pivots remain authoritative for driving physics.
import {createRidgeX4Bullbar,createRidgeX4Winch,createRidgeX4RearBumper,createRidgeX4SpareCarrier,createRidgeX4RoofRack,createRidgeX4RockSliders,createRidgeX4Snorkel,createRidgeX4FenderFlares,createRidgeX4Seals,createRidgeX4Tyre,createRidgeX4Rim} from './ridge-x4-geometry.js';
export const ridgeOptions=Object.freeze({front:Object.freeze(['stock','bullbar','upgrade']),rear:Object.freeze(['stock','armour']),rack:Object.freeze(['none','normal','expedition','heavy']),slider:Object.freeze(['none','tube','armour']),tyre:Object.freeze(['stock','mt','at','ht']),rim:Object.freeze(['stock','alloy','beadlock','multi'])});
export const ridgeStockState=Object.freeze({front:'stock',rear:'stock',carrier:false,carrierAngle:0,rack:'none',slider:'none',snorkel:false,flares:false,seals:false,tyre:'stock',rim:'stock'});
export const ridgeExpeditionState=Object.freeze({...ridgeStockState,front:'upgrade',rear:'armour',carrier:true,rack:'expedition',slider:'armour',snorkel:true,flares:true,seals:true,tyre:'mt',rim:'beadlock'});
function validate(next){for(const [key,options] of Object.entries(ridgeOptions))if(!options.includes(next[key]))throw Error('Invalid '+key);for(const key of ['carrier','snorkel','flares','seals'])if(typeof next[key]!=='boolean')throw Error(key+' must be boolean');if(!Number.isFinite(next.carrierAngle)||next.carrierAngle<0||next.carrierAngle>100)throw Error('Carrier angle must be 0–100 degrees');if(next.carrier&&next.rear!=='armour')throw Error('Carrier requires rear armour');if((next.tyre==='stock')!==(next.rim==='stock'))throw Error('Select both stock tyre and rim, or a replacement pair');return next;}
export function createRidgeX4Accessories(T,vehicle,options={}){
 const root=vehicle?.root,pivots=vehicle?.wheelAssemblies,stock=root?.userData?.ridgeStock;
 if(root?.name!=='Ridge X4'||!Array.isArray(pivots)||pivots.length!==4||!['front','rear','spare'].every(k=>stock?.[k]?.isObject3D))throw Error('Expected tagged Ridge X4 builder result with four wheel pivots');
 if(root.getObjectByName('RidgeX4_ModifiedParts'))throw Error('Upgrade controller already attached');
 let state=validate({...ridgeStockState,...options}),disposed=false;
 const group=new T.Group();group.name='RidgeX4_ModifiedParts';root.add(group);
 const saved=Object.fromEntries(Object.entries(stock).map(([k,o])=>[k,o.visible]));
 const original=pivots.map(p=>p.children.map(o=>[o,o.visible]));
 const wheelGroups=pivots.map((p,i)=>{const g=new T.Group();g.name='RidgeX4_ModifiedWheel';g.rotation.y=Math.sign(p.position.x|| (i<2?-1:1))*Math.PI/2;p.add(g);return g});
 const assets=new Map(),wheelAssets=new Map();
 function part(key,factory){if(!assets.has(key)){const o=factory();assets.set(key,o);group.add(o)}return assets.get(key)}
 function wheelPart(key,factory){if(!wheelAssets.has(key)){const first=factory();const instances=[first,...wheelGroups.slice(1).map(()=>first.clone(true))];instances.forEach((o,i)=>wheelGroups[i].add(o));wheelAssets.set(key,instances)}return wheelAssets.get(key)}
 function update(changes={}){
 if(disposed)throw Error('Controller disposed');const next=validate({...state,...changes});const show=new Set(),wshow=new Set();
 function enable(k,f){part(k,f);show.add(k)}
 if(next.front!=='stock')enable('bullbar',()=>createRidgeX4Bullbar(T));
 if(next.front==='upgrade')enable('winch',()=>createRidgeX4Winch(T));
 if(next.rear==='armour')enable('rear',()=>createRidgeX4RearBumper(T));
 if(next.carrier){enable('carrier',()=>createRidgeX4SpareCarrier(T));assets.get('carrier').userData.setOpenAngle(next.carrierAngle)}
 if(next.rack!=='none')enable('rack:'+next.rack,()=>createRidgeX4RoofRack(T,next.rack));
 if(next.slider!=='none')enable('slider:'+next.slider,()=>createRidgeX4RockSliders(T,next.slider));
 if(next.snorkel)enable('snorkel',()=>createRidgeX4Snorkel(T));
 if(next.flares)enable('flares',()=>createRidgeX4FenderFlares(T));
 if(next.seals)enable('seals',()=>createRidgeX4Seals(T));
 if(next.tyre!=='stock'){const a='tyre:'+next.tyre,b='rim:'+next.rim;wheelPart(a,()=>createRidgeX4Tyre(T,next.tyre));wheelPart(b,()=>createRidgeX4Rim(T,next.rim));wshow.add(a);wshow.add(b)}
 for(const [key,o] of assets)o.visible=show.has(key);for(const [key,os] of wheelAssets)for(const o of os)o.visible=wshow.has(key);
 stock.front.visible=saved.front&&next.front==='stock';stock.rear.visible=saved.rear&&next.rear==='stock';stock.spare.visible=saved.spare&&!next.carrier;
 for(const list of original)for(const [o,v] of list)o.visible=v&&next.tyre==='stock';
 state=next;return {...state};
 }
 function dispose(){if(disposed)return;disposed=true;const gs=new Set(),ms=new Set();for(const p of [group,...wheelGroups]){p.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)for(const m of [].concat(o.material))ms.add(m)});p.removeFromParent()}for(const g of gs)g.dispose();for(const m of ms)m.dispose();for(const [k,o] of Object.entries(stock))o.visible=saved[k];for(const list of original)for(const [o,v] of list)o.visible=v}
 try{update()}catch(e){dispose();throw e}
 return {root:group,wheelGroups,update,getState:()=>({...state}),restoreStock:()=>update(ridgeStockState),setCarrierAngle:angle=>update({carrierAngle:angle}),dispose};
}
