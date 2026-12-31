// V9 psychic and arcane combat: original designs for Mind X, Witch X and DoomZilla.
// All geometry is pooled per combatant; the normal engine owns damage, cooldown, meter,
// blocking, hit-stop, AI, knockdowns and the common animation/state machine.
import * as T from "../vendor/three.module.min.js";
import {initDoomzillaFx,updateDoomzillaFx} from "./doomzilla_fx.js?v=combat-v10-final";
export const kits={
 mind_sovereign:{color:"#57dfff",powers:[["MX_LANCE","Psionic Lance","projectile",2.8],["MX_FREEZE","Mind Freeze","trap",4.2],["MX_SHIELD","Neural Shield","shield",4.6],["MX_MANIP","Mental Manipulation","launch",3.8]],combos:[["Neural Barrage",["MX_LANCE","MX_FREEZE","MX_BARRAGE"]],["Psychic Overload",["MX_MANIP","MX_LANCE","MX_CRUSH"]]],super:["Mindstorm",["MX_FREEZE","MX_BARRAGE","MX_MINDSTORM"]],passive:"The neural helmet amplifies psychic fields; defensive shielding is time limited.",intro:"Every thought betrays your next move.",voice:["Psionic lance!","Mind freeze!","Neural shield!","Your mind is mine!"],finisher:"Mindstorm!"},
 crimson_hex:{color:"#ff345e",powers:[["WX_BOLTS","Hex Bolts","projectile",2.8],["WX_WARP","Reality Warp","trap",4.0],["WX_GRIP","Telekinetic Grip","launch",3.9],["WX_BARRIER","Chaos Barrier","shield",4.6]],combos:[["Scarlet Weave",["WX_BOLTS","WX_WARP","WX_WEAVE"]],["Arcane Cataclysm",["WX_GRIP","WX_WEAVE","WX_CATACLYSM"]]],super:["Chaos Annihilation",["WX_WARP","WX_GRIP","WX_CHAOS"]],passive:"Chaos magic shapes temporary traps and an absorbing scarlet barrier.",intro:"Reality is mine to shape.",voice:["Hex bolts!","Reality warp!","Rise and fall!","Chaos barrier!"],finisher:"Chaos annihilation!"},
 lord_doom:{color:"#ff263e",powers:[["LD_RAY","Ion Gauntlet","projectile",2.9],["LD_AEGIS","Sovereign Aegis","shield",4.7],["LD_RIFT","Aether Rift","vanish",3.8],["LD_GRAV","Gravity Edict","trap",4.1]],combos:[["Overlord Circuit",["LD_RAY","LD_GRAV","LD_SURGE"]],["Iron Dominion",["LD_RIFT","LD_RAY","LD_IMPACT"]]],super:["Dominion Absolute",["LD_GRAV","LD_SURGE","LD_DOMINION"]],passive:"Crimson plasma conduits project short-lived armored wards and distort space.",intro:"The age of my dominion has arrived.",voice:["Ion gauntlet!","Aegis engaged!","Through the rift!","Gravity obeys!"],finisher:"Dominion absolute!"}
};
export function specs(p){return {
 // Ranged casts use a genuinely damaging, range-gated field: the pooled emissive
 // bolts travel to the target precisely on the active frame, not decorative placeholders.
 MX_LANCE:p("HP","cast_wave",.70,.27,.55,8,{field:true,range:6.4,multi:3,fx:"prism",mindArc:"lance",hitstop:.053}),
 MX_FREEZE:p("HP","cast_trap",.65,.30,.50,12,{field:true,range:5.9,trap:true,trapDuration:.74,trapHeight:.32,fx:"prism",mindArc:"freeze"}),
 MX_SHIELD:p("LP","block",.39,.14,.28,0,{buff:"barrier",buffTime:1.38,fx:"prism",mindArc:"shield"}),
 MX_MANIP:p("HP","cast_burst",.79,.38,.60,17,{field:true,range:4.7,launchVy:7.4,knockback:3.2,fx:"prism",mindArc:"manip",hitstop:.065}),
 MX_BARRAGE:p("HP","cast_wave",.77,.25,.61,8,{field:true,range:6.0,multi:3,trap:true,trapDuration:.48,trapHeight:.74,fx:"prism",mindArc:"barrage"}),
 MX_CRUSH:p("HP","cast_burst",.66,.31,.51,22,{field:true,range:5.5,knockdown:true,fx:"prism",mindArc:"crush",hitstop:.075}),
 MX_MINDSTORM:p("HP","super_art",1.05,.48,.80,27,{field:true,range:7.5,knockdown:true,finisher:true,fx:"prism",mindArc:"mindstorm",hitstop:.115}),
 WX_BOLTS:p("HP","cast_wave",.68,.25,.52,8,{field:true,range:6.1,multi:3,fx:"hex",mindArc:"bolts"}),
 WX_WARP:p("HP","cast_trap",.75,.36,.60,13,{field:true,range:5.6,trap:true,trapDuration:.78,trapHeight:.78,fx:"hex",mindArc:"warp",hitstop:.055}),
 WX_GRIP:p("HP","cast_burst",.79,.35,.59,17,{field:true,range:4.6,launchVy:8.2,knockback:3.6,fx:"hex",mindArc:"grip",hitstop:.07}),
 WX_BARRIER:p("LP","block",.39,.14,.29,0,{buff:"barrier",buffTime:1.45,fx:"hex",mindArc:"shield"}),
 WX_WEAVE:p("HP","cast_wave",.63,.25,.50,14,{field:true,range:5.3,launchVy:4.7,fx:"hex",mindArc:"weave"}),
 WX_CATACLYSM:p("HP","cast_burst",.76,.38,.61,21,{field:true,range:5.6,knockdown:true,fx:"hex",mindArc:"cataclysm",hitstop:.075}),
 WX_CHAOS:p("HP","super_art",1.09,.49,.84,28,{field:true,range:7.6,advance:1.5,leap:2.7,airFollow:true,knockdown:true,finisher:true,fx:"hex",mindArc:"chaos",hitstop:.12}),
 LD_RAY:p("HP","cast_wave",.60,.25,.47,15,{field:true,range:6.6,fx:"mech",mindArc:"ray"}),
 LD_AEGIS:p("LP","block",.42,.16,.32,0,{buff:"barrier",buffTime:1.55,fx:"guard",mindArc:"shield"}),
 LD_RIFT:p("HP","feral_lunge",.66,.33,.50,17,{field:true,range:3.2,zip:true,evade:true,advance:4.5,fx:"mech",mindArc:"rift"}),
 LD_GRAV:p("HP","cast_trap",.76,.34,.59,14,{field:true,range:5.4,trap:true,trapDuration:.78,trapHeight:.92,fx:"hex",mindArc:"gravity"}),
 LD_SURGE:p("HP","cast_wave",.69,.28,.55,9,{field:true,range:5.9,multi:2,fx:"mech",mindArc:"surge"}),
 LD_IMPACT:p("HP","cast_burst",.72,.32,.53,22,{field:true,range:3.1,advance:4.2,knockdown:true,fx:"slam",mindArc:"impact",hitstop:.075}),
 LD_DOMINION:p("HP","super_art",1.10,.50,.84,29,{field:true,range:7.6,knockdown:true,finisher:true,fx:"mech",mindArc:"dominion",hitstop:.125})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion(), UP=V(0,1,0),Z=V(0,0,1);
const cl=x=>T.MathUtils.clamp(x,0,1),smooth=x=>{x=cl(x);return x*x*(3-2*x);};
const bp=(e,f,n)=>e._getBoneWorldPos(f,n,V());
const M=(g,c,o=.9)=>new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false}));
const tor=(r,w,c,n=40)=>M(new T.TorusGeometry(r,w,6,n),c,.83);
const colors={mind_sovereign:[0x28d4ff,0xc9faff,0x3570ff],crimson_hex:[0xff1746,0xffbbcd,0x9e134b],lord_doom:[0xff142c,0xffc2b4,0xff536b]};
const modes={lance:"mind",freeze:"mind",manip:"mind",barrage:"mind",crush:"mind",mindstorm:"mind",bolts:"witch",warp:"witch",grip:"witch",weave:"witch",cataclysm:"witch",chaos:"witch",ray:"doom",rift:"doom",gravity:"doom",surge:"doom",impact:"doom",dominion:"doom"};
function place(s,o,p){o.position.copy(s.g.worldToLocal(p.clone()));o.visible=true;}
function plane(s,o,at,axis,r,angle=0){
 place(s,o,at);o.scale.setScalar(r);
 o.quaternion.copy(s.g.getWorldQuaternion(Q()).invert().multiply(Q().setFromUnitVectors(Z,axis.clone().normalize())).multiply(Q().setFromAxisAngle(Z,angle)));
}
function save(s,b){if(b&&!s.pose.has(b))s.pose.set(b,{q:b.quaternion.clone(),p:b.position.clone()});}
function aim(s,b,c,target,weight=1){
 if(!b||!c||!b.parent)return;
 b.updateWorldMatrix(true,true);
 const at=b.getWorldPosition(V()),d=c.getWorldPosition(V()).sub(at).normalize(),goal=target.clone().sub(at).normalize();
 if(d.lengthSq()<.001||goal.lengthSq()<.001)return;
 save(s,b);const q=Q().setFromUnitVectors(d,goal).multiply(b.getWorldQuaternion(Q()));
 q.premultiply(b.parent.getWorldQuaternion(Q()).invert());b.quaternion.slerp(q,weight);b.updateWorldMatrix(true,true);
}
// Two-bone anatomical IK. Targets stay in front of the chest, including
// cast recovery. Never scales or translates bones.
function hand(e,f,s,side,target,w=1){
 const b=f.rig.bones,upper=b[side+"_UpperArm"],lower=b[side+"_Forearm"],tip=b[side+"_Hand"];
 if(!upper||!lower||!tip)return;
 const shoulder=upper.getWorldPosition(V()),elbow=lower.getWorldPosition(V()),wrist=tip.getWorldPosition(V());
 const chest=bp(e,f,"Chest"),l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(wrist);
 if(Math.min(l1,l2)<.01)return;
 const target2=wrist.clone().lerp(target,w);
 target2.x=f.facing*Math.max(f.facing*target2.x,f.facing*chest.x+.19);
 const delta=target2.sub(shoulder),len=T.MathUtils.clamp(delta.length(),.08,l1+l2-.018),axis=delta.normalize();
 const lateral=Math.sign(shoulder.z-chest.z)||(side==="L"?-f.facing:f.facing),pole=V(-f.facing*.12,-1,lateral*.32);
 pole.addScaledVector(axis,-pole.dot(axis)).normalize();
 const a=(l1*l1-l2*l2+len*len)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-a*a));
 aim(s,upper,lower,shoulder.clone().addScaledVector(axis,a).addScaledVector(pole,h));
 aim(s,lower,tip,shoulder.clone().addScaledVector(axis,len));
}
function aura(col,hot,mode){
 const g=new T.Group();
 // Three fighters each have unique geometry, rather than recoloring the same rune.
 if(mode==="mind"){g.add(tor(.77,.010,col),tor(.61,.017,hot,48),tor(.93,.021,col,60));for(let i=0;i<4;i++){const m=tor(.32+.10*i,.008,i%2?hot:col,36);m.scale.x=.46;m.rotation.z=i*Math.PI/4;g.add(m);}}
 else if(mode==="witch"){g.add(tor(.89,.027,col,60),tor(.71,.015,hot,5),tor(.53,.022,col,7));for(let i=0;i<5;i++){let a=i*Math.PI*2/5,m=M(new T.OctahedronGeometry(.077),hot,.95);m.position.set(Math.cos(a)*.79,Math.sin(a)*.79,0);m.rotation.z=a;g.add(m);}}
 else{g.add(tor(.94,.026,col,6),tor(.78,.022,hot,6),tor(.62,.014,col,12));for(let i=0;i<6;i++){let a=i*Math.PI/3,m=M(new T.BoxGeometry(.17,.065,.04),hot,.85);m.position.set(Math.cos(a)*.86,Math.sin(a)*.86,0);m.rotation.z=a-Math.PI/2;g.add(m);}}
 return g;
}
function orb(col,hot,mode){
 const g=new T.Group();
 const core=M(mode==="doom"?new T.OctahedronGeometry(.18,0):new T.IcosahedronGeometry(.14,1),hot,.94);
 const h=M(new T.SphereGeometry(.26,14,10),col,.19);
 const r=tor(.23,.021,col,mode==="witch"?7:mode==="doom"?6:40);g.add(h,core,r);
 return g;
}
function meshPool(n){
 const m=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),n);
 m.count=0;m.frustumCulled=false;return m;
}
function segments(s,list){
 const g=s.g,m=s.lines,d=s.temp,c=s.tempColor;
 let i=0;for(const [from,to,width,color] of list){if(i>=m.instanceMatrix.count)break;const a=g.worldToLocal(from.clone()),b=g.worldToLocal(to.clone()),dr=b.clone().sub(a),len=dr.length();if(len<1e-4)continue;d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(UP,dr.normalize());d.scale.set(width,len,width);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.setHex(color));i++;}
 m.count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
}
function trace(s,from,to,time,col,hot,w=.035,arc=.10){
 let a=from;for(let i=1;i<=12;i++){const u=i/12,b=from.clone().lerp(to,u);b.y+=Math.sin(u*Math.PI)*Math.sin(u*8-time*18)*arc;b.z+=Math.sin(u*Math.PI)*Math.cos(u*9-time*10)*arc*.6;s.list.push([a,b,w,col],[a,b,w*.30,hot]);a=b;}
}
function dome(c){
 const m=new T.Mesh(new T.SphereGeometry(1,32,20),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 uniforms:{col:{value:new T.Color(c)},time:{value:0},opacity:{value:1}},
 vertexShader:"varying vec3 n,p;void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
 fragmentShader:"varying vec3 n,p;uniform vec3 col;uniform float time,opacity;void main(){float rim=pow(1.-abs(normalize(n).z),2.1);float wave=pow(max(0.,sin(p.y*18.-time*8.)),10.);float pulse=pow(max(0.,sin(atan(p.z,p.x)*12.+time*2.)),16.);gl_FragColor=vec4(mix(col,vec3(1.),rim*.75),opacity*(.042+rim*.65+wave*.17+pulse*.08));}"
 }));return m;
}
export function init(f,e){
 if(f.mindArc)return;
 const col=colors[f.def.id];if(!col)return;
 const mode=f.def.id==="mind_sovereign"?"mind":f.def.id==="crimson_hex"?"witch":"doom";
 const s=f.mindArc={g:new T.Group(),pose:new Map(),time:0,key:"",lastImpact:0,linger:0,blink:false,touched:[],temp:new T.Object3D(),tempColor:new T.Color(),list:[],col,mode};
 f.rig.rootGroup.add(s.g);s.g.name="V9_Arcane_"+mode;
 s.halos=Array.from({length:4},()=>aura(col[0],col[1],mode));
 s.orbs=Array.from({length:8},()=>orb(col[0],col[1],mode));
 s.dome=dome(col[0]);s.lines=meshPool(144);s.shards=new T.InstancedMesh(new T.OctahedronGeometry(.11),new T.MeshBasicMaterial({color:col[0],transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),28);s.shards.frustumCulled=false;
 s.g.add(...s.halos,...s.orbs,s.dome,s.lines,s.shards);
 s.g.children.forEach(o=>o.visible=false);
 if(mode==="doom")s.doomzilla=initDoomzillaFx(f,s.g);
}
export function restore(f){
 const s=f.mindArc;if(!s)return;
 for(const [bone,val] of s.pose){bone.quaternion.copy(val.q);bone.position.copy(val.p);}s.pose.clear();
 for(const [m,em,intensity] of s.touched){if(em)m.emissive.copy(em);m.emissiveIntensity=intensity;}s.touched.length=0;
 f.rig.rootGroup.updateMatrixWorld(true);
}
export function start(f,opp,e,spec,key){
 init(f,e);const s=f.mindArc;if(!s)return;
 s.key=key;s.blink=false;s.origin=bp(e,f,"Chest");s.originX=f.x;s.lastImpact=0;s.linger=0;s.fired=false;
}
function fade(f,alpha){
 for(const {m,opacity,transparent,depthWrite} of f.materialBase||[]){m.transparent=transparent||alpha<.999;m.opacity=opacity*alpha;m.depthWrite=depthWrite&&alpha>.94;}
}
function glowHelmet(f,s,p){
 // Only change helmet-specific materials, not the body. Restore before the next frame.
 for(const item of f.materialBase||[]){const m=item.m;if(!m.emissive||!/(helmet|neural|visor|sensor|titanium)/i.test(m.name||""))continue;
  s.touched.push([m,m.emissive.clone(),m.emissiveIntensity]);m.emissive.setHex(s.col[0]);m.emissiveIntensity=Math.max(m.emissiveIntensity||0,p*2.35);
 }
}
function shards(s,c,rad,t,count=20){
 const m=s.shards,d=s.temp;for(let i=0;i<count;i++){const a=i*2.4+t*5.5,u=.42+(i%5)*.14;const q=c.clone().add(V(Math.cos(a)*rad*u,Math.sin(a)*rad*u*.74,Math.sin(i*4+t*8)*.22*rad));d.position.copy(s.g.worldToLocal(q));d.rotation.set(a,t*8+i,t*11-i);d.scale.set(.52+(i%4)*.2,.76+(i%3)*.33,.60);d.updateMatrix();m.setMatrixAt(i,d.matrix);}m.count=count;m.instanceMatrix.needsUpdate=true;m.visible=true;
}
function guardPose(e,f,s,k,p){
 const chest=bp(e,f,"Chest"),front=V(f.facing,0,0);
 const two=["freeze","manip","crush","mindstorm","warp","grip","cataclysm","chaos","shield","gravity","dominion"].includes(k);
 const low=["crush","cataclysm","impact","dominion"].includes(k)&&p>.56;
 for(const side of ["L","R"]){
  const shoulder=bp(e,f,side+"_UpperArm"),sg=Math.sign(shoulder.z-chest.z)||(side==="R"?f.facing:-f.facing);
  let forward=two?.27+.19*p:side==="R"?.38+.21*p:.29,
      height=low?-.16:two?.11+.27*p:.14+p*.09,spread=two?.25+.10*p:.19;
  if(s.mode==="mind"&&(k==="lance"||k==="barrage")){forward=side==="R"?.26:.36;height=side==="R"?.36:.16;}
  if(k==="shield"){forward=.31;height=.18;spread=.19;}
  if(k==="grip"||k==="manip"||k==="gravity"){height=.31*Math.sin(p*Math.PI)+.10;forward=.42;spread=.21;}
  hand(e,f,s,side,chest.clone().addScaledVector(front,forward).add(V(0,height,sg*spread)),.97);
 }
}
function flightBolts(s,e,f,target,t,spec,k){
 const count=spec.multi||1,head=bp(e,f,"Head").add(V(f.facing*.11,.02,0));
 const isMind=s.mode==="mind",isDoom=s.mode==="doom";
 for(let i=0;i<count;i++){
  const when=spec.activeStart+i*Math.max(.07,(spec.activeEnd-spec.activeStart)/(count+1)),startTime=when-.22;
  if(t<startTime||t>when+.08)continue;
  const u=cl((t-startTime)/.22),a=isMind?head.clone().add(V(0,.035,(i-1)*.10)):bp(e,f,i%2?"L_Hand":"R_Hand");
  const b=target.clone().add(V(0,(i%3-1)*.10,0)),c=a.clone().lerp(b,u).add(V(0,Math.sin(u*Math.PI)*(isMind?.20:.33),Math.sin(u*Math.PI)*(i-1)*.13));
  if(Math.abs(b.x-a.x)>spec.range+1)c.x=a.x+f.facing*Math.min(spec.range,Math.abs(c.x-a.x));
  const m=s.orbs[i];place(s,m,c);m.scale.setScalar(isDoom?1.28:.82+u*.26);m.rotation.set(t*6+i,t*9,t*10+i);
  trace(s,a,c,t,s.col[0],s.col[1],isMind?.019:.037,isMind?.035:.14);
 }
 if(isDoom&&k==="ray"&&t>=spec.activeStart-.09&&t<spec.activeEnd+.08){
  const a=bp(e,f,"R_Hand"),b=a.clone().lerp(target,cl((t-(spec.activeStart-.09))/.09));
  b.x=a.x+Math.sign(b.x-a.x)*Math.min(spec.range,Math.abs(b.x-a.x));trace(s,a,b,t,s.col[0],s.col[1],.062,.055);
 }
}
export function update(f,opp,dt,e,spec){
 init(f,e);const s=f.mindArc;if(!s)return;
 s.time+=dt;s.list.length=0;s.g.children.forEach(o=>o.visible=false);s.g.updateWorldMatrix(true,false);
 s.linger=Math.max(0,s.linger-dt);
 const k=f.actionState==="attack"?spec?.mindArc:null,t=k?f.moveTimer:0,p=k?cl(t/spec.duration):0,front=V(f.facing,0,0);
 const chest=bp(e,f,"Chest"),target=bp(e,opp,"Chest"),within=k&&Math.abs(opp.x-f.x)<=((spec.range||5.8)+.2);
 if(k){
  const envelope=smooth(t/Math.max(.08,spec.activeStart*.63))*(1-smooth((t-spec.activeEnd)/Math.max(.05,spec.duration-spec.activeEnd)));
  guardPose(e,f,s,k,envelope);
  const r=bp(e,f,"R_Hand"),l=bp(e,f,"L_Hand"),h=bp(e,f,"Head").add(V(f.facing*.07,.065,0));
  if(s.mode==="mind"){glowHelmet(f,s,envelope);plane(s,s.halos[0],h,V(f.facing,0,0),.23+.22*envelope,t*3.0);}
  if(["lance","barrage","bolts","ray","surge"].includes(k))flightBolts(s,e,f,target,t,spec,k);
  if(["freeze","warp","gravity","manip","grip"].includes(k)){
   const dest=within?target:chest.clone().addScaledVector(front,spec.range);
   const ground=V(dest.x,.041,0),charge=smooth(t/spec.activeStart),release=smooth((t-spec.activeStart)/.16);
   if(s.mode==="mind"){
    plane(s,s.halos[1],dest,V(1,0,.12),.72+charge*.35,t*5);
    plane(s,s.halos[2],dest.clone().add(V(0,.43,0)),V(.3,.5,.8),.57+.31*charge,-t*6);
    trace(s,h,dest,t,s.col[0],s.col[1],.031,.025);
    if(k==="manip")trace(s,r,dest,t,s.col[2],s.col[1],.039,.06);
   }else if(s.mode==="witch"){
    plane(s,s.halos[1],ground,UP,.6+charge*.85,t*5.5);
    plane(s,s.halos[2],dest,V(.8,.25,.9),.72+.29*charge,-t*5);
    trace(s,r,dest,t,s.col[0],s.col[1],.046,.23);trace(s,l,dest,t+1,s.col[2],s.col[1],.025,.30);
    if(k==="warp")shards(s,dest,.66+charge*.55,t,18);
   }else{
    plane(s,s.halos[1],ground,UP,.75+charge*.68,t*3);
    for(let j=0;j<3;j++){const a=t*6+j*Math.PI*2/3,q=dest.clone().add(V(Math.cos(a)*.53,.16*Math.sin(a),Math.sin(a)*.36));place(s,s.orbs[j],q);s.orbs[j].rotation.set(t+j*.2,t*3+j,t*4);s.orbs[j].scale.setScalar(.85);}
    trace(s,r,dest,t,s.col[0],s.col[1],.041,.11);
   }
   if(k==="manip"||k==="grip"){plane(s,s.halos[3],dest.clone().add(V(0,.19+.52*release,0)),V(0,.6,.8),.56+.21*charge,t*6);}
  }
  if(k==="rift"){
   const vanish=smooth(t/.16)*(1-smooth((t-.21)/.15));fade(f,1-.88*vanish);
   plane(s,s.halos[0],s.origin,V(f.facing,0,0),.76+.25*Math.sin(p*Math.PI),t*7);
   if(!s.blink&&t>.22){s.blink=true;const delta=opp.x-f.x;f.x+=Math.sign(delta||f.facing)*Math.min(3.25,Math.max(0,Math.abs(delta)-.94));f.vx=0;f.rig.rootGroup.position.x=f.x;f.rig.rootGroup.updateMatrixWorld(true);}
   plane(s,s.halos[1],bp(e,f,"Chest"),V(f.facing,0,0),.8,-t*6);
   if(t>.25)trace(s,bp(e,f,"R_Hand"),target,t,s.col[0],s.col[1],.055,.09);
  }
  if(["weave","crush","cataclysm","impact"].includes(k)){
   const dest=within?target:chest.clone().addScaledVector(front,Math.min(3.1,spec.range));
   plane(s,s.halos[1],r,V(f.facing,.05,0),.33+.35*envelope,t*11);
   trace(s,r,dest,t,s.col[0],s.col[1],.07*envelope+.012,s.mode==="witch"?.32:.10);
   if(s.mode==="witch"||k==="crush")trace(s,l,dest,t+.7,s.col[2],s.col[1],.042,.19);
   if(t>=spec.activeStart-.10)plane(s,s.halos[2],dest,V(.55,.25,1),.52+.84*envelope,-t*7);
  }
  if(["mindstorm","chaos","dominion"].includes(k)){
   const dest=within?target:chest.clone().addScaledVector(front,spec.range),burst=smooth((t-spec.activeStart)/.17),rad=1.45+.62*envelope;
   plane(s,s.halos[1],V(dest.x,.048,0),UP,rad*(1-.67*burst),t*7);
   plane(s,s.halos[2],dest,V(1,.14,.25),rad,-t*6);
   plane(s,s.halos[3],dest.clone().add(V(0,.36,0)),V(.25,.65,1),rad*.80,t*8);
   if(s.mode==="mind"){
    trace(s,h,dest,t,s.col[0],s.col[1],.06+.075*burst,.04);
    for(let j=0;j<3;j++){const a=t*8+j*2.1,q=dest.clone().add(V(Math.cos(a)*.63,Math.sin(a)*.63,Math.sin(a)*.18));trace(s,h,q,t+j,s.col[2],s.col[1],.020,.045);}
   }else if(s.mode==="witch"){
    trace(s,r,dest,t,s.col[0],s.col[1],.052+.07*burst,.22);trace(s,l,dest,t+.7,s.col[2],s.col[1],.052+.07*burst,.29);
    shards(s,dest,rad*(1-.55*burst),t,28);
    if(!f.grounded&&t>spec.activeStart*.55&&t<spec.activeEnd*.86){f.vy=T.MathUtils.clamp((.92-f.y)*5.4,-2.8,3.5)+.13;}
    else if(!f.grounded&&t>spec.activeEnd*.86)f.vy=Math.min(f.vy,-5.6);
   }else{
    trace(s,r,dest,t,s.col[0],s.col[1],.075+.075*burst,.10);trace(s,l,dest,t+.3,s.col[2],s.col[1],.051,.08);
    for(let j=0;j<6;j++){const a=t*4.5+j*Math.PI/3,q=dest.clone().add(V(Math.cos(a)*rad*.78,Math.sin(a)*rad*.61,.24*Math.sin(j)));place(s,s.orbs[j],q);s.orbs[j].scale.setScalar(.9+envelope*.22);s.orbs[j].rotation.set(t*5+j,t*5,t*3+j);trace(s,q,dest,t+j,s.col[0],s.col[1],.022,.04);}
   }
   if(t>=spec.activeStart&&!s.fired){s.fired=true;e._spawnShockwave(V(dest.x,.05,0),kits[f.def.id].color,3.5,f.facing);}
  }
 }
 if(k==="shield"||f.buff==="barrier"&&f.buffTimer>0){
  const b=s.dome;place(s,b,bp(e,f,"Chest").add(V(0,-.08,0)));b.scale.set(.82,1.06,.82);b.material.uniforms.time.value=s.time;b.material.uniforms.opacity.value=.88;
  plane(s,s.halos[1],V(f.x,.047,0),UP,.83,s.time*3.8);
  plane(s,s.halos[2],bp(e,f,"Chest"),V(f.facing,0,0),.83,-s.time*4.3);
 }
 if(s.linger>0&&!k&&s.last){plane(s,s.halos[3],s.last,V(0,.35,1),.52+(1-s.linger/.38)*.60,-s.time*8);}
 segments(s,s.list);
 if(s.doomzilla)updateDoomzillaFx(s.doomzilla,f,s.g,s.time,dt,spec);
}
export function impact(f,opp,spec,pos,e){
 const s=f.mindArc;if(!s||!spec?.mindArc)return;
 s.last=pos.clone();s.linger=.38;
 const c=kits[f.def.id].color,fin=!!spec.finisher;
 e._spawnParticles(pos,fin?20:10,c,{speed:fin?6.4:3.8,life:fin?.45:.25,scale:fin?1.25:.8});
 if(fin||["warp","crush","cataclysm","gravity","manip","grip"].includes(spec.mindArc))e._spawnShockwave(pos,c,fin?4.1:2.15,f.facing);
}
