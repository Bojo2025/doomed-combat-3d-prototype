// Batch1 authored fighting styles. Fighter-only visuals use the actual loaded skeleton.
import * as T from "../vendor/three.module.min.js";
export const kits={
 red_mercenary:{color:"#edf6ff",powers:[
 ["WP_REGEN","Regeneration","shield",5.8],["WP_BLADES","Twin Blade Storm","spin",3.2],["WP_RICOCHET","Ricochet Shot","projectile",2.4],["WP_ROLL","Shadow Roll","counter",3.9]],
 combos:[["Crossblade Rush",["WP_X1","WP_X2","WP_X3"]],["Mercenary Mayhem",["WP_RICOCHET","WP_ROLL","WP_X3"]]],super:["Whiteout",["WP_X1","WP_X2","WP_X3","WP_WHITEOUT"]],passive:"Regeneration actively restores a limited amount of health.",intro:"Let's make this interesting.",voice:["Back in one piece.","Blades out!","Watch the bounce!","Missed me!"],finisher:"Whiteout!"},
 apex_vector:{color:"#e75262",powers:[
 ["MF_ELASTIC","Elastic Strike","web",2.1],["MF_COIL","Coil Grab","trap",3.5],["MF_GIANT","Giant Fist","burst",3.1],["MF_REBOUND","Rubber Rebound","counter",4.4]],
 combos:[["Elastic Barrage",["MF_ELASTIC","MF_ELASTIC_KICK","MF_GIANT"]],["Coil & Crush",["MF_COIL_SETUP","MF_GIANT","MF_COIL"]]],super:["Maximum Extension",["MF_ELASTIC","MF_ELASTIC_KICK","MF_COIL_SETUP","MF_GIANT","MF_DOUBLE"]],passive:"Elastic limbs reach well beyond normal punches; rebound can counter a strike.",intro:"Let's stretch the limits.",voice:["Reach out!","Caught you!","Big impact!","Return to sender!"],finisher:"Maximum extension!"}
};
export function specs(p){
 return {
 WP_REGEN:p("LP","cast_burst",.66,.17,.39,0,{buff:"regen",buffTime:1.5,fx:"heal",signature:"heal"}),
 WP_BLADES:p("HP","mech_burst",.73,.23,.59,9,{field:true,range:2.45,advance:5.2,multi:3,fx:"blade",signature:"blades"}),
 WP_RICOCHET:p("HP","cast_wave",.46,.18,.32,13,{projectile:"tracer",projectileSpeed:20,range:7.8,fx:"tracer",signature:"shot"}),
 WP_ROLL:p("HP","dodge",.68,.37,.56,15,{field:true,range:2.05,advance:7.4,evade:true,fx:"blade",signature:"roll"}),
 WP_X1:p("HP","hook",.35,.12,.24,9,{field:true,range:2.4,advance:6.5,fx:"blade",signature:"cross"}),
 WP_X2:p("HP","mech_burst",.30,.09,.22,10,{field:true,range:2.2,advance:6.5,fx:"blade",signature:"cross"}),
 WP_X3:p("HP","cast_burst",.40,.14,.30,15,{field:true,range:2.5,advance:6.2,fx:"blade",signature:"cross"}),
 WP_WHITEOUT:p("HP","super_art",.74,.27,.58,24,{field:true,range:4.5,advance:11,multi:3,fx:"blade",signature:"whiteout",finisher:true,knockdown:true}),
 MF_ELASTIC:p("HP","heavy_punch",.49,.16,.31,14,{field:true,range:4.35,fx:"elastic",signature:"elastic"}),
 MF_ELASTIC_KICK:p("HK","high_kick",.45,.13,.32,13,{field:true,range:4.1,fx:"elastic",signature:"elastic_kick",bone:"R_Foot"}),
 MF_COIL:p("HP","cast_trap",.77,.43,.62,18,{field:true,range:4.75,fx:"elastic",signature:"coil",knockdown:true}),
 MF_COIL_SETUP:p("HP","cast_trap",.61,.24,.41,10,{field:true,range:4.75,fx:"elastic",signature:"coil"}),
 MF_GIANT:p("HP","heavy_punch",.53,.17,.37,18,{field:true,range:2.9,advance:4.2,fx:"elastic",signature:"giant",knockback:4.5}),
 MF_REBOUND:p("LP","block",.32,.08,.22,0,{buff:"rebound",buffTime:1.35,fx:"elastic",signature:"rebound"}),
 MF_REBOUND_HIT:p("HP","cast_burst",.43,.13,.31,15,{field:true,range:3.3,fx:"elastic",signature:"counter",knockback:5}),
 MF_DOUBLE:p("HP","super_art",.82,.27,.61,25,{field:true,range:5.2,fx:"elastic",signature:"double",finisher:true,knockdown:true})
 };
}
const up=new T.Vector3(0,1,0), clamp=T.MathUtils.clamp;
const v=()=>new T.Vector3();
function state(f){return f.whiteElastic||(f.whiteElastic={saved:new Map(),tick:0,roll:0,lastKey:null});}
function mesh(geo,col,opacity=1,metal=false){
 return new T.Mesh(geo,metal?new T.MeshStandardMaterial({color:col,metalness:.85,roughness:.24,emissive:0x839bb8,emissiveIntensity:.2}):new T.MeshBasicMaterial({color:col,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide,blending:opacity<1?T.AdditiveBlending:T.NormalBlending}));
}
function sword(){
 const g=new T.Group();const h=mesh(new T.CylinderGeometry(.036,.036,.22,10),0x242a31,1,true);h.position.y=-.085;g.add(h);
 const guard=mesh(new T.BoxGeometry(.15,.037,.075),0x778899,1,true);guard.position.y=.045;g.add(guard);
 const b=mesh(new T.BoxGeometry(.075,.86,.025),0xdbe9ff,1,true);b.position.y=.49;g.add(b);
 const tip=mesh(new T.ConeGeometry(.040,.12,4),0xeaffff,1,true);tip.position.y=.98;g.add(tip);
 const shine=mesh(new T.BoxGeometry(.016,.90,.028),0xffffff);shine.position.set(.023,.51,.01);g.add(shine);g.visible=false;return g;
}
function ring(col){const m=mesh(new T.TorusGeometry(.5,.022,8,48),col,.72);m.visible=false;return m;}
function get(parent, p){return parent.worldToLocal(p.clone());}
function bp(f,n,e){return e._getBoneWorldPos(f,n,v());}
function save(f,b){const s=state(f);if(b&&!s.saved.has(b))s.saved.set(b,{p:b.position.clone(),q:b.quaternion.clone(),scale:b.scale.clone()});}
export function restore(f){const s=f.whiteElastic;if(!s)return;for(const [b,r] of s.saved){b.position.copy(r.p);b.quaternion.copy(r.q);b.scale.copy(r.scale);}s.saved.clear();}
function moveBone(f,n,target){const b=f.rig.bones[n];if(!b?.parent)return;save(f,b);b.parent.updateWorldMatrix(true,false);b.position.copy(b.parent.worldToLocal(target.clone()));b.updateWorldMatrix(true,true);}
function scaleBone(f,n,scale){const b=f.rig.bones[n];if(!b)return;save(f,b);b.scale.multiplyScalar(scale);b.updateWorldMatrix(true,true);}
function bend(f,n,angle){const b=f.rig.bones[n];if(!b)return;save(f,b);b.rotateX(angle);b.updateWorldMatrix(true,true);}
// Elastic joints follow the actual bone axis, so the skin elongates
// along the strike instead of shearing sideways around the wrist or elbow.
function aimSegment(f,n,childName,target){
 const b=f.rig.bones[n],c=f.rig.bones[childName];if(!b||!c)return;
 save(f,b);b.updateWorldMatrix(true,true);
 const origin=b.getWorldPosition(v()),old=c.getWorldPosition(v()).sub(origin),next=target.clone().sub(origin);
 if(old.lengthSq()<1e-6||next.lengthSq()<1e-6)return;
 const world=b.getWorldQuaternion(new T.Quaternion());
 world.premultiply(new T.Quaternion().setFromUnitVectors(old.normalize(),next.normalize()));
 b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world)).normalize();
 b.updateWorldMatrix(true,true);
}
function stretchChain(f,names,endTarget,e,w,curve=0){
 const [upper,lower,tip]=names,a=bp(f,upper,e),middle0=bp(f,lower,e),end0=bp(f,tip,e);
 const ratio=a.distanceTo(middle0)/Math.max(.001,a.distanceTo(middle0)+middle0.distanceTo(end0));
 const end=end0.clone().lerp(endTarget,w);
 const midTarget=a.clone().lerp(endTarget,ratio);
 midTarget.z+=curve;midTarget.y+=.09*Math.abs(curve);
 const mid=middle0.clone().lerp(midTarget,w);
 aimSegment(f,upper,lower,mid);moveBone(f,lower,mid);
 aimSegment(f,lower,tip,end);moveBone(f,tip,end);
}
function translateArm(f,side,target,e,w=1,giant=1,curve=0){
 stretchChain(f,[side+"_UpperArm",side+"_Forearm",side+"_Hand"],target,e,w,curve);
 if(giant!==1)scaleBone(f,side+"_Hand",giant);
}
export function init(f,e){
 if(!kits[f.def.id])return;
 const s=state(f),g=new T.Group();g.name="Batch1WhiteElastic";f.rig.rootGroup.add(g);s.group=g;s.ring=ring(0x7dffd6);g.add(s.ring);
 s.coils=[ring(0xff6c77),ring(0xf3c5cd),ring(0xff8590)];s.coils.forEach(m=>g.add(m));
 s.trails=[];
 if(f.def.id==="red_mercenary"){
  s.swords=[sword(),sword()];s.swords.forEach(m=>g.add(m));s.grips=[];f.rig.rootGroup.traverse(o=>{if(/^Grip_wrap|^Stylized_grip|^Grip wrap|^Stylized grip/i.test(o.name))s.grips.push(o);});
  for(let j=0;j<2;j++){const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(new Float32Array(18*3),3));const line=new T.Line(geo,new T.LineBasicMaterial({color:0xf7fbff,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}));line.frustumCulled=false;line.visible=false;g.add(line);s.trails.push(line);}
 }
}
export function start(f,opp,e,spec,key){
 if(!kits[f.def.id])return;const s=state(f);s.lastKey=key;s.tick=0;
}
function pulse(f,s,e,t){
 const chest=get(s.group,bp(f,"Chest",e));s.ring.visible=true;s.ring.position.copy(chest);s.ring.rotation.set(Math.PI*.45,0,t*5);s.ring.scale.setScalar(1+t*.7);s.ring.material.opacity=.55+.35*Math.sin(t*12)**2;
}
function swords(f,opp,s,e,spec,t,dt){
 const signature=spec.signature;const q=clamp(t/spec.duration,0,1);
 const drawn=Math.min(1,q*7,(1-q)*7),roll=signature==="roll"&&q<.54;
 if(roll){bend(f,"Hips",-Math.PI*2*Math.min(1,q/.50));bend(f,"L_Thigh",.55);bend(f,"R_Thigh",.55);}
 const use=roll?0:drawn;const chest=bp(f,"Chest",e),target=bp(opp,"Chest",e);
 for(let j=0;j<2;j++){
  const side=j===0?"R":"L",hand=bp(f,side+"_Hand",e),torso=chest.clone().add(new T.Vector3(0,.08,(j?-.15:.15)));
  const h=torso.lerp(hand,use);const sw=s.swords[j];sw.visible=use>.03;
  sw.position.copy(get(s.group,h));
  let angle=(q*(signature==="blades"?Math.PI*5:Math.PI*2)+j*Math.PI);let dir=new T.Vector3(f.facing*(.68+.30*Math.cos(angle)),.54*Math.sin(angle),.22*Math.cos(angle+j)).normalize();
  if(signature==="whiteout")dir.set(f.facing*Math.cos(angle),Math.sin(angle),.15).normalize();
  const localD=get(s.group,h.clone().add(dir)).sub(sw.position).normalize();sw.quaternion.setFromUnitVectors(up,localD);
  const trail=s.trails[j];trail.visible=use>.85&&q>.15&&q<.84;
  if(trail.visible){let a=trail.geometry.attributes.position;for(let k=0;k<18;k++){const lag=k/17*.62,ang=angle-lag;const tail=new T.Vector3(f.facing*(.68+.30*Math.cos(ang)),.54*Math.sin(ang),.22*Math.cos(ang+j)).normalize();const loc=get(s.group,h.clone().addScaledVector(tail,.92-k*.017));a.setXYZ(k,loc.x,loc.y,loc.z);}a.needsUpdate=true;}
 }
 s.grips.forEach(m=>m.visible=use<.2);
}
export function update(f,opp,dt,e,spec){
 if(!kits[f.def.id])return;const s=state(f);if(!s.group)init(f,e);const sig=f.actionState==="attack"?spec?.signature:null,t=f.moveTimer||0,q=sig?clamp(t/spec.duration,0,1):0;
 // Smooth ease-in and snap-back: zero at start and recovery, maximal during hit window.
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
 const envelope=sig?smooth(t/Math.max(.05,spec.activeStart||spec.start||spec.duration*.28))*(1-smooth((t-(spec.activeEnd||spec.end||spec.duration*.66))/Math.max(.05,spec.duration-(spec.activeEnd||spec.end||spec.duration*.66)))):0;
 const ext=sig?Math.min(1,Math.sin(Math.PI*q)*1.25):0;const active=f.buffTimer>0;
 s.ring.visible=false;s.coils.forEach(m=>m.visible=false);
 if(s.swords){s.swords.forEach(m=>m.visible=false);s.trails.forEach(m=>m.visible=false);s.grips.forEach(m=>m.visible=true);}
 if(f.def.id==="red_mercenary"){
  if(sig==="heal"||(active&&f.buff==="regen")){pulse(f,s,e,t);s.ring.material.color.set(0x58ffa6);}
  if(["blades","roll","cross","whiteout"].includes(sig)){swords(f,opp,s,e,spec,t,dt);if(sig==="whiteout"&&q>.25&&q<.70){s.ring.visible=true;s.ring.material.color.set(0xffffff);s.ring.position.copy(get(s.group,bp(f,"Chest",e)));s.ring.scale.setScalar(2+q);s.ring.rotation.z+=dt*9;s.ring.material.opacity=.72;}}
  if(sig==="shot"){bend(f,"R_UpperArm",.22*ext);if(q>.35&&q<.5){s.ring.visible=true;s.ring.material.color.set(0xffffff);s.ring.position.copy(get(s.group,bp(f,"R_Hand",e)));s.ring.scale.setScalar(.45);}}
 }else{
  if(sig&&["elastic","giant","coil","double","counter","elastic_kick"].includes(sig)){
   const target=bp(opp,"Chest",e),dir=Math.sign(opp.x-f.x)||f.facing;
   const gap=Math.min(spec.range||3.5,Math.abs(opp.x-f.x)),aim=target.clone();aim.x=f.x+dir*gap;const stretch=envelope;
   if(sig==="elastic_kick"){stretchChain(f,["R_Thigh","R_Shin","R_Foot"],aim.clone().add(new T.Vector3(0,-.45,0)),e,stretch,.04);}
   else {
    translateArm(f,"R",aim.clone().add(new T.Vector3(0,.10,.18)),e,stretch,sig==="giant"||sig==="double"?1+stretch*1.40:1,sig==="coil"?.38:0);
    if(["coil","double","counter"].includes(sig))translateArm(f,"L",aim.clone().add(new T.Vector3(0,sig==="coil"?-.17:.07,-.18)),e,stretch,sig==="double"?1+stretch*1.40:1,sig==="coil"?-.38:0);
   }
   if(sig==="coil"&&stretch>.32){
    for(let i=0;i<s.coils.length;i++){const m=s.coils[i];m.visible=true;m.position.copy(get(s.group,target.clone().add(new T.Vector3(0,(i-1)*.26,0))));m.rotation.set(Math.PI/2,0,q*8+i);m.scale.set(.95+ext*.15,.78,.95);m.material.opacity=.82;}
   }
  }
  if(sig==="rebound"||(active&&f.buff==="rebound")){pulse(f,s,e,t);s.ring.material.color.set(0xff99a0);const b=f.rig.bones.Spine;if(b){save(f,b);b.rotateX(Math.sin((t+f.buffTimer)*20)*.055);}}
 }
 f.rig.rootGroup.updateMatrixWorld(true);
 s.tick-=dt;
 if(sig&&s.tick<=0){s.tick=.075;
  if(sig==="heal"||sig==="rebound")e._spawnParticles(bp(f,"Chest",e),3,sig==="heal"?"#74ffab":"#ff9bb2",{life:.25,speed:1.4,scale:.7});
  else if(["blades","cross","whiteout","roll"].includes(sig)&&q>.16&&q<.80)e._spawnParticles(bp(f,"R_Hand",e),3,"#f3f9ff",{life:.19,speed:3.3,scale:.9});
 }
}
export function impact(att,def,spec,pos,e){
 if(!kits[att.def.id]||!spec.signature)return;
 if(spec.signature==="coil"){
  // Pull toward attacker during the confirmed wrapped strike, then the normal hit reaction slams.
  def.x=att.x+(Math.sign(def.x-att.x)||att.facing)*1.05;def.vx=0;
  e._spawnShockwave(new T.Vector3(def.x,.14,0),"#ff6f82",2.5);
 }
 if(spec.signature==="giant"||spec.signature==="double")e._spawnShockwave(pos,"#ff98ae",3.2);
 if(spec.signature==="whiteout"){e._spawnShockwave(pos,"#ffffff",3.8);e._spawnParticles(pos,14,"#ffffff",{speed:6,life:.28,scale:1.5});}
}
