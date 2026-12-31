// DoomZilla: cosmetic plasma exhaust mantle and live high-voltage claws.
// No rigid cape, bone changes, hitboxes, animation state, or damage modifiers.
// One broad flowing translucent shader surface and two pooled claw arc meshes.
import * as T from "../vendor/three.module.min.js";

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const UP=V(0,1,0);
const vertexShader=`
varying vec2 vUv;
uniform vec3 port,starboard;
uniform float time,charge,ground,down,wind;
void main(){
 vUv=uv;
 float u=uv.x,v=uv.y,side=2.*u-1.;
 vec3 p=mix(port,starboard,u);
 vec3 width=normalize(starboard-port);
 float wave=sin(time*2.7-v*7.+side*5.8);
 float spread=.48*sin(v*1.5708)+.27*v;
 // A single uninterrupted sheet opens out from the two real back vent sockets.
 // This is the same continuous curved shape as the approved Blender preview.
 p+=width*(side*spread + .16*v*v + .125*sin(v*7.+time*2.7+side*2.)*v);
 float fall=min(1.73,max(.12,p.y-ground-.02));
 p.y-=fall*v+.06*v*sin(v*6.+time*2.7+side*4.);
 // Always behind normalized forward +Z. More exhaust sweep during charge,
 // running and knockdown; no trailing rigid cloth or actual collision geometry.
 p.z-=.38*v+.44*v*v+.16*wave*v + (.22*charge+.34*wind+.22*down)*v*v;
 // A broad curved cross-section preserves the sheet silhouette even for the
 // arena's strict side-on camera; edges are still translucent and feathery.
 p.z-=(.38*side+.18*side*side)*v*v;
 // Broad soft hem stays just above the floor, even in a crouch or knockdown.
 p.y=max(ground,p.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragmentShader=`
varying vec2 vUv;
uniform float time,charge,opacity;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
 float u=vUv.x,v=vUv.y;
 // Flowing stretched volume-like noise; no isolated thin stripe masks.
 vec2 q=vec2(u*18.+.84*sin(v*5.8-time*1.55+u*6.),v*4.6-time*1.35);
 float n=.60*noise(q)+.26*noise(q*2.13+vec2(9.1,3.))+ .14*noise(q*4.27);
 float fine=noise(vec2(u*52.+.6*sin(v*8.-time*2.),v*9.-time*2.));
 float filament=smoothstep(.47,.80,n*.82+fine*.18);
 float vents=exp(-v*7.)*(exp(-pow((u-.22)*7.,2.))+exp(-pow((u-.78)*7.,2.)));
 float heat=clamp(n*.77+filament*.21+vents*.14+charge*.12,0.,1.);
 vec3 dark=vec3(.22,.004,.016),red=vec3(.82,.012,.026),hot=vec3(1.,.10,.04);
 vec3 c=mix(mix(dark,red,smoothstep(.20,.60,heat)),hot,smoothstep(.57,.86,heat));
 float edges=smoothstep(0.,.12,u)*(1.-smoothstep(.88,1.,u));
 float ragged=.030*(fine-.5)+.027*sin(u*26.+time*1.6);
 float hem=1.-smoothstep(.84,1.,v+ragged);
 float alpha=edges*hem*(.58+.29*n+.09*filament+.10*vents)*opacity*(1.+.11*charge);
 gl_FragColor=vec4(c,min(.91,alpha));
}`;

function capeSurface(){
 const geo=new T.PlaneGeometry(2,1,28,28);
 const mat=new T.ShaderMaterial({
  uniforms:{port:{value:V()},starboard:{value:V()},time:{value:0},charge:{value:0},ground:{value:.04},down:{value:0},wind:{value:0},opacity:{value:1}},
  vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.NormalBlending,toneMapped:false
 });
 const mesh=new T.Mesh(geo,mat);mesh.name="DoomZilla_ContinuousPlasmaCape";
 mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.renderOrder=3;
 return mesh;
}
function arcPool(name,color,radius){
 const g=new T.CylinderGeometry(radius,radius,1,6,1,true);
 const m=new T.MeshBasicMaterial({color,transparent:true,opacity:1,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const pool=new T.InstancedMesh(g,m,60);pool.name=name;pool.frustumCulled=false;pool.instanceMatrix.setUsage(T.DynamicDrawUsage);pool.count=0;pool.renderOrder=5;
 return pool;
}
export function initDoomzillaFx(f,parent){
 const group=new T.Group();group.name="DoomZilla_PlasmaMantle";parent.add(group);
 const cape=capeSurface(),layers=[cape];group.add(cape);
 const aura=arcPool("DoomZilla_ClawPlasmaGlow",0xff1930,.018),core=arcPool("DoomZilla_ClawHotCore",0xffc3a8,.006);
 group.add(aura,core);
 const chest=f.rig.bones.Chest, eyes=f.materialBase.filter(({m})=>m.emissive&&/scarlet plasma|white hot red|vent|emissive/i.test(m.name||""));
 return {group,layers,aura,core,chest,eyes,
  // Raw model uses -Z-facing. These local Chest points are the two vent apertures.
  // Transform through the actual bone to normalized root coordinates on every frame.
  basePort:V(-.39,.354,.345),baseStarboard:V(.39,.354,.345),
  left:V(),right:V(),down:0,charge:0,wind:0,
  temp:new T.Object3D(),dir:V(),across:V(),curve:V(),prev:V(),wr:V(),el:V(),a:V(),b:V(),idx:0
 };
}

function segment(s,a,b,strength=1){
 const d=s.temp,delta=s.curve.subVectors(b,a),len=delta.length();
 if(s.idx>=s.aura.instanceMatrix.count||len<.001)return;
 d.position.copy(a).lerp(b,.5);d.quaternion.setFromUnitVectors(UP,delta.multiplyScalar(1/len));d.scale.set(strength,len,strength);d.updateMatrix();
 s.aura.setMatrixAt(s.idx,d.matrix);s.core.setMatrixAt(s.idx,d.matrix);s.idx++;
}
function handArcs(s,f,side,t){
 const rig=f.rig.bones,hand=rig[side+"Hand"],elbow=rig[side+"LowerArm"];
 if(!hand||!elbow)return;
 s.wr.copy(hand.getWorldPosition(s.wr));s.el.copy(elbow.getWorldPosition(s.el));
 s.group.worldToLocal(s.wr);s.group.worldToLocal(s.el);
 s.dir.subVectors(s.wr,s.el).normalize();
 s.across.crossVectors(s.dir,UP).normalize();
 if(s.across.lengthSq()<.01)s.across.set(1,0,0);
 const strength=.60+.55*s.charge;
 // Three energetic, branching loops ride close to the actual armored claw tips.
 for(let k=0;k<3;k++){
  const off=(k-1)*.074,phase=t*17.+k*2.+(side==="Left"?1.1:0.);
  s.a.copy(s.wr).addScaledVector(s.dir,.065).addScaledVector(s.across,off);
  s.b.copy(s.wr).addScaledVector(s.dir,.25+.06*s.charge).addScaledVector(s.across,-off+.045*Math.sin(phase));
  s.prev.copy(s.a);
  for(let j=1;j<=5;j++){
   const u=j/5,p=s.a.clone().lerp(s.b,u);
   p.y+=.055*Math.sin(j*2.9+phase)*Math.sin(u*Math.PI);p.addScaledVector(s.across,.043*Math.cos(j*2.3+phase)*Math.sin(u*Math.PI));
   segment(s,s.prev,p,strength);s.prev.copy(p);
  }
 }
}
export function updateDoomzillaFx(s,f,parent,t,dt,spec){
 if(!s?.chest)return;
 s.group.visible=true; s.group.updateWorldMatrix(true,false);
 const attack=f.actionState==="attack";
 const power=attack&&spec?.power;
 const target=attack&&f.superSequence?1:power?.64:attack?.28:.10;
 s.charge=T.MathUtils.lerp(s.charge,target,1-Math.exp(-dt*11));
 const down=f.actionState.startsWith("knockdown")||f.actionState==="getup";
 s.down=T.MathUtils.lerp(s.down,down?1:0,1-Math.exp(-dt*7));
 s.left.copy(s.basePort);s.right.copy(s.baseStarboard);
 s.chest.localToWorld(s.left);s.chest.localToWorld(s.right);
 parent.worldToLocal(s.left);parent.worldToLocal(s.right);
 s.wind=T.MathUtils.lerp(s.wind,T.MathUtils.clamp(Math.abs(f.vx)/5,0,1),1-Math.exp(-dt*6));
 const u=s.layers[0].material.uniforms;
 u.port.value.copy(s.left);u.starboard.value.copy(s.right);u.time.value=t;u.charge.value=s.charge;u.ground.value=(.045-f.y)/(f.rig.visualScale||1);u.down.value=s.down;u.wind.value=s.wind;
 u.opacity.value=1-.36*s.down;
 for(const {m,em} of s.eyes){m.emissive.setHex(0xff0827);m.color.setHex(0xff1835);m.emissiveIntensity=Math.min(2.7,Math.max(1.3,em||1))*(.93+.20*Math.sin(t*8.4)+s.charge*.45);}
 s.idx=0;handArcs(s,f,"Left",t);handArcs(s,f,"Right",t);
 for(const pool of [s.aura,s.core]){pool.count=s.idx;pool.instanceMatrix.needsUpdate=true;pool.visible=s.idx>0;}
 s.aura.material.opacity=.47+.33*s.charge;s.core.material.opacity=.66+.28*s.charge;
}
