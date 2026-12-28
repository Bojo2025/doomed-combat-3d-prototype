import * as T from "../vendor/three.module.min.js";
export const kits={
 prism_veil:{color:"#79e8ff",powers:[["VW_CLOAK","Vanish","vanish",4],["VW_BARRIER","Force Barrier","shield",4],["VW_WAVE","Pressure Wave","wave",2.1],["VW_TRAP","Containment Field","trap",3.8]],combos:[["Refract & Strike",["VW_MIRAGE","VW_WAVE","VW_TRAP","VW_BURST"]],["Phantom Counter",["VW_MIRAGE","VW_ORB","VW_PULSE","VW_BURST"]]],super:["Prismatic Collapse",["VW_WAVE","VW_TRAP","VW_ORB","VW_COLLAPSE"]],passive:"Refraction cloak evades one hit. Hexagonal force barriers absorb damage.",intro:"You can't strike what you can't see.",voice:["Now you see me.","Barrier up!","Pressure wave!","Hold still!"],finisher:"Prismatic collapse!"},
 pyronova:{color:"#ff7427",powers:[["PY_IGNITE","Ignition","fire",4.2],["PY_JET","Flame Jet","projectile",2],["PY_RISE","Thermal Flight","flight",2.7],["PY_SHIELD","Heat Shield","shield",4]],combos:[["Cinder Blitz",["PY_DASH","PY_VOLLEY","PY_UPPER","PY_DIVE"]],["Solar Breaker",["PY_DASH","PY_FLARE","PY_DIVE"]]],super:["Nova Overdrive",["PY_VOLLEY","PY_UPPER","PY_FLASH","PY_NOVA"]],passive:"Ignition transforms his body into flame, boosting heat attacks.",intro:"Let's turn up the heat.",voice:["Ignite!","Flame jet!","Up we go!","Heat shield!"],finisher:"Nova overdrive!"}
};
export function specs(p){return {
 VW_CLOAK:p("LP","dodge",.38,.085,.28,0,{buff:"cloak",buffTime:1.7,backstep:2.7,fx:"prism",van:"cloak"}),
 VW_BARRIER:p("LP","block",.36,.08,.26,0,{buff:"barrier",buffTime:1.5,fx:"prism",van:"barrier"}),
 VW_WAVE:p("HP","cast_wave",.46,.14,.32,13,{projectile:"prism",projectileSpeed:13,range:6.2,fx:"prism",van:"wave"}),
 VW_TRAP:p("HP","cast_trap",.59,.27,.45,12,{field:true,range:5.7,trap:true,trapHeight:1.0,trapDuration:.9,fx:"prism",van:"trap"}),
 VW_MIRAGE:p("HP","dodge",.49,.24,.37,10,{field:true,range:2.6,zip:true,advance:7.5,evade:true,fx:"prism",van:"mirage"}),
 VW_ORB:p("HP","cast_trap",.58,.25,.48,10,{field:true,range:5.6,trap:true,trapHeight:1.12,trapDuration:.88,fx:"prism",van:"orb"}),
 VW_PULSE:p("HP","cast_wave",.51,.19,.38,10,{field:true,range:5.4,multi:2,launchVy:4.2,fx:"prism",van:"wave"}),
 VW_BURST:p("HP","cast_burst",.62,.29,.47,18,{field:true,range:5.6,knockdown:true,fx:"prism",van:"burst"}),
 VW_COLLAPSE:p("HP","super_art",.91,.49,.71,28,{field:true,range:7.4,knockdown:true,finisher:true,fx:"prism",van:"collapse"}),
 PY_IGNITE:p("LP","cast_burst",.39,.09,.26,0,{buff:"ignite",buffTime:4.6,fx:"flame",py:"ignite"}),
 PY_JET:p("HP","cast_wave",.59,.19,.46,8,{field:true,range:5.8,multi:3,fx:"flame",py:"jet"}),
 PY_RISE:p("UPPERCUT","air_knee",.46,.15,.34,14,{field:true,range:2.9,advance:6.0,leap:5.8,airFollow:true,launchVy:7.5,fx:"flame",py:"rise"}),
 PY_SHIELD:p("LP","block",.37,.08,.28,0,{buff:"heatshield",buffTime:1.45,fx:"flame",py:"shield"}),
 PY_VOLLEY:p("HP","cast_wave",.66,.23,.56,9,{field:true,range:6.6,multi:3,fx:"flame",py:"volley"}),
 PY_DASH:p("HP","feral_lunge",.42,.15,.31,10,{field:true,range:2.6,advance:9.2,zip:true,fx:"flame",py:"dash"}),
 PY_UPPER:p("UPPERCUT","uppercut",.43,.14,.33,11,{field:true,range:2.85,advance:5.6,airFollow:true,leap:4.7,launchVy:6.7,fx:"flame",py:"rise"}),
 PY_DIVE:p("AIR_KICK","air_kick",.65,.31,.50,18,{field:true,range:4.2,advance:9.0,leap:4.5,airFollow:true,knockdown:true,bone:"R_Foot",fx:"flame",py:"meteor"}),
 PY_FLARE:p("HP","cast_burst",.58,.23,.41,15,{field:true,range:4.3,launchVy:6.0,fx:"flame",py:"eruption"}),
 PY_FLASH:p("HP","cast_trap",.50,.19,.38,9,{field:true,range:5.5,trap:true,trapHeight:.9,trapDuration:.8,fx:"flame",py:"eruption"}),
 PY_NOVA:p("HP","super_art",.96,.47,.74,28,{field:true,range:7.8,advance:.2,leap:4.1,airFollow:true,knockdown:true,finisher:true,fx:"flame",py:"nova"})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=x=>T.MathUtils.clamp(x,0,1),mix=T.MathUtils.lerp;
function mat(c,opacity=.75){return new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});}
function mesh(g,geo,col,opacity=.75){const m=new T.Mesh(geo,mat(col,opacity));m.visible=false;m.frustumCulled=false;g.add(m);return m;}
function ring(g,r,col,n=48){return mesh(g,new T.TorusGeometry(r,.025,5,n),col);}
function wp(e,f,n){return e._getBoneWorldPos(f,n,V());}
function at(g,m,p){g.updateWorldMatrix(true,false);m.position.copy(g.worldToLocal(p.clone()));m.visible=true;}
function line(g,m,a,b,r){const p=g.worldToLocal(a.clone()),q=g.worldToLocal(b.clone()),d=q.clone().sub(p);m.position.copy(p).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(r,Math.max(.001,d.length()),r);m.visible=true;}
function aim(f,s,bone,child,target,w){
 const b=f.rig.bones[bone],c=f.rig.bones[child];if(!b||!c||!b.parent)return;
 b.updateWorldMatrix(true,true);const p=b.getWorldPosition(V()),old=c.getWorldPosition(V()).sub(p).normalize(),next=target.clone().sub(p).normalize();
 if(old.lengthSq()<.001||next.lengthSq()<.001)return;if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());
 const q=new T.Quaternion().setFromUnitVectors(old,next).multiply(b.getWorldQuaternion(new T.Quaternion())).premultiply(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.slerp(q,w);b.updateWorldMatrix(true,true);
}
function hand(e,f,s,side,p,w){const a=wp(e,f,side+"_UpperArm"),el=a.clone().lerp(p,.48).add(V(0,-.15,side==="R"?.12:-.12));aim(f,s,side+"_UpperArm",side+"_Forearm",el,w);aim(f,s,side+"_Forearm",side+"_Hand",p,w);}
const shellVert='varying vec3 n;varying vec3 p;void main(){p=normalize(position);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const shellFrag=`varying vec3 n;varying vec3 p;uniform vec3 c;uniform float t,alpha,hexMix;
void main(){vec3 v=normalize(p);float rim=pow(1.-abs(normalize(n).z),2.2);
vec2 uv=vec2(atan(v.z,v.x)*4.7,asin(clamp(v.y,-1.,1.))*5.4);
vec2 q=uv*vec2(1.,.866);q.x+=mod(floor(q.y),2.)*.5;
vec2 g=abs(fract(q)-.5);float hex=smoothstep(.41,.495,max(g.x,g.y+.5*g.x))*hexMix;
float ripple=pow(max(0.,sin(v.y*17.-t*8.)),10.);
float refractShimmer=.5+.5*sin(v.x*9.+v.y*6.+t*7.);
vec3 tint=mix(c,vec3(.81,.98,1.),rim*.62+refractShimmer*.10);
gl_FragColor=vec4(tint,alpha*(.04+rim*.58+hex*.13+ripple*.09));}`;
const flameVert='varying vec3 n;varying vec3 p;varying vec2 tex;void main(){p=position;tex=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const flameFrag=`varying vec3 n;varying vec3 p;varying vec2 tex;uniform float t,alpha;void main(){
float f=sin(tex.x*23.+tex.y*17.-t*20.)*.5+.5;
float vort=sin(tex.x*51.-tex.y*13.+t*15.)*.5+.5;
float endFade=smoothstep(0.,.14,tex.y)*(1.-smoothstep(.65,1.,tex.y));
float front=pow(abs(normalize(n).z),.64);
vec3 col=mix(vec3(1.,.12,.025),vec3(1.,.65,.085),f*.64+vort*.14);
gl_FragColor=vec4(col,alpha*endFade*(.20+.60*front)*(.4+.6*vort));}`;
function flameMaterial(alpha=.75){return new T.ShaderMaterial({uniforms:{t:{value:0},alpha:{value:alpha}},vertexShader:flameVert,fragmentShader:flameFrag,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});}
// Solar corona: a transparent, moving rim, not an opaque additive energy ball.
const novaFrag=`varying vec3 n;varying vec3 p;uniform float t,alpha;uniform vec3 c;
void main(){
 vec3 d=normalize(p);float rim=pow(1.-abs(normalize(n).z),2.35);
 float a=atan(d.y,d.x);float swirl=pow(.5+.5*sin(a*11.+d.z*13.-t*13.+sin(d.y*16.+t*4.)),6.);
 float flicker=.78+.22*sin(t*23.+a*7.);
 vec3 color=mix(c,vec3(1.,.68,.17),rim*.66+swirl*.14);
 gl_FragColor=vec4(color,alpha*(.012+.075*swirl+.48*rim)*flicker);
}`;
function novaMaterial(color,alpha){return new T.ShaderMaterial({uniforms:{c:{value:new T.Color(color)},alpha:{value:alpha},t:{value:0}},vertexShader:shellVert,fragmentShader:novaFrag,transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending});}
function shellMaterial(col,hexMix=1){return new T.ShaderMaterial({uniforms:{c:{value:new T.Color(col)},alpha:{value:.7},t:{value:0},hexMix:{value:hexMix}},vertexShader:shellVert,fragmentShader:shellFrag,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});}
function shell(g,col){const h=new T.Group();g.add(h);h.visible=false;const m=new T.Mesh(new T.SphereGeometry(.85,24,16),shellMaterial(col,col===0xff731d?0:1));m.frustumCulled=false;h.add(m);return h;}
function hexPanel(g){const h=new T.Group();h.visible=false;g.add(h);const pane=new T.Mesh(new T.SphereGeometry(.82,24,16,0,Math.PI*2,0,Math.PI*.52),shellMaterial(0x95faff));pane.rotation.x=Math.PI/2;pane.scale.set(1,1,.43);h.add(pane);
for(let i=0;i<7;i++){const a=i*Math.PI/3,m=ring(h,.27,0x95faff,6);m.visible=true;m.position.set(i===6?0:.46*Math.cos(a),i===6?0:.46*Math.sin(a),.18);m.material.opacity=.36;}
return h;}
export function init(f,e){
 const isV=f.def.id==="prism_veil",g=new T.Group();g.name=isV?"V8PrismPowerPool":"V8NovaPowerPool";f.rig.rootGroup.add(g);
 const s={g,pose:new Map(),cloak:0,clock:0,life:0,lastTrail:-1,origin:V(),target:V()};f.v8VP=s;
 const col=isV?0x7cefff:0xff731d;
 s.shell=shell(g,col);s.panel=hexPanel(g);s.rings=[ring(g,.72,col),ring(g,.82,col,6),ring(g,1,col),ring(g,.36,col)];s.orbs=Array.from({length:3},()=>mesh(g,new T.SphereGeometry(.16,20,14),col,.52));
 s.halos=Array.from({length:3},()=>mesh(g,new T.SphereGeometry(.29,16,12),isV?0x8deaff:0xff9926,.09));
 s.rays=Array.from({length:9},(_,i)=>{const m=mesh(g,new T.CylinderGeometry(.12,.40,1,16,5,true),i%2?col:0xffdf94,.35);if(!isV){m.material.dispose();m.material=flameMaterial(i%2?.42:.64);}return m;});
 s.shards=Array.from({length:12},(_,i)=>mesh(g,new T.OctahedronGeometry(.045+(i%3)*.018),isV?(i%2?0x76faff:0xddeaff):(i%2?0xff6423:0xffc928),.34));
 s.sun=mesh(g,new T.SphereGeometry(.65,32,20),0xffbb45,.60);
 s.core=mesh(g,new T.SphereGeometry(.32,24,16),0xfff5af,.94);
 if(!isV){s.sun.material.dispose();s.sun.material=novaMaterial(0xff7a19,.80);s.core.material.dispose();s.core.material=novaMaterial(0xffbd43,.62);}
 s.flare=Array.from({length:8},()=>mesh(g,new T.ConeGeometry(.13,.74,16),0xffc443,.31));
}
export function restore(f){const s=f.v8VP;if(!s)return;for(let[b,q]of s.pose)b.quaternion.copy(q);s.pose.clear();}
export function start(f,opp,e,spec,key){const s=f.v8VP;if(!s)return;s.key=key;s.clock=0;s.fired=false;s.lastTrail=-1;s.origin=wp(e,f,"Chest");s.target=wp(e,opp,"Chest");}
function shock(e,f,pos,c,sz){e._spawnShockwave(pos,c,sz,f.facing);e._spawnParticles(pos,16,c,{speed:4.6,life:.33,scale:1.15});}
function ringAt(s,m,p,scale,rot){at(s.g,m,p);m.scale.setScalar(scale);m.rotation.set(...rot);}
function fireOrb(s,i,p,size){const o=s.orbs[i],h=s.halos[i];at(s.g,o,p);at(s.g,h,p);o.scale.setScalar(size);h.scale.setScalar(size);}
function orbit(s,p,t,rad){for(let i=0;i<s.shards.length;i++){const a=t*7+i*Math.PI*2/12,m=s.shards[i];at(s.g,m,p.clone().add(V(Math.cos(a)*rad,Math.sin(a)*rad,(i%3-1)*.28)));m.rotation.set(t*3+i,t*5,a);m.scale.setScalar(.7+.3*Math.sin(t*20+i)**2);}}
function shield(e,f,s,t,isV){const p=wp(e,f,"Chest");if(isV){at(s.g,s.panel,p.clone().add(V(f.facing*.6,0,0)));s.panel.rotation.set(0,0,0);s.panel.scale.setScalar(1.15+.035*Math.sin(t*14));}else{at(s.g,s.shell,p);s.shell.scale.setScalar(1.35+.09*Math.sin(t*13));s.shell.rotation.y=t*.7;s.shell.children[0].material.uniforms.hexMix.value=0;orbit(s,p,t,1.0);}}
function trap(s,target,t,scale,imploding=false){at(s.g,s.shell,target);s.shell.scale.setScalar(scale);s.shell.rotation.set(t*.4,t*2,t*.8);for(let i=0;i<2;i++)ringAt(s,s.rings[i],target,scale*.84,[t*(1+i),i*Math.PI/3,t*(2+i)]);orbit(s,target,t,scale*.78);s.shell.children[0].material.uniforms.alpha.value=imploding?.98:.7;s.shell.children[0].material.uniforms.hexMix.value=1;}
export function update(f,opp,dt,e,spec){
 const s=f.v8VP;if(!s)return;const active=f.actionState==="attack",k=active?(spec?.van||spec?.py):null,t=k?f.moveTimer:0,d=spec?.duration||1,q=cl(t/d),p=wp(e,f,"Chest"),tar=wp(e,opp,"Chest");
 for(const m of s.g.children)m.visible=false;for(const g of [s.shell,s.panel]){const m=g.children[0].material; m.uniforms.t.value=s.clock;m.uniforms.alpha.value=.7;}for(const r of s.rings)r.material.opacity=.28;for(const m of s.rays)if(m.material.uniforms)m.material.uniforms.t.value=s.clock;s.clock+=dt;s.life=Math.max(0,s.life-dt);
 const pulse=k?cl(Math.min(t/.065,(d-t)/.08)):0;
 if(f.def.id==="prism_veil"){
  const cloaked=f.buff==="cloak"&&f.buffTimer>0||k==="cloak"||k==="mirage"&&q<.53;
  s.cloak=mix(s.cloak,cloaked?1:0,Math.min(1,dt*(cloaked?15:11)));
  for(const base of f.materialBase||[]){const m=base.m;if(s.cloak>.02){m.transparent=true;m.depthWrite=false;m.opacity=mix(base.opacity??1,.085,s.cloak);if(m.emissive){m.emissive.set(0x164a60);m.emissiveIntensity=.22*s.cloak;}}}
  if(s.cloak>.03){at(s.g,s.shell,p);s.shell.scale.set(.55,1.10,.48);s.shell.rotation.set(0,s.clock*.32,0);s.shell.children[0].material.uniforms.alpha.value=s.cloak*.23;s.shell.children[0].material.uniforms.hexMix.value=0;orbit(s,p,s.clock,.54+s.cloak*.15);for(const m of s.shards){m.scale.multiplyScalar(.48);m.material.opacity=.25;}}else{s.shell.children[0].material.uniforms.hexMix.value=1;for(const m of s.shards)m.material.opacity=.34;}
  if(k==="barrier"||f.buff==="barrier"&&f.buffTimer>0)shield(e,f,s,s.clock,true);
  if(k&&["wave","orb","trap","burst","collapse"].includes(k)){
   for(const side of ["R","L"])hand(e,f,s,side,p.clone().add(V(f.facing*(k==="wave"?.64:.43),k==="collapse"?.35:.13,side==="R"?.34:-.34)),pulse*.96);
   if(k==="wave"){const a=wp(e,f,"R_Hand");for(let i=0;i<3;i++){const x=cl((t-.06-i*.045)/.30),pos=a.clone().lerp(tar,x);if(t>.04+i*.035)ringAt(s,s.rings[i],pos,.56+x*.42,[0,Math.PI/2,t*6]);}}
   if(["orb","trap","collapse"].includes(k)){const sc=k==="collapse"?mix(2.4,.28,cl((q-.32)/.30)):mix(.52,1.3,cl(t/(spec.activeStart||.3)));trap(s,tar,t,sc,k==="collapse");if(k==="orb")fireOrb(s,0,wp(e,f,"R_Hand").lerp(tar,cl(t/spec.activeStart)),1.35);}
   if(k==="burst"){trap(s,tar,t,mix(.5,2.5,q));}
  }
  if(k==="mirage"){const c=wp(e,f,"Chest");for(let i=0;i<3;i++){const g=s.rings[i];ringAt(s,g,s.origin.clone().lerp(c,i/3),.7,[0,Math.PI/2,t*(i+1)*8]);}}
 }else{
  const ignited=f.buff==="ignite"&&f.buffTimer>0||k==="ignite"||k==="nova";
  if(ignited){for(const base of f.materialBase||[]){const m=base.m;if(m.emissive){m.emissive.set(0xff3b00);m.emissiveIntensity=k==="nova"?1.65:1.0;}}orbit(s,p,s.clock,.75);ringAt(s,s.rings[0],p.clone().add(V(0,-.85,0)),1.35,[Math.PI/2,0,s.clock*7]);}
  if(k==="shield"||f.buff==="heatshield"&&f.buffTimer>0)shield(e,f,s,s.clock,false);
  if(k==="jet"||k==="volley"){
   for(const side of ["R","L"])hand(e,f,s,side,p.clone().add(V(f.facing*.64,.12,side==="R"?.26:-.26)),pulse*.96);
   const a=wp(e,f,"R_Hand");if(k==="jet"){for(let i=0;i<6;i++){const b=a.clone().lerp(tar,.64+i*.07).add(V(0,Math.sin(t*20+i)*.06,Math.cos(t*17+i)*.07));line(s.g,s.rays[i],b,a,.72+i*.16);}}
   else for(let i=0;i<3;i++){const u=cl((t-.035-i*.105)/.27);if(t>.025+i*.105&&u<1)fireOrb(s,i,a.clone().lerp(tar,u).add(V(0,.15*Math.sin(u*Math.PI),.08*i)),1.3);}
  }
  if(["dash","rise","meteor"].includes(k)){
   const a=k==="rise"?wp(e,f,"R_Hand"):k==="meteor"?wp(e,f,"R_Foot"):p,b=a.clone().add(V(-f.facing*(k==="dash"?1.75:.80),k==="rise"?-1.3:k==="meteor"?1.4:0,0));line(s.g,s.rays[0],a,b,.65);line(s.g,s.rays[1],a,b,.35);for(let i=0;i<3;i++)fireOrb(s,i,a.clone().lerp(b,i/3),1.15-i*.2);
  }
  if(k==="eruption"||k==="nova"){
   const ground=V(opp.x,.08,0);for(let i=0;i<3;i++)ringAt(s,s.rings[i],ground,mix(.5,3.2,q)*(1+i*.13),[Math.PI/2,0,t*5+i]);
   for(let i=0;i<8;i++){const a=i*Math.PI/4,tgt=ground.clone().add(V(Math.cos(a)*(k==="nova"?1.15:.62),.24+Math.sin(t*14+i)**2*.45,Math.sin(a)*.75));at(s.g,s.flare[i],tgt);s.flare[i].scale.set(.75,1.8+Math.sin(t*14+i)**2*1.2,.75);}
   if(k==="nova"){const c=p.clone().add(V(0,.7,0)),scale=mix(.4,2.1,cl(q/.46));s.sun.material.uniforms.t.value=t;s.core.material.uniforms.t.value=t;at(s.g,s.sun,c);s.sun.scale.setScalar(scale);at(s.g,s.core,c);s.core.scale.setScalar(scale);orbit(s,c,t,1.1*scale);for(let i=0;i<8;i++){const a=i*Math.PI/4,b=c.clone().add(V(Math.cos(a)*2.7,Math.sin(a)*2.3,.15));line(s.g,s.rays[i],c,b,.18+.2*Math.sin(t*15+i)**2);}}
  }
 }
 if(k&&t>=spec.activeStart&&!s.fired){s.fired=true;const ground=["eruption","meteor","nova"].includes(k);shock(e,f,ground?V(opp.x,.07,0):["trap","orb","collapse","burst"].includes(k)?tar:wp(e,f,"R_Hand"),f.def.id==="prism_veil"?"#8aefff":"#ff8333",spec.finisher?4.6:2.3);}
 if(s.life>0&&!k){const m=s.rings[3];ringAt(s,m,s.lastImpact,1.4+(1-s.life/.4)*1.6,[Math.PI/2,0,t]);m.material.opacity=s.life/.4*.85;}
}
export function impact(f,opp,spec,pos,e){const s=f.v8VP;if(!s)return;const k=spec.py||spec.van;if(!k)return;s.life=.4;s.lastImpact=pos.clone();const col=spec.van?"#8bf4ff":"#ff8833";shock(e,f,pos,col,spec.finisher?4.5:1.8);if(spec.finisher){shock(e,f,V(opp.x,.06,0),col,5.1);e._spawnParticles(pos,24,col,{speed:7.6,life:.45,scale:1.3});}}
