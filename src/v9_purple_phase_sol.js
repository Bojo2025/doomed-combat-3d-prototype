import * as T from "../vendor/three.module.min.js";
// Three complete, distinct original combat kits. The engine remains authoritative for damage,
// combo confirmation, wake protection, guard, cooldowns, gravity and signature-repeat fatigue.
export const kits={
 red_titan:{color:"#c17bf8",powers:[["PT_RUSH","Titan Bullrush","launch",2.8],["PT_ROAR","Purple Roar","shield",5.3],["PT_GRAB","Iron Grapple","trap",3.5],["PT_STOMP","Titan Stomp","wave",3.8]],combos:[["Colossal Rush",["PT_RUSH","PT_UP","PT_GRAB","PT_STOMP"]],["Purple Rampage",["PT_RUSH","PT_CROSS","PT_UP","PT_CRASH"]]],super:["Violet Avalanche",["PT_RUSH","PT_GRAB","PT_CRASH","PT_AVALANCHE"]],passive:"Purple Roar briefly boosts attack strength; heavy charge resists stagger.",intro:"Stand strong, or fall.",voice:["Titan bullrush!","Purple roar!","Iron grip!","Titan stomp!"],finisher:"Violet avalanche!"},
 phase_wraith:{color:"#adf0ff",powers:[["PW_SHIFT","Phase Shift","vanish",4.1],["PW_RUPTURE","Quantum Rupture","wave",2.9],["PW_DASH","Spectral Dash","swing",2.8],["PW_COUNTER","Phantom Counter","counter",4.2]],combos:[["Phase Blitz",["PW_DASH","PW_CROSS","PW_RUPTURE","PW_PHASEKICK"]],["Spectral Strike",["PW_COUNTER","PW_UP","PW_DASH","PW_PHASEKICK"]]],super:["Spectral Collapse",["PW_DASH","PW_CROSS","PW_UP","PW_COLLAPSE"]],passive:"Phase Shift evades one contact; attacks end the phase cloak. Counter slips through during its wind-up.",intro:"Your blows pass right through me.",voice:["Phase shift!","Quantum rupture!","Spectral dash!","Too late!"],finisher:"Spectral collapse!"},
 sol_apex:{color:"#ffe286",powers:[["SA_METEOR","Solar Meteor","launch",3.0],["SA_CORONA","Corona Pulse","wave",2.6],["SA_FLIGHT","Solar Flight","flight",4.8],["SA_REGEN","Radiant Regeneration","heal",5.5]],combos:[["Solar Barrage",["SA_METEOR","SA_FLARE","SA_UP","SA_CRASH"]],["Corona Crush",["SA_CORONA","SA_METEOR","SA_UP","SA_CRASH"]]],super:["Solar Singularity",["SA_CORONA","SA_METEOR","SA_FLARE","SA_SINGULARITY"]],passive:"Radiant Regeneration restores up to 15 HP per round. Flight enables aerial specials.",intro:"Let the light judge your strength.",voice:["Solar meteor!","Corona pulse!","Rise with the sun!","Radiant regeneration!"],finisher:"Solar singularity!"}
};
export function specs(p){const h=(anim,d,a,b,damage,opts)=>p("HP",anim,d,a,b,damage,{field:true,range:2.5,fx:"rock",...opts});return {
 PT_RUSH:h("feral_lunge",.61,.23,.46,15,{range:2.6,advance:7.4,armor:true,hitZone:"mid",q9:"rush",knockback:2.4,hitstop:.065}),
 PT_ROAR:p("LP","cast_burst",.47,.13,.33,0,{buff:"rage",buffTime:4.0,fx:"rock",q9:"roar"}),
 PT_GRAB:h("cast_trap",.69,.27,.54,17,{range:2.15,advance:4.3,knockdown:true,launchVy:5.1,q9:"grab",hitstop:.083}),
 PT_STOMP:h("low_kick",.57,.27,.44,15,{range:3.45,knockdown:true,hitZone:"low",bone:"R_Foot",q9:"stomp",hitstop:.078}),
 PT_UP:h("uppercut",.43,.13,.32,12,{range:2.6,advance:5.3,launchVy:7.0,q9:"upper"}),
 PT_CROSS:h("hook",.41,.13,.31,12,{range:2.4,advance:4.1,q9:"cross"}),
 PT_CRASH:h("air_knee",.64,.29,.50,18,{range:3.1,advance:5.5,leap:3.9,airFollow:true,knockdown:true,q9:"crash",hitstop:.09}),
 PT_AVALANCHE:h("super_art",1.04,.34,.83,13,{range:4,advance:3.5,leap:2.8,airFollow:true,multi:3,knockdown:true,finisher:true,q9:"avalanche",hitstop:.1}),
 PW_SHIFT:p("LP","dodge",.36,.10,.25,0,{buff:"cloak",buffTime:1.55,backstep:2.6,fx:"quantum",q9:"shift"}),
 PW_RUPTURE:h("cast_wave",.50,.19,.38,14,{range:5.8,fx:"quantum",q9:"rupture"}),
 PW_DASH:h("feral_lunge",.49,.24,.40,14,{range:2.6,zip:true,advance:6.8,evade:true,fx:"quantum",q9:"dash"}),
 PW_COUNTER:h("dodge",.52,.27,.40,15,{range:2.65,advance:5.4,evade:true,fx:"quantum",q9:"counter"}),
 PW_CROSS:h("hook",.34,.11,.24,10,{range:2.55,advance:5.6,fx:"quantum",q9:"cross"}),
 PW_UP:h("uppercut",.41,.13,.31,11,{range:2.5,advance:4.8,launchVy:6.8,fx:"quantum",q9:"upper"}),
 PW_PHASEKICK:h("air_kick",.58,.25,.46,17,{range:3.0,leap:4.2,advance:6.5,airFollow:true,knockdown:true,bone:"R_Foot",fx:"quantum",q9:"phasekick"}),
 PW_COLLAPSE:h("super_art",.96,.35,.78,12,{range:5.5,zip:true,advance:5.4,multi:3,knockdown:true,finisher:true,fx:"quantum",q9:"collapse",hitstop:.075}),
 SA_METEOR:h("feral_lunge",.60,.23,.48,16,{range:3.1,advance:7.8,leap:3.7,airFollow:true,fx:"flame",q9:"meteor",hitstop:.065}),
 SA_CORONA:h("cast_wave",.53,.21,.39,15,{range:5.8,fx:"flame",q9:"corona"}),
 SA_FLIGHT:p("LP","air_knee",.46,.10,.29,0,{buff:"stormflight",buffTime:3.3,leap:5.8,fx:"jet",q9:"flight"}),
 SA_REGEN:p("LP","cast_burst",.52,.16,.37,0,{buff:"regen",buffTime:1.8,fx:"heal",q9:"regen"}),
 SA_FLARE:h("cast_wave",.41,.14,.32,10,{range:4.7,fx:"flame",q9:"flare"}),
 SA_UP:h("uppercut",.46,.13,.33,12,{range:2.75,advance:4.6,leap:3.8,airFollow:true,launchVy:7.4,fx:"flame",q9:"upper"}),
 SA_CRASH:h("air_kick",.63,.30,.49,18,{range:3.6,advance:6.8,leap:4.0,airFollow:true,knockdown:true,bone:"R_Foot",fx:"flame",q9:"crash",hitstop:.085}),
 SA_SINGULARITY:h("super_art",1.04,.48,.80,29,{range:6.7,advance:.2,leap:4.8,airFollow:true,knockdown:true,finisher:true,fx:"flame",q9:"singularity",hitstop:.105})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=x=>T.MathUtils.clamp(x,0,1);
const COLOR={red_titan:0xc178ff,phase_wraith:0x8deeff,sol_apex:0xffd054};
const vp='varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fp=`varying vec3 n;varying vec3 v;uniform vec3 col;uniform float timer,alpha;
void main(){float rim=pow(1.-abs(normalize(n).z),2.4);float a=atan(v.y,v.x);float shimmer=pow(.5+.5*sin(v.z*20.+v.y*29.-timer*10.+sin(a*8.)),8.);
gl_FragColor=vec4(mix(col,vec3(1.),rim*.55),alpha*(rim*.65+shimmer*.18+.012));}`;
function skinShell(g,c){const m=new T.Mesh(new T.SphereGeometry(1,24,16),new T.ShaderMaterial({uniforms:{col:{value:new T.Color(c)},timer:{value:0},alpha:{value:.65}},vertexShader:vp,fragmentShader:fp,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.visible=false;g.add(m);return m;}
function mesh(g,geo,c,opacity=.7){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));m.visible=false;m.frustumCulled=false;g.add(m);return m;}
function pos(m,p){m.position.copy(p);m.visible=true;}
function ring(m,p,r,ax=Math.PI/2,ay=0,az=0){pos(m,p);m.scale.setScalar(Math.max(.01,r));m.rotation.set(ax,ay,az);}
function seg(m,a,b,w){const d=b.clone().sub(a);pos(m,a.clone().lerp(b,.5));m.scale.set(w,Math.max(.001,d.length()),w);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
function bone(e,f,n){return e._getBoneWorldPos(f,n,V());}
function aim(f,s,name,child,target,w){const b=f.rig.bones[name],c=f.rig.bones[child];if(!b||!b.parent||!c||!w)return;b.updateWorldMatrix(true,true);const a=b.getWorldPosition(V()),old=c.getWorldPosition(V()).sub(a).normalize(),next=target.clone().sub(a).normalize();if(old.lengthSq()<.001||next.lengthSq()<.001)return;if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());const q=new T.Quaternion().setFromUnitVectors(old,next).multiply(b.getWorldQuaternion(new T.Quaternion())).premultiply(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.slerp(q,clamp(w));b.updateWorldMatrix(true,true);}
function hands(e,f,s,side,p,w){const a=bone(e,f,side+"_UpperArm"),el=a.clone().lerp(p,.43).add(V(0,-.10,side==="R"?.15:-.15));aim(f,s,side+"_UpperArm",side+"_Forearm",el,w);aim(f,s,side+"_Forearm",side+"_Hand",p,w);}
function brace(e,f,s,side,p,w){const a=bone(e,f,side+"_Thigh"),el=a.clone().lerp(p,.48).add(V(f.facing*.12,.02,side==="R"?.045:-.045));aim(f,s,side+"_Thigh",side+"_Shin",el,w);aim(f,s,side+"_Shin",side+"_Foot",p,w);}
function glow(s,p,t,r=.65,scale=1){pos(s.shell,p);s.shell.rotation.set(0,t*.3,0);s.shell.scale.set(r,1.05*scale,r*.65);s.shell.material.uniforms.alpha.value=.6;}
function particles(s,p,t,r=.75,vertical=1){const n=s.bits.length;for(let i=0;i<n;i++){const a=t*9+i*Math.PI*2/n,k=.65+.35*Math.sin(t*16+i);const m=s.bits[i];pos(m,p.clone().add(V(Math.cos(a)*r,Math.sin(a)*r*vertical,Math.sin(a*1.4)*r*.52)));m.rotation.set(t*2+i,t*4,a);m.scale.setScalar(k);}}
function pulseRings(s,p,t,q,ground=false,rad=2){for(let i=0;i<4;i++){const a=clamp(q*1.4-i*.11);if(a<=0)continue;ring(s.rings[i],p.clone().add(V(0,ground?.045:i*.12,0)),.25+a*rad,ground?Math.PI/2:t+i*.4,ground?0:i*.8,t*5+i);s.rings[i].material.opacity=(1-a)*.50+.13;}}
function terrain(s,f,t,q,rad=1.7){const p=V(f.x,.035,0);pulseRings(s,p,t,q,true,rad);for(let i=0;i<s.bits.length;i++){const a=i*Math.PI*2/s.bits.length,r=.2+rad*q*.75,k=Math.min(1,q*2);const m=s.bits[i];pos(m,p.clone().add(V(Math.cos(a)*r,Math.sin(k*Math.PI)*(.30+(i%3)*.12)+.06,Math.sin(a)*r*.7)));m.rotation.set(t*6+i,t*4,a);m.scale.setScalar((1-q)*1.3+.32);}}
export function init(f,e){
 if(f.v9PPS)return;
 const c=COLOR[f.def.id],g=new T.Group();g.name="V9_"+f.def.id+"_SignatureFX";f.rig.rootGroup.add(g);
 // All pooled geometry lives below the rig. Rendering positions are converted from world
 // to this group without reparenting or allocating geometry every frame.
 const s=f.v9PPS={g,pose:new Map(),clock:0,life:0,origin:V(),target:V(),lastImpact:V(),key:"",crossed:false,fade:0,sunMaterial:null};
 s.shell=skinShell(g,c);s.rings=Array.from({length:6},()=>mesh(g,new T.TorusGeometry(1,.027,6,40),c,.65));s.bits=Array.from({length:14},(_,i)=>mesh(g,new T.OctahedronGeometry(.065+(i%3)*.014),i%3===0?0xffffff:c,.65));s.rays=Array.from({length:10},(_,i)=>mesh(g,new T.CylinderGeometry(1,.72,1,8,1,true),i%3===0?0xffffff:c,.4));
 s.core=skinShell(g,c);s.orbs=Array.from({length:3},()=>mesh(g,new T.SphereGeometry(.22,16,12),c,.6));
}
export function restore(f){const s=f.v9PPS;if(!s)return;for(const[b,q]of s.pose)b.quaternion.copy(q);s.pose.clear();}
export function start(f,opp,e,spec,key){init(f,e);const s=f.v9PPS;s.origin=bone(e,f,"Chest");s.target=bone(e,opp,"Chest");s.key=key;s.crossed=false;s.fired=false;s.phaseTime=0;s.life=0;s.startFacing=f.facing;}
function dashAcross(f,opp,s,t,e){if(s.crossed||t<.20||Math.abs(f.x-opp.x)>2.45)return;s.crossed=true;const dest=opp.x+s.startFacing*.90;if(dest>-6.7&&dest<6.7){f.x=dest;f.vx=0;f.facing=-s.startFacing;f.rig.rootGroup.position.x=f.x;e._facePair?.();e._syncFighterTransform?.(f);e._syncFighterTransform?.(opp);}}
function cast(e,f,s,c,t,w,y=.18){for(const side of ["L","R"])hands(e,f,s,side,c.clone().add(V(f.facing*.52,y,side==="R"?.28:-.28)),w);}
function smash(e,f,s,p,w){for(const side of ["L","R"])hands(e,f,s,side,p.clone().add(V(0,0,side==="R"?.16:-.16)),w);}
function convert(s){s.g.updateWorldMatrix(true,false);const inv=s.g.matrixWorld.clone().invert(),rot=new T.Quaternion();s.g.getWorldQuaternion(rot).invert();for(const m of s.g.children){if(!m.visible)continue;m.position.applyMatrix4(inv);m.quaternion.premultiply(rot);}}
export function update(f,opp,dt,e,spec){
 const s=f.v9PPS;if(!s)return;s.clock+=dt;s.life=Math.max(0,s.life-dt);
 const k=f.actionState==="attack"?spec?.q9:null,t=k?f.moveTimer:0,d=spec?.duration||1,q=clamp(t/d),wave=k?clamp(Math.min(t/.09,(d-t)/.10)):0,c=bone(e,f,"Chest"),target=bone(e,opp,"Chest"),ground=V(f.x,.035,0);
 const col=COLOR[f.def.id];for(const m of s.g.children)m.visible=false;for(const m of [...s.rings,...s.bits,...s.orbs]){m.material.color.setHex(col);m.material.opacity=.64;}for(const m of [s.shell,s.core]){m.material.uniforms.timer.value=s.clock;m.material.uniforms.alpha.value=.62;}
 if(f.def.id==="red_titan"){
  const raging=f.buff==="rage"&&f.buffTimer>0||k==="roar";
  if(raging){glow(s,c,s.clock,.7,1.18);particles(s,c,s.clock,.68,1.18);for(const b of f.materialBase||[])if(b.m.emissive){b.m.emissive.setHex(0x8b3ad1);b.m.emissiveIntensity=.36;}}
  if(k==="roar"){smash(e,f,s,c.clone().add(V(f.facing*.15,.52,0)),wave*.85);pulseRings(s,ground,t,q,true,1.8);}
  if(k==="rush"){hands(e,f,s,"R",c.clone().add(V(f.facing*.40,-.24,.15)),wave*.90);hands(e,f,s,"L",c.clone().add(V(f.facing*.12,-.30,-.18)),wave*.86);const foot=bone(e,f,"L_Foot");brace(e,f,s,"L",foot.clone().add(V(-f.facing*.18,0,.04)),wave*.52);for(let i=0;i<4;i++){let a=c.clone().add(V(f.facing*.20,.15-i*.18,.04));seg(s.rays[i],a,a.clone().add(V(-f.facing*(.65+i*.22),.035,0)),.035+i*.012);}terrain(s,f,t,q,1.0);}
  if(k==="grab"){const p=target.clone().lerp(c, q>.58?.46:.12).add(V(0,q>.68?-.52:.07,0));smash(e,f,s,p,wave*.93);for(let i=0;i<3;i++)ring(s.rings[i],target,.43+i*.12,[Math.PI/2,0,t*8][0],t*2+i,t*6);if(q>.45)terrain(s,opp,t,(q-.45)*1.6,1.9);}
  if(["stomp","crash","avalanche"].includes(k)){const slam=k!=="stomp";if(slam){const p=c.clone().add(V(f.facing*.43,q<.34?.5:-.52,.08));smash(e,f,s,p,wave*.91);if(q>.52&&f.y>.2)f.vy=Math.min(f.vy,-5.4);}const u=k==="avalanche"?(q*3)%1:q;terrain(s,k==="avalanche"?opp:f,t,u,k==="avalanche"?3.0:2.1);if(k==="avalanche")particles(s,target,t,1.03,1.2);}
  if(k==="upper"||k==="cross"){const a=bone(e,f,"R_Hand");ring(s.rings[0],a,.40+q*.4,0,t*2,t*8);seg(s.rays[0],a,a.clone().add(V(-f.facing*.38,k==="upper"?-.55:0,0)),.12*wave);}
 }else if(f.def.id==="phase_wraith"){
  const ghost=f.buff==="cloak"&&f.buffTimer>0||k==="shift"||["dash","counter","collapse","phasekick"].includes(k)&&q<.63;
  s.fade=T.MathUtils.lerp(s.fade,ghost?1:0,Math.min(1,dt*15));
  if(s.fade>.025){for(const b of f.materialBase||[]){b.m.transparent=true;b.m.depthWrite=false;b.m.opacity=T.MathUtils.lerp(b.opacity??1,.095,s.fade);if(b.m.emissive){b.m.emissive.setHex(0x22b8dc);b.m.emissiveIntensity=.28*s.fade;}}glow(s,c,s.clock,.55,.92);s.shell.material.uniforms.alpha.value=.33+s.fade*.24;particles(s,c,s.clock,.65,.95);}
  if(k==="dash"||k==="collapse"){dashAcross(f,opp,s,t,e);for(let i=0;i<3;i++){const a=s.origin.clone().lerp(c,i/3);ring(s.rings[i],a,.70-i*.12,0,Math.PI/2,t*7+i);s.rings[i].material.opacity=.52-i*.12;}}
  if(k==="shift"||k==="counter"){ring(s.rings[0],s.origin,.48+q*.48,0,Math.PI/2,t*6);if(k==="counter"&&q>.40)hands(e,f,s,"R",target.clone().add(V(0,.06,.12)),wave*.94);}
  if(k==="rupture"||k==="collapse"){cast(e,f,s,c,t,wave*.92,k==="collapse"?.34:.08);const p=c.clone().lerp(target,clamp(t/(spec.activeStart||.2)));pos(s.core,p);s.core.scale.setScalar(.40+Math.sin(q*Math.PI)*(k==="collapse"?1.45:.75));s.core.material.uniforms.alpha.value=.88;for(let i=0;i<4;i++)ring(s.rings[i],p,(.36+q*(k==="collapse"?2.4:1.35))*(1+i*.095),t*.72+i,t*2+i*.7,t*4);particles(s,p,t,k==="collapse"?1.5:.75);}
  if(k==="phasekick"||k==="cross"||k==="upper"){const a=bone(e,f,k==="phasekick"?"R_Foot":"R_Hand");seg(s.rays[0],a,a.clone().add(V(-f.facing*.58,k==="upper"?-.47:.08,.04)),.12*wave);ring(s.rings[4],a,.38+q*.5,0,t*5,t*9);}
 }else{
  const flight=f.buff==="stormflight"&&f.buffTimer>0||k==="flight",healing=f.buff==="regen"&&f.buffTimer>0||k==="regen";
  if(flight||healing||k==="singularity"){glow(s,c,s.clock,.62,1.0);particles(s,c,s.clock,.7,1.2);for(const b of f.materialBase||[])if(b.m.emissive){b.m.emissive.setHex(0xffba30);b.m.emissiveIntensity=.36+(k==="singularity"?.65:0);}}
  if(flight){const p=bone(e,f,"Hips");for(let i=0;i<3;i++)ring(s.rings[i],p.clone().add(V(0,-.25-i*.18,0)),.45+i*.10,Math.PI/2,0,t*4+i);for(let i=0;i<2;i++){const a=bone(e,f,i?"L_Foot":"R_Foot");seg(s.rays[i],a,a.clone().add(V(0,-.6,-.03)),.10);}}
  if(healing){for(let i=0;i<5;i++){const u=(s.clock*.95+i/5)%1,m=s.rings[i];m.material.color.setHex(i%2?0xffd25e:0xb3ffcf);ring(m,V(f.x,f.y+.12+1.7*u,0),.49+.12*Math.sin(u*Math.PI),Math.PI/2,0,s.clock*6);m.material.opacity=(1-u)*.68;}}
  if(["meteor","upper","crash"].includes(k)){const a=bone(e,f,k==="crash"?"R_Foot":k==="upper"?"R_Hand":"Chest");const b=a.clone().add(V(-f.facing*(k==="meteor"?1.30:.60),k==="crash"?.85:k==="upper"?-.85:-.2,0));for(let i=0;i<3;i++){const p=a.clone().lerp(b,i/3);pos(s.orbs[i],p);s.orbs[i].scale.setScalar((1-i*.22)*(.7+wave));seg(s.rays[i],p,b,.15-i*.035);}if(k==="crash"&&q>.5&&f.y>.2){if(flight)f.flightTarget=.10;f.vy=Math.min(f.vy,-6);}}
  if(k==="corona"||k==="flare"){cast(e,f,s,c,t,wave*.94);const a=bone(e,f,"R_Hand"),p=a.clone().lerp(target,clamp(t/spec.activeStart));pos(s.core,p);s.core.scale.setScalar(.28+q*.40);for(let i=0;i<4;i++){const u=clamp(q*1.7-i*.13);ring(s.rings[i],a.clone().lerp(target,u),.40+u*.60,0,Math.PI/2,t*5+i);s.rings[i].material.opacity=.66*(1-u)+.12;}}
  if(k==="singularity"){
   if(!f.lungeLaunched&&q>.055){f.grounded=false;f.lungeLaunched=true;f.vy=5.5;f.y=Math.max(.03,f.y);}
   if(!f.grounded&&q>.18&&q<.49){f.vy=T.MathUtils.clamp((1.1-f.y)*7,-1,3)+19*dt;f.flightTarget=1.12;}
   if(q>.55&&f.y>.25){f.vy=Math.min(f.vy,-5.5);if(flight)f.flightTarget=.12;}
   const sun=c.clone().add(V(f.facing*.25,.52,0));smash(e,f,s,sun.clone().add(V(f.facing*.35,.15,0)),wave*.85);pos(s.core,sun);s.core.scale.setScalar(.35+Math.sin(q*Math.PI)*1.48);s.core.material.uniforms.alpha.value=1;for(let i=0;i<6;i++){const a=i*Math.PI/3+t*3;ring(s.rings[i],sun,(.55+q*1.9)*(1+i*.04),t+i*.4,a,t*4);const end=sun.clone().add(V(Math.cos(a)*2.25,Math.sin(a)*1.8,.3));seg(s.rays[i],sun,end,.065+.055*Math.sin(t*16+i)**2);}particles(s,sun,t,1.35);pulseRings(s,V(opp.x,.04,0),t,q,true,3.0);
  }
 }
 if(k&&t>=spec.activeStart&&!s.fired){s.fired=true;const p=["stomp","crash","avalanche","singularity"].includes(k)?V(opp.x,.06,0):bone(e,f,"R_Hand");e._spawnShockwave(p,kits[f.def.id].color,spec.finisher?4:1.7,f.facing);e._spawnParticles(p,spec.finisher?18:9,kits[f.def.id].color,{speed:4,life:.24,scale:1});}
 if(s.life>0&&!k){ring(s.rings[5],s.lastImpact,.55+(1-s.life/.38)*1.6,0,s.clock,s.clock*2);s.rings[5].material.opacity=s.life/.38*.8;}
 convert(s);
}
export function impact(f,opp,spec,pos,e){const s=f.v9PPS;if(!s||!spec?.q9)return;s.life=.38;s.lastImpact.copy(pos);const n=spec.finisher?24:12,c=kits[f.def.id].color;e._spawnShockwave(pos,c,spec.finisher?4.3:1.9,f.facing);e._spawnParticles(pos,n,c,{speed:spec.finisher?6:4,life:.32,scale:spec.finisher?1.35:1.0});}
