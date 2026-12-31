// DoomZilla: cosmetic plasma exhaust mantle and live high-voltage claws.
// No rigid cape, bone changes, hitboxes, animation state, or damage modifiers.
// Three low-poly shader ribbons and two pooled arc meshes follow the existing rig.
import * as T from "../vendor/three.module.min.js";

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const UP=V(0,1,0);
const vertexShader=`
varying vec2 vUv;
uniform vec3 port,starboard;
uniform float time,layer,charge,ground,down;
void main(){
 vUv=uv;
 float u=uv.x,v=uv.y;
 float side=u*2.-1.;
 vec3 p=mix(port,starboard,u);
 // All deformation is zero at the actual two back-vent sockets.
 float flex=v*v*(3.-2.*v);
 float phase=time*4.2-v*5.7+side*3.9+layer*1.2;
 p.x += side*flex*(.24+.08*layer)+sin(phase)*.14*flex;
 p.y -= v*(1.51-.56*down)+.10*flex*sin(side*5.5+layer+time*2.4);
 // Normalized fighter forward is +Z. Exhaust is always behind, even on crossover.
 float exhaust=(.43+1.06*v+.48*charge+.26*down);
 p.z -= v*exhaust*(.77+.30*sin(side*3.3+layer*.9)+.14*cos(phase));
 p.z -= flex*.13*layer;
 p.y = max(ground,p.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragmentShader=`
varying vec2 vUv;
uniform float time,layer,charge,opacity;
void main(){
 float u=vUv.x,v=vUv.y;
 float side=u*2.-1.;
 float flow=v*13.-time*6.;
 // Curled streaming filaments, hotter near the vent and inside the mantle.
 float warp=.65*sin(flow*.42+u*7.+layer)+.23*sin(flow*1.12-u*11.);
 float strand=pow(max(0.,sin(u*32.+warp*2.6+layer*1.4)),13.);
 float fine=pow(max(0.,sin(u*69.+warp*4.5+v*20.)),20.);
 float pulse=.48+.52*sin(flow+u*11.+layer);
 float width=smoothstep(0.,.16,u)*(1.-smoothstep(.84,1.,u));
 float cut=.82+.17*sin(u*15.+sin(u*9.)*2.+layer)+.035*sin(time*6.+u*24.);
 float tail=1.-smoothstep(cut-.16,cut,v);
 float mist=pow(max(0.,1.-abs(side)),.45)*(1.-v*.7);
 float rootHeat=exp(-v*7.)*(.4+.6*abs(sin(u*6.28318)));
 float heat=clamp(strand*.90+fine*.33+pulse*.09+rootHeat*.44+charge*.15,0.,1.);
 vec3 red=vec3(.98,.004,.035), hot=vec3(1.,.045,.074), whitehot=vec3(1.,.41,.43);
 vec3 col=mix(mix(red,hot,heat),whitehot,pow(heat,4.));
 float alpha=width*tail*(.27*mist + .62*strand + .23*fine + .30*rootHeat)*opacity*(1.+charge*.40);
 gl_FragColor=vec4(col,min(.92,alpha));
}`;

function capeLayer(layer){
 const geo=new T.PlaneGeometry(2,1,18,18);
 const mat=new T.ShaderMaterial({
  uniforms:{port:{value:V()},starboard:{value:V()},time:{value:0},layer:{value:layer},charge:{value:0},ground:{value:.04},down:{value:0},opacity:{value:1}},
  vertexShader,fragmentShader,transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.AdditiveBlending,toneMapped:false
 });
 const mesh=new T.Mesh(geo,mat);mesh.name="PlasmaCapeStream_"+layer;
 // Vertex shader modifies geometry bounds; never incorrectly cull the flowing cape.
 mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.renderOrder=2+layer;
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
 const layers=[0,1,2].map(capeLayer);group.add(...layers);
 const aura=arcPool("DoomZilla_ClawPlasmaGlow",0xff1930,.018),core=arcPool("DoomZilla_ClawHotCore",0xffc3a8,.006);
 group.add(aura,core);
 const chest=f.rig.bones.Chest, eyes=f.materialBase.filter(({m})=>m.emissive&&/scarlet plasma|white hot red|vent|emissive/i.test(m.name||""));
 return {group,layers,aura,core,chest,eyes,
  // Raw model uses -Z-facing. These local Chest points are the two vent apertures.
  // Transform through the actual bone to normalized root coordinates on every frame.
  basePort:V(-.23,.30,.33),baseStarboard:V(.23,.30,.33),
  left:V(),right:V(),down:0,charge:0,velocity:0,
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
 for(let i=0;i<s.layers.length;i++){
  const u=s.layers[i].material.uniforms;
  u.port.value.copy(s.left);u.starboard.value.copy(s.right);u.time.value=t;u.charge.value=s.charge;u.ground.value=(.045-f.y)/(f.rig.visualScale||1);u.down.value=s.down;
  u.opacity.value=(i===0?.96:i===1?.60:.37)*(1-.5*s.down);
 }
 for(const {m,em} of s.eyes){m.emissive.setHex(0xff0827);m.color.setHex(0xff1835);m.emissiveIntensity=Math.min(2.7,Math.max(1.3,em||1))*(.93+.20*Math.sin(t*8.4)+s.charge*.45);}
 s.idx=0;handArcs(s,f,"Left",t);handArcs(s,f,"Right",t);
 for(const pool of [s.aura,s.core]){pool.count=s.idx;pool.instanceMatrix.needsUpdate=true;pool.visible=s.idx>0;}
 s.aura.material.opacity=.47+.33*s.charge;s.core.material.opacity=.66+.28*s.charge;
}
