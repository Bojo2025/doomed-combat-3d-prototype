import * as THREE from "../vendor/three.module.min.js";
export const kits={
 skywarden:{color:"#66e8ff",powers:[
 ["SK_FLIGHT","Jet Flight","flight",5.0],["SK_DIVE","Mach Dive","flight",2.8],
 ["SK_GUARD","Wing Shield","shield",4.0],["SK_DISC","Sonic Disc","projectile",2.5]],
 combos:[["Aerial Rush",["SK_RISE","SK_DIVE","SK_DISC","SK_BLITZ"]],["Twin Wing Blitz",["SK_SWEEP","SK_BLITZ","SK_DIVE"]]],
 super:["Stratosphere Strike",["SK_RISE","SK_SWEEP","SK_SKYFALL"]],passive:"Mechanical wings deploy in aerial combat and close in front when guarding.",
 intro:"The sky is my arena.",voice:["Jet flight!","Mach dive!","Wing shield!","Sonic disc!"],finisher:"Stratosphere strike!"},
 volt_king:{color:"#76c8ff",powers:[
 ["VK_CLEAVE","Storm Cleave","claw",2.5],["VK_BOLT","Lightning Bolt","projectile",2.8],
 ["VK_CLAP","Thunderclap","wave",3.4],["VK_FLIGHT","Storm Flight","flight",5.2]],
 combos:[["Tempest Rush",["VK_CLEAVE","VK_BOLT","VK_SURGE","VK_CLAP"]],["Thunder Reaver",["VK_SURGE","VK_CLEAVE","VK_CRASH"]]],
 super:["Crown of the Storm",["VK_SURGE","VK_CLEAVE","VK_CROWN"]],passive:"Storm flight enhances aerial mobility; axe strikes discharge lightning.",
 intro:"The storm obeys me.",voice:["Storm cleave!","Lightning bolt!","Thunderclap!","Storm flight!"],finisher:"Crown of the storm!"}
};
export function specs(p){
 const sk={airFollow:true,fx:"sonic"};
 return {
 SK_FLIGHT:p("LP","air_knee",.49,.10,.29,0,{buff:"jetflight",buffTime:3.4,fx:"jet",leap:5.5}),
 SK_DIVE:p("AIR_KICK","air_kick",.53,.20,.43,17,{...sk,field:true,range:3.35,advance:9.0,leap:4.9,launchVy:6.4,knockdown:true}),
 SK_GUARD:p("LP","block",.37,.07,.24,0,{buff:"wingshield",buffTime:1.65,fx:"sonic"}),
 SK_DISC:p("HP","cast_wave",.38,.085,.25,12,{projectile:"disc",projectileSpeed:17,range:6.6,fx:"sonic"}),
 SK_RISE:p("UPPERCUT","air_knee",.38,.10,.26,9,{...sk,field:true,range:3.1,advance:5.7,leap:6.4,launchVy:6.5,fx:"jet"}),
 SK_SWEEP:p("HP","hook",.30,.09,.23,10,{...sk,field:true,range:3.1,advance:5.1,launchVy:3.6}),
 SK_BLITZ:p("HP","mech_burst",.40,.09,.33,13,{...sk,field:true,range:3.25,advance:6.3,multi:2}),
 SK_SKYFALL:p("AIR_KICK","air_kick",.78,.38,.64,25,{...sk,field:true,range:5.6,advance:12,leap:7.2,launchVy:7.8,knockdown:true,finisher:true}),
 VK_CLEAVE:p("HP","hook",.42,.13,.31,16,{field:true,range:2.8,advance:4.7,fx:"axe"}),
 VK_BOLT:p("HP","cast_wave",.37,.10,.25,13,{projectile:"lightning",projectileSpeed:21,range:6.5,fx:"lightning"}),
 VK_CLAP:p("HP","cast_burst",.52,.19,.36,17,{field:true,range:3.8,knockdown:true,fx:"storm"}),
 VK_FLIGHT:p("LP","air_knee",.49,.09,.31,0,{buff:"stormflight",buffTime:3.1,leap:5.5,fx:"storm"}),
 VK_SURGE:p("UPPERCUT","air_knee",.38,.10,.25,10,{field:true,range:3.1,advance:5.2,leap:5.6,airFollow:true,launchVy:6.0,fx:"lightning"}),
 VK_CRASH:p("AIR_KICK","heavy_punch",.49,.17,.37,19,{field:true,range:3.4,advance:7.3,airFollow:true,leap:4.6,knockdown:true,fx:"axe"}),
 VK_CROWN:p("HP","cast_burst",.76,.32,.64,26,{field:true,range:7.4,knockdown:true,finisher:true,fx:"storm"})
 };
}
const clamp=THREE.MathUtils.clamp, mix=THREE.MathUtils.lerp, V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const CYAN=0x77efff,GOLD=0xffdc60,WHITE=0xf4ffff,BLUE=0x458dff;
function basic(color,opacity=.87){return new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});}
function item(s,name,geometry,color,opacity){const m=new THREE.Mesh(geometry,basic(color,opacity));m.name=name;m.visible=false;m.frustumCulled=false;s.add(m);return m;}
function local(owner,v){return owner.worldToLocal(v.clone());}
function segment(owner,mesh,a,b,width){const x=local(owner,a),y=local(owner,b),d=y.clone().sub(x);mesh.position.copy(x).addScaledVector(d,.5);mesh.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());mesh.scale.set(width,Math.max(.001,d.length()),width);mesh.visible=true;}
function at(owner,mesh,world){mesh.position.copy(local(owner,world));mesh.visible=true;}
function wp(engine,f,bone){return engine._getBoneWorldPos(f,bone,V());}
function hide(s){for(const m of s.fx)m.visible=false;}
function pulse(time,start,end){return Math.sin(Math.PI*clamp((time-start)/(end-start),0,1));}
function addMorph(obj,name,fn){
 const g=obj.geometry.clone(),p=g.attributes.position,a=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const d=fn(p.getX(i),p.getY(i),p.getZ(i),g,i);a[i*3]=d[0];a[i*3+1]=d[1];a[i*3+2]=d[2];}
 const attr=new THREE.Float32BufferAttribute(a,3);attr.name=name;
 g.morphAttributes.position=[...(g.morphAttributes.position||[]),attr];g.morphTargetsRelative=true;
 for(const type of Object.keys(g.morphAttributes)){if(type==="position")continue;const arr=g.morphAttributes[type];if(arr.length<g.morphAttributes.position.length){const q=new THREE.Float32BufferAttribute(new Float32Array(p.count*3),3);q.name=name;arr.push(q);}}
 obj.geometry=g;const old=obj.morphTargetInfluences?.slice()||[];obj.updateMorphTargets();old.forEach((v,i)=>obj.morphTargetInfluences[i]=v);
 return obj.morphTargetInfluences.length-1;
}
export function init(f,engine){
 if(!kits[f.def.id]||f.wingStorm)return;
 const root=f.rig.rootGroup,owner=new THREE.Group();owner.name="Batch1_WingStorm_FX";root.add(owner);
 const s=f.wingStorm={owner,fx:[],wing:[],cape:[],axe:[],elapsed:0,fold:1,shield:0,jetTick:0,key:"",impactClock:0,impactWorld:V(),impactKey:""};
 const add=(name,g,c,o)=>{const m=item(owner,name,g,c,o);s.fx.push(m);return m;};
 const lineGeo=new THREE.CylinderGeometry(1,1,1,7,1);
 s.bolts=Array.from({length:18},(_,i)=>add("Storm_Arc_"+i,lineGeo,i%3===0?GOLD:CYAN,.80));
 s.core=Array.from({length:6},(_,i)=>add("Storm_Core_"+i,lineGeo,WHITE,.92));
 s.rings=Array.from({length:3},(_,i)=>add("Energy_Ring_"+i,new THREE.TorusGeometry(1,.032,8,40),i===1?WHITE:CYAN,.68));
 s.flames=Array.from({length:4},(_,i)=>add("Jet_Exhaust_"+i,new THREE.ConeGeometry(1,1,9,1,true),i%2?CYAN:WHITE,.72));
 s.cone=add("Supersonic_Cone",new THREE.ConeGeometry(1,1,14,1,true),CYAN,.29);
 s.shieldMesh=add("Wing_Guard_Energy",new THREE.SphereGeometry(1,20,12,0,Math.PI),CYAN,.2);
 s.shieldMesh.visible=false; // V7 pooled Fresnel dome replaces the debug mesh.
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry||o.parent===owner)return;
  const name=o.name+" "+(o.parent?.name||"");
  if(f.def.id==="skywarden"&&o.morphTargetDictionary?.Fold!==undefined){
   const index=o.morphTargetDictionary.Fold;
   const shield=addMorph(o,"FrontGuard",(x,y,z,g,i)=>{
    const d=g.morphAttributes.position[index],fx=x+d.getX(i),fy=y+d.getY(i);
    const sign=x<0?-1:1;
    return [-fx*.62, (0.50-fy)*.23, .32+ .12*Math.min(1,Math.abs(x))];
   });s.wing.push({mesh:o,index,shield});
  }
  if(f.def.id==="volt_king"&&/flowingstormcape|flowing.storm.cape/i.test(name)){
   const index=addMorph(o,"StormBillow",(x,y,z)=>[.028*Math.sin(y*4)*(1-y)*.5,0,-.11*(1-y)*.5+Math.sin(y*8+x*3)*.033]);
   const fold=addMorph(o,"GroundFold",(x,y,z)=>[0,.13*(1-y)*.5,-z*.55*(1-y)*.5]);
   // Only the cape material is clipped, and only below the actual arena floor.
   // World-space clipping is independent of the skinned body's knockdown orientation.
   const original=o.material;const clip=m=>{const mat=m.clone();mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying float vCapeWorldY;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvCapeWorldY=(modelMatrix*vec4(transformed,1.0)).y;');
      shader.fragmentShader='varying float vCapeWorldY;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vCapeWorldY < 0.025) discard;');
    };mat.customProgramCacheKey=()=> 'v7-cape-floor';return mat;};
   o.material=Array.isArray(original)?original.map(clip):clip(original);
   s.cape.push({mesh:o,index,fold,groundBlend:0});
  }
  if(f.def.id==="volt_king"&&/axe|reactor/i.test(name)){
   for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.emissive)s.axe.push({m,e:m.emissive.clone(),i:m.emissiveIntensity});
  }
 });
 if(f.def.id==="skywarden")for(const w of s.wing)w.mesh.morphTargetInfluences[w.index]=1;
}
export function start(f,opp,engine,spec,key){
 if(!kits[f.def.id])return;
 init(f,engine);const s=f.wingStorm;s.key=key;s.elapsed=0;s.jetTick=0;s.impactClock=0;
 if(key==="SK_SKYFALL"){f.grounded=false;f.y=Math.max(.08,f.y);f.vy=Math.max(5.7,f.vy);f.lungeLaunched=true;}
}
export function restore(f){const s=f.wingStorm;if(!s?.pose)return;for(const [bone,q] of s.pose)bone.quaternion.copy(q);s.pose=null;}
function pose(f,entries){const s=f.wingStorm;s.pose=[];for(const [name,x,y,z] of entries){const b=f.rig.bones[name];if(!b)continue;s.pose.push([b,b.quaternion.clone()]);b.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z)));}f.rig.rootGroup.updateMatrixWorld(true);}
function arc(s,a,b,index,count,time,color=CYAN,bend=.13){
 const dir=b.clone().sub(a),side=V(-dir.y,dir.x,.23).normalize();let prev=a;
 for(let i=1;i<=count;i++){const q=a.clone().lerp(b,i/count);if(i<count){q.addScaledVector(side,Math.sin(i*2.8+time*42)*bend);q.z+=Math.cos(i*4.7+time*31)*bend*.38;}
 const mesh=s.bolts[index+i-1];if(mesh){mesh.material.color.setHex(color);segment(s.owner,mesh,prev,q,.021);if(index===0&&s.core[i-1])segment(s.owner,s.core[i-1],prev,q,.009);}prev=q;}
}
function rings(s,world,scale,phase,ground=false){for(let i=0;i<3;i++){const m=s.rings[i];at(s.owner,m,world);m.rotation.set(ground?Math.PI/2:0,0,0);const r=Math.max(.08,scale*(.55+(phase+i*.23)%1));m.scale.setScalar(r);m.material.opacity=.60*(1-(phase+i*.17)%1);}}
function jets(s,f,engine,boost,dt){
 const chest=wp(engine,f,"Chest");
 for(let i=0;i<4;i++){
  const side=i%2?1:-1;const start=chest.clone().add(V(side*(.20+Math.floor(i/2)*.28),-.08,-.20));
  const end=start.clone().add(V(-f.facing*(.20+boost*.35),-(.52+boost*.22+i*.025),-.05));
  const m=s.flames[i];const a=local(s.owner,start),b=local(s.owner,end);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize());m.scale.set(.095+(i%2)*.04,a.distanceTo(b),.095+(i%2)*.04);m.visible=true;
 }
 s.jetTick-=dt;if(s.jetTick<=0){s.jetTick=.065;engine._spawnParticles(chest.clone().add(V(-f.facing*.25,-.40,-.18)),3,"#77eaff",{speed:2.2,dirX:-f.facing,life:.24,scale:.75});}
}
export function update(f,opp,dt,engine,spec){
 if(!kits[f.def.id])return;init(f,engine);const s=f.wingStorm;s.elapsed+=dt;hide(s);
 if(s.impactClock>0){s.impactClock=Math.max(0,s.impactClock-dt);}
 const attack=f.actionState==="attack",key=attack?f.moveKey:"",t=f.moveTimer||0,progress=clamp(t/(spec?.duration||.5),0,1),p=pulse(progress,0,1);
 const activeBuff=f.buffTimer>0, sky=f.def.id==="skywarden";
 if(sky){
  const guarding=(activeBuff&&f.buff==="wingshield")||key==="SK_GUARD", flying=(activeBuff&&f.buff==="jetflight")||(!f.grounded&&f.y>.10)||key==="SK_FLIGHT"||["SK_RISE","SK_DIVE","SK_SKYFALL","SK_SWEEP","SK_BLITZ"].includes(key);
  const targetFold=guarding?1:flying||key==="SK_DISC"?0:1;s.fold=mix(s.fold,targetFold,Math.min(1,dt*15));s.shield=mix(s.shield,guarding?1:0,Math.min(1,dt*17));
  for(const w of s.wing){w.mesh.morphTargetInfluences[w.index]=s.fold;w.mesh.morphTargetInfluences[w.shield]=s.shield;}
  if(flying)jets(s,f,engine,.45+.6*p,dt);
  if(guarding){pose(f,[["R_UpperArm",-.27,0,.34],["L_UpperArm",-.27,0,-.34]]);}
  if(["SK_DIVE","SK_SKYFALL"].includes(key)){
   const chest=wp(engine,f,"Chest"),end=chest.clone().add(V(f.facing*.9,-.55,0));
   at(s.owner,s.cone,chest.clone().lerp(end,.3));s.cone.quaternion.setFromUnitVectors(V(0,1,0),local(s.owner,end).sub(local(s.owner,chest)).normalize());s.cone.scale.set(.65+.3*p,1.45,.65+.3*p);
   if(progress>.43&&f.y>.18)f.vy=Math.min(f.vy,-6.1);
   pose(f,[["Chest",.08,0,-.20*p],["L_UpperArm",.13,0,-.18*p],["R_UpperArm",.13,0,.18*p]]);
  }else if(["SK_SWEEP","SK_BLITZ"].includes(key)){
   const a=wp(engine,f,"Chest"),b=a.clone().add(V(f.facing*1.25,0,0));rings(s,b,1.05,progress);pose(f,[["Chest",0,.42*p,0]]);
  }else if(key==="SK_DISC")rings(s,wp(engine,f,"R_Hand"),.45,progress);
  if(s.impactClock>0)rings(s,s.impactWorld,key==="SK_SKYFALL"||s.impactKey==="SK_SKYFALL"?2.8:1.5,1-s.impactClock/.38,true);
 }else{
  const flight=activeBuff&&f.buff==="stormflight"||key==="VK_FLIGHT"||["VK_SURGE","VK_CRASH"].includes(key),energized=flight||key.startsWith("VK_");
  const a=wp(engine,f,"R_Hand"),chest=wp(engine,f,"Chest"),head=wp(engine,f,"Head");
  for(const c of s.cape){const ground=(f.actionState==="knockdown_ground"||f.actionState==="getup");c.groundBlend=mix(c.groundBlend,ground?1:0,Math.min(1,dt*10));c.mesh.morphTargetInfluences[c.index]=(flight?.65+.32*Math.sin(s.elapsed*12):.07+.05*Math.sin(s.elapsed*3))*(1-c.groundBlend);c.mesh.morphTargetInfluences[c.fold]=c.groundBlend;}
  for(const mat of s.axe){mat.m.emissive.copy(mat.e);mat.m.emissiveIntensity=mat.i;if(energized){mat.m.emissive.lerp(new THREE.Color(0x66beff),.43);mat.m.emissiveIntensity=Math.max(.9,mat.i+1.5*p);}}
  if(energized){
   const axeTip=a.clone().add(V(f.facing*.27,.42,.02)),time=s.elapsed;
   arc(s,a,axeTip,0,6,time,CYAN,.13);arc(s,axeTip,axeTip.clone().add(V(f.facing*.52,.42,-.05)),6,6,time,GOLD,.19);
   if(flight){arc(s,head,chest.clone().add(V(-f.facing*.35,-.8,.10)),12,6,time,CYAN,.20);rings(s,V(f.x,f.y+.12,0),.85,(time*1.7)%1,true);if(key==="VK_CRASH"&&progress>.40&&f.y>.15)f.vy=Math.min(f.vy,-5.6);}
  }
  if(key==="VK_CLAP"){rings(s,chest,2.8,progress);const b=wp(engine,f,"L_Hand");arc(s,a,b,0,6,s.elapsed,GOLD,.14);pose(f,[["R_UpperArm",-.12,-.30,.32*p],["L_UpperArm",-.12,.30,-.32*p]]);}
  if(key==="VK_CROWN"){
   const target=wp(engine,opp,"Chest"),top=target.clone().add(V(0,4.0,.04));arc(s,top,target,0,6,s.elapsed,WHITE,.26);arc(s,top.clone().add(V(.40,0,.12)),target,6,6,s.elapsed,GOLD,.32);arc(s,top.clone().add(V(-.44,0,-.10)),target,12,6,s.elapsed,CYAN,.3);rings(s,V(opp.x,.09,0),2.4,progress,true);pose(f,[["R_UpperArm",-1.05*p,0,.42*p],["Chest",-.12,0,0]]);
  }
  if(key==="VK_CLEAVE"||key==="VK_CRASH"){pose(f,[["R_UpperArm",-.75*p,.26*p,.40*p],["Chest",0,.28*p,0]]);rings(s,a,1.1,progress);}
  if(key==="VK_BOLT")rings(s,a,.52,progress);
  if(s.impactClock>0){
   const q=s.impactWorld;rings(s,q,s.impactKey==="VK_CROWN"?2.8:1.5,1-s.impactClock/.38,true);
   if(s.impactKey==="VK_CROWN")arc(s,q.clone().add(V(0,4.2,0)),q,0,6,s.elapsed,WHITE,.24);
  }
 }
}
export function impact(att,def,spec,pos,engine){
 if(!kits[att.def.id]||!att.wingStorm)return;
 const s=att.wingStorm;s.impactKey=att.moveKey;s.impactClock=.38;s.impactWorld.copy(pos);
 const color=att.def.id==="skywarden"?"#a7f4ff":"#b4dcff";
 if(["SK_SKYFALL","VK_CROWN","VK_CLAP","SK_DIVE","VK_CRASH"].includes(att.moveKey)){
  engine._spawnShockwave(V(def.x,.10,0),color,3.8,att.facing);engine._spawnParticles(pos,20,color,{speed:6.2,dirX:att.facing,scale:1.10,life:.34});
 }
}
