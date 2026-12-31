/* Doomed Combat 3D V9: Pink Cat, Crag-Warden, Sea King.
 * Original combat poses and pooled mesh-based effects, on top of V8.1 engine.
 */
import * as T from "../vendor/three.module.min.js";
export const kits={
 onyx_fang:{color:"#ff56c9",powers:[
  ["PC_POUNCE","Kinetic Pounce","claw",2.9],["PC_PULSE","Vibra-Pulse","wave",3.5],["PC_ABSORB","Kinetic Absorption","shield",4.8],["PC_PROWL","Stealth Prowl","counter",3.3]],
  combos:[["Feline Fury",["PC_POUNCE","PC_SLASH","PC_RAKE"]],["Kinetic Blitz",["PC_PROWL","PC_PULSE","PC_BURST"]]],super:["Fang Overload",["PC_POUNCE","PC_RAKE","PC_BURST","PC_OVERLOAD"]],
  passive:"Absorption guards against attacks for a short time; absorbing impacts charges Super meter. Prowl evades early contact.",
  intro:"Every strike has a price.",voice:["Kinetic pounce!","Return the force!","Absorb the impact!","You missed me!"],finisher:"Fang overload!"},
 crag_warden:{color:"#e7aa55",powers:[
  ["CW_CLEAVE","Maul Cleave","spin",3.3],["CW_ROAR","Mountain Roar","burst",4.6],["CW_CHARGE","Warden Charge","launch",3.0],["CW_SEISMIC","Seismic Maul","wave",3.6]],
  combos:[["Highland Rush",["CW_CHARGE","CW_UP","CW_SMASH"]],["Maulstorm",["CW_CLEAVE","CW_SPIN","CW_SEISMIC"]]],super:["Mountain Breaker",["CW_CHARGE","CW_UP","CW_SKY","CW_BREAKER"]],
  passive:"Roar increases strike damage for a limited duration; Warden Charge withstands light contact.",intro:"I stand with the mountain.",voice:["Maul cleave!","Mountain roar!","Warden charge!","Earth, break!"],finisher:"Mountain breaker!"},
 abyssal_king:{color:"#31eed4",powers:[
  ["SE_LANCE","Trident Lance","projectile",2.7],["SE_SURGE","Abyssal Surge","wave",3.5],["SE_SHIELD","Tidal Shield","shield",4.1],["SE_DASH","Ocean Dash","flight",3.1]],
  combos:[["Tidal Barrage",["SE_LANCE","SE_SWEEP","SE_SURGE"]],["Trident Cyclone",["SE_DASH","SE_THRUST","SE_CYCLONE"]]],super:["Maelstrom Wrath",["SE_LANCE","SE_DASH","SE_CYCLONE","SE_MAELSTROM"]],
  passive:"Tidal Shield absorbs damage and Ocean Dash closes distance through the air.",intro:"The deep answers my call.",voice:["Trident lance!","Abyssal surge!","Shield of the tide!","Ride the current!"],finisher:"Maelstrom wrath!"}
};
export function specs(p){return {
 PC_POUNCE:p("HP","feral_lunge",.49,.17,.37,15,{field:true,range:2.35,advance:6.9,leap:2.6,fx:"claw",pcs:"pounce"}),
 PC_PULSE:p("HP","cast_burst",.51,.20,.39,13,{field:true,range:3.9,launchVy:3.1,fx:"shock",pcs:"pulse"}),
 PC_ABSORB:p("LP","block",.42,.12,.30,0,{buff:"barrier",buffTime:1.6,fx:"guard",pcs:"absorb"}),
 PC_PROWL:p("HP","dodge",.48,.24,.39,12,{field:true,range:2.35,advance:6.1,zip:true,evade:true,fx:"claw",pcs:"prowl"}),
 PC_SLASH:p("LP","hook",.35,.11,.26,9,{field:true,range:2.15,advance:3.3,fx:"claw",pcs:"slash"}),
 PC_RAKE:p("HP","mech_burst",.52,.18,.41,8,{field:true,range:2.6,advance:4.5,multi:2,fx:"claw",pcs:"rake"}),
 PC_BURST:p("HP","cast_burst",.61,.28,.46,17,{field:true,range:3.4,knockdown:true,fx:"shock",pcs:"burst"}),
 PC_OVERLOAD:p("HP","super_art",.95,.36,.79,13,{field:true,range:4.2,advance:4.2,multi:3,knockdown:true,finisher:true,fx:"claw",pcs:"overload"}),
 CW_CLEAVE:p("HP","hook",.60,.24,.46,17,{field:true,range:2.75,advance:3.9,fx:"hammer",pcs:"cleave"}),
 CW_ROAR:p("LP","cast_burst",.59,.24,.43,0,{buff:"ignite",buffTime:3.6,fx:"rock",pcs:"roar"}),
 CW_CHARGE:p("HP","feral_lunge",.58,.21,.47,15,{field:true,range:2.1,advance:7.1,armor:true,fx:"rock",pcs:"charge"}),
 CW_SEISMIC:p("HP","cast_burst",.73,.39,.58,19,{field:true,range:3.8,leap:3.5,advance:3.2,knockdown:true,fx:"hammer",pcs:"seismic"}),
 CW_UP:p("UPPERCUT","uppercut",.42,.14,.33,10,{field:true,range:2.65,advance:3.0,launchVy:6.9,fx:"hammer",pcs:"lift"}),
 CW_SMASH:p("HP","cast_burst",.58,.29,.47,16,{field:true,range:2.9,advance:3.7,knockdown:true,fx:"hammer",pcs:"seismic"}),
 CW_SPIN:p("HP","hook",.50,.17,.39,8,{field:true,range:2.7,advance:3.0,multi:2,fx:"hammer",pcs:"spin"}),
 CW_SKY:p("UPPERCUT","air_knee",.49,.17,.38,12,{field:true,range:3.2,advance:4.2,leap:5.2,airFollow:true,fx:"hammer",pcs:"lift"}),
 CW_BREAKER:p("HP","super_art",.94,.48,.73,27,{field:true,range:5.5,advance:4.2,leap:4.6,airFollow:true,knockdown:true,finisher:true,fx:"hammer",pcs:"breaker"}),
 SE_LANCE:p("HP","cast_wave",.53,.23,.40,14,{field:true,range:5.9,fx:"prism",pcs:"lance"}),
 SE_SURGE:p("HP","cast_burst",.58,.24,.45,15,{field:true,range:3.8,launchVy:4.7,fx:"prism",pcs:"surge"}),
 SE_SHIELD:p("LP","block",.38,.10,.27,0,{buff:"barrier",buffTime:1.5,fx:"guard",pcs:"shield"}),
 SE_DASH:p("AIR_KICK","air_kick",.60,.24,.46,15,{field:true,range:2.8,advance:7.4,leap:4.9,airFollow:true,launchVy:4.8,bone:"R_Foot",fx:"jet",pcs:"dash"}),
 SE_SWEEP:p("HP","hook",.40,.15,.30,10,{field:true,range:2.9,advance:3.2,fx:"blade",pcs:"sweep"}),
 SE_THRUST:p("HP","cast_wave",.39,.145,.30,11,{field:true,range:3.5,advance:4.3,airFollow:true,fx:"prism",pcs:"thrust"}),
 SE_CYCLONE:p("HP","cast_burst",.62,.23,.48,9,{field:true,range:4.2,advance:1.0,multi:2,fx:"prism",pcs:"cyclone"}),
 SE_MAELSTROM:p("HP","super_art",.98,.39,.83,13,{field:true,range:6.3,advance:1.2,multi:3,knockdown:true,finisher:true,fx:"prism",pcs:"maelstrom"})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),
 clamp=x=>T.MathUtils.clamp(x,0,1),mix=T.MathUtils.lerp,TAU=Math.PI*2;
const wp=(f,e,n)=>e._getBoneWorldPos(f,n,V());
function material(c,opacity=.78){return new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});}
function mesh(g,geo,col,alpha=.82){const m=new T.Mesh(geo,material(col,alpha));m.visible=false;m.frustumCulled=false;g.add(m);return m;}
function at(s,m,p){s.g.updateWorldMatrix(true,false);m.position.copy(s.g.worldToLocal(p.clone()));m.visible=true;}
function aim(f,s,bone,child,target,w){
 const b=f.rig.bones[bone],n=f.rig.bones[child];if(!b||!n||!b.parent)return;
 b.updateWorldMatrix(true,true);const a=b.getWorldPosition(V()),u=n.getWorldPosition(V()).sub(a).normalize(),v=target.clone().sub(a).normalize();
 if(u.lengthSq()<.001||v.lengthSq()<.001)return;if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());
 const q=Q().setFromUnitVectors(u,v).multiply(b.getWorldQuaternion(Q())).premultiply(b.parent.getWorldQuaternion(Q()).invert());b.quaternion.slerp(q,w);b.updateWorldMatrix(true,true);
}
function hand(e,f,s,side,target,w){const a=wp(f,e,side+"_UpperArm"),elbow=a.clone().lerp(target,.46).add(V(0,-.14,side==="R"?.13:-.13));aim(f,s,side+"_UpperArm",side+"_Forearm",elbow,w);aim(f,s,side+"_Forearm",side+"_Hand",target,w);}
function lean(s,f,a,w){const b=f.rig.bones.Chest;if(!b?.parent)return;if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());const q=Q().setFromAxisAngle(V(0,0,1),-f.facing*a).multiply(b.getWorldQuaternion(Q())).premultiply(b.parent.getWorldQuaternion(Q()).invert());b.quaternion.slerp(q,w);b.updateWorldMatrix(true,true);}
function beam(s,a,b,w,c,alpha=.75){const m=s.streak[s.count++];if(!m)return;const p=s.g.worldToLocal(a.clone()),q=s.g.worldToLocal(b.clone()),d=q.clone().sub(p);m.position.copy(p).lerp(q,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(w,Math.max(.001,d.length()),w);m.material.color.set(c);m.material.opacity=alpha;m.visible=true;}
function ring(s,i,p,scale,rot,c,alpha){const m=s.rings[i];if(!m)return;at(s,m,p);m.scale.setScalar(scale);m.rotation.set(...rot);m.material.color.set(c);m.material.opacity=alpha;}
function arc(s,c,r,a,b,rot,col,w,z=.14){let p;for(let i=0;i<=9;i++){const t=mix(a,b,i/9)+rot,q=c.clone().add(V(Math.cos(t)*r,Math.sin(t)*r,z));if(p)beam(s,p,q,w*Math.sin(Math.PI*(i-.5)/10)+.002,col,.9);p=q;}}
const rimV="varying vec3 n;varying vec3 p;void main(){p=normalize(position);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
const rimF=`varying vec3 n;varying vec3 p;uniform vec3 tint;uniform float tm,alpha,water;
void main(){float rim=pow(1.-abs(normalize(n).z),2.2);float a=atan(p.y,p.x);float lines=pow(.5+.5*sin(a*9.+p.z*15.-tm*7.),8.);
float splash=pow(.5+.5*sin(p.y*24.+p.x*9.-tm*13.+sin(p.z*9.+tm*4.)),6.);
vec3 c=mix(tint,vec3(.83,1.,.99),rim*.66+splash*.13*water);gl_FragColor=vec4(c,alpha*(.025+.59*rim+.15*lines+.23*splash*water));}`;
function shield(s,p,scale,c,water,t){at(s,s.shield,p);s.shield.scale.copy(scale);s.shield.rotation.y=t*.75;s.shield.material.uniforms.tint.value.set(c);s.shield.material.uniforms.tm.value=t;s.shield.material.uniforms.alpha.value=.88;s.shield.material.uniforms.water.value=water?1:0;}
function maul(g){
 const h=new T.Group(),shaft=new T.MeshStandardMaterial({color:0x35281a,roughness:.83,metalness:.06}),iron=new T.MeshStandardMaterial({color:0x6e6456,roughness:.57,metalness:.54}),bronze=new T.MeshStandardMaterial({color:0xb38342,roughness:.41,metalness:.72});
 const put=(geo,m,x,y,z)=>{let o=new T.Mesh(geo,m);o.position.set(x,y,z);h.add(o);return o;};
 put(new T.CylinderGeometry(.024,.035,1.13,10),shaft,0,.23,0);
 for(let i=0;i<6;i++){put(new T.TorusGeometry(.040,.006,5,14),bronze,0,-.24+i*.052,0).rotation.x=Math.PI/2;}
 put(new T.CylinderGeometry(.075,.065,.10,8),bronze,0,.72,0);
 const head=put(new T.BoxGeometry(.44,.24,.24,1,1,1),iron,0,.83,0);head.rotation.y=.20;
 for(const x of [-.22,.22]){const m=put(new T.CylinderGeometry(.145,.125,.080,8),bronze,x,.83,0);m.rotation.z=Math.PI/2;}
 put(new T.TorusGeometry(.095,.012,5,6),bronze,0,.83,.128);
 put(new T.OctahedronGeometry(.06),bronze,0,.83,.14);g.add(h);h.visible=true;h.name="CW_Original_Bronze_Battle_Maul";return h;
}
// Trace the APPROVED skinned trident tip to the RightHand local bind basis.
function spearBind(f,s){
 const hand=f.rig.bones.R_Hand,blade=s.tridentMeshes?.find(m=>/central.*blade/i.test(m.name));
 if(!hand||!blade)return;
 f.rig.rootGroup.updateMatrixWorld(true);blade.skeleton?.update();
 const p=blade.geometry?.attributes?.position;if(!p)return;
 let far=V(),d=-1;const v=V();
 for(let i=0;i<p.count;i++){blade.getVertexPosition?.(i,v);v.applyMatrix4(blade.matrixWorld);hand.worldToLocal(v);
  const dsq=v.lengthSq();if(dsq>d){far.copy(v);d=dsq;}}
 if(d>.001&&Number.isFinite(d))s.spearTip=far;
}
function spearAim(f,s,axis,w){
 const h=f.rig.bones.R_Hand;if(!h||!h.parent||!s.spearTip)return null;
 h.updateWorldMatrix(true,false);const o=h.getWorldPosition(V()),v=h.localToWorld(s.spearTip.clone()).sub(o).normalize(),u=axis.clone().normalize();
 if(v.lengthSq()<.01)return null;if(!s.pose.has(h))s.pose.set(h,h.quaternion.clone());
 const q=Q().setFromUnitVectors(v,u).multiply(h.getWorldQuaternion(Q())).premultiply(h.parent.getWorldQuaternion(Q()).invert());
 h.quaternion.slerp(q,w);h.updateWorldMatrix(true,true);return h.localToWorld(s.spearTip.clone());
}
function positionMaul(s,f,e,axis){
 const h=wp(f,e,"R_Hand");at(s,s.maul,h);const v=axis.clone().normalize();const worldQ=Q().setFromUnitVectors(V(0,1,0),v);s.maul.quaternion.copy(s.g.getWorldQuaternion(Q()).invert().multiply(worldQ));
 s.tip=h.clone().addScaledVector(v,.83*s.maul.getWorldScale(V()).y);
}
export function init(f,e){
 if(!kits[f.def.id]||f.pcs9)return;
 const g=new T.Group();g.name="V9_PinkCragSea_Pooled";f.rig.rootGroup.add(g);const c=kits[f.def.id].color;
 const s=f.pcs9={g,pose:new Map(),count:0,clock:0,life:0,last:V(),tip:V(),trail:[],fired:false,absorb:false,hitState:false,stored:0};
 const geo=new T.CylinderGeometry(1,1,1,6);s.streak=Array.from({length:72},()=>mesh(g,geo,c));s.rings=Array.from({length:7},(_,i)=>mesh(g,new T.TorusGeometry(1,.022,5,i===2?8:36),c,.7));
 const dg=f.def.id==="crag_warden"?new T.DodecahedronGeometry(.11,0):new T.OctahedronGeometry(.07);
 s.drops=Array.from({length:16},(_,i)=>mesh(g,dg,i%2?c:0xd4ffff,.73));
 s.shield=mesh(g,new T.SphereGeometry(.82,24,16),c,.65);s.shield.material.dispose();s.shield.material=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(c)},tm:{value:0},alpha:{value:.8},water:{value:0}},vertexShader:rimV,fragmentShader:rimF,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 if(f.def.id==="crag_warden")s.maul=maul(g);
 if(f.def.id==="abyssal_king") { // Approved mesh contains a skinned, authored trident.
   s.tridentMeshes=[];f.rig.rootGroup.traverse(o=>{if(o.isMesh&&/trident/i.test(o.name))s.tridentMeshes.push(o);});spearBind(f,s);
 }
}
export function restore(f){const s=f.pcs9;if(!s)return;for(const [b,q] of s.pose)b.quaternion.copy(q);s.pose.clear();}
export function start(f,opp,e,spec,key){init(f,e);const s=f.pcs9;if(!s)return;s.fired=false;s.trail=[];s.key=key;s.origin=wp(f,e,"Chest");s.target=wp(opp,e,"Chest");if(spec.pcs==="absorb"){s.stored=0;s.hitState=false;}}
function shock(e,f,p,c,size){e._spawnShockwave(p,c,size,f.facing);e._spawnParticles(p,14,c,{speed:4.6,life:.34,scale:1.04});}
function orbitDrops(s,p,t,rad,water=false){for(let j=0;j<s.drops.length;j++){const a=t*8+j*TAU/16,h=Math.sin(a*1.7)*rad*.45,m=s.drops[j],u=p.clone().add(V(Math.cos(a)*rad,h,Math.sin(a)*rad*.48));at(s,m,u);m.scale.set(.7+.30*Math.sin(a)**2,water?1.5:1,.7);m.rotation.set(a,a*1.2,t*7);}}
function sprays(s,p,q,rad,t,col){for(let j=0;j<16;j++){const a=j*2.399,tg=clamp(q*(1+j*.021)),m=s.drops[j];at(s,m,p.clone().add(V(Math.cos(a)*rad*tg,.10+Math.sin(tg*Math.PI)*(.26+j%5*.15),Math.sin(a)*rad*tg*.48)));m.rotation.set(a+t,t*4+j,a);m.scale.set(.8,1.5-1.1*tg,.8);m.material.color.set(j%3===0?0x91f5f2:col);m.material.opacity=.64-tg*.30;}}
function pinkClaws(e,f,s,t,w){for(const side of ["R","L"]){const h=wp(f,e,side+"_Hand"),j=wp(f,e,side+"_Forearm"),d=h.clone().sub(j).normalize().lerp(V(f.facing,.05,0),.36).normalize(),across=V(0,0,1);for(let i=-1;i<=1;i++){const a=h.clone().addScaledVector(across,i*.037),b=a.clone().addScaledVector(d,.17+.035*(1-Math.abs(i))).add(V(0,.024,0)),c=b.clone().addScaledVector(d,.115).add(V(0,-.055,0));beam(s,a,b,.020,0xff3bac,.90*w);beam(s,b,c,.012,0xffd9f6,.97*w);}}}
function clawTrail(e,f,s,t){const h=wp(f,e,"R_Hand");if(!s.trail.length||h.distanceTo(s.trail[s.trail.length-1])>.018){s.trail.push(h.clone());if(s.trail.length>6)s.trail.shift();}
 for(let i=1;i<s.trail.length;i++){const a=s.trail[i-1],b=s.trail[i],k=i/s.trail.length;for(let j=0;j<3;j++)beam(s,a.clone().add(V(f.facing*.16,j*.07,.12)),b.clone().add(V(f.facing*.24,j*.07,.12)),.023*k,0xff72d5,k*.90);}}
function fissures(s,c,extent,t){for(let j=0;j<8;j++){let p=c;const a=j*TAU/8;for(let i=1;i<=4;i++){const k=i/4,q=c.clone().add(V(Math.cos(a+.28*Math.sin(i+j))*extent*k,.025,Math.sin(a+.2*Math.sin(i+j))*extent*k*.7));beam(s,p,q,.025*(1-i*.15),0xfcd186,.80);p=q;}}}
function wave(s,c,p,t,q,col){
 const dx=p.clone().sub(c);for(let i=0;i<3;i++){const x=clamp(q-i*.16),a=c.clone().addScaledVector(dx,x);if(q>.07+i*.16){ring(s,i,a,.20+.43*x,[0,Math.PI/2,t*8+i],col,.82);arc(s,a,.38,-.9,1.35,t*3+i*.3,col,.042,.10);}}
}
function vortex(s,c,t,extent,amp,large=false){let n=large?16:12;for(let j=0;j<n;j++){const a=t*8+j*TAU/n,r=extent*(.62+j/n*.4),h=(j/n)*amp,p=c.clone().add(V(Math.cos(a)*r,h,Math.sin(a)*r*.55)),next=c.clone().add(V(Math.cos(a+.46)*r,h+.08,Math.sin(a+.46)*r*.55));beam(s,p,next,.042+(large?.045:0),j%3===0?0xd4ffff:0x25d9d2,.90);}
 for(let i=0;i<4;i++)ring(s,i,c.clone().add(V(0,i*amp/4,0)),extent*(1-i*.12),[Math.PI/2,0,t*(i+1)*5],i%2?0x88fcff:0x13e0cb,.72);
 orbitDrops(s,c.clone().add(V(0,.52,0)),t,extent*.78,true);
}
export function update(f,opp,dt,e,spec){
 init(f,e);const s=f.pcs9;if(!s)return;s.clock+=dt;s.count=0;s.g.updateWorldMatrix(true,false);
 for(const m of s.g.children)m.visible=false;if(s.maul)s.maul.visible=true;
 const k=f.actionState==="attack"?spec?.pcs:null,t=k?f.moveTimer:0,d=spec?.duration||1,q=clamp(t/d),a=clamp(t/(spec?.activeStart||.2)),pulse=k?clamp(Math.min(t/.075,(d-t)/.08)):0;
 const chest=wp(f,e,"Chest"),tar=wp(opp,e,"Chest"),col=kits[f.def.id].color;
 if(f.def.id==="onyx_fang"){
   const absorb=f.buff==="barrier"&&f.buffTimer>0||k==="absorb";if(absorb){
      shield(s,chest,V(.83,1.12,.74),col,false,s.clock);ring(s,0,chest,.77,[0,Math.PI/2,s.clock*5],0xfac2ff,.72);
      for(let i=0;i<2;i++)ring(s,i+1,chest,.84,[s.clock*.8+i,0,s.clock*2],col,.58);
      const hit=f.actionState==="blockstun";if(hit&&!s.hitState&&s.stored<18){f.meter=Math.min(100,f.meter+6);s.stored+=6;shock(e,f,chest,col,1.5);}s.hitState=hit;
   }else s.hitState=false;
   if(["pounce","slash","rake","prowl","overload"].includes(k)){
     const w=pulse*.9,h=chest.clone().add(V(f.facing*mix(.26,.80,a),Math.sin(q*Math.PI)*.34-.20,.13));
     hand(e,f,s,"R",h,w);hand(e,f,s,"L",h.clone().add(V(-f.facing*.17,.12,-.29)),w*.87);lean(s,f,.12,pulse);
     pinkClaws(e,f,s,t,pulse);clawTrail(e,f,s,t);
     if(k==="prowl"&&q<.56){shield(s,chest,V(.51,1.01,.44),0xd65cfa,false,t);for(const {m,opacity}of f.materialBase||[]){m.transparent=true;m.opacity=Math.min(opacity??1,.5+.42*q);m.depthWrite=false;}arc(s,s.origin,.54,-.9,.9,t*4,col,.031);}
     if(k==="overload"){for(let i=0;i<3;i++)arc(s,tar,1.05+i*.10,-1.2,1.8,t*9+i*1.5,col,.044);orbitDrops(s,tar,t,1.03);}
   }
   if(k==="pulse"||k==="burst"){for(const side of ["R","L"])hand(e,f,s,side,chest.clone().add(V(f.facing*.58,.13,side==="R"?.25:-.25)),pulse*.86);for(let i=0;i<3;i++)ring(s,i,chest.clone().lerp(tar,clamp(a-i*.14)),.3+1.5*q,[0,Math.PI/2,t*7+i],col,.76);orbitDrops(s,chest,t,.52+q*.65);}
 }else if(f.def.id==="crag_warden"){
   let axis=V(f.facing*.18,.97,.05);
   if(["cleave","spin","lift","seismic","breaker"].includes(k)){
     const lift=k==="lift",slam=k==="seismic"||k==="breaker",swing=slam?clamp((t-spec.activeStart*.65)/(spec.activeStart*.35)):a;
     if(slam){axis=V(f.facing*Math.sin(Math.PI*.88*swing),Math.cos(Math.PI*.88*swing),.03);const c=chest.clone().add(V(f.facing*mix(.12,.65,swing),mix(.51,-.55,swing),.16));hand(e,f,s,"R",c,pulse*.93);hand(e,f,s,"L",c.clone().add(V(-f.facing*.16,.03,-.3)),pulse*.92);lean(s,f,.16*swing,pulse);}
     else if(lift){axis=V(f.facing*.6,.8,.03);const h=chest.clone().add(V(f.facing*.54,.04+Math.sin(q*Math.PI)*.65,.20));hand(e,f,s,"R",h,pulse*.92);}
     else{const theta=mix(-1.20,1.42,a);axis=V(f.facing*Math.sin(theta),Math.cos(theta)*.74,.5*Math.sin(theta));hand(e,f,s,"R",chest.clone().add(V(f.facing*.37,.1,.20+.28*Math.sin(theta))),pulse*.91);}
     positionMaul(s,f,e,axis);
     if(t>=spec.activeStart-.10){const h=s.tip.clone();if(!s.trail.length||h.distanceTo(s.trail[s.trail.length-1])>.03){s.trail.push(h);if(s.trail.length>8)s.trail.shift();}for(let i=1;i<s.trail.length;i++)beam(s,s.trail[i-1],s.trail[i],.025+.045*i/s.trail.length,0xfaca75,.86);}
     if(slam){const ground=V(k==="breaker"?opp.x:f.x+f.facing*.65,.065,0);ring(s,1,ground,.6+1.9*q,[Math.PI/2,0,t*3],0xffca77,.84);if(a>.90){fissures(s,ground,1.6+q*1.2,t);sprays(s,ground,q,.7+q*1.6,t,0xe2b475);if(f.y>.10&&q>.57)f.vy=Math.min(f.vy,-5.4);}}
   }else{
     if(k==="charge"){lean(s,f,.18,pulse);axis=V(-f.facing*.5,.84,.08);hand(e,f,s,"R",chest.clone().add(V(f.facing*.28,-.10,.28)),pulse*.86);ring(s,0,V(f.x-f.facing*.55,.065,0),.48+q*.73,[Math.PI/2,0,t*6],col,.75);sprays(s,V(f.x-f.facing*.6,.045,0),q,1.15,t,0xa68d72);}
     if(k==="roar"||f.buff==="ignite"&&f.buffTimer>0){ring(s,0,V(f.x,.075,0),.68+.2*Math.sin(s.clock*9)**2,[Math.PI/2,0,t*5],col,.75);orbitDrops(s,chest,s.clock,.68);for(const {m,color}of f.materialBase||[]){if(m.color&&color)m.color.copy(color).lerp(new T.Color(0xffc56a),.13);if(m.emissive){m.emissive.set(0xb97b31);m.emissiveIntensity=.18;}}}
     positionMaul(s,f,e,axis);
   }
 }else{
   if(!k||k==="shield")spearAim(f,s,V(f.facing*.12,1,.04),.83);
   if(k==="shield"||f.buff==="barrier"&&f.buffTimer>0){shield(s,chest,V(.85,1.14,.70),0x26e6dc,true,s.clock);ring(s,0,chest,.82,[0,Math.PI/2,s.clock*4],0xa6fcff,.80);for(let i=1;i<3;i++)ring(s,i,chest,.91,[s.clock*.5+i,0,s.clock*1.4],col,.58);}
   if(["lance","thrust","sweep","surge","cyclone","maelstrom","dash"].includes(k)){
     const cast=k==="lance"||k==="thrust",sw=k==="sweep";if(k!=="dash"){const h=chest.clone().add(V(f.facing*(cast?mix(.22,.86,a):.45),sw?.15+.30*Math.sin(q*TAU):.13, .24));hand(e,f,s,"R",h,pulse*.94);hand(e,f,s,"L",h.clone().add(V(-f.facing*.25,.10,-.37)),pulse*.85);}else lean(s,f,.16,pulse);
     const aimAxis=cast?V(f.facing,.12,.03):sw?V(f.facing*Math.sin(Math.PI*a),Math.cos(Math.PI*a),.25):V(f.facing*.10,1,.12);
     const tip=spearAim(f,s,aimAxis,Math.max(.45,pulse));
     if(cast){const h=tip||wp(f,e,"R_Hand"),goal=tar.clone();goal.x=f.x+Math.sign(opp.x-f.x)*Math.min(spec.range,Math.abs(opp.x-f.x));if((goal.x-h.x)*f.facing<.06)goal.copy(h).add(V(f.facing*.10,0,0));wave(s,h,goal,t,clamp(t/spec.activeStart),0x17c6bf);const end=h.clone().lerp(goal,clamp(t/spec.activeStart));beam(s,h,end,.036,0x36e3e8,.59);beam(s,h,end,.012,0xa1fcff,.66);sprays(s,end,q,.32,t,col);}
     if(sw)arc(s,chest.clone().add(V(f.facing*.38,0,0)),1.05,-.8,1.5,t*5,0x8cfbff,.055);
     if(k==="surge"||k==="cyclone"||k==="maelstrom"){const large=k==="maelstrom",ground=V(opp.x,.08,0);vortex(s,ground,t,mix(.48,large?2.8:1.65,clamp(q/.65)),large?2.45:1.48,large);if(k==="maelstrom"&&q>.62){shield(s,tar,V(1.1+q,1.35,1.0),0x26e6dc,true,t);for(let i=0;i<3;i++)ring(s,i,tar,1.6+q*.8,[t*6+i,t*3,0],0xb7ffff,.66);}}
     if(k==="dash"){const tail=chest.clone().add(V(-f.facing*1.5,-.13,.02));for(let j=0;j<8;j++)beam(s,chest.clone().add(V(0,(j-3.5)*.065,.12)),tail.clone().add(V(0,Math.sin(t*16+j)*.15,(j%3-1)*.14)),.025+(j%2)*.02,0x51f0eb,.83);orbitDrops(s,tail,t,.35,true);}
   }
 }
 if(k&&a>=1&&!s.fired){s.fired=true;const ground=["seismic","breaker","charge","maelstrom","surge","cyclone"].includes(k);shock(e,f,ground?V(k==="charge"?f.x:opp.x,.065,0):wp(f,e,"R_Hand"),col,spec.finisher?4.5:1.9);}
 if(s.life>0){s.life=Math.max(0,s.life-dt);const q=1-s.life/.40;ring(s,5,s.last,.55+q*1.65,[0,Math.PI/2,t*4],col,s.life/.40*.88);if(f.def.id==="crag_warden"){fissures(s,V(s.last.x,.07,0),.5+1.7*q,t);sprays(s,V(s.last.x,.07,0),q,1.7,t,0xc3a37c);}else if(f.def.id==="abyssal_king")sprays(s,s.last,q,1.3,t,col);}
}
export function impact(f,opp,spec,p,e){const s=f.pcs9;if(!s||!spec.pcs)return;s.last.copy(p);s.life=.40;shock(e,f,p,kits[f.def.id].color,spec.finisher?4.6:1.8);if(spec.finisher)e._spawnParticles(p,22,kits[f.def.id].color,{speed:6.5,life:.39,scale:1.2});}
