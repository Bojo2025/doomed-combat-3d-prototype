import * as T from "../vendor/three.module.min.js";
export const kits={
 web_slinger:{color:"#68b8ff",powers:[["WS_ZIP","Silk Zip","web",2.0],["WS_NET","Web Snare & Yank","net",2.9],["WS_SWING","Pendulum Swing","swing",2.8],["WS_BOLAS","Twin Web Bolas","projectile",3.3]],combos:[["Silk Pursuit",["WS_NET","WS_ZIP","WS_QUAD","WS_SLAM"]],["Dorsal Assault",["WS_BOLAS","WS_SWING","WS_MECH","WS_COCOON","WS_SLAM"]]],super:["Threadstorm",["WS_BOLAS","WS_ZIP","WS_MECH","WS_COCOON","WS_THREAD"]],passive:"Four mechanical limbs deploy for strikes and automatically brace when blocking.",intro:"My next move is already calculated.",voice:["Silk zip!","Net deployed!","Anchor locked!","Twin bolas!"],finisher:"Threadstorm!"},
 ironwolf:{color:"#ff9a4b",powers:[["IW_LUNGE","Feral Lunge","claw",2.0],["IW_UP","Raptor Uppercut","launch",2.8],["IW_ANKLE","Ankle Shred","blade",3.4],["IW_HEAL","Regeneration Pulse","shield",5.0]],combos:[["Razor Rush",["IW_CLAW","IW_ANKLE","IW_UP","IW_AIR"]],["Savage Pursuit",["IW_LUNGE","IW_SPIN","IW_AIR","IW_SLAM"]]],super:["Iron Fury",["IW_LUNGE","IW_CLAW","IW_UP","IW_AIR","IW_FURY"]],passive:"Regenerates 3 HP/s after four seconds without damage; active healing shares the 15 HP per round budget.",intro:"The hunt begins.",voice:["Out of my way!","Razor strike!","Ankle shred!","Regeneration!"],finisher:"Iron fury!"}
};
export function specs(p){return {
 WS_ZIP:p("SILK_ZIP","silk_zip",.55,.25,.44,14,{zip:true,field:true,range:2.8,airFollow:true,leap:2.7,advance:4.0,fx:"web",sig:"zip"}),
 WS_NET:p("HP","cast_trap",.63,.27,.48,10,{field:true,range:6.0,trap:true,trapDuration:.65,trapHeight:.65,fx:"web",sig:"yank"}),
 WS_SWING:p("AIR_KICK","air_kick",.65,.30,.51,15,{field:true,range:3.2,advance:7.1,leap:5.4,airFollow:true,launchVy:7.2,bone:"R_Foot",fx:"web",sig:"pendulum"}),
 WS_BOLAS:p("HP","cast_wave",.60,.32,.50,12,{field:true,range:6.3,trap:true,trapHeight:.5,trapDuration:.55,fx:"web",sig:"bolas"}),
 WS_QUAD:p("HP","mech_burst",.54,.18,.43,10,{field:true,range:2.9,advance:4.8,mech:true,multi:2,fx:"mech",sig:"quad"}),
 WS_MECH:p("HP","mech_burst",.45,.15,.36,11,{field:true,range:3.1,advance:5.0,mech:true,multi:2,fx:"mech",sig:"quad"}),
 WS_MECH2:p("HP","hook",.38,.12,.30,10,{field:true,range:2.8,advance:4.8,mech:true,fx:"mech",sig:"quad"}),
 WS_COCOON:p("HP","cast_trap",.64,.29,.49,10,{field:true,range:5.5,trap:true,trapDuration:.82,trapHeight:.85,fx:"web",sig:"cocoon"}),
 WS_SLAM:p("HP","cast_burst",.65,.31,.51,20,{field:true,range:3.9,advance:6.3,leap:4.6,airFollow:true,mech:true,knockdown:true,fx:"web",sig:"slam"}),
 WS_THREAD:p("HP","super_art",.96,.29,.80,13,{field:true,range:6.2,advance:5.6,leap:4.2,airFollow:true,multi:3,mech:true,knockdown:true,fx:"web",sig:"thread",finisher:true}),
 IW_LUNGE:p("HP","feral_lunge",.48,.17,.36,16,{field:true,range:2.45,advance:6.1,leap:2.1,claw:true,fx:"claw",sig:"lunge"}),
 IW_UP:p("UPPERCUT","uppercut",.43,.13,.32,14,{field:true,range:2.2,advance:3.7,launchVy:8.2,claw:true,fx:"claw",sig:"upper"}),
 IW_ANKLE:p("LP","low_kick",.52,.20,.39,14,{field:true,range:2.2,advance:3.8,claw:true,hitZone:"low",knockdown:true,fx:"claw",sig:"ankle"}),
 IW_CLAW:p("LP","hook",.34,.09,.25,9,{field:true,range:2.2,advance:4.0,claw:true,fx:"claw",sig:"slash"}),
 IW_SPIN:p("HP","hook",.56,.18,.43,9,{field:true,range:2.7,advance:4.5,multi:2,claw:true,fx:"claw",sig:"spin"}),
 IW_AIR:p("AIR_PUNCH","air_punch",.47,.15,.36,11,{field:true,range:2.85,advance:5.4,leap:4.7,airFollow:true,claw:true,fx:"claw",sig:"air"}),
 IW_SLAM:p("HP","heavy_punch",.64,.30,.51,21,{field:true,range:3.1,advance:5.0,leap:3.9,airFollow:true,claw:true,knockdown:true,fx:"claw",sig:"slam"}),
 IW_FURY:p("HP","super_art",.88,.36,.72,13,{field:true,range:4.0,advance:5.4,leap:3.4,airFollow:true,multi:3,claw:true,knockdown:true,fx:"claw",sig:"fury",finisher:true}),
 IW_HEAL:p("LP","cast_burst",.53,.15,.38,0,{buff:"regen",buffTime:1.5,fx:"heal",sig:"heal"}),
 IW_COUNTER:p("LP","dodge",.26,.09,.20,0,{buff:"counter",buffTime:.82,backstep:4.5,fx:"claw"})
};}
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=0xafeaff,GOLD=0xff9b45,cl=x=>T.MathUtils.clamp(x,0,1);
const M=(g,c,o=.85)=>new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
const bp=(e,f,n)=>e._getBoneWorldPos(f,n,V());
function pos(s,m,p){m.position.copy(s.g.worldToLocal(p.clone()));m.visible=true;}
function seg(s,a,b,w=.018,c=C){const m=s.lines[s.count++];if(!m)return;const x=s.g.worldToLocal(a.clone()),y=s.g.worldToLocal(b.clone()),d=y.clone().sub(x);m.position.copy(x).lerp(y,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(w,Math.max(.0001,d.length()),w);m.material.color.setHex(c);m.visible=true;}
function strand(s,a,b,bend=.1,w=.016,c=C){let p=a;for(let i=1;i<=5;i++){const q=a.clone().lerp(b,i/5);q.y+=Math.sin(i/5*Math.PI)*bend;seg(s,p,q,w,c);p=q;}}
function aim(f,s,bone,next,target,w){const b=f.rig.bones[bone],n=f.rig.bones[next];if(!b||!n||!b.parent)return;b.updateWorldMatrix(true,true);const a=b.getWorldPosition(V()),u=n.getWorldPosition(V()).sub(a).normalize(),v=target.clone().sub(a).normalize();if(u.lengthSq()<.001||v.lengthSq()<.001)return;if(!s.pose.has(b))s.pose.set(b,b.quaternion.clone());const q=new T.Quaternion().setFromUnitVectors(u,v).multiply(b.getWorldQuaternion(new T.Quaternion()));q.premultiply(b.parent.getWorldQuaternion(new T.Quaternion()).invert());b.quaternion.slerp(q,w);b.updateWorldMatrix(true,true);}
function hand(f,s,e,side,target,w){const a=bp(e,f,side+"_UpperArm"),elbow=a.clone().lerp(target,.39).add(V(0,-.15,side==="R"?.10:-.10));aim(f,s,side+"_UpperArm",side+"_Forearm",elbow,w);aim(f,s,side+"_Forearm",side+"_Hand",target,w);}
export function init(f,e){
 if(f.webIron)return;
 const s=f.webIron={g:new T.Group(),pose:new Map(),count:0,t:0,linger:0,key:"",hitKey:"",hitPos:V(),trail:[],yank:0};s.g.name="V8_WebIron_Pooled";f.rig.rootGroup.add(s.g);
 const geo=new T.CylinderGeometry(1,1,1,5);s.lines=Array.from({length:72},()=>M(geo,C,.83));s.g.add(...s.lines);
 s.bolas=Array.from({length:4},()=>M(new T.IcosahedronGeometry(.125,1),C,.85));s.g.add(...s.bolas);
 s.rings=Array.from({length:5},()=>M(new T.TorusGeometry(1,.025,5,32),GOLD,.75));s.g.add(...s.rings);
 s.g.children.forEach(m=>m.visible=false);
}
export function restore(f){const s=f.webIron;if(!s)return;for(const[b,q]of s.pose)b.quaternion.copy(q);s.pose.clear();}
export function start(f,opp,e,spec,key){init(f,e);const s=f.webIron;s.key=key;s.trail=[];s.hitKey="";s.linger=0;s.yank=0;s.origin=V(f.x,f.y,0);s.anchor=V((f.x+opp.x)*.5,Math.max(3.3,f.y+2.7),0);}
function cocoon(s,c,p,turns=4){let prev=null;const n=turns*8;for(let i=0;i<=n;i++){const k=i/n,a=k*turns*Math.PI*2,q=c.clone().add(V(Math.cos(a)*.47,(k-.5)*1.45,Math.sin(a)*.28+.06));if(prev)seg(s,prev,q,.021,C);prev=q;}for(let i=0;i<3;i++){const a=i*Math.PI*2/3;seg(s,c.clone().add(V(Math.cos(a)*.45,-.65,Math.sin(a)*.27)),c.clone().add(V(-Math.cos(a)*.32,.68,-Math.sin(a)*.23)),.017,C);}}
export function update(f,opp,dt,e,spec){
 init(f,e);const s=f.webIron;s.t+=dt;s.count=0;s.g.children.forEach(m=>m.visible=false);
 const key=f.actionState==="attack"?f.moveKey:"",sig=key&&spec?.sig,t=f.moveTimer||0,p=cl(t/(spec?.duration||1)),pulse=Math.sin(Math.PI*p),target=bp(e,opp,"Chest");
 if(s.yank>0){s.yank=Math.max(0,s.yank-dt);if(opp.actionState==="knockdown_air"||opp.actionState==="hitstun"){const gap=Math.abs(opp.x-f.x);opp.x-=Math.sign(opp.x-f.x)*Math.min(dt*7,Math.max(0,gap-1.15));}}
 if(f.def.id==="web_slinger"){
  if(sig){
   const a=bp(e,f,"R_Hand"),b=bp(e,f,"L_Hand");
   if(["zip","yank","bolas","cocoon","thread","slam"].includes(sig)){
    const w=cl(p*8)*cl((1-p)*5);hand(f,s,e,"R",target,.83*w);hand(f,s,e,"L",target.clone().add(V(0,.12,.07)),.72*w);
    const r=bp(e,f,"R_Hand"),l=bp(e,f,"L_Hand");
    if(sig==="bolas"){const k=cl((t-.10)/Math.max(.1,spec.activeStart-.10));for(let j=0;j<2;j++){const src=j?l:r,q=src.clone().lerp(target,k).add(V(0,Math.sin(k*Math.PI)*.48+(j?.17:-.17),j?.14:-.14));const end=q.clone().add(V(Math.cos(s.t*24+j)*.32,Math.sin(s.t*24+j)*.32,0));pos(s,s.bolas[j*2],q);pos(s,s.bolas[j*2+1],end);seg(s,q,end,.026,C);strand(s,src,q,-.1,.013);}}
    else {strand(s,r,target,.09*Math.sin(s.t*10),.025);strand(s,l,target.clone().add(V(0,-.18,.1)),-.15,.02);if(sig==="thread"||sig==="cocoon")cocoon(s,target,p);}
    if((sig==="slam"||sig==="thread")&&p>(sig==="thread"?.60:.45)&&f.y>.2)f.vy=Math.min(f.vy,-5.8);
   }else if(sig==="pendulum"){const anchor=s.anchor.clone();if((anchor.x-f.x)*f.facing<.30)anchor.x=f.x+f.facing*.65;hand(f,s,e,"R",anchor,.86);strand(s,bp(e,f,"R_Hand"),anchor,0,.026);strand(s,bp(e,f,"L_Hand"),anchor,.05,.014);if(p>.52&&f.y>.15)f.vy=Math.min(f.vy,-4.6);}
   else if(sig==="quad"){for(const [name,b]of Object.entries(f.rig.bones)){if(!/^Mech_.*_3$/.test(name))continue;const q=b.getWorldPosition(V());strand(s,q,q.clone().add(V(f.facing*.45,Math.sin(s.t*19)*.13,0)),.10,.027);}}
  }
  if(s.linger>0){s.linger=Math.max(0,s.linger-dt);if(["cocoon","thread","bolas","yank"].includes(s.hitKey))cocoon(s,target,1,s.hitKey==="yank"?2:4);}
 }else {
  if(sig&&sig!=="heal"){
   const w=cl(p*6)*cl((1-p)*5),low=sig==="ankle",high=sig==="upper",slam=sig==="slam"||sig==="fury";
   const handTarget=V(f.x+f.facing*(low?.77:1.05),f.y+(low?.22:high?1.75:slam&&p<.42?1.86:1.03),0);
   hand(f,s,e,"R",handTarget,.76*w);hand(f,s,e,"L",handTarget.clone().add(V(-f.facing*.16,.1,.12)),.69*w);
   const r=bp(e,f,"R_Hand"),l=bp(e,f,"L_Hand");
   for(const q of [r,l])for(let j=0;j<2;j++){const tip=q.clone().add(V(f.facing*.36,-.04+j*.08,.03+j*.035));seg(s,q,tip,.036,GOLD);seg(s,q,tip,.015,0xffefd5);}
   if(t>=spec.activeStart-.10){s.trail.push([r.clone(),l.clone()]);if(s.trail.length>8)s.trail.shift();for(let i=1;i<s.trail.length;i++)for(let j=0;j<2;j++){seg(s,s.trail[i-1][j].clone().add(V(f.facing*.32,.05,.02)),s.trail[i][j].clone().add(V(f.facing*.32,.05,.02)),.014+.035*i/s.trail.length,GOLD);}}
   if(slam&&p>.54&&f.y>.15)f.vy=Math.min(f.vy,-5.5);
  }
  const heal=sig==="heal"||f.buff==="regen"&&f.buffTimer>0||f.lastDamageTime>4&&f.hp<f.maxHp&&f.regenBudget>0&&f.actionState!=="attack";
  if(heal){for(let i=0;i<5;i++){const m=s.rings[i],k=(s.t*1.6+i/5)%1;pos(s,m,V(f.x,f.y+.12+k*1.65,.02));m.rotation.set(Math.PI/2,0,0);m.scale.setScalar(.45+.16*Math.sin(k*Math.PI));m.material.color.setHex(i%2===0?0xe92443:0xffb34e);m.material.opacity=.65*(1-k);}}
  if(s.linger>0){s.linger=Math.max(0,s.linger-dt);if(s.hitKey==="slam"||s.hitKey==="fury"){let m=s.rings[0];pos(s,m,V(s.hitPos.x,.06,0));m.rotation.set(Math.PI/2,0,0);m.scale.setScalar(2.9*(1-s.linger/.4));m.material.color.setHex(GOLD);m.material.opacity=.8*s.linger/.4;}}
 }
}
export function impact(att,def,spec,pos,e){const s=att.webIron;if(!s||!spec?.sig)return;s.hitKey=spec.sig;s.hitPos.copy(pos);s.linger=.4;if(spec.sig==="yank")s.yank=.35;if(["slam","fury","thread","upper"].includes(spec.sig)){const c=att.def.id==="web_slinger"?"#a5ebff":"#ff9b45";e._spawnShockwave(pos,c,2.8,att.facing);e._spawnParticles(pos,14,c,{speed:5.2,life:.32,scale:.96});}}
