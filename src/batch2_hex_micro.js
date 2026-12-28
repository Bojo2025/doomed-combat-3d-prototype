import * as T from "../vendor/three.module.min.js";
export const kits={
 hex_sovereign:{color:"#83ff6a",powers:[["HX_VOLLEY","Rune Volley","projectile",2.8],["HX_SHIFT","Mirror Shift","counter",3.3],["HX_SNARE","Chrono Snare","trap",4.2],["HX_DAGGER","Illusion Dagger","blade",2.8]],combos:[["Emerald Weave",["HX_VOLLEY","HX_SNARE","HX_DAGGER"]],["Phantom Ambush",["HX_SHIFT","HX_DAGGER","HX_WAVE"]]],super:["Timeline Unravel",["HX_SNARE","HX_CLOCK","HX_UNRAVEL"]],passive:"Mystic sigils suspend enemies for airborne follow-ups.",intro:"Your moment ends here.",voice:["Runes arise!","Through the mirror!","Time, bind!","Phantom blade!"],finisher:"Timeline unravel!"},
 micro_strike:{color:"#ff4768",powers:[["MS_SHRINK","Shrink & Evade","counter",3.1],["MS_BLINK","Quantum Blink","burst",2.8],["MS_STOMP","Giant Stomp","wave",3.5],["MS_SURGE","Mass Surge","launch",3.2]],combos:[["Micro Barrage",["MS_BLINK","MS_SUSPEND","MS_FLURRY"]],["Colossal Counter",["MS_SHRINK","MS_SURGE","MS_STOMP"]]],super:["Sub-Atomic Overload",["MS_BLINK","MS_SUSPEND","MS_FLURRY","MS_OVERLOAD"]],passive:"Temporary whole-body size shifts alter evasion and impact reach.",intro:"Size is a matter of perspective.",voice:["Too small!","Quantum blink!","Coming down!","Mass surge!"],finisher:"Sub-atomic overload!"}
};
export function specs(p){return {
 HX_VOLLEY:p("HP","cast_wave",.69,.22,.56,8,{field:true,range:6.8,multi:3,fx:"hex",hx:"volley"}),
 HX_SHIFT:p("HP","dodge",.56,.30,.49,14,{field:true,range:2.8,zip:true,evade:true,fx:"hex",hx:"shift"}),
 HX_SNARE:p("HP","cast_trap",.77,.40,.60,13,{field:true,range:6.2,trap:true,trapDuration:.86,trapHeight:.94,fx:"hex",hx:"snare"}),
 HX_DAGGER:p("HP","hook",.51,.23,.39,16,{field:true,range:3.2,advance:4.6,fx:"hex",hx:"dagger",launchVy:5.4}),
 HX_WAVE:p("HP","cast_wave",.52,.23,.40,15,{field:true,range:5.3,fx:"hex",hx:"wave",knockdown:true}),
 HX_CLOCK:p("HP","cast_trap",.62,.24,.50,9,{field:true,range:6.8,trap:true,trapDuration:.8,trapHeight:1.15,multi:2,fx:"hex",hx:"snare"}),
 HX_UNRAVEL:p("HP","super_art",.91,.48,.70,27,{field:true,range:7.8,knockdown:true,finisher:true,fx:"hex",hx:"unravel"}),
 MS_SHRINK:p("HP","dodge",.58,.31,.49,13,{field:true,range:2.1,advance:7.5,evade:true,fx:"quantum",ms:"shrink"}),
 MS_BLINK:p("HP","feral_lunge",.47,.22,.37,14,{field:true,range:2.6,zip:true,evade:true,advance:7.8,fx:"quantum",ms:"blink"}),
 MS_STOMP:p("HP","air_knee",.70,.38,.58,19,{field:true,range:3.6,advance:4.0,leap:3.6,airFollow:true,knockdown:true,fx:"quantum",ms:"stomp"}),
 MS_SURGE:p("HP","uppercut",.54,.22,.42,17,{field:true,range:2.8,advance:5.2,launchVy:7.5,fx:"quantum",ms:"surge"}),
 MS_SUSPEND:p("HP","uppercut",.42,.17,.32,10,{field:true,range:3.0,advance:4.1,trap:true,trapDuration:.88,trapHeight:1.1,fx:"quantum",ms:"suspend"}),
 MS_FLURRY:p("HP","mech_burst",.69,.18,.56,8,{field:true,range:3.2,advance:5.5,trap:true,trapDuration:.8,trapHeight:1.1,multi:4,airFollow:true,fx:"quantum",ms:"flurry"}),
 MS_OVERLOAD:p("HP","super_art",.96,.49,.76,27,{field:true,range:5.5,advance:4.4,knockdown:true,finisher:true,fx:"quantum",ms:"overload"})
};}
const V=()=>new T.Vector3(),cl=x=>T.MathUtils.clamp(x,0,1),mix=T.MathUtils.lerp;
const M=(geo,col,opacity=.85)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:col,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
const ring=(radius,col,segments=48)=>M(new T.TorusGeometry(radius,.018,5,segments),col);
const bp=(e,f,n)=>e._getBoneWorldPos(f,n,V());
function place(g,m,p){g.updateWorldMatrix(true,false);m.position.copy(g.worldToLocal(p.clone()));}
function aim(f,s,bone,child,target,w){
 const b=f.rig.bones[bone],c=f.rig.bones[child];if(!b||!c||!b.parent)return;
 b.updateWorldMatrix(true,true);const pos=b.getWorldPosition(V()),old=c.getWorldPosition(V()).sub(pos).normalize(),next=target.clone().sub(pos).normalize();
 if(old.lengthSq()<.001||next.lengthSq()<.001)return;
 if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());
 const q=new T.Quaternion().setFromUnitVectors(old,next).multiply(b.getWorldQuaternion(new T.Quaternion()));
 q.premultiply(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.slerp(q,w);b.updateWorldMatrix(true,true);
}
function hand(e,f,s,side,p,w){
 const a=bp(e,f,side+"_UpperArm"),elbow=a.clone().lerp(p,.48).add(new T.Vector3(0,-.16,side==="R"?.10:-.10));
 aim(f,s,side+"_UpperArm",side+"_Forearm",elbow,w);aim(f,s,side+"_Forearm",side+"_Hand",p,w);
}
function sigil(col){
 const g=new T.Group();g.add(ring(.70,col,6),ring(.52,col,6),ring(.86,col,48));
 for(let i=0;i<12;i++){const a=i*Math.PI/6,m=M(new T.BoxGeometry(.045,.19,.015),col);m.position.set(Math.cos(a)*.74,Math.sin(a)*.74,0);m.rotation.z=a-Math.PI/2;g.add(m);}
 return g;
}
function dagger(col){const g=new T.Group(),b=M(new T.ConeGeometry(.075,.58,4),col),h=M(new T.BoxGeometry(.24,.045,.045),0xb7ff73);b.position.y=.28;g.add(b,h);return g;}
export function init(f,e){
 const s={pose:new Map(),base:f.rig.rootGroup.scale.clone(),g:new T.Group(),fired:false,life:0,lightLife:0};f.hexMicro=s;f.rig.rootGroup.add(s.g);s.g.name="Batch2HexMicroFX";
 const col=f.def.id==="hex_sovereign"?0x7cff55:0xff4768;
 s.glyph=sigil(col);s.glyph2=sigil(col);s.glyph3=sigil(col);s.g.add(s.glyph,s.glyph2,s.glyph3);
 s.orbs=Array.from({length:3},()=>{const g=sigil(col);g.scale.setScalar(.27);g.add(M(new T.OctahedronGeometry(.22),col));s.g.add(g);return g;});
 s.daggers=[dagger(col),dagger(col)];s.g.add(...s.daggers);
 s.streaks=Array.from({length:7},(_,i)=>{const m=M(new T.BoxGeometry(.58,.035,.045),i%2?col:0x8ee8ff,.5);s.g.add(m);return m;});
 s.glitch=Array.from({length:11},(_,i)=>{const m=M(new T.BoxGeometry(.20+i*.055,.08,.14),i%2?0x84ff6f:0xcb78ff,.62);s.g.add(m);return m;});
 s.g.children.forEach(o=>o.visible=false);
}
export function restore(f){
 const s=f.hexMicro;if(!s)return;
 for(const[b,q]of s.pose)b.quaternion.copy(q);s.pose.clear();
 if(s.dimRenderer){s.dimRenderer.toneMappingExposure=s.originalExposure;delete s.dimRenderer.__hexDim;s.dimRenderer=null;}
 f.rig.rootGroup.scale.copy(s.base);f.rig.rootGroup.updateMatrixWorld(true);
}
export function start(f,opp,e,spec,key){const s=f.hexMicro;if(s){s.key=key;s.fired=false;s.tick=-1;s.origin=bp(e,f,"Chest");s.target=opp.x;}}
function wave(e,f,s,target,size=2.5,color="#8dff6b"){
 e._spawnShockwave(target,color,size,f.facing);e._spawnParticles(target,16,color,{speed:4.8,life:.35,scale:1.1});
}
export function update(f,opp,dt,e,spec){
 const s=f.hexMicro;if(!s)return;let k=f.actionState==="attack"?(spec?.hx||spec?.ms):null,t=k?f.moveTimer:0,d=spec?.duration||1,q=cl(t/d);
 for(const m of s.g.children)m.visible=false;
 for(const m of [s.glyph,s.glyph2,s.glyph3])m.scale.setScalar(1);
 s.life=Math.max(0,s.life-dt);
 if(f.def.id==="hex_sovereign"){
  if(k){
   const pulse=cl(Math.min(t/.08,(d-t)/.10)),chest=bp(e,f,"Chest"),target=bp(e,opp,"Chest");
   const ground=k==="snare"||k==="unravel";
   if(k!=="dagger"){
    for(const side of ["R","L"])hand(e,f,s,side,new T.Vector3(f.x+f.facing*(k==="shift"?.22:.65),f.y+(ground?1.70:1.37)+Math.sin(q*Math.PI)*.22,side==="R"?.32:-.32),pulse*.92);
   }
   if(k==="volley"){
    for(let i=0;i<3;i++){let u=cl((t-.08-i*.10)/.29);const m=s.orbs[i];if(t>.025+i*.10&&u<1){m.visible=true;place(s.g,m,bp(e,f,"R_Hand").lerp(target,u).add(new T.Vector3(0,.13*Math.sin(Math.PI*u),.10*Math.sin(i*2))));m.rotation.set(t*3,t*8,t*6);}}
   }
   if(k==="shift"){
    s.glyph.visible=s.glyph2.visible=true;place(s.g,s.glyph,s.origin);place(s.g,s.glyph2,chest);s.glyph.rotation.set(0,Math.PI/2,t*8);s.glyph2.rotation.set(0,Math.PI/2,-t*9);
    for(let i=0;i<s.streaks.length;i++){let m=s.streaks[i];m.visible=true;place(s.g,m,s.origin.clone().lerp(chest,i/7).add(new T.Vector3(0,((i%3)-1)*.2,.1)));m.rotation.y=Math.PI/2;}
   }
   if(ground||k==="wave"){
    s.glyph.visible=true;place(s.g,s.glyph,new T.Vector3(ground?opp.x:f.x+f.facing*.6,.035,0));s.glyph.rotation.set(-Math.PI/2,0,t*4.7);s.glyph.scale.setScalar(ground?mix(.55,1.65,cl(t/spec.activeStart)):mix(.65,2.8,q));
    if(ground){s.glyph2.visible=s.glyph3.visible=true;place(s.g,s.glyph2,target);place(s.g,s.glyph3,target.clone().add(new T.Vector3(0,.48,0)));s.glyph2.rotation.set(t*2,0,t*6);s.glyph3.rotation.set(-t*3,Math.PI/2,-t*5);s.glyph2.scale.setScalar(.95);s.glyph3.scale.setScalar(.78);}
   }
   if(k==="dagger"){for(let i=0;i<2;i++){const side=i?"L":"R",m=s.daggers[i],h=bp(e,f,side+"_Hand");hand(e,f,s,side,chest.clone().lerp(target,.7).add(new T.Vector3(0,.15*(1-i*2),i?-.2:.2)),pulse*.92);m.visible=true;place(s.g,m,bp(e,f,side+"_Hand"));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),s.g.worldToLocal(target.clone()).sub(m.position).normalize());}}
   if(k==="unravel"){
    for(let i=0;i<s.glitch.length;i++){const m=s.glitch[i];m.visible=true;place(s.g,m,target.clone().add(new T.Vector3(Math.sin(t*30+i*3)*1.6,Math.cos(i*4+t*13)*.9,(i%3-1)*.3)));m.rotation.z=Math.sin(t*17+i)*.9;}
    if(e.renderer&&q>.15&&q<.85&&!e.renderer.__hexDim){s.dimRenderer=e.renderer;s.originalExposure=e.renderer.toneMappingExposure;e.renderer.__hexDim=true;e.renderer.toneMappingExposure=s.originalExposure*(1-.48*Math.sin(Math.PI*cl((q-.15)/.70)));}
   }
  }
 }else{
  let size=1;
  if(k==="shrink")size=q<.51?mix(1,.19,cl(t/.095)):mix(.19,1,cl((q-.51)/.20));
  if(k==="blink")size=q<.46?mix(1,.22,cl(t/.075)):mix(.22,1,cl((q-.46)/.20));
  if(k==="stomp")size=1+.64*Math.sin(Math.PI*cl(q*1.18));
  if(k==="surge")size=1+.39*Math.sin(Math.PI*q);
  if(k==="suspend")size=1+.25*Math.sin(Math.PI*q);
  if(k==="flurry")size=.78+.38*Math.sin(t*35)**2;
  if(k==="overload")size=q<.43?.28+.72*Math.sin(t*44)**2:1+.92*Math.sin(Math.PI*cl((q-.43)/.57));
  f.rig.rootGroup.scale.copy(s.base).multiplyScalar(size);f.rig.rootGroup.updateMatrixWorld(true);if(f.contactShadow)f.contactShadow.scale.multiplyScalar(size);
  if(k){
   const chest=bp(e,f,"Chest"),target=bp(e,opp,"Chest");
   s.glyph.visible=true;place(s.g,s.glyph,new T.Vector3(f.x,.04,0));s.glyph.rotation.set(-Math.PI/2,0,t*8);s.glyph.scale.setScalar((1+.4*Math.sin(t*25)**2)/size);
   for(let i=0;i<7;i++){const m=s.streaks[i];m.visible=true;const a=t*20+i*Math.PI*2/7;place(s.g,m,chest.clone().add(new T.Vector3(Math.cos(a)*.66*size,Math.sin(a)*.68*size,Math.sin(a)*.21)));m.rotation.set(0,Math.PI/2,a);m.scale.setScalar(1/size);}
   if(k==="flurry"||k==="suspend"){s.glyph2.visible=true;place(s.g,s.glyph2,target);s.glyph2.rotation.set(t*6,0,t*9);s.glyph2.scale.setScalar(1/size);for(const side of ["R","L"]){const w=.5+.48*Math.sin(t*30+(side==="R"?0:Math.PI))**2;hand(e,f,s,side,target.clone().add(new T.Vector3(0,.10,side==="R"?.18:-.18)),w);}}
   if(k==="stomp"||k==="overload"){s.glyph2.visible=true;place(s.g,s.glyph2,new T.Vector3(opp.x,.1,0));s.glyph2.rotation.set(-Math.PI/2,0,t*7);s.glyph2.scale.setScalar(mix(.65,2.4,q)/size);}
  }
 }
 if(k&&t>=spec.activeStart&&!s.fired){s.fired=true;let ground=["snare","stomp","overload","unravel"].includes(k);wave(e,f,s,ground?new T.Vector3(opp.x,.08,0):bp(e,f,"R_Hand"),ground?3.3:1.4,f.def.id==="hex_sovereign"?"#81ff61":"#ff4167");}
 if(s.life>0&&!k){s.glyph3.visible=true;place(s.g,s.glyph3,new T.Vector3(s.lastX,.08,0));s.glyph3.rotation.set(-Math.PI/2,0,s.life*8);s.glyph3.scale.setScalar(1+(1-s.life/.5)*.5);}
}
export function impact(f,opp,spec,pos,e){
 const s=f.hexMicro;if(!s)return;s.life=.5;s.lastX=opp.x;
 const k=spec.hx||spec.ms;if(!k)return;const col=spec.hx?"#a3ff68":"#ff5779";
 wave(e,f,s,pos.clone(),spec.finisher?4.3:1.9,col);
 if(spec.finisher){wave(e,f,s,new T.Vector3(opp.x,.08,0),5.2,col);e._spawnParticles(pos,24,col,{speed:7,life:.47,scale:1.4});}
}
