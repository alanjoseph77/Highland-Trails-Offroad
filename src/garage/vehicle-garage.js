import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildGarageScene } from './garage-scene.js';

/** Standalone browser/WebView garage. Requires a sized DOM container and Three.js 0.160.1. */
export function createVehicleGarage(container,options={}){
if(!container?.appendChild)throw TypeError('A DOM container is required');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x252a2b);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.setSize(Math.max(1,container.clientWidth),Math.max(1,container.clientHeight));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';container.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(51,Math.max(1,container.clientWidth)/Math.max(1,container.clientHeight),.1,110);const defaultPos=new THREE.Vector3(0,3.65,12.6), defaultTarget=new THREE.Vector3(.45,2.05,-2.3);camera.position.copy(defaultPos);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(defaultTarget);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=false;controls.minDistance=6;controls.maxDistance=16;controls.minPolarAngle=.65;controls.maxPolarAngle=1.51;controls.minAzimuthAngle=-.47;controls.maxAzimuthAngle=.47;controls.update();
const pmrem=new THREE.PMREMGenerator(renderer);const envRoom=new RoomEnvironment();const env=pmrem.fromScene(envRoom,.045);scene.environment=env.texture;envRoom.dispose();pmrem.dispose();
const {garage,platform,vehicleRoot,lamps,M,reflector}=buildGarageScene(THREE,{renderer,Reflector});scene.add(garage);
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
  high=quality!=='low';if(reflector)reflector.visible=high;renderer.shadowMap.enabled=high;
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
  reflector?.getRenderTarget().dispose();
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
