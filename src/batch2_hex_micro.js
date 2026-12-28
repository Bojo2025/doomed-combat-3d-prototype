// V8: independently authored signature spellcasting & quantum combat.
// All effect geometry is pooled per fighter. Only the two designated rigs are modified.
import * as T from "../vendor/three.module.min.js";
export const kits={
 hex_sovereign:{color:"#83ff6a",powers:[["HX_VOLLEY","Rune Volley","projectile",2.8],["HX_SHIFT","Mirror Shift","counter",3.3],["HX_SNARE","Chrono Snare","trap",4.2],["HX_DAGGER","Illusion Dagger","blade",2.8]],combos:[["Emerald Weave",["HX_VOLLEY","HX_SNARE","HX_WEAVE"]],["Phantom Ambush",["HX_SHIFT","HX_DAGGER","HX_AMBUSH"]]],super:["Timeline Unravel",["HX_SNARE","HX_CLOCK","HX_UNRAVEL"]],passive:"Mystic sigils suspend enemies for airborne follow-ups.",intro:"Your moment ends here.",voice:["Runes arise!","Through the mirror!","Time, bind!","Phantom blade!"],finisher:"Timeline unravel!"},
 micro_strike:{color:"#ff4768",powers:[["MS_SHRINK","Shrink & Evade","counter",3.1],["MS_BLINK","Quantum Blink","burst",2.8],["MS_STOMP","Giant Stomp","wave",3.5],["MS_SURGE","Mass Surge","launch",3.2]],combos:[["Micro Barrage",["MS_BLINK","MS_SUSPEND","MS_STING","MS_FLURRY"]],["Colossal Counter",["MS_SHRINK","MS_SURGE","MS_STOMP"]]],super:["Sub-Atomic Overload",["MS_BLINK","MS_SUSPEND","MS_FLURRY","MS_OVERLOAD"]],passive:"Temporary whole-body size shifts alter evasion and impact reach.",intro:"Size is a matter of perspective.",voice:["Too small!","Quantum blink!","Coming down!","Mass surge!"],finisher:"Sub-atomic overload!"}
};
export function specs(p){return {
 HX_VOLLEY:p("HP","cast_wave",.76,.22,.59,8,{field:true,range:6.8,multi:3,fx:"hex",hx:"volley"}),
 HX_SHIFT:p("HP","dodge",.60,.33,.50,14,{field:true,range:2.8,zip:true,evade:true,fx:"hex",hx:"shift"}),
 HX_SNARE:p("HP","cast_trap",.77,.40,.60,13,{field:true,range:6.2,trap:true,trapDuration:.86,trapHeight:.94,fx:"hex",hx:"snare"}),
 HX_DAGGER:p("HP","cast_wave",.57,.28,.48,16,{field:true,range:5.35,fx:"hex",hx:"dagger",launchVy:5.4}),
 HX_WAVE:p("HP","cast_wave",.52,.23,.40,15,{field:true,range:5.3,fx:"hex",hx:"weave",knockdown:true}),
 HX_WEAVE:p("HP","cast_wave",.67,.29,.51,16,{field:true,range:5.4,fx:"hex",hx:"weave",knockdown:true}),
 HX_AMBUSH:p("HP","mech_burst",.58,.30,.47,17,{zip:true,field:true,range:3.2,evade:true,fx:"hex",hx:"ambush",knockdown:true}),
 HX_CLOCK:p("HP","cast_trap",.64,.24,.50,9,{field:true,range:6.8,trap:true,trapDuration:.85,trapHeight:1.15,multi:2,fx:"hex",hx:"clock"}),
 HX_UNRAVEL:p("HP","super_art",.94,.51,.74,27,{field:true,range:7.8,knockdown:true,finisher:true,fx:"hex",hx:"unravel"}),
 MS_SHRINK:p("HP","dodge",.58,.31,.49,13,{field:true,range:2.1,advance:7.5,evade:true,fx:"quantum",ms:"shrink"}),
 MS_BLINK:p("HP","feral_lunge",.49,.23,.38,14,{field:true,range:2.6,zip:true,evade:true,advance:7.8,fx:"quantum",ms:"blink"}),
 MS_STOMP:p("HP","air_knee",.70,.38,.58,19,{field:true,range:3.6,advance:4,leap:3.6,airFollow:true,knockdown:true,fx:"quantum",ms:"stomp",bone:"R_Foot"}),
 MS_SURGE:p("HP","uppercut",.54,.22,.42,17,{field:true,range:2.8,advance:5.2,launchVy:7.5,fx:"quantum",ms:"surge"}),
 MS_SUSPEND:p("HP","uppercut",.42,.17,.32,10,{field:true,range:3,advance:4.1,trap:true,trapDuration:.88,trapHeight:1.1,fx:"quantum",ms:"suspend"}),
 MS_STING:p("HP","cast_burst",.45,.15,.31,8,{field:true,range:3.1,trap:true,trapDuration:.74,trapHeight:1.08,fx:"quantum",ms:"sting"}),
 MS_FLURRY:p("HP","mech_burst",.76,.12,.57,8,{field:true,range:3.2,advance:5.5,trap:true,trapDuration:.8,trapHeight:1.1,multi:4,airFollow:true,fx:"quantum",ms:"flurry"}),
 MS_OVERLOAD:p("HP","super_art",.96,.51,.76,27,{field:true,range:5.5,advance:4.4,knockdown:true,finisher:true,fx:"quantum",ms:"overload"})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion(), UP=V(0,1,0), Z=V(0,0,1);
const cl=x=>T.MathUtils.clamp(x,0,1), mix=T.MathUtils.lerp, ease=x=>{x=cl(x);return x*x*(3-2*x);};
const between=(x,a,b)=>cl((x-a)/Math.max(.001,b-a));
const attackEnvelope=(t,spec)=>ease(t/Math.max(.055,spec.activeStart*.66))*(1-ease((t-spec.activeEnd)/(spec.duration-spec.activeEnd)));
const bp=(e,f,n)=>e._getBoneWorldPos(f,n,V());
const GREEN=0x26e35a,PALE=0xb7f9a1,PURPLE=0xcf40ed,RED=0xf52e52,CYAN=0x29cce8;
const M=(geo,col,opacity=.85)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:col,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
const tor=(r,w,col,segments=40)=>{const m=M(new T.TorusGeometry(r,w,6,segments),col,.88);m.material.blending=T.NormalBlending;m.material.toneMapped=false;return m;};
function place(g,m,p){g.updateWorldMatrix(true,false);m.position.copy(g.worldToLocal(p.clone()));}
function orient(g,m,worldRotation){m.quaternion.copy(g.getWorldQuaternion(Q()).invert().multiply(worldRotation));}
function plane(g,m,axis,angle){orient(g,m,new T.Quaternion().setFromUnitVectors(Z,axis).multiply(new T.Quaternion().setFromAxisAngle(Z,angle)));}
function save(f,s,b){if(b&&!s.pose.has(b))s.pose.set(b,{q:b.quaternion.clone(),p:b.position.clone(),scale:b.scale.clone()});}
function aim(f,s,b,child,target,w=1){
 if(!b||!child||!b.parent)return;
 const pos=b.getWorldPosition(V()),old=child.getWorldPosition(V()).sub(pos).normalize(),next=target.clone().sub(pos).normalize();
 if(old.lengthSq()<.001||next.lengthSq()<.001)return;
 save(f,s,b);
 const q=Q().setFromUnitVectors(old,next).multiply(b.getWorldQuaternion(Q()));
 q.premultiply(b.parent.getWorldQuaternion(Q()).invert());b.quaternion.slerp(q,w);b.updateWorldMatrix(true,true);
}
// Anatomical two-bone arm IK; never change limb lengths. Both wrists remain in
// front of the chest even while turning, darting or transitioning into recovery.
function hand(e,f,s,side,target,weight=1){
 const b=f.rig.bones,upper=b[side+"_UpperArm"],lower=b[side+"_Forearm"],tip=b[side+"_Hand"];
 if(!upper||!lower||!tip)return;
 const shoulder=upper.getWorldPosition(V()),elbow=lower.getWorldPosition(V()),wrist=tip.getWorldPosition(V());
 const chest=bp(e,f,"Chest"),l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(wrist);
 if(Math.min(l1,l2)<.01)return;
 const goal=wrist.clone().lerp(target,weight);
 goal.x=f.facing*Math.max(f.facing*goal.x,f.facing*chest.x+.19);
 const d=goal.sub(shoulder),len=T.MathUtils.clamp(d.length(),.07,l1+l2-.018),axis=d.normalize();
 const lateral=Math.sign(shoulder.z-chest.z)||(side==="L"?-f.facing:f.facing);
 const pole=V(-f.facing*.08,-1,lateral*.28);
 pole.addScaledVector(axis,-pole.dot(axis)).normalize();
 const along=(l1*l1-l2*l2+len*len)/(2*len),off=Math.sqrt(Math.max(0,l1*l1-along*along));
 aim(f,s,upper,lower,shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,off));
 aim(f,s,lower,tip,shoulder.clone().addScaledVector(axis,len));
}
// Ring geometry is solid, lit by additive layered cores, not wireframe.
function sigil(col,col2){
 const g=new T.Group();g.add(tor(.71,.019,col,6),tor(.55,.012,col2,6),tor(.88,.018,col,48),tor(.96,.007,col2,48));
 const ticks=new T.InstancedMesh(new T.BoxGeometry(.035,.16,.027),new T.MeshBasicMaterial({color:col2,transparent:true,opacity:.84,depthWrite:false,blending:T.NormalBlending,toneMapped:false}),18),d=new T.Object3D();
 for(let i=0;i<18;i++){const a=i*Math.PI/9;d.position.set(Math.cos(a)*.82,Math.sin(a)*.82,0);d.rotation.z=a-Math.PI/2;d.updateMatrix();ticks.setMatrixAt(i,d.matrix);}
 g.add(ticks);return g;
}
function runeOrb(col,col2){
 const g=new T.Group();const core=M(new T.IcosahedronGeometry(.18,1),col2,.92),halo=M(new T.IcosahedronGeometry(.27,1),col,.26),r=tor(.29,.017,col,6),r2=tor(.35,.011,col2,6);r2.rotation.y=Math.PI/2;
 g.add(core,halo,r,r2);return g;
}
function dagger(col){
 const g=new T.Group();const b=M(new T.ConeGeometry(.079,.62,4),col,.95),glow=M(new T.ConeGeometry(.13,.7,4),PALE,.20),handle=M(new T.CylinderGeometry(.032,.045,.22,6),0xcbff9f),h=M(new T.BoxGeometry(.27,.047,.065),PURPLE);
 b.material.blending=h.material.blending=T.NormalBlending;b.material.toneMapped=h.material.toneMapped=false;
 b.position.y=.32;glow.position.y=.32;handle.position.y=-.13;g.add(glow,b,h,handle);return g;
}
function sticks(num,opacity=.90,rounded=false){
 const m=new T.InstancedMesh(rounded?new T.CapsuleGeometry(.5,1,4,8):new T.CylinderGeometry(1,1,1,6),new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}),num);
 m.userData.rounded=rounded;m.frustumCulled=false;m.count=0;return m;
}
function segments(g,m,list){
 const d=new T.Object3D(),a=V(),b=V(),delta=V(),col=new T.Color();
 g.updateWorldMatrix(true,false);const max=m.instanceMatrix.count;let i=0;
 for(const item of list){if(i>=max)break;
  a.copy(item[0]);g.worldToLocal(a);b.copy(item[1]);g.worldToLocal(b);delta.copy(b).sub(a);
  if(delta.lengthSq()<1e-7)continue;
  d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(UP,delta.clone().normalize());d.scale.set(item[2]*(m.userData.rounded?2:1),delta.length()*(m.userData.rounded?.60:1),item[2]*(m.userData.rounded?2:1));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,col.set(item[3]));i++;
 }
 m.count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
}
const BODY=[["Hips","Chest",.14],["Chest","Head",.12],["L_UpperArm","L_Forearm",.075],["L_Forearm","L_Hand",.064],["R_UpperArm","R_Forearm",.075],["R_Forearm","R_Hand",.064],["L_Thigh","L_Shin",.095],["L_Shin","L_Foot",.075],["R_Thigh","R_Shin",.095],["R_Shin","R_Foot",.075]];
function silhouette(e,f){
 const list=BODY.map(([a,b,r])=>[bp(e,f,a),bp(e,f,b),r]);const h=bp(e,f,"Head");list.push([h.clone().add(V(0,-.08,0)),h.clone().add(V(0,.09,0)),.113]);return list;
}
function ghosts(s,e,f,origins,col,scale=1,pose=null){
 const base=pose||silhouette(e,f),center=pose?s.origin:bp(e,f,"Chest"),all=[];
 for(let i=0;i<origins.length;i++)for(const[a,b,r]of base){
  const p=origins[i],col2=i%2?col:col===RED?CYAN:PALE;
  all.push([a.clone().sub(center).multiplyScalar(scale).add(p),b.clone().sub(center).multiplyScalar(scale).add(p),r*scale,col2]);
 }
 segments(s.g,s.ghosts,all);
}
function beam(s,e,f,target,q,col,whip=false){
 const start=bp(e,f,"R_Hand"),pieces=[];let prev=start;const d=target.clone().sub(start),dist=d.length(),front=V(f.facing,0,0);
 for(let i=1;i<=13;i++){
  const u=i/13,p=start.clone().lerp(target,u),wave=Math.sin(Math.PI*u);
  if(whip){p.y+=Math.sin(u*5+q*9)*.42*wave;p.z+=.32*wave*Math.cos(u*5-q*8);}
  else {p.y+=Math.sin(i*2.6+q*34)*.15*wave;p.z+=.11*wave*Math.sin(i*5);}
  pieces.push([prev,p,.052*(1-u*.62),col],[prev,p,.016,0xffffff]);if(!whip&&i%3===0){const tip=p.clone().addScaledVector(front,.18).add(V(0,.24*Math.sin(i+q*26),.12));pieces.push([p,tip,.021,CYAN]);}
  prev=p;
 }segments(s.g,s.beams,pieces);
}
export function init(f,e){
 const s={pose:new Map(),base:f.rig.rootGroup.scale.clone(),g:new T.Group(),fired:false,life:0,lastTick:-1};f.hexMicro=s;f.rig.rootGroup.add(s.g);s.g.name="Batch2HexMicroFX";
 const hex=f.def.id==="hex_sovereign",col=hex?GREEN:RED,col2=hex?PURPLE:CYAN;
 s.glyph=sigil(col,col2);s.glyph2=sigil(col2,col);s.glyph3=sigil(col,hex?PALE:CYAN);s.g.add(s.glyph,s.glyph2,s.glyph3);
 s.orbs=Array.from({length:3},()=>runeOrb(col,col2));s.g.add(...s.orbs);
 s.daggers=[dagger(col),dagger(col)];s.g.add(...s.daggers);
 s.beams=sticks(90,.86);s.ghosts=sticks(60,.39,true);s.orbit=sticks(44,.66);s.g.add(s.beams,s.ghosts,s.orbit);
 s.fragments=new T.InstancedMesh(new T.OctahedronGeometry(.13,0),new T.MeshBasicMaterial({transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}),18);s.fragments.frustumCulled=false;s.g.add(s.fragments);
 s.g.children.forEach(o=>o.visible=false);
}
export function restore(f){
 const s=f.hexMicro;if(!s)return;
 for(const[b,r]of s.pose){b.quaternion.copy(r.q);b.scale.copy(r.scale);b.position.copy(r.p);}s.pose.clear();
 if(s.dimRenderer){s.dimRenderer.toneMappingExposure=s.originalExposure;delete s.dimRenderer.__hexDim;s.dimRenderer=null;}
 f.rig.rootGroup.scale.copy(s.base);s.g.scale.setScalar(1);f.rig.rootGroup.updateMatrixWorld(true);
}
export function start(f,opp,e,spec,key){
 const s=f.hexMicro;if(!s)return;
 s.key=key;s.fired=false;s.blinked=false;s.lastTick=-1;s.origin=bp(e,f,"Chest");s.originPose=silhouette(e,f);
 s.target=bp(e,opp,"Chest");s.hand0=bp(e,f,"R_Hand");
}
function wave(e,f,target,size,col){
 e._spawnShockwave(target,col,size,f.facing);e._spawnParticles(target,12,col,{speed:4.5,life:.31,scale:1.05});
}
function rune(s,g,p,r,axis,angle){g.visible=true;place(s.g,g,p);plane(s.g,g,axis,angle);g.scale.setScalar(r);}
function shards(s,center,q,col,col2,radius){
 const el=s.fragments,d=new T.Object3D(),c=new T.Color();el.visible=true;el.count=18;
 for(let i=0;i<18;i++){const a=i*2.40+q*8,rad=radius*(.45+(i%5)*.14),p=center.clone().add(V(Math.cos(a)*rad,Math.sin(a)*rad*.68,(i%3-1)*.19));d.position.copy(s.g.worldToLocal(p));d.rotation.set(q*8+i,q*7-i,q*11+i);d.scale.setScalar(.55+q*.68);d.updateMatrix();el.setMatrixAt(i,d.matrix);el.setColorAt(i,c.set(i%2?col:col2));}
 el.instanceMatrix.needsUpdate=true;if(el.instanceColor)el.instanceColor.needsUpdate=true;
}
function blink(f,opp,e,s,t,when){
 if(s.blinked||t<when)return;
 s.blinked=true;const dx=opp.x-f.x,sign=Math.sign(dx)||f.facing;
 const gap=Math.abs(dx),x=f.x+sign*Math.min(3.1,Math.max(0,gap-.88));
 f.x=x;f.vx=0;f.rig.rootGroup.position.x=x;f.rig.rootGroup.updateMatrixWorld(true);
}
function fadeActor(f,alpha){
 for(const {m,opacity,transparent,depthWrite} of f.materialBase||[]){
  m.opacity=opacity*alpha;m.transparent=alpha<.999||transparent;m.depthWrite=alpha>.95&&depthWrite;
 }
}
function hexUpdate(f,opp,dt,e,s,k,t,q,spec){
 const w=attackEnvelope(t,spec),chest=bp(e,f,"Chest"),target=bp(e,opp,"Chest");
 const front=V(f.facing,0,0),ground=["snare","clock","unravel"].includes(k);
 // Casting gestures vary by move: wide spread for trap/super, one directing hand for missiles,
 // compact guard for teleport/recovery. All goals face the actual opponent.
 for(const side of ["R","L"]){
  const sign=Math.sign(bp(e,f,side+"_UpperArm").z-chest.z)||(side==="R"?f.facing:-f.facing),reach=ground?.34+.22*w:side==="R"?.34+.20*w:.30+.08*w;
  const y=ground?.18+w*.29:k==="ambush"?-.01+w*.04:.12+w*.12;
  hand(e,f,s,side,chest.clone().addScaledVector(front,reach).add(V(0,y,sign*(ground?.36:.22))),1);
 }
 if(k==="volley"||k==="dagger"){
  const count=k==="volley"?3:2,arr=k==="volley"?s.orbs:s.daggers;
  for(let i=0;i<count;i++){
   const shotAt=spec.activeStart+i*.10,launch=Math.max(.04,shotAt-.19),p=between(t,launch,shotAt),m=arr[i];
   if(t<launch-.045||t>shotAt+.055)continue;
   const start=bp(e,f,i%2?"L_Hand":"R_Hand"),end=target.clone().add(V(0,(i-1)*.10,(i%2?.12:-.12)));
   const pos=start.clone().lerp(end,p).add(V(0,Math.sin(Math.PI*p)*.32,Math.sin(Math.PI*p)*(i-1)*.26));
   m.visible=true;place(s.g,m,pos);m.scale.setScalar(k==="volley"?.88:1);
   if(k==="dagger")orient(s.g,m,Q().setFromUnitVectors(UP,end.clone().sub(start).normalize()));
   else m.rotation.set(t*5+i,t*9,t*8);
  }
  beam(s,e,f,target.clone().lerp(bp(e,f,"R_Hand"),.83),q,GREEN);
 }
 if(k==="shift"||k==="ambush"){
  if(t<.29){const alpha=1-.86*ease(t/.14)*(1-ease((t-.18)/.12));fadeActor(f,alpha);}
  blink(f,opp,e,s,t,.16);const here=bp(e,f,"Chest");
  rune(s,s.glyph,s.origin,.68,V(1,0,0),t*7);
  rune(s,s.glyph2,here,.67,V(1,0,0),-t*9);
  if(t<.43)ghosts(s,e,f,[s.origin,s.origin.clone().lerp(here,.42),here.clone().add(V(-f.facing*.12,0,.18))],GREEN,.98,s.originPose);
  if(k==="ambush"&&t>.22)beam(s,e,f,target,q,PURPLE);
 }
 if(ground){
  const charge=ease(t/spec.activeStart),fade=1-ease((t-spec.activeEnd)/(spec.duration-spec.activeEnd)),r=(k==="unravel"?2.0:1.15)*(.5+.5*charge);
  const floor=V(opp.x,.047,0);
  rune(s,s.glyph,floor,r,UP,t*3.5);
  rune(s,s.glyph2,target.clone().add(V(0,.10,0)),r*.68,V(1,0,.15).normalize(),-t*5.7);
  rune(s,s.glyph3,target.clone().add(V(0,.58,0)),r*.76,V(0,.7,.7).normalize(),t*5.2);
  if(k==="unravel"){
   // The victim's geometric reality cage expands and then collapses inward.
   const collapse=ease((t-spec.activeStart)/.18);
   rune(s,s.glyph,floor,mix(r+.48,.22,collapse),UP,t*6);
   rune(s,s.glyph2,target,mix(1.65,.24,collapse),V(0.8,.3,.3).normalize(),t*7);
   rune(s,s.glyph3,target.clone().add(V(0,.20,0)),mix(1.95,.32,collapse),V(.2,.6,1).normalize(),-t*6);
   shards(s,target,q,GREEN,PURPLE,mix(2.15,.56,collapse)*fade);
   beam(s,e,f,target,q,PURPLE,true);
   if(e.renderer&&q>.15&&q<.86&&!e.renderer.__hexDim){s.dimRenderer=e.renderer;s.originalExposure=e.renderer.toneMappingExposure;e.renderer.__hexDim=true;e.renderer.toneMappingExposure=s.originalExposure*(1-.40*Math.sin(Math.PI*between(q,.15,.86)));}
  }else beam(s,e,f,target,q,GREEN,true);
 }
 if(k==="weave"){
  rune(s,s.glyph,bp(e,f,"R_Hand"),.45,V(f.facing,0,0),t*9);beam(s,e,f,target,q,GREEN,true);
  rune(s,s.glyph2,target,.78*attackEnvelope(t,spec)+.2,V(.6,.3,.6).normalize(),-t*5);
 }
}
function microSize(k,t,q,spec){
 const env=attackEnvelope(t,spec);
 if(k==="shrink"||k==="blink"){const low=k==="shrink"?.20:.25;const shrink=ease(t/.105),grow=ease((t-spec.activeStart*.59)/Math.max(.075,spec.activeStart*.41));return 1-(1-low)*shrink*(1-grow);}
 if(k==="stomp")return 1+.51*env;
 if(k==="surge")return 1+.23*env;
 if(k==="suspend")return 1+.15*env;
 if(k==="flurry"){const reduced=mix(.26,.95,ease(.5+.5*Math.cos(t*31)));return mix(1,reduced,ease(t/.075)*(1-ease((t-spec.activeEnd)/.15)));}
 if(k==="overload"){const shrink=ease(t/.10),grow=ease((t-.36)/.15);return mix(1,.26,shrink)*(1-grow)+(1+.70*env)*grow;}
 return 1;
}
function enlarge(f,s,name,scale){
 const b=f.rig.bones[name];if(!b)return;save(f,s,b);b.scale.multiplyScalar(scale);
}
function microUpdate(f,opp,dt,e,s,k,t,q,spec){
 let size=cl(microSize(k,t,q,spec)/1.8)*1.8;size=Math.max(.18,size);
 if(size>1.12){const gap=Math.abs(opp.x-f.x),clearance=.85+(size-1)*.70;if(gap<clearance){f.x=T.MathUtils.clamp(opp.x-f.facing*clearance,-6.8,6.8);f.rig.rootGroup.position.x=f.x;}}
 f.rig.rootGroup.scale.copy(s.base).multiplyScalar(size);s.g.scale.setScalar(1/size);f.rig.rootGroup.updateMatrixWorld(true);
 if(f.contactShadow)f.contactShadow.scale.multiplyScalar(Math.max(.25,size));
 const chest=bp(e,f,"Chest"),target=bp(e,opp,"Chest"),env=attackEnvelope(t,spec),front=V(f.facing,0,0);
 for(const side of ["R","L"]){
  const sg=Math.sign(bp(e,f,side+"_UpperArm").z-chest.z)||(side==="R"?f.facing:-f.facing),attack=side==="R"||k==="flurry"||k==="overload"||k==="sting";
  const forward=(attack?.35+.21*env:.29)*size;
  const height=(k==="surge"||k==="suspend"?(.08+(attack?.34:0)*env):.15)*size;
  const offset=V(0,height,sg*.20*size);
  if(k==="flurry"){offset.y+=Math.sin(t*31+(side==="L"?Math.PI:0))*.16*size;}
  hand(e,f,s,side,chest.clone().addScaledVector(front,forward).add(offset),1);
 }
 // Enlarged terminal bones are deliberately bounded and restored every tick.
 // Smooth global scaling plus modest hand/boot scale gives oversized impacts without ribbon-like translations.
 if(k==="surge"||k==="overload")enlarge(f,s,"RightHand",1+env*.46);
 if(k==="overload")enlarge(f,s,"LeftHand",1+env*.36);
 if(k==="stomp")enlarge(f,s,"RightFoot",1+env*.42);
 f.rig.rootGroup.updateMatrixWorld(true);
 rune(s,s.glyph,V(f.x,.045,0),.82+.26*Math.sin(t*15)**2,UP,t*7);
 if(k==="shrink"||k==="blink"){
  const path=[s.origin,s.origin.clone().lerp(chest,.40),s.origin.clone().lerp(chest,.68)];
  ghosts(s,e,f,path,RED,Math.max(.22,size)*.73,s.originPose);
  beam(s,e,f,chest.clone().add(V(-f.facing*.65,.09,.06)),q,CYAN);
 }
 if(k==="flurry"||k==="suspend"||k==="overload"){
  const mini=k==="flurry"||t<.44&&k==="overload",pts=[];
  for(let i=0;i<(mini?5:2);i++){const a=t*20+i*Math.PI*2/(mini?5:2);pts.push(target.clone().add(V(Math.cos(a)*.62,Math.sin(a)*.54,(i%2?.18:-.14))));}
  ghosts(s,e,f,pts,RED,mini?.38:.49,s.originPose);
  const arcs=[];for(let j=0;j<3;j++){let prev=null;for(let i=0;i<=11;i++){const a=t*15+j*2.1+i*.20,rad=.61+j*.11;const p=target.clone().add(V(Math.cos(a)*rad,Math.sin(a)*rad*.69,.12*Math.sin(a+j)));if(prev)arcs.push([prev,p,.025,j%2?RED:CYAN]);prev=p;}}segments(s.g,s.orbit,arcs);
  rune(s,s.glyph2,target,.75+env*.4,V(0,.35,1).normalize(),t*8);
  beam(s,e,f,target,q,CYAN);
 }
 if(k==="sting"||k==="surge"||k==="stomp"){
  const p=k==="stomp"?bp(e,f,"R_Foot"):bp(e,f,"R_Hand");
  rune(s,s.glyph2,p,.30+env*.30,V(1,.26,0).normalize(),t*9);
  if(k==="sting")beam(s,e,f,target,q,CYAN);
  if(k==="stomp")rune(s,s.glyph3,V(opp.x,.054,0),.6+env*1.2,UP,t*5);
 }
 if(k==="overload"&&t>.42){
  rune(s,s.glyph3,V(opp.x,.051,0),.9+env*1.75,UP,-t*9);
  shards(s,target,q,RED,CYAN,.8+env*1.45);
 }
}
export function update(f,opp,dt,e,spec){
 const s=f.hexMicro;if(!s)return;const k=f.actionState==="attack"?(spec?.hx||spec?.ms):null,t=k?f.moveTimer:0,d=spec?.duration||1,q=cl(t/d);
 for(const m of s.g.children){m.visible=false;}s.g.scale.setScalar(1);
 s.life=Math.max(0,s.life-dt);
 if(k){
  if(f.def.id==="hex_sovereign")hexUpdate(f,opp,dt,e,s,k,t,q,spec);
  else microUpdate(f,opp,dt,e,s,k,t,q,spec);
  if(t>=spec.activeStart&&!s.fired){s.fired=true;const ground=["snare","clock","stomp","overload","unravel"].includes(k);wave(e,f,ground?V(opp.x,.08,0):bp(e,f,"R_Hand"),ground?2.8:1.25,f.def.id==="hex_sovereign"?"#81ff61":"#ff4167");}
 }
 if(s.life>0&&!k){rune(s,s.glyph3,V(s.lastX,.061,0),1+(1-s.life/.48)*.5,UP,s.life*8);}
}
export function impact(f,opp,spec,pos,e){
 const s=f.hexMicro;if(!s||!(spec.hx||spec.ms))return;
 s.life=.48;s.lastX=opp.x;
 const hex=!!spec.hx,col=hex?"#a3ff68":"#ff5779";
 wave(e,f,pos.clone(),spec.finisher?3.7:1.65,col);
 if(spec.finisher){wave(e,f,V(opp.x,.08,0),4.8,hex?"#e78aff":"#70edff");e._spawnParticles(pos,20,col,{speed:6.7,life:.42,scale:1.28});}
}
