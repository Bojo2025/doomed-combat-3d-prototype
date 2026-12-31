// Original V9 fighter-specific moves, modeled beam paths, claw trails and holographic morphs.
import * as T from "../vendor/three.module.min.js";
import {clone as cloneSkeleton} from "../vendor/SkeletonUtils.js";

export const kits={
 optic_blaze:{color:"#ff284d",powers:[["OB_BEAM","Optic Beam","beam",2.5],["OB_SWEEP","Wide Sweep","wave",3.15],["OB_REFLECT","Ricochet Beam","projectile",3.6],["OB_BURST","Optic Burst","launch",3.9]],combos:[["Crimson Crossfire",["OB_BEAM","OB_REFLECT","OB_SWEEP","OB_BURST"]],["Visor Rush",["OB_RUSH","OB_SWEEP","OB_LAUNCH","OB_BURST"]]],super:["Visor Overdrive",["OB_BEAM","OB_REFLECT","OB_LAUNCH","OB_OVERDRIVE"]],passive:"His concussive visor beams attack from the head, not from his fists.",intro:"Target sighted. Let's end this.",voice:["Optic beam!","Wide sweep!","Ricochet!","Optic burst!"],finisher:"Visor overdrive!"},
 cobalt_brute:{color:"#7899ed",powers:[["BB_LEAP","Savage Leap","claw",2.6],["BB_FURY","Apex Ferocity","heal",5.7],["BB_GRAPPLE","Beast Grapple","trap",3.8],["BB_REND","Rending Strike","blade",3.25]],combos:[["Primal Barrage",["BB_REND","BB_UPPER","BB_AIR","BB_GRAPPLE"]],["Midnight Pounce",["BB_LEAP","BB_CROSS","BB_AIR","BB_SLAM"]]],super:["Savage Tempest",["BB_LEAP","BB_REND","BB_UPPER","BB_AIR","BB_TEMPEST"]],passive:"Acrobatic claw rushes launch the opponent; Ferocity briefly raises his attack damage.",intro:"Brains, brawn, and a little bite.",voice:["Savage leap!","Apex ferocity!","You're mine!","Rending strike!"],finisher:"Savage tempest!"},
 mirage_shift:{color:"#e9c267",powers:[["MS_MORPH","Morph Disguise","vanish",5.4],["MS_DECOY","Decoy Flash","dodge",4.1],["MS_FLURRY","Mirage Flurry","blade",2.65],["MS_COUNTER","Identity Counter","counter",3.6]],combos:[["False Face",["MS_DECOY","MS_STRIKE","MS_LAUNCH","MS_CRUSH"]],["Shapeshift Assault",["MS_COUNTER","MS_FLURRY","MS_STRIKE","MS_LAUNCH","MS_CRUSH"]]],super:["Phantom Masquerade",["MS_DECOY","MS_STRIKE","MS_FLURRY","MS_LAUNCH","MS_MASQUE"]],passive:"Her visible mimicry takes the opponent's silhouette for a short period, evading one hit; decoys follow real attacks.",intro:"I'm anyone you want me to be.",voice:["Morph!","Which one?","Mirage flurry!","Identity counter!"],finisher:"Phantom masquerade!"}
};
export function specs(p){return {
 OB_BEAM:p("HP","cast_trap",.56,.25,.42,14,{field:true,range:5.4,hitstop:.07,fx:"shock",v9:"beam"}),
 OB_SWEEP:p("HP","cast_burst",.61,.31,.47,13,{field:true,range:4.2,hitstop:.07,knockback:3.5,fx:"shock",v9:"sweep"}),
 OB_REFLECT:p("HP","cast_trap",.72,.43,.57,15,{field:true,range:6.0,hitstop:.08,fx:"shock",v9:"reflect"}),
 OB_BURST:p("HP","cast_burst",.52,.23,.38,16,{field:true,range:2.65,hitstop:.085,knockdown:true,fx:"shock",v9:"burst"}),
 OB_RUSH:p("HP","feral_lunge",.46,.18,.37,10,{field:true,range:2.5,advance:5.6,fx:"shock",v9:"rush"}),
 OB_LAUNCH:p("UPPERCUT","uppercut",.44,.16,.33,11,{field:true,range:3.5,launchVy:7.2,fx:"shock",v9:"launch"}),
 OB_OVERDRIVE:p("HP","super_art",.98,.42,.75,19,{field:true,range:7.7,multi:2,knockdown:true,finisher:true,hitstop:.10,fx:"shock",v9:"overdrive"}),
 BB_LEAP:p("AIR_PUNCH","air_punch",.57,.23,.44,16,{field:true,range:2.8,advance:6.6,leap:4.2,airFollow:true,launchVy:6.0,claw:true,fx:"claw",v9:"leap"}),
 BB_FURY:p("LP","cast_burst",.53,.17,.36,0,{buff:"ferocity",buffTime:3.8,hitstop:.04,fx:"claw",v9:"fury"}),
 BB_GRAPPLE:p("HP","mech_burst",.68,.32,.53,17,{field:true,range:1.85,advance:4.0,knockdown:true,hitstop:.09,fx:"rock",v9:"grapple"}),
 BB_REND:p("HP","hook",.56,.21,.43,8,{field:true,range:2.1,multi:2,advance:4.1,fx:"claw",v9:"rend"}),
 BB_UPPER:p("UPPERCUT","uppercut",.42,.13,.32,11,{field:true,range:2.1,advance:4.0,launchVy:8.0,fx:"claw",v9:"upper"}),
 BB_AIR:p("AIR_KICK","air_kick",.44,.15,.34,11,{field:true,range:2.8,advance:5.1,leap:3.6,airFollow:true,bone:"R_Foot",fx:"claw",v9:"air"}),
 BB_CROSS:p("LP","hook",.38,.13,.29,10,{field:true,range:2.3,advance:4.7,fx:"claw",v9:"cross"}),
 BB_SLAM:p("HP","heavy_punch",.64,.31,.48,19,{field:true,range:2.95,advance:4.5,leap:3.25,airFollow:true,knockdown:true,fx:"rock",v9:"slam"}),
 BB_TEMPEST:p("HP","super_art",.94,.35,.73,14,{field:true,range:3.9,multi:3,advance:5.3,leap:3.0,airFollow:true,knockdown:true,finisher:true,fx:"claw",v9:"tempest"}),
 MS_MORPH:p("LP","cast_trap",.52,.16,.34,0,{buff:"cloak",buffTime:2.15,fx:"prism",v9:"morph"}),
 MS_DECOY:p("HP","dodge",.54,.30,.42,10,{field:true,range:2.9,advance:4.7,evade:true,zip:true,fx:"prism",v9:"decoy"}),
 MS_FLURRY:p("LP","hook",.55,.17,.42,8,{field:true,range:2.3,advance:4.5,multi:2,fx:"blade",v9:"flurry"}),
 MS_COUNTER:p("HP","dodge",.63,.34,.49,15,{field:true,range:2.4,advance:5.3,evade:true,fx:"prism",v9:"counter"}),
 MS_STRIKE:p("HP","feral_lunge",.45,.18,.34,10,{field:true,range:2.6,advance:5.7,fx:"blade",v9:"strike"}),
 MS_LAUNCH:p("UPPERCUT","uppercut",.44,.15,.34,11,{field:true,range:2.3,advance:4.3,launchVy:7.0,fx:"blade",v9:"mirrorlaunch"}),
 MS_CRUSH:p("HP","cast_burst",.63,.30,.49,18,{field:true,range:3.15,advance:3.3,knockdown:true,fx:"prism",v9:"crush"}),
 MS_MASQUE:p("HP","super_art",.99,.42,.78,16,{field:true,range:4.6,multi:2,advance:3.9,knockdown:true,finisher:true,fx:"prism",v9:"masque"})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),cl=x=>T.MathUtils.clamp(x,0,1);
const wp=(e,f,name)=>e._getBoneWorldPos(f,name,V());
const OPT=0xff1b4e,WHITE=0xfff1e9,BEAST=0x81a4ff,MIRAGE=0xf3b74b;
const basic=(c,opacity)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
function mesh(g,geo,c,opacity=.8){const m=new T.Mesh(geo,basic(c,opacity));m.visible=false;m.frustumCulled=false;g.add(m);return m;}
function at(s,m,p){m.position.copy(s.g.worldToLocal(p.clone()));m.visible=true;}
function line(s,m,a,b,r,c,opacity=.75){let x=s.g.worldToLocal(a.clone()),y=s.g.worldToLocal(b.clone()),d=y.clone().sub(x);m.visible=d.lengthSq()>.00001;m.position.copy(x).lerp(y,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(r,Math.max(.0001,d.length()),r);m.material.color.setHex(c);m.material.opacity=opacity;}
function segment(s,a,b,r,col,opacity=.75){let m=s.lines[s.n++];if(m)line(s,m,a,b,r,col,opacity);}
function beam(s,a,b,width=.11){segment(s,a,b,width*1.5,OPT,.25);segment(s,a,b,width,OPT,.70);segment(s,a,b,width*.35,WHITE,.96);}
function ringAt(s,m,p,r,c,rot=[0,0,0],opacity=.8){at(s,m,p);m.rotation.set(...rot);m.scale.setScalar(r);m.material.color.setHex(c);m.material.opacity=opacity;}
function aim(f,s,bone,next,target,w){
 const b=f.rig.bones[bone],n=f.rig.bones[next];if(!b||!n||!b.parent)return;
 b.updateWorldMatrix(true,true);const p=b.getWorldPosition(V()),u=n.getWorldPosition(V()).sub(p).normalize(),v=target.clone().sub(p).normalize();if(u.lengthSq()<.001||v.lengthSq()<.001)return;
 if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());
 b.quaternion.slerp(Q().setFromUnitVectors(u,v).multiply(b.getWorldQuaternion(Q())).premultiply(b.parent.getWorldQuaternion(Q()).invert()),w);b.updateWorldMatrix(true,true);
}
function hand(f,s,e,side,target,w){const p=wp(e,f,side+"_UpperArm");aim(f,s,side+"_UpperArm",side+"_Forearm",p.clone().lerp(target,.43).add(V(0,-.14,side==="R"?.12:-.12)),w);aim(f,s,side+"_Forearm",side+"_Hand",target,w);}
function model(f){return f.rig.rootGroup.children.find(o=>/^GLBModel_/.test(o.name));}
function cloneAppearance(s,source,translucent){
 const mdl=model(source);if(!mdl)return null;
 const c=cloneSkeleton(mdl);c.name=translucent?"MirageAfterimage":"MirageOpponentMimic";
 // Clone every geometry and material touched by pool disposal. Source GLBs remain completely unchanged.
 const geos=new Map(),mats=new Map(),bones=new Map(),rest=new Map(),visualMaterials=[];
 c.traverse(o=>{if(o.isBone){bones.set(o.name,o);rest.set(o.name,source.rig.boneRest[o.name]?.quat?.clone()||o.quaternion.clone());}
  if(o.isMesh){
   if(o.geometry){if(!geos.has(o.geometry))geos.set(o.geometry,o.geometry.clone());o.geometry=geos.get(o.geometry);}
   const dup=m=>{if(!mats.has(m)){let n;if(translucent){n=basic(MIRAGE,.23);n.alphaMap=m.alphaMap||m.map||null;n.alphaTest=m.alphaTest||0;}else {n=m.clone();n.transparent=true;n.depthWrite=false;n.opacity=1;}mats.set(m,n);visualMaterials.push(n);}return mats.get(m);};
   o.material=Array.isArray(o.material)?o.material.map(dup):dup(o.material);o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;
  }
 });c.visible=false;s.g.add(c);return {c,bones,rest,visualMaterials,source};
}
function poseClone(clone,f,worldPos,opacity,ghost=false){
 if(!clone)return;
 const {c,bones,rest,visualMaterials}=clone;c.visible=true;
 const root=f.rig.rootGroup,srcModel=model(f);c.position.copy(root.worldToLocal(worldPos.clone()));if(srcModel)c.position.add(srcModel.position);
 // Opponent's independent bind rotation remains unchanged; apply just our animation delta.
 for(const [n,b] of bones){const source=f.rig.bones[n],bind=f.rig.boneRest[n]?.quat,target=rest.get(n);if(source&&bind&&target)b.quaternion.copy(target).multiply(bind.clone().invert().multiply(source.quaternion)).normalize();}
 for(const m of visualMaterials)m.opacity=opacity;
 c.updateMatrixWorld(true);
}
function hideMorph(f,s){let m=model(f);if(m)m.visible=true;if(s.disguise)s.disguise.c.visible=false;for(const g of s.ghosts||[])if(g)g.c.visible=false;}
export function init(f,e){
 if(f.v9OBM)return;
 const g=new T.Group();g.name="V9_Optic_Beast_Mirage";f.rig.rootGroup.add(g);
 const s=f.v9OBM={g,pose:new Map(),t:0,n:0,linger:0,key:"",origin:V(),hit:V(),trail:[[],[]],lastTrail:0,disguise:null,ghosts:null,mirror:0};
 const segGeo=new T.CylinderGeometry(1,1,1,8,1,true);
 s.lines=Array.from({length:56},()=>mesh(g,segGeo,WHITE,.7));
 const tor=new T.TorusGeometry(1,.025,6,40);
 s.rings=Array.from({length:8},()=>mesh(g,tor,WHITE,.7));
 const orb=new T.SphereGeometry(1,16,12);
 s.orbs=Array.from({length:5},()=>mesh(g,orb,WHITE,.7));
 const shard=new T.OctahedronGeometry(1);
 s.shards=Array.from({length:8},()=>mesh(g,shard,WHITE,.7));
}
export function restore(f){const s=f.v9OBM;if(!s)return;for(const [b,q] of s.pose)b.quaternion.copy(q);s.pose.clear();hideMorph(f,s);}
export function start(f,opp,e,spec,key){init(f,e);const s=f.v9OBM;s.key=key;s.origin=V(f.x,f.y,0);s.trail=[[],[]];s.lastTrail=0;s.linger=0;s.mirror=0;s.hitKey="";}
function drawClaws(f,e,s,col,p){
 for(const [i,side] of ["L","R"].entries()){
  const h=wp(e,f,side+"_Hand"),n=wp(e,f,side+"_Forearm"),d=h.clone().sub(n).normalize();
  // Energy overlays on the model's own solid black claws, with actual hand-attached slashes.
  for(let j=0;j<3;j++){const a=h.clone().add(V(0,.027*(j-1),.027*(j-1))),b=a.clone().addScaledVector(d,.17+.025*(1-Math.abs(j-1)));segment(s,a,b,.025,col,.8);}
  if(s.lastTrail<.001){s.trail[i].push(h.clone().addScaledVector(d,.16));if(s.trail[i].length>6)s.trail[i].shift();}
  for(let j=1;j<s.trail[i].length;j++){const a=s.trail[i][j-1],b=s.trail[i][j];segment(s,a,b,.018+j*.005,col,.70*j/s.trail[i].length);}
 }
}
function visorOrigin(f,s,e){if(s.visor===undefined){s.visor=null;model(f)?.traverse(o=>{if(o.isMesh&&/bright.*focused.*emitter/i.test(o.name))s.visor=o;});}const m=s.visor;if(m){m.updateWorldMatrix(true,false);m.skeleton?.update();const a=m.geometry.attributes.position,pt=V(),sum=V();let n=0;for(let i=0;i<a.count;i+=Math.max(1,Math.floor(a.count/24))){m.getVertexPosition(i,pt);pt.applyMatrix4(m.matrixWorld);sum.add(pt);n++;}if(n)return sum.multiplyScalar(1/n).add(V(f.facing*.018,0,.005));}return wp(e,f,"Head").add(V(f.facing*.12,.04,.025));}
function optic(f,s,e,opp,k,spec,t,p){
 const head=wp(e,f,"Head"),chest=wp(e,f,"Chest"),tar=wp(e,opp,"Chest"),eye=visorOrigin(f,s,e);
 const delta=tar.clone().sub(eye);delta.x=Math.max(0,Math.min(spec.range||3.0,delta.x*f.facing))*f.facing;
 tar.copy(eye).add(delta);
 const w=cl(Math.min(t/.07,((spec?.duration||1)-t)/.10));
 if(t<spec.activeStart){at(s,s.orbs[0],eye);s.orbs[0].scale.setScalar(.055+.05*cl(t/spec.activeStart));s.orbs[0].material.color.setHex(OPT);s.orbs[0].material.opacity=.9;}
 // Maintain a recognizably martial front guard, one hand up near the visor.
 if(k!=="rush"&&k!=="launch"){hand(f,s,e,"R",head.clone().add(V(f.facing*.25,-.18,.24)),.82*w);hand(f,s,e,"L",chest.clone().add(V(f.facing*.35,-.1,-.22)),.76*w);}
 if(t<spec.activeStart-.08||t>spec.activeEnd+.09)return;
 const wide=k==="sweep"||k==="overdrive";
 if(k==="reflect"){
  const bounce=eye.clone().lerp(tar,.49);bounce.y=.085;bounce.z=.15;
  beam(s,eye,bounce,.085);beam(s,bounce,tar,.085);ringAt(s,s.rings[0],bounce,.22,OPT,[Math.PI/2,0,s.t*7]);
  at(s,s.orbs[1],bounce);s.orbs[1].scale.setScalar(.12);s.orbs[1].material.color.setHex(WHITE);
 }else if(k==="burst"){
  const cen=eye.clone().add(V(f.facing*.95,-.27,0));for(let i=0;i<4;i++){const q=cl((t-spec.activeStart+.05+i*.03)/.23);ringAt(s,s.rings[i],eye.clone().lerp(cen,q),.34+q*.65,OPT,[0,Math.PI/2,s.t*2+i],.85-q*.35);}beam(s,eye,tar,.16);
 }else {
  const radius=k==="overdrive"?.20:wide?.14:k==="launch"?.13:.085;
  beam(s,eye,tar,radius);
  if(wide){for(let i=0;i<3;i++){const pt=tar.clone().add(V(0,Math.sin(s.t*13+i*1.6)*.24,(i-1)*.15));beam(s,eye.clone().add(V(0,(i-1)*.035,0)),pt,radius*.48);}}
  if(k==="overdrive"){for(let i=0;i<3;i++){const u=(s.t*3+i/3)%1;ringAt(s,s.rings[i],eye.clone().lerp(tar,u),.38+u*.26,OPT,[0,Math.PI/2,s.t*5],.75);}}
 }
}
function beast(f,s,e,opp,k,spec,t,p,dt){
 const chest=wp(e,f,"Chest"),tar=wp(e,opp,"Chest"),w=cl(Math.min(t/.09,((spec?.duration||1)-t)/.10));
 let fury=k==="fury"||f.buff==="ferocity"&&f.buffTimer>0;
 if(fury){for(let i=0;i<5;i++){const a=(s.t*1.8+i/5)%1;ringAt(s,s.rings[i],V(f.x,f.y+.12+a*1.55,0),.43+.15*Math.sin(a*Math.PI),BEAST,[Math.PI/2,0,s.t*4],.75*(1-a));}}
 if(!k||k==="fury")return;
 let lift=k==="upper",slam=k==="slam"||k==="tempest",grapple=k==="grapple";
 const target=chest.clone().add(V(f.facing*(grapple?.54:.65),lift?.52:slam&&p<.40?.62:grapple?.03:-.04,0));
 if(grapple)target.lerp(tar,.28);
 if(k!=="air"){
  let alt=k==="rend"||k==="tempest",phase=Math.sin(p*Math.PI*(alt?4:1)),r=target.clone().add(V(0,alt?.16*phase:0,.19)),l=target.clone().add(V(0,alt?-.16*phase:0,-.19));
  if(alt){r.x-=f.facing*Math.max(0,-phase)*.30;l.x-=f.facing*Math.max(0,phase)*.30;}
  hand(f,s,e,"R",r,w*.88);hand(f,s,e,"L",l,w*.87);
 }
 if(t>spec.activeStart-.09){s.lastTrail=Math.max(0,s.lastTrail-dt);drawClaws(f,e,s,BEAST,p);if(s.lastTrail<=0)s.lastTrail=.022;}
 if(grapple){
  for(let i=0;i<2;i++){const h=wp(e,f,i?"L_Hand":"R_Hand"),q=tar.clone().add(V(0,-.20+i*.35,.04));if(h.distanceTo(q)<1.35)segment(s,h,q,.030,BEAST,.44);}
 }
 if(slam&&p>.52&&f.y>.2)f.vy=Math.min(f.vy,-5.2);
 if(k==="leap"||slam){for(let i=0;i<3;i++){const q=chest.clone().add(V(-f.facing*.22*(i+1),.04*i,0));ringAt(s,s.rings[5+i],q,.31+.09*i,BEAST,[0,Math.PI/2,s.t*3],.52-.12*i);}}
}
function mirage(f,s,e,opp,k,spec,t,p,dt){
 const chest=wp(e,f,"Chest"),w=cl(Math.min(t/.085,(spec?.duration-t)/.10)),morph=(k==="morph"||f.buff==="cloak"&&f.buffTimer>0);
 if(morph&&model(opp)){
  if(!s.disguise)s.disguise=cloneAppearance(s,opp,false);
  s.mirror=cl(s.mirror+dt*8);
  if(s.disguise&&s.mirror>.15){poseClone(s.disguise,f,V(f.x,f.y,0),Math.min(.95,s.mirror),false);
   // The original rig remains the hitbox owner; the opponent is not mutated.
   const own=model(f);if(own)own.visible=s.mirror<.55;
  }
  for(let i=0;i<4;i++){const level=(s.t*1.9+i/4)%1;ringAt(s,s.rings[i],V(f.x,f.y+.18+level*1.55,0),.48,MIRAGE,[Math.PI/2,0,s.t*4],.7*(1-level));}
 }else{s.mirror=0;hideMorph(f,s);}
 const illusion=k==="decoy"||k==="counter"||k==="masque"||k==="crush";
 if(illusion&&model(f)){
  if(!s.ghosts)s.ghosts=[cloneAppearance(s,f,true),cloneAppearance(s,f,true)];
  const front=cl((p-.1)/.55),ghost0=k==="masque"?V(opp.x-f.facing*.68,opp.y,.0):s.origin.clone().lerp(V(f.x,f.y,0),.19),ghost1=k==="masque"?V(opp.x+f.facing*.59,opp.y,.0):V(f.x-f.facing*.55,f.y,.12);
  poseClone(s.ghosts[0],f,ghost0,.17+.10*Math.sin(front*Math.PI),true);poseClone(s.ghosts[1],f,ghost1,.14+.12*Math.sin(front*Math.PI),true);
  for(let i=0;i<2;i++){const c=i?ghost1:ghost0;ringAt(s,s.rings[4+i],c.clone().add(V(0,.06,0)),.64+i*.08,MIRAGE,[Math.PI/2,0,s.t*4+i],.7);}
 }
 if(k&&!["morph","decoy","counter"].includes(k)){
  const tar=chest.clone().add(V(f.facing*.65,k==="mirrorlaunch"?.50:.02,0)),phase=Math.sin(p*Math.PI*4);
  hand(f,s,e,"R",tar.clone().add(V(0,.1*phase,.19)),w*.84);hand(f,s,e,"L",tar.clone().add(V(0,-.1*phase,-.19)),w*.82);
  if(t>=spec.activeStart-.10)for(const side of ["R","L"]){let h=wp(e,f,side+"_Hand");segment(s,h,h.clone().add(V(f.facing*.33,.13*Math.sin(s.t*15),side==="R"?.07:-.07)),.045,MIRAGE,.85);}
 }
 if(k==="masque"&&t>=spec.activeStart-.11){const c=wp(e,opp,"Chest");for(let i=0;i<8;i++){const ang=s.t*7+i*Math.PI/4,p0=c.clone().add(V(Math.cos(ang)*.80,Math.sin(ang)*.72,.22));at(s,s.shards[i],p0);s.shards[i].rotation.set(ang,ang*2,s.t*3);s.shards[i].scale.set(.055,.18,.055);s.shards[i].material.color.setHex(MIRAGE);s.shards[i].material.opacity=.85;}}
}
export function update(f,opp,dt,e,spec){
 init(f,e);const s=f.v9OBM;s.t+=dt;s.n=0;s.g.updateWorldMatrix(true,false);
 for(const m of s.g.children)m.visible=false;
 const k=f.actionState==="attack"&&spec?.power?spec.v9:null,t=k?f.moveTimer:0,p=cl(t/(spec?.duration||1));
 if(f.def.id==="optic_blaze"){if(k)optic(f,s,e,opp,k,spec,t,p);}
 else if(f.def.id==="cobalt_brute")beast(f,s,e,opp,k,spec,t,p,dt);
 else mirage(f,s,e,opp,k,spec,t,p,dt);
 if(s.linger>0){s.linger=Math.max(0,s.linger-dt);const c=f.def.id==="optic_blaze"?OPT:f.def.id==="cobalt_brute"?BEAST:MIRAGE;
  ringAt(s,s.rings[7],s.hit.clone().add(V(0,.02,0)),.35+1.3*(1-s.linger/.34),c,[0,Math.PI/2,s.t*2],s.linger/.34*.85);}
}
export function impact(f,opp,spec,pos,e){
 if(!spec?.v9)return;const s=f.v9OBM;if(!s)return;s.hit.copy(pos);s.linger=.34;
 const c=kits[f.def.id].color;e._spawnParticles(pos, spec.finisher?21:12,c,{speed:spec.finisher?6.3:4.5,dirX:f.facing,life:.34,scale:1.06});
 if(spec.finisher||["grapple","slam","burst","crush"].includes(spec.v9)){e._spawnShockwave(pos,c,spec.finisher?4.1:2.8,f.facing);if(spec.knockdown)e._spawnShockwave(V(opp.x,.065,0),c,2.9);}
}
