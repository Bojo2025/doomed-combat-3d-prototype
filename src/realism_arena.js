import * as THREE from '../vendor/three.module.min.js';
import {RGBELoader} from '../vendor/RGBELoader.js';
let mats=null, hdr=null;
export async function prepareRealism(engine){
 if(mats&&hdr){engine.scene.environment=hdr.texture;return;}
 const tl=new THREE.TextureLoader();
 const image=async(name,srgb=false)=>{const t=await tl.loadAsync('assets/realism/'+name+'.jpg?v=combat-v3-playtest5-20261228').catch(e=>{throw new Error('Arena texture '+name+' failed: '+(e.message||e.type||'asset error'));});if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,4);t.anisotropy=Math.min(8,engine.renderer.capabilities.getMaxAnisotropy());return t;};
 const [map,normalMap,roughnessMap,aoMap,metalColor,metalNormal,metalRough,metalMetallic,h]=await Promise.all([image('diff',true),image('nor_gl'),image('rough'),image('ao'),image('metal_color',true),image('metal_normal'),image('metal_rough'),image('metal_metallic'),new RGBELoader().loadAsync('assets/realism/hdr.hdr?v=combat-v3-playtest5-20261228')]);
 for(const t of [metalColor,metalNormal,metalRough,metalMetallic])t.repeat.set(1,1);
 h.mapping=THREE.EquirectangularReflectionMapping;
 const pm=new THREE.PMREMGenerator(engine.renderer);hdr=pm.fromEquirectangular(h);pm.dispose();h.dispose();
 mats={map,normalMap,roughnessMap,aoMap,metalColor,metalNormal,metalRough,metalMetallic};engine.scene.environment=hdr.texture;engine.scene.environmentIntensity=.72;
}
export function dressArena(engine,floor,curb,pillars,backdrop){
 if(!mats)return;
 floor.material.dispose();
 floor.material=new THREE.MeshStandardMaterial({map:mats.map,normalMap:mats.normalMap,roughnessMap:mats.roughnessMap,aoMap:mats.aoMap,color:0x8b939e,roughness:.91,metalness:.05,normalScale:new THREE.Vector2(.75,.75),aoMapIntensity:.85});
 floor.geometry.setAttribute('uv1',floor.geometry.getAttribute('uv').clone());
 // True three-dimensional industrial hall, in front of existing backdrop and lighting.
 backdrop.visible=false;
 const g=new THREE.Group();g.name='Realism | industrial battle hall';engine.stageGroup.add(g);
 const wallTex=mats.map.clone();wallTex.repeat.set(8,2);wallTex.needsUpdate=true;
 const wallNorm=mats.normalMap.clone();wallNorm.repeat.set(8,2);wallNorm.needsUpdate=true;
 const wall=new THREE.MeshStandardMaterial({map:wallTex,normalMap:wallNorm,color:0x84919a,roughness:.88,metalness:.08,normalScale:new THREE.Vector2(.55,.55)});
 const steel=new THREE.MeshStandardMaterial({map:mats.metalColor,normalMap:mats.metalNormal,roughnessMap:mats.metalRough,metalnessMap:mats.metalMetallic,color:0x687483,metalness:.72,roughness:.72,normalScale:new THREE.Vector2(.48,.48)});
 const brass=new THREE.MeshStandardMaterial({color:0x5c4734,metalness:.7,roughness:.48});
 const panel=new THREE.MeshStandardMaterial({color:0x26313d,metalness:.42,roughness:.82});
 const amber=new THREE.MeshStandardMaterial({color:0xffa356,emissive:0xff6f21,emissiveIntensity:2.3,roughness:.45});
 const cool=new THREE.MeshStandardMaterial({color:0x8ccaff,emissive:0x4e9bff,emissiveIntensity:2.2,roughness:.45});
 const batches=new Map();
 function box(w,h,d,x,y,z,m){if(!batches.has(m))batches.set(m,[]);batches.get(m).push([w,h,d,x,y,z]);}
 const batchGeo=new THREE.BoxGeometry(1,1,1);
 function finishBatches(){for(const [m,arr] of batches){const o=new THREE.InstancedMesh(batchGeo,m,arr.length);for(let i=0;i<arr.length;i++){const [w,h,d,x,y,z]=arr[i];o.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(w,h,d)));}o.receiveShadow=true;g.add(o);}}
 box(36,8,.6,0,4,-7.8,wall);box(36,.45,.4,0,1.05,-7.42,steel);box(36,.5,.6,0,6.6,-7.37,steel);
 for(let x=-15;x<=15;x+=5){
  box(.36,7,.75,x,3.5,-7.15,steel);box(.92,.34,.95,x,.22,-7.12,brass);
  box(3.7,2.7,.14,x+2.5,3.9,-7.39,panel);box(3.7,.08,.22,x+2.5,5.28,-7.26,cool);
  for(let a=0;a<5;a++)box(3.3,.09,.17,x+2.5,2.92+a*.32,-7.27,steel);
  box(.13,2.2,.20,x+.27,4.0,-6.96,amber);
 }
 for(let x=-15;x<16;x+=5){
 box(.45,7,.28,x+.60,3.5,-7.34,wall);
 box(3.8,.16,.36,x+2.5,5.65,-7.16,brass);
 box(.15,.48,.35,x+1.05,5.65,-7.12,steel);
 box(.15,.48,.35,x+3.95,5.65,-7.12,steel);
 box(3.8,.07,.14,x+2.5,1.55,-7.18,steel);
 box(3.8,.07,.14,x+2.5,1.75,-7.18,steel);
 }
 box(34,.15,.15,0,2.15,-6.78,brass);box(34,.08,.14,0,2.32,-6.78,steel);
 for(let x=-15;x<16;x+=1.4)box(.055,1.25,.055,x,1.55,-6.78,steel);
 box(34,.1,.16,0,.95,-6.78,steel);
 for(let x=-9;x<=9;x+=6){
  box(1.1,1.35,1.25,x,.675,-4.9,steel);box(1.24,.10,1.38,x,1.39,-4.9,brass);
  for(let j=-1;j<=1;j++)box(.20,.045,.04,x+j*.28,1.15,-4.26,amber);
 }
 // Stage keeps existing particles & environmental effects, but replaces bulky painted monoliths.
 finishBatches();pillars.visible=false;curb.material=steel;curb.scale.y=.65;
 engine.scene.fog.color.set(0x18202c);engine.scene.fog.density=.025;
 engine.renderer.toneMappingExposure=1.03;
 engine.hemiLight.color.set(0xd6e4ff);engine.hemiLight.groundColor.set(0x544436);engine.hemiLight.intensity=.62;
 engine.keyLight.color.set(0xffe4cb);engine.keyLight.intensity=2.4;
 engine.rimLight.color.set(0x75bfff);engine.rimLight.intensity=2.2;
 engine.fillLight.intensity=.85;
 engine.keyLight.shadow.mapSize.set(1024,1024);engine.renderer.setPixelRatio(1.0);engine.resize();
 engine.keyLight.shadow.normalBias=.012;
}
