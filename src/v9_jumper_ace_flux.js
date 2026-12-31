// V9: Jumper, Ace and Flux-Lord original signature skills, combos and Supers.
// All transient effects are bounded pools attached to their respective fighter.
import * as T from "../vendor/three.module.min.js";
export const kits={
 void_jumper:{color:"#4c91ff",powers:[["JP_BLINK","Rift Blink","counter",3.3],["JP_SMOKE","Void Smoke","trap",4.1],["JP_TAIL","Tail Sweep","spin",2.8],["JP_KICK","Warp Kick","launch",3.3]],combos:[["Rift Rush",["JP_BLINK","JP_TAIL","JP_KICK","JP_BARRAGE"]],["Shadow Relay",["JP_SMOKE","JP_RETURN","JP_BARRAGE"]]],super:["Brimstone Storm",["JP_BLINK","JP_RETURN","JP_KICK","JP_STORM"]],passive:"Short-range rift relocation opens a clean flank. Tail sweeps trip grounded opponents.",intro:"Distance means nothing to me.",voice:["Through the rift!","Into the void!","Tail sweep!","Warp kick!"],finisher:"Brimstone storm!"},
 ace_spark:{color:"#ffd24b",powers:[["AC_FLUSH","Royal Flush","projectile",2.9],["AC_CHARGE","Kinetic Charge","burst",3.0],["AC_SHIELD","Card Shield","shield",4.7],["AC_RICO","Ricochet Ace","projectile",3.4]],combos:[["Golden Gambit",["AC_FLUSH","AC_CHARGE","AC_FLURRY"]],["Full House",["AC_RICO","AC_FLURRY","AC_HOUSE"]]],super:["Cardstorm",["AC_FLUSH","AC_RICO","AC_HOUSE","AC_STORM"]],passive:"Charged golden cards detonate on contact; a spinning hand of cards absorbs incoming attacks.",intro:"The odds are always in my favour.",voice:["Royal flush!","Charge it!","Cards up!","Ricochet!"],finisher:"Cardstorm!"},
 flux_lord:{color:"#a7d1ff",powers:[["FL_LANCE","Magnetic Lance","projectile",2.9],["FL_CRUSH","Polarity Crush","trap",4.0],["FL_SHIELD","Magnetic Shield","shield",4.7],["FL_FLIGHT","Flux Flight","flight",5.2]],combos:[["Polar Rush",["FL_LANCE","FL_PULL","FL_RAM"]],["Magnetic Cyclone",["FL_CRUSH","FL_CYCLONE","FL_RAM"]]],super:["Electromagnetic Apocalypse",["FL_LANCE","FL_CRUSH","FL_CYCLONE","FL_APOCALYPSE"]],passive:"Magnetic flux lifts the fighter for aerial mobility and bends flying metal into a protective shield.",intro:"Even steel bends to my will.",voice:["Magnetic lance!","Polarity crush!","Field up!","Rise above!"],finisher:"Electromagnetic apocalypse!"}
};
export function specs(p){return {
 JP_BLINK:p("HP","dodge",.62,.29,.47,14,{field:true,range:2.45,evade:true,fx:"quantum",jf:"blink"}),
 JP_SMOKE:p("HP","cast_trap",.65,.29,.50,11,{field:true,range:5.15,trap:true,trapDuration:.60,trapHeight:.22,fx:"hex",jf:"smoke"}),
 JP_TAIL:p("LK","low_kick",.52,.19,.40,14,{field:true,range:2.25,hitZone:"low",advance:3.4,knockdown:true,bone:"L_Foot",fx:"blade",jf:"tail"}),
 JP_KICK:p("AIR_KICK","air_kick",.62,.27,.49,16,{field:true,range:2.7,advance:4.1,leap:3.5,airFollow:true,launchVy:6.2,bone:"R_Foot",fx:"quantum",jf:"kick"}),
 JP_RETURN:p("HP","cast_burst",.54,.23,.42,13,{field:true,range:2.8,evade:true,launchVy:5.5,fx:"quantum",jf:"return"}),
 JP_BARRAGE:p("HP","mech_burst",.66,.21,.55,9,{field:true,range:2.8,multi:3,airFollow:true,advance:3.7,fx:"quantum",jf:"barrage"}),
 JP_STORM:p("HP","super_art",1.03,.36,.87,12,{field:true,range:3.4,multi:4,airFollow:true,knockdown:true,finisher:true,fx:"quantum",hitstop:.08,jf:"storm"}),
 AC_FLUSH:p("HP","cast_wave",.65,.23,.51,7,{field:true,range:6.4,multi:3,fx:"tracer",jf:"flush"}),
 AC_CHARGE:p("HP","heavy_punch",.53,.22,.39,17,{field:true,range:2.35,advance:4.6,fx:"shock",jf:"charge",hitstop:.058}),
 AC_SHIELD:p("LP","block",.41,.13,.29,0,{buff:"barrier",buffTime:1.45,fx:"guard",jf:"cardshield"}),
 AC_RICO:p("HP","cast_wave",.63,.30,.48,15,{field:true,range:6.4,fx:"tracer",jf:"rico"}),
 AC_FLURRY:p("HP","hook",.57,.20,.46,9,{field:true,range:2.75,advance:3.8,multi:2,fx:"shock",jf:"flurry"}),
 AC_HOUSE:p("HP","cast_burst",.73,.28,.59,16,{field:true,range:4.6,launchVy:5.5,fx:"tracer",jf:"house"}),
 AC_STORM:p("HP","super_art",1.00,.36,.83,12,{field:true,range:7,multi:4,launchVy:5.6,knockdown:true,finisher:true,fx:"shock",hitstop:.085,jf:"cardstorm"}),
 FL_LANCE:p("HP","cast_wave",.67,.24,.55,8,{field:true,range:6.5,multi:3,airFollow:true,fx:"lightning",jf:"lance"}),
 FL_CRUSH:p("HP","cast_trap",.72,.35,.58,16,{field:true,range:5.75,trap:true,trapHeight:.72,trapDuration:.75,airFollow:true,fx:"hex",jf:"crush"}),
 FL_SHIELD:p("LP","block",.45,.14,.31,0,{buff:"barrier",buffTime:1.50,airFollow:true,fx:"guard",jf:"magshield"}),
 FL_FLIGHT:p("LP","cast_burst",.51,.18,.37,0,{buff:"jetflight",buffTime:3.0,leap:5.1,airFollow:true,fx:"lightning",jf:"flight"}),
 FL_PULL:p("HP","cast_trap",.58,.26,.45,12,{field:true,range:5.2,trap:true,trapHeight:.45,trapDuration:.52,airFollow:true,fx:"hex",jf:"pull"}),
 FL_RAM:p("HP","feral_lunge",.61,.25,.48,18,{field:true,range:2.85,advance:5.3,leap:2.7,airFollow:true,knockdown:true,fx:"shock",jf:"ram"}),
 FL_CYCLONE:p("HP","cast_wave",.72,.23,.60,9,{field:true,range:5.6,multi:3,airFollow:true,fx:"lightning",jf:"cyclone"}),
 FL_APOCALYPSE:p("HP","super_art",1.06,.39,.91,12,{field:true,range:7.3,multi:4,airFollow:true,knockdown:true,finisher:true,fx:"lightning",hitstop:.085,jf:"apocalypse"})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), Q=()=>new T.Quaternion(), UP=V(0,1,0), Z=V(0,0,1);
const cl=x=>T.MathUtils.clamp(x,0,1),ease=x=>{x=cl(x);return x*x*(3-2*x);}, mix=T.MathUtils.lerp;
const C={blue:0x307fff,ice:0xa7e7ff,violet:0x8154ff,gold:0xffca35,white:0xfff4ae,silver:0xb6d4ef,plasma:0x6cd5ff,black:0x202934};
const bpm=(e,f,n)=>e._getBoneWorldPos(f,n,V());
const box=(geo,c,o=1,add=true)=>new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1&&!add,blending:add?T.AdditiveBlending:T.NormalBlending,toneMapped:false,side:T.DoubleSide}));
function place(s,m,p){m.position.copy(s.g.worldToLocal(p.clone()));m.visible=true;}
function rotate(s,m,q){m.quaternion.copy(s.g.getWorldQuaternion(Q()).invert().multiply(q));}
function ring(s,i,p,r,axis,ang,c,opacity=.85){const m=s.rings[i];if(!m)return;place(s,m,p);rotate(s,m,Q().setFromUnitVectors(Z,axis).multiply(Q().setFromAxisAngle(Z,ang)));m.scale.setScalar(r);m.material.color.setHex(c);m.material.opacity=opacity;}
function pool(geo,num,o=1,add=true,standard=false){const mat=standard?new T.MeshStandardMaterial({color:0xffffff,metalness:.72,roughness:.30,emissive:0x2e5b85,emissiveIntensity:.22}):new T.MeshBasicMaterial({color:0xffffff,transparent:o<1,opacity:o,depthWrite:o===1&&!add,blending:add?T.AdditiveBlending:T.NormalBlending,toneMapped:false});const mesh=new T.InstancedMesh(geo,mat,num);mesh.count=0;mesh.frustumCulled=false;return mesh;}
function instances(s,m,items){const d=s.d,c=s.c;let i=0;for(const [p,q,k,col]of items){if(i>=m.instanceMatrix.count)break;d.position.copy(s.g.worldToLocal(p.clone()));d.quaternion.copy(s.g.getWorldQuaternion(Q()).invert().multiply(q));if(typeof k==="number")d.scale.setScalar(k);else d.scale.copy(k);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.set(col));i++;}m.count=i;m.visible=i>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
function line(s,a,b,r,col){if(a.distanceToSquared(b)<.000001)return;const q=Q().setFromUnitVectors(UP,b.clone().sub(a).normalize());s.arcList.push([a.clone().lerp(b,.5),q,V(r,a.distanceTo(b),r),col]);}
function bolt(s,a,b,w,col,t){let prev=a;for(let j=1;j<=9;j++){const k=j/9,q=a.clone().lerp(b,k),env=Math.sin(Math.PI*k);q.y+=Math.sin(j*4.9+t*28)*.11*env;q.z+=Math.cos(j*4.7+t*21)*.12*env;line(s,prev,q,w,col);line(s,prev,q,w*.37,0xffffff);prev=q;}}
function burst(s,center,k,col){for(let i=0;i<18;i++){const a=i*Math.PI*2/18+tweak(i),r=.28+k*1.05,dir=V(Math.cos(a),Math.sin(a),Math.sin(i*5)*.36);line(s,center.clone().addScaledVector(dir,r*.42),center.clone().addScaledVector(dir,r),.025*(1-k)+.004,col);}}
function tweak(i){return Math.sin(i*17)*.13;}
function save(s,b){if(b&&!s.pose.has(b))s.pose.set(b,b.quaternion.clone());}
function aim(s,b,n,target,w){if(!b||!n||!b.parent)return;const a=b.getWorldPosition(V()),q=n.getWorldPosition(V()).sub(a).normalize(),r=target.clone().sub(a).normalize();if(q.lengthSq()<.001||r.lengthSq()<.001)return;save(s,b);const turn=Q().setFromUnitVectors(q,r).multiply(b.getWorldQuaternion(Q()));turn.premultiply(b.parent.getWorldQuaternion(Q()).invert());b.quaternion.slerp(turn,w);b.updateWorldMatrix(true,true);}
function hand(e,f,s,side,target,w){const b=f.rig.bones,a=b[side+"_UpperArm"],l=b[side+"_Forearm"],h=b[side+"_Hand"];if(!a||!l||!h)return;const shoulder=a.getWorldPosition(V()),elbow=l.getWorldPosition(V()),wrist=h.getWorldPosition(V()),l1=elbow.distanceTo(shoulder),l2=wrist.distanceTo(elbow);const goal=wrist.clone().lerp(target,w),ch=bpm(e,f,"Chest");goal.x=f.facing*Math.max(f.facing*goal.x,f.facing*ch.x+.12);const dir=goal.sub(shoulder);const len=T.MathUtils.clamp(dir.length(),.06,Math.max(.07,l1+l2-.015));dir.normalize();const pole=V(-f.facing*.06,-1,Math.sign(shoulder.z-ch.z)*.35).addScaledVector(dir,-V(-f.facing*.06,-1,Math.sign(shoulder.z-ch.z)*.35).dot(dir)).normalize();const base=(l1*l1-l2*l2+len*len)/(2*len),off=Math.sqrt(Math.max(0,l1*l1-base*base));aim(s,a,l,shoulder.clone().addScaledVector(dir,base).addScaledVector(pole,off),1);aim(s,l,h,shoulder.clone().addScaledVector(dir,len),1);}
function arms(e,f,s,power,t,w,spread=false){const chest=bpm(e,f,"Chest");for(const side of ["R","L"]){const z=Math.sign(bpm(e,f,side+"_UpperArm").z-chest.z)||1;const p=chest.clone().add(V(f.facing*(spread?.39:.58+(side==="R"?.12:0))*w+f.facing*.1,(spread?.24:.095)*w+Math.sin(t*11)*.027,z*(spread?.43:.22)));hand(e,f,s,side,p,w);}}
const BODY=[["Hips","Chest",.105],["Chest","Head",.10],["R_UpperArm","R_Forearm",.057],["R_Forearm","R_Hand",.043],["L_UpperArm","L_Forearm",.057],["L_Forearm","L_Hand",.043],["R_Thigh","R_Shin",.078],["R_Shin","R_Foot",.047],["L_Thigh","L_Shin",.078],["L_Shin","L_Foot",.047]];
function snapshot(e,f){return BODY.map(([a,b,r])=>[bpm(e,f,a),bpm(e,f,b),r]);}
function afterimage(s,pose,offset,k,col){for(const[a,b,r]of pose||[]){const p=a.clone().add(offset),q=b.clone().add(offset);s.ghostList.push([p.clone().lerp(q,.5),Q().setFromUnitVectors(UP,q.clone().sub(p).normalize()),V(r,q.distanceTo(p),r).multiplyScalar(k),col]);}}
function fade(f,a){for(const {m,opacity,transparent,depthWrite}of f.materialBase||[]){m.opacity=opacity*a;m.transparent=transparent||a<.999;m.depthWrite=depthWrite&&a>.95;}}
function card(s,i,p,turn,sz=.95){const g=s.cards[i];if(!g)return;place(s,g,p);rotate(s,g,turn);g.scale.setScalar(sz);}
function spinQ(t,side=1){return Q().setFromEuler(new T.Euler(.12*Math.sin(t*7),side*t*9,.4+side*t*5));}
function targetClamped(e,f,opp,spec){const p=bpm(e,opp,"Chest"),dx=p.x-f.x;if(Math.abs(dx)>spec.range){p.x=f.x+Math.sign(dx)*spec.range;p.y=f.y+1.1;}return p;}
function blink(e,f,opp,s,n,limit=4.7){if(s.blinks>=n)return;s.blinks=n;const side=Math.sign(opp.x-f.x)||f.facing,gap=Math.abs(opp.x-f.x);if(gap>limit)return;const behind=opp.x+side*.93;const dest=behind>-6.78&&behind<6.78?behind:opp.x-side*.93;s.lastOrigin=bpm(e,f,"Chest");s.lastPose=snapshot(e,f);f.x=T.MathUtils.clamp(dest,-6.8,6.8);f.vx=0;f.facing=Math.sign(opp.x-f.x)||-side;f.rig.rootGroup.position.x=f.x;f.rig.rootGroup.rotation.y=f.facing>0?Math.PI/2:-Math.PI/2;f.rig.rootGroup.updateMatrixWorld(true);e._spawnParticles?.(s.lastOrigin,10,"#7165ff",{speed:2.1,life:.3,scale:.8});}
export function init(f,e){if(f.jaf)return;const s=f.jaf={g:new T.Group(),pose:new Map(),time:0,arcList:[],ghostList:[],d:new T.Object3D(),c:new T.Color(),blinks:0,linger:0,tick:0,pull:0,hidden:[]};s.g.name="V9_Jumper_Ace_Flux_Pool";f.rig.rootGroup.add(s.g);
 const id=f.def.id,ju=id==="void_jumper",ac=id==="ace_spark";
 s.rings=Array.from({length:6},()=>box(new T.TorusGeometry(1,.024,6,40),ju?C.blue:ac?C.gold:C.plasma,.72));s.g.add(...s.rings);
 s.arcs=pool(new T.CylinderGeometry(1,1,1,6),180,.85);s.g.add(s.arcs);
 s.ghosts=pool(new T.CapsuleGeometry(.5,1,3,6),ju?48:12,.27);s.g.add(s.ghosts);
 s.smoke=Array.from({length:ju?10:0},()=>box(new T.IcosahedronGeometry(1,1),C.violet,.12));if(s.smoke.length)s.g.add(...s.smoke);
 s.tail=pool(new T.CylinderGeometry(1,1,1,8),ju?18:1,1,false,true);s.g.add(s.tail);
 if(ju){s.tailNodes=[];f.rig.rootGroup.traverse(o=>{if(o.isMesh&&/teleport.?tail/i.test(o.name))s.tailNodes.push(o);});s.tailNode=s.tailNodes[0];}
 s.cards=Array.from({length:ac?14:0},()=>{const g=new T.Group();const outer=box(new T.BoxGeometry(.102,.148,.011),0xffcf3e,1,false),face=box(new T.PlaneGeometry(.081,.123),0x8d5c18,1,false),dot=box(new T.PlaneGeometry(.039,.039),0xffed8f,1,false);face.position.z=.006;dot.position.z=.007;dot.rotation.z=Math.PI/4;g.add(outer,face,dot);return g;});if(s.cards.length)s.g.add(...s.cards);
 if(ac)f.rig.rootGroup.traverse(o=>{if(o.isMesh&&/cardunique|chargedplayingcard|card.unique|charged.playing.card/i.test(o.name))s.hidden.push(o);});
 s.metal=pool(new T.OctahedronGeometry(.20,0),id==="flux_lord"?24:1,1,false,true);s.g.add(s.metal);s.g.children.forEach(o=>o.visible=false);
}
export function restore(f){const s=f.jaf;if(!s)return;for(const[b,q]of s.pose)b.quaternion.copy(q);s.pose.clear();for(const n of s.tailNodes||[])n.visible=true;for(const x of s.hidden)x.visible=true;}
export function start(f,opp,e,spec,key){init(f,e);const s=f.jaf;s.key=key;s.blinks=0;s.origin=bpm(e,f,"Chest");s.originPose=snapshot(e,f);s.lastPose=s.originPose;s.lastOrigin=s.origin.clone();s.target=bpm(e,opp,"Chest");s.pulse=0;s.linger=0;s.tick=0;}
function jumper(e,f,opp,s,k,t,q,spec,w){const chest=bpm(e,f,"Chest"),target=targetClamped(e,f,opp,spec);
 if(["blink","return","kick","barrage","storm"].includes(k)){
  const when=k==="kick"?.15:.13;if(t>=when)blink(e,f,opp,s,1);
  if(k==="storm"||k==="barrage"){const rate=k==="storm"?.20:.19,n=Math.min(k==="storm"?4:3,1+Math.max(0,Math.floor((t-when)/rate)));if(t>=when+rate)blink(e,f,opp,s,n);}
  const cur=bpm(e,f,"Chest"),a=cl(t/Math.max(.1,spec.activeStart)),fadeout=1-ease((t-spec.activeEnd)/.18);
  ring(s,0,s.lastOrigin, .65+.3*a,V(1,0,0),t*8,C.violet,.70*fadeout);
  ring(s,1,cur,.58+.34*Math.sin(q*Math.PI),V(1,0,0),-t*9,C.blue,.85*fadeout);
  ring(s,2,cur,.50,V(0,.6,.8),t*7,C.ice,.6*fadeout);
  if(t<.43||k==="storm"||k==="barrage"){const ofs=cur.clone().sub(s.lastOrigin);afterimage(s,s.lastPose,V(),.98,C.blue);afterimage(s,s.lastPose,ofs.multiplyScalar(.5),.90,C.violet);}
  if(k!=="kick")arms(e,f,s,k,t,w,k==="storm");
  if(t<spec.activeStart&&k!=="kick")fade(f,1-.78*Math.sin(cl(t/spec.activeStart)*Math.PI));
  if(t>=spec.activeStart-.02){const source=bpm(e,f,k==="kick"?"R_Foot":"R_Hand");bolt(s,source,cur.clone().lerp(bpm(e,opp,"Chest"),.75),.026,C.ice,t);}
 }
 if(k==="smoke"){arms(e,f,s,k,t,w,true);const p=target.clone();p.y=Math.max(.43,opp.y+.45);ring(s,0,V(p.x,.05,0),.85+.4*q,UP,t*4,C.violet,.85);ring(s,1,p, .69,V(1,0,0),-t*8,C.blue,.67);
  for(let i=0;i<s.smoke.length;i++){const a=i*2.39+t*3,rr=.33+.42*Math.sin(i*.91+t*2);const m=s.smoke[i];place(s,m,p.clone().add(V(Math.cos(a)*rr,.12+i*.08,Math.sin(a)*.37)));m.scale.setScalar(.17+.17*Math.sin(Math.PI*q)+.09*(i%3));m.material.opacity=.18*(1-ease((t-spec.activeEnd)/.15));}
  bolt(s,bpm(e,f,"R_Hand"),p,.024,C.violet,t);
 }
 if(k==="tail"){const a=bpm(e,f,"Hips"),dir=f.facing,foot=bpm(e,opp,"L_Foot"),end=a.clone().add(V(dir*(.75+.85*Math.sin(Math.PI*q)), -.50, .26*Math.cos(t*9)));if(Math.abs(opp.x-f.x)<spec.range)end.lerp(foot,.62*w);
  const c1=a.clone().add(V(-dir*.34,-.18,.10)),c2=a.clone().add(V(dir*.30,-.63,.62*Math.cos(t*4))),curve=new T.CubicBezierCurve3(a,c1,c2,end),items=[];for(const n of s.tailNodes||[])n.visible=false;let prev=curve.getPoint(0);
  for(let i=1;i<=18;i++){const u=i/18,p=curve.getPoint(u),r=mix(.041,.011,u),d=p.clone().sub(prev);items.push([p.clone().lerp(prev,.5),Q().setFromUnitVectors(UP,d.clone().normalize()),V(r*1.1,d.length()*1.1,r*1.1),i>15?C.blue:C.black]);if(i>8)line(s,prev,p,.016*(1-u*.30),C.blue);prev=p;}instances(s,s.tail,items);ring(s,0,V(f.x,.045,0),.90+.36*q,UP,t*9,C.blue,.54);burst(s,end,q,C.ice);
 }
}
function ace(e,f,opp,s,k,t,q,spec,w){const handR=bpm(e,f,"R_Hand"),handL=bpm(e,f,"L_Hand"),ch=bpm(e,f,"Chest"),target=targetClamped(e,f,opp,spec);
 if(["flush","rico","house","cardstorm"].includes(k)){arms(e,f,s,k,t,w,k==="cardstorm"||k==="house");const a=bpm(e,f,"R_Hand");for(const x of s.hidden)x.visible=false;
  if(k==="rico"){const u=cl(t/spec.activeStart),bounce=a.clone().lerp(target,.53);bounce.y=.075;const pos=u<.5?a.clone().lerp(bounce,u*2):bounce.clone().lerp(target,(u-.5)*2);card(s,0,pos,spinQ(t,1),1.45);bolt(s,u<.5?a:bounce,pos,.026,C.gold,t);if(u>=.45&&u<.62)burst(s,bounce,.32,C.gold);}
  else {const count=k==="flush"?3:k==="house"?5:10;for(let i=0;i<count;i++){const shot=spec.activeStart+(k==="flush"?i*.10:k==="cardstorm"?Math.floor(i/3)*.10:.07*(i%3)),u=cl((t-(shot-.25))/Math.max(.10,.25));if(t<shot-.29||t>shot+.09)continue;const end=target.clone().add(V(0,(i%3-1)*.16,Math.sin(i*2.4)*.16));let src=a.clone();if(k==="house"||k==="cardstorm")src=target.clone().add(V(Math.cos(i*2.4)*1.1,Math.sin(i*2.4)*.82,Math.sin(i*3.2)*.46));const p=src.clone().lerp(end,u).add(V(0,Math.sin(Math.PI*u)*.25,Math.sin(i)*Math.sin(Math.PI*u)*.22));card(s,i,p,spinQ(t+i*.31,i%2?1:-1),k==="cardstorm"?1.55:1.20);line(s,src.clone().lerp(p,.60),p,.035,C.gold);}
   if(k==="house"||k==="cardstorm"){ring(s,0,target, .82+q*.54,V(1,0,0),t*7,C.gold,.83);ring(s,1,target,.64,V(.6,.6,.45).normalize(),-t*8,C.white,.75);if(t>=spec.activeStart)burst(s,target,cl((t-spec.activeStart)/.30),C.gold);}
  }
 }else if(["charge","flurry"].includes(k)){const a=bpm(e,f,"R_Hand"),b=bpm(e,f,"L_Hand");for(let i=0;i<3;i++){const u=i*Math.PI*2/3,t1=t*12+u,p=a.clone().add(V(Math.cos(t1)*.19,Math.sin(t1)*.20,.04+(i-1)*.06));card(s,i,p,spinQ(t+i,1),.9);line(s,p,a,.019,C.gold);}ring(s,0,a,.24+.10*w,V(1,0,0),-t*11,C.gold,.89);ring(s,1,b,.19,V(0,1,0),t*11,C.white,.72);if(t>=spec.activeStart)burst(s,a,q,C.gold);}
 if(k==="cardshield"||f.buff==="barrier"&&f.buffTimer>0){const p=bpm(e,f,"Chest");for(let i=0;i<10;i++){const a=s.time*5+i*Math.PI*.2;card(s,i,p.clone().add(V(Math.cos(a)*.60,Math.sin(a)*.66,Math.sin(a*2)*.29+.10)),spinQ(s.time*.4+i,1),1.14);}ring(s,2,p,.79,V(1,0,0),s.time*4,C.gold,.75);}
}
function flux(e,f,opp,s,k,t,q,spec,w){let chest=bpm(e,f,"Chest"),target=spec?targetClamped(e,f,opp,spec):bpm(e,opp,"Chest"),handR=bpm(e,f,"R_Hand"),items=[];
 const active=!!k,flight=k==="flight"||f.buff==="jetflight"&&f.buffTimer>0,shield=k==="magshield"||f.buff==="barrier"&&f.buffTimer>0;
 if(active&&!["ram","flight","magshield"].includes(k))arms(e,f,s,k,t,w,["crush","cyclone","apocalypse","pull"].includes(k));
 if(k==="lance"){for(let i=0;i<6;i++){const shot=spec.activeStart+(i%3)*.10,u=cl((t-shot+.23)/.23);if(t<shot-.27||t>shot+.08)continue;const src=bpm(e,f,i%2?"L_Hand":"R_Hand"),end=target.clone().add(V(0,(i%3-1)*.15,Math.sin(i)*.12)),p=src.clone().lerp(end,u).add(V(0,Math.sin(Math.PI*u)*.23,.15*Math.sin(i+u*4)));items.push([p,spinQ(t+i),V(.38,.9,.44),C.silver]);bolt(s,src.clone().lerp(p,.58),p,.022,C.plasma,t+i);}}
 if(["crush","pull","cyclone","apocalypse"].includes(k)){
  const scale=k==="apocalypse"?1.6:k==="cyclone"?1.1:.80,compression=k==="crush"||k==="pull"?mix(1,.41,ease((t-spec.activeStart)/.20)):1,count=k==="apocalypse"?24:k==="cyclone"?18:12;
  for(let i=0;i<count;i++){const a=i*2.399+t*(k==="apocalypse"?6:4),r=scale*(.58+.34*(i%4)/3)*compression,p=target.clone().add(V(Math.cos(a)*r,Math.sin(a)*r*.73,(i%5-2)*.12));items.push([p,spinQ(t+i),.6+(i%3)*.36,C.silver]);if(i%3===0)bolt(s,p,target,.026,C.plasma,t+i);if(i%4===0)line(s,p,p.clone().add(V(Math.sin(a)*.27,Math.cos(a)*.27,.04)),.035,C.ice);}
  ring(s,0,target,scale*compression,V(1,0,0),t*5,C.plasma,.82);ring(s,1,target,scale*.83*compression,V(.5,.6,.6).normalize(),-t*5,C.ice,.84);ring(s,2,V(target.x,.045,0),scale*1.1,UP,t*4,C.silver,.60);bolt(s,bpm(e,f,"R_Hand"),target,.033,C.plasma,t);if(k==="apocalypse"&&t>=spec.activeStart){bolt(s,target.clone().add(V(.2,2.4,0)),target,.049,C.ice,t);burst(s,target,q,C.white);}
 }
 if(k==="ram"){const a=bpm(e,f,"R_Hand");for(let i=0;i<8;i++){const angle=i*Math.PI/4+t*8;items.push([a.clone().add(V(Math.cos(angle)*.29,Math.sin(angle)*.29,.10*Math.cos(angle*2))),spinQ(t+i),.56,C.silver]);}ring(s,0,a,.36,V(1,0,0),t*7,C.plasma,.8);burst(s,a,q,C.ice);}
 if(flight||shield){chest=bpm(e,f,"Chest");const count=shield?12:8;for(let i=0;i<count;i++){const a=s.time*(shield?5:3)+i*Math.PI*2/count,r=shield?.82:.53,p=chest.clone().add(V(Math.cos(a)*r,shield?Math.sin(a)*.79:-.68+.18*Math.sin(a*2),Math.sin(a)*.33));items.push([p,spinQ(s.time*.6+i),.52+(i%3)*.14,C.silver]);if(i%2===0)line(s,p,p.clone().add(V(Math.sin(a)*.16,.16,0)),.029,C.plasma);}
  ring(s,3,flight?V(f.x,f.y+.12,0):chest,shield?.88:.67,shield?V(1,0,0):UP,s.time*6,C.plasma,.8);ring(s,4,flight?V(f.x,f.y+.22,0):chest,shield?.68:.45,shield?V(.6,.4,.6).normalize():UP,-s.time*7,C.ice,.67);
  if(flight){const p=V(f.x,f.y+.12,.02);for(let i=0;i<5;i++){const a=s.time*3+i*Math.PI*.4,q=p.clone().add(V(Math.cos(a)*.42,0,Math.sin(a)*.23));bolt(s,q,V(f.x+Math.cos(a)*.55,.06,Math.sin(a)*.30),.021,C.plasma,s.time+i);}}
 }
 if(items.length)instances(s,s.metal,items);
}
export function update(f,opp,dt,e,spec){if(!f.jaf)init(f,e);const s=f.jaf;s.time+=dt;s.arcList=[];s.ghostList=[];s.g.children.forEach(o=>o.visible=false);s.arcs.count=s.ghosts.count=s.tail.count=s.metal.count=0;
 const key=f.actionState==="attack"?f.moveKey:"",k=key&&spec?.jf,t=f.moveTimer||0,q=cl(t/(spec?.duration||1)),w=k?ease(t/Math.max(.08,spec.activeStart*.70))*(1-ease((t-spec.activeEnd)/Math.max(.06,spec.duration-spec.activeEnd))):0;
 if(f.def.id==="void_jumper"&&k)jumper(e,f,opp,s,k,t,q,spec,w);
 if(f.def.id==="ace_spark"&&(k||f.buff==="barrier"&&f.buffTimer>0))ace(e,f,opp,s,k,t,q,spec||{range:6.4},w);
 if(f.def.id==="flux_lord"&&(k||f.buffTimer>0&&(f.buff==="barrier"||f.buff==="jetflight")))flux(e,f,opp,s,k,t,q,spec,w);
 if(s.pull>0){s.pull=Math.max(0,s.pull-dt);if(opp.actionState==="hitstun"||opp.actionState==="knockdown_air"){const d=opp.x-f.x;opp.x-=Math.sign(d)*Math.min(5.5*dt,Math.max(0,Math.abs(d)-.96));}}
 if(s.linger>0){s.linger=Math.max(0,s.linger-dt);const r=1-s.linger/.34,center=s.impactPoint;ring(s,5,center,.25+r*1.1,V(0.4,.65,.5).normalize(),r*6,s.impactColor,.82*(1-r));burst(s,center,cl(r),s.impactColor);}
 if(s.arcList.length)instances(s,s.arcs,s.arcList);if(s.ghostList.length)instances(s,s.ghosts,s.ghostList);
}
export function impact(att,def,spec,pos,e){const s=att.jaf,k=spec?.jf;if(!s||!k)return;s.linger=.34;s.impactPoint=pos.clone();const c=att.def.id==="void_jumper"?"#689aff":att.def.id==="ace_spark"?"#ffca3f":"#8fd0ff";s.impactColor=new T.Color(c).getHex();if(k==="pull")s.pull=.28;
 e._spawnParticles(pos,spec.finisher?18:9,c,{speed:spec.finisher?5.9:3.4,life:.32,scale:1.05,dirX:att.facing});if(spec.finisher||["tail","rico","charge","ram","crush","house"].includes(k))e._spawnShockwave(pos,c,spec.finisher?3.35:2.1,att.facing);
}
