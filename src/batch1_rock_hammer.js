import * as THREE from "../vendor/three.module.min.js";
export const kits={
 cragtitan:{color:"#66b5ff",powers:[
  ["TS_SLAM","Seismic Slam","wave",3.1],["TS_BOULDER","Boulder Toss","projectile",3.8],["TS_GRANITE","Granite Guard","shield",4.7],["TS_CHARGE","Titan Charge","launch",2.8]],
  combos:[["Bedrock Barrage",["TS_CHARGE","TS_UP","TS_SLAM"]],["Avalanche",["TS_BOULDER","TS_CHARGE","TS_CRUSH"]]],super:["Fault Line",["TS_FAULT1","TS_FAULT2","TS_FAULT3"]],passive:"Granite Guard hardens mineral skin and prevents stagger.",intro:"The ground belongs to me.",voice:["Seismic slam!","Boulder toss!","Granite guard!","Titan charge!"],finisher:"Fault line!"},
 vanguard_prime:{color:"#5dbdff",powers:[
  ["VP_THROW","Hammer Throw & Recall","projectile",3.0],["VP_SLAM","Kinetic Slam","launch",2.8],["VP_WAVE","Shockwave","wave",3.2],["VP_GUARD","Deflection Guard","shield",4.2]],
  combos:[["Vanguard Rush",["VP_RUSH","VP_UP","VP_SLAM"]],["Hammerstorm",["VP_THROW","VP_SPIN","VP_WAVE"]]],super:["Titan Impact",["VP_RUSH","VP_SKY","VP_CRATER"]],passive:"Deflection Guard counters incoming contact; thrown hammer returns automatically.",intro:"Stand your ground.",voice:["Hammer away!","Kinetic slam!","Shockwave!","Deflection guard!"],finisher:"Titan impact!"}
};
export function specs(p){return {
 TS_SLAM:p("HP","cast_burst",.76,.40,.64,18,{field:true,range:3.5,advance:2.0,leap:3.8,fx:"rock",knockdown:true,batchMove:"seismic"}),
 TS_BOULDER:p("HP","cast_wave",.88,.52,.69,16,{projectile:"boulder",projectileSpeed:8.8,range:6.5,fx:"rock",batchMove:"boulder"}),
 TS_GRANITE:p("LP","block",.38,.13,.28,0,{buff:"granite",buffTime:2.2,fx:"guard",batchMove:"granite"}),
 TS_CHARGE:p("HP","feral_lunge",.59,.18,.49,14,{advance:8.0,field:true,range:1.20,fx:"rock",launchVy:6.3,batchMove:"charge",armor:true}),
 TS_UP:p("UPPERCUT","uppercut",.38,.11,.28,10,{field:true,range:1.65,advance:2.4,airFollow:true,launchVy:7,fx:"rock",batchMove:"lift"}),
 TS_CRUSH:p("HP","cast_burst",.58,.24,.44,18,{field:true,range:2.7,knockdown:true,fx:"rock",batchMove:"seismic"}),
 TS_FAULT1:p("HP","cast_burst",.58,.28,.47,10,{field:true,range:5.9,fx:"rock",batchMove:"fault"}),
 TS_FAULT2:p("HP","cast_burst",.58,.26,.47,12,{field:true,range:5.9,fx:"rock",batchMove:"fault"}),
 TS_FAULT3:p("HP","cast_burst",.90,.49,.70,24,{field:true,range:7,fx:"rock",knockdown:true,finisher:true,batchMove:"fault"}),
 VP_THROW:p("HP","cast_wave",.70,.20,.46,14,{projectile:"hammer",projectileSpeed:13,range:7.5,fx:"hammer",batchMove:"throw"}),
 VP_SLAM:p("HP","cast_burst",.69,.35,.56,19,{field:true,range:2.8,advance:4.3,leap:4.3,airFollow:true,knockdown:true,fx:"hammer",batchMove:"slam"}),
 VP_WAVE:p("HP","cast_burst",.50,.22,.38,13,{field:true,range:4.2,fx:"shock",batchMove:"wave"}),
 VP_GUARD:p("LP","block",.37,.12,.29,0,{buff:"deflect",buffTime:1.25,fx:"guard",batchMove:"guard"}),
 VP_RUSH:p("HP","feral_lunge",.40,.12,.31,10,{field:true,range:1.5,advance:6.6,fx:"hammer",batchMove:"rush"}),
 VP_UP:p("UPPERCUT","uppercut",.38,.13,.27,11,{field:true,range:2.0,advance:3.7,launchVy:7.2,fx:"hammer",batchMove:"lift"}),
 VP_SPIN:p("HP","hook",.45,.14,.34,13,{field:true,range:2.0,advance:3,fx:"hammer",batchMove:"spin",multi:2}),
 VP_SKY:p("UPPERCUT","air_knee",.47,.18,.34,11,{field:true,range:3.8,advance:4.1,leap:7.0,airFollow:true,fx:"hammer",batchMove:"lift"}),
 VP_CRATER:p("HP","cast_burst",.87,.44,.68,26,{field:true,range:6,advance:4.0,airFollow:true,fx:"shock",knockdown:true,finisher:true,batchMove:"slam"})
};}
const V=()=>new THREE.Vector3();
const Q=()=>new THREE.Quaternion();
const mix=THREE.MathUtils.lerp;
const clamp=(x)=>THREE.MathUtils.clamp(x,0,1);
function mesh(geo,mat){return new THREE.Mesh(geo,mat);}
function mat(color,opacity=.8){return new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending});}
function world(f,name,e){return e._getBoneWorldPos(f,name,V());}
function pos(f,obj,x,y,z=0){obj.position.copy(f.rig.rootGroup.worldToLocal(new THREE.Vector3(x,y,z)));}
function remember(s,b){if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());}
function aim(f,bone,child,point,w,s){
 const b=f.rig.bones[bone],c=f.rig.bones[child];if(!b||!c||!b.parent)return;
 f.rig.rootGroup.updateMatrixWorld(true);
 const a=b.getWorldPosition(V()),old=c.getWorldPosition(V()).sub(a).normalize(),target=point.clone().sub(a).normalize();
 if(old.lengthSq()<.0001||target.lengthSq()<.0001)return;
 remember(s,b);const worldQ=b.getWorldQuaternion(Q()),delta=new THREE.Quaternion().setFromUnitVectors(old,target);
 const desired=b.parent.getWorldQuaternion(Q()).invert().multiply(delta.multiply(worldQ));
 b.quaternion.slerp(desired,w);b.updateWorldMatrix(true,true);
}
function handAim(f,e,s,side,target,w,elbow){
 const shoulder=world(f,side+"_UpperArm",e);
 const upper=elbow||shoulder.clone().lerp(target,.53).add(new THREE.Vector3(0,-.14,side==="R"?.13:-.13));
 aim(f,side+"_UpperArm",side+"_Forearm",upper,w,s);
 aim(f,side+"_Forearm",side+"_Hand",target,w,s);
}
function lean(f,s,amount){
 const b=f.rig.bones.Chest;if(!b||!b.parent)return;
 remember(s,b);const q=b.parent.getWorldQuaternion(Q()).invert().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),-f.facing*amount)).multiply(b.getWorldQuaternion(Q()));b.quaternion.slerp(q,.9);b.updateWorldMatrix(true,true);
}
function makeCracks(s){
 const g=new THREE.Group(),material=mat("#9ed9ff",.85);
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6;const points=[];let x=0,z=0;
  for(let k=0;k<5;k++){points.push(new THREE.Vector3(x,0,z));x+=Math.cos(a+.37*Math.sin(k*2+j))*.39;z+=Math.sin(a+.37*Math.sin(k*2+j))*.39;}
  const line=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),9,.016,4,false),material);g.add(line);
 }
 g.visible=false;s.group.add(g);s.cracks=g;
 const rockMat=new THREE.MeshStandardMaterial({color:"#406894",roughness:.94,flatShading:true,emissive:"#1e4d73",emissiveIntensity:.25});
 s.spikes=new THREE.Group();for(let i=0;i<9;i++){const m=mesh(new THREE.ConeGeometry(.20+(i%3)*.045,1.1+(i%4)*.22,5),rockMat);m.position.set((i-4)*.27,0,((i%3)-1)*.34);m.rotation.z=(i-4)*.10;m.scale.y=.001;s.spikes.add(m);}s.spikes.visible=false;s.group.add(s.spikes);
 s.boulder=mesh(new THREE.DodecahedronGeometry(.48,1),rockMat.clone());s.boulder.visible=false;s.group.add(s.boulder);
}
export function init(f,e){
 if(!kits[f.def.id])return;
 const s={group:new THREE.Group(),pose:new Map(),key:null,clock:0,crackLife:0,spikeLife:0,pulseLife:0,lastDust:0,hammerNodes:[],lastThrow:false};
 s.group.name="Batch1_rock_hammer_FX";f.rig.rootGroup.add(s.group);f.rockHammer=s;
 if(f.def.id==="cragtitan")makeCracks(s);
 else{
  f.rig.rootGroup.traverse(o=>{if(o.isMesh&&/^(Kinetic[ _]+hammer|Hammer[ _]+[|_])/i.test(o.name))s.hammerNodes.push(o);});
  s.hammerGlow=mesh(new THREE.SphereGeometry(.29,12,8),mat("#23a9ff",.27));s.hammerGlow.visible=false;s.group.add(s.hammerGlow);
  s.guardRing=mesh(new THREE.TorusGeometry(.68,.045,8,48),mat("#5cecff",.85));s.guardRing.visible=false;s.group.add(s.guardRing);
 }
}
export function restore(f){
 const s=f.rockHammer;if(!s)return;
 for(const [b,q] of s.pose)b.quaternion.copy(q);s.pose.clear();
}
function crack(f,e,s,x,spike=false){
 s.crackX=x;s.crackLife=.58;
 if(spike){s.spikeX=x;s.spikeLife=.56;}
 e._spawnParticles(new THREE.Vector3(x,.08,0),18,"#526e88",{dust:true,life:.45,speed:4.3,scale:1.15,dirX:f.facing});
 e._spawnShockwave(new THREE.Vector3(x,.09,0),"#82cfff",3.2,f.facing);
}
export function start(f,opp,e,spec,key){const s=f.rockHammer;if(!s)return;s.key=key;s.clock=0;s.activeFx=false;s.lastDust=0;}
export function update(f,opp,dt,e,spec){
 const s=f.rockHammer;if(!s)return;
 const active=f.actionState==="attack"&&spec?.batchMove;const k=active?spec.batchMove:null;const t=active?f.moveTimer:0;const dur=spec?.duration||.5;
 if(!active)s.activeFx=false;
 const pulse=active?clamp(Math.min(t/.07,(dur-t)/.09)):0;
 if(f.def.id==="cragtitan"){
  s.boulder.visible=k==="boulder"&&t>.08&&t<spec.activeStart;
  if(k==="boulder"){
   const lift=clamp(t/.31),throwing=clamp((t-spec.activeStart+.11)/.13);
   const x=f.x+f.facing*(.17+.45*throwing),y=f.y+mix(.82,2.26,lift)-throwing*.19;
   for(const side of ["R","L"])handAim(f,e,s,side,new THREE.Vector3(x,y-.21,side==="R"?.25:-.25),pulse*.94);
   pos(f,s.boulder,x,y,0);s.boulder.scale.setScalar(mix(.45,1,lift));s.boulder.rotation.z=t*.6;
   if(t>.08&&!s.liftDust){e._spawnParticles(new THREE.Vector3(f.x,.06,0),14,"#65758a",{dust:true,speed:3.2,life:.35});s.liftDust=true;}
  }else s.liftDust=false;
  if(k==="seismic"||k==="fault"){
   const wind=clamp(t/(spec.activeStart*.65));const slam=clamp((t-spec.activeStart*.65)/(spec.activeStart*.35));
   const x=f.x+f.facing*mix(.1,.74,slam),y=f.y+mix(1.95+wind*.30,.35,slam);
   lean(f,s,slam*.37*pulse);
   for(const side of ["R","L"])handAim(f,e,s,side,new THREE.Vector3(x,y,side==="R"?.26:-.26),pulse*.95);
   if(t>=spec.activeStart&&!s.activeFx){s.activeFx=true;crack(f,e,s,k==="fault"?opp.x:f.x+f.facing*.65,k==="fault");}
  }
  if(k==="charge"){
   lean(f,s,.22*pulse);const x=f.x+f.facing*.50,y=f.y+1.37;
   handAim(f,e,s,"R",new THREE.Vector3(x,y,.25),pulse*.85);
   if(t>=.12&&t<spec.activeEnd&&t-s.lastDust>.055){s.lastDust=t;e._spawnParticles(new THREE.Vector3(f.x-f.facing*.46,.07,0),5,"#7a8793",{dust:true,speed:3.6,life:.30,dirX:-f.facing});}
  }
  if(k==="lift"){handAim(f,e,s,"R",new THREE.Vector3(f.x+f.facing*.54,f.y+1.3+Math.sin(Math.PI*clamp(t/dur))*1.0,.22),pulse*.95);}
  if(f.buff==="granite"&&f.buffTimer>0){
   const a=.32+.25*Math.sin(f.buffTimer*7);
   for(const {m,color} of f.materialBase||[]){if(m.color&&color)m.color.copy(color).lerp(new THREE.Color("#bdddff"),a);if(m.emissive){m.emissive.set("#437ab8");m.emissiveIntensity=.28;}}
   if(Math.random()<dt*12)e._spawnParticles(world(f,"Chest",e),2,"#bbddff",{speed:1.7,life:.22,scale:.7});
  }
  if(s.crackLife>0){s.crackLife=Math.max(0,s.crackLife-dt);s.cracks.visible=s.crackLife>0;pos(f,s.cracks,s.crackX,.025,0);s.cracks.scale.setScalar(1+(1-s.crackLife/.58)*1.1);s.cracks.children[0].material.opacity=s.crackLife/.58*.86;}else s.cracks.visible=false;
  if(s.spikeLife>0){s.spikeLife=Math.max(0,s.spikeLife-dt);s.spikes.visible=s.spikeLife>0;pos(f,s.spikes,s.spikeX,0,0);const a=Math.sin(Math.PI*clamp(1-s.spikeLife/.56));for(const m of s.spikes.children){m.scale.y=Math.max(.001,a);m.position.y=m.geometry.parameters.height*a*.48;}}else s.spikes.visible=false;
 }else {
  const flying=!!f.hammerInFlight||(e.v3Projectiles||[]).some(q=>q.att===f&&q.spec?.projectile==="hammer");
  for(const m of s.hammerNodes)m.visible=!flying;
  if(s.lastThrow&&!flying){const h=world(f,"R_Hand",e);e._spawnParticles(h,12,"#90eaff",{speed:2.5,life:.25,scale:.8});e._spawnShockwave(h,"#79dcff",.9,f.facing);}
  s.lastThrow=flying;
  if(k==="slam"||k==="wave"){
   const wind=clamp(t/(spec.activeStart*.64)),drop=clamp((t-spec.activeStart*.64)/(spec.activeStart*.36));
   const y=f.y+mix(1.73+wind*.58,.44,drop),x=f.x+f.facing*mix(.05,.70,drop);
   handAim(f,e,s,"R",new THREE.Vector3(x,y,.19),pulse*.95);handAim(f,e,s,"L",new THREE.Vector3(x-.08*f.facing,y+.02,-.08),pulse*.88);
   lean(f,s,drop*.25*pulse);
   if(t>=spec.activeStart&&!s.activeFx){s.activeFx=true;const x0=k==="wave"?f.x:f.x+f.facing*.58;e._spawnShockwave(new THREE.Vector3(x0,.08,0),"#4dcaff",spec.finisher?5.1:3.5,f.facing);e._spawnParticles(new THREE.Vector3(x0,.08,0),18,"#74cfff",{speed:5.6,life:.36});}
  }else if(k==="throw"){handAim(f,e,s,"R",new THREE.Vector3(f.x+f.facing*.85,f.y+1.35,.2),pulse*.94);}
  else if(k==="rush"||k==="spin"||k==="lift"){
   const a=clamp(t/dur),y=f.y+(k==="lift"?1.12+Math.sin(a*Math.PI)*1.18:1.28+.48*Math.sin(a*Math.PI));
   handAim(f,e,s,"R",new THREE.Vector3(f.x+f.facing*(.25+.58*Math.sin(a*Math.PI)),y,.24+.25*Math.sin(a*2*Math.PI)),pulse*.95);
  }
  const glow=!!k&&!flying||f.buff==="deflect";s.hammerGlow.visible=glow;
  if(glow){const h=world(f,"R_Hand",e);pos(f,s.hammerGlow,h.x+.20*f.facing,h.y+.24,h.z);s.hammerGlow.material.opacity=.23+.20*Math.sin(t*23)**2;if(Math.random()<dt*20)e._spawnParticles(h,1,"#60d8ff",{speed:1.4,life:.18,scale:.65});}
  const guard=f.buff==="deflect"&&f.buffTimer>0;s.guardRing.visible=guard;
  if(guard){pos(f,s.guardRing,f.x+f.facing*.42,f.y+1.15,0);s.guardRing.rotation.y=Math.PI/2;s.guardRing.rotation.z+=dt*1.2;s.guardRing.material.opacity=.6+.18*Math.sin(f.buffTimer*9);handAim(f,e,s,"R",new THREE.Vector3(f.x+f.facing*.4,f.y+1.42,.20),.83);}
 }
 f.rig.rootGroup.updateMatrixWorld(true);
}
export function impact(att,def,spec,p,e){
 if(!kits[att.def.id]||!spec.batchMove)return;
 if(att.def.id==="cragtitan"){
  if(spec.batchMove==="boulder"){e._spawnParticles(p,25,"#506982",{speed:5.4,dust:true,life:.48,scale:1.6});e._spawnShockwave(p,"#87b5d5",2.2);}
  if(spec.batchMove==="fault"||spec.batchMove==="seismic"){const s=att.rockHammer;if(s)crack(att,e,s,def.x,spec.batchMove==="fault");}
 }else{e._spawnParticles(p,spec.finisher?25:14,"#89eaff",{speed:5.0,life:.34,scale:1.1});e._spawnShockwave(p,"#32bfff",spec.finisher?4.3:2.1,att.facing);}
}
