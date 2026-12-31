import * as THREE from '../vendor/three.module.min.js';
import { MOCAP } from './mocap_data.js?v=combat-v10-final';
const CHILD={Spine:'Chest',Chest:'Neck',Neck:'Head',LeftShoulder:'LeftUpperArm',RightShoulder:'RightUpperArm',LeftUpperArm:'LeftLowerArm',RightUpperArm:'RightLowerArm',LeftLowerArm:'LeftHand',RightLowerArm:'RightHand',LeftUpperLeg:'LeftLowerLeg',RightUpperLeg:'RightLowerLeg',LeftLowerLeg:'LeftFoot',RightLowerLeg:'RightFoot'};
const Q=a=>new THREE.Quaternion(...a);
const V=a=>new THREE.Vector3(...a);
const bones=Object.keys(MOCAP.idle.frames[0].q);
const ARM=/Arm|Hand|Shoulder/, LEG=/Leg|Foot/;
export function applyMocapClips(rig, clips){
 if(!rig.isGlb || !bones.every(n=>rig.bones[n])) return clips;
 rig.rootGroup.updateMatrixWorld(true);
 const rest={},dirs={};
 for(const n of bones){
  const b=rig.bones[n];if(!b)continue;
  rest[n]={q:b.getWorldQuaternion(new THREE.Quaternion()),p:b.getWorldPosition(new THREE.Vector3()),parent:b.parent.getWorldQuaternion(new THREE.Quaternion())};
 }
 for(const n in CHILD){if(rest[n]&&rest[CHILD[n]])dirs[n]=rest[CHILD[n]].p.clone().sub(rest[n].p).normalize();}
 rig.groundRest={};
 for(const s of ['Left','Right'])rig.groundRest[s]={height:rest[s+'Foot'].p.y, q:rest[s+'Foot'].q.clone(), position:rest[s+'Foot'].p.clone()};
 // Add capture-based variants without changing the baseline's input timing.
 clips.dodge=clips.dash.clone();clips.dodge.name='dodge';
 if(!clips.hook){clips.hook=clips.heavy_punch.clone();clips.hook.name='hook';}
 clips.front_kick=clips.high_kick.clone();clips.front_kick.name='front_kick';
 if(!clips.jump_load){clips.jump_load=clips.crouch.clone();clips.jump_load.name='jump_load';clips.jump_load.duration=.155;}
 clips.low_block=clips.block.clone();clips.low_block.name='low_block';
 // Low block inherits the crouching lower body rather than the high-block stance.
 for(const tr of clips.low_block.tracks){
  if(tr.name.startsWith('Hips.')||LEG.test(tr.name)){
   const src=clips.crouch.tracks.find(t=>t.name===tr.name);if(src){let n=src.getValueSize();tr.times=new Float32Array([0,.4]);tr.values=new Float32Array([...src.values.slice(0,n),...src.values.slice(0,n)]);}
  }
 }
 for(const [name,source] of Object.entries(MOCAP)){
  const base=clips[name];if(!base)continue;
  const frames=source.frames,n=frames.length, duration=name.startsWith("walk")?.62:name==="getup"?.42:name==="knockdown_ground"?.64:base.duration;
  const alignment={};
  for(const bn of bones){
   if(!rest[bn])continue;
   alignment[bn]=new THREE.Quaternion();
   if(dirs[bn]&&source.restDirs[bn]) alignment[bn].setFromUnitVectors(dirs[bn],V(source.restDirs[bn]).normalize());
  }
  const time=(i)=>{const t=i/(n-1),p=source.peak;if(p===null)return t*duration;const ap=.49;return (t<p?t/p*ap:ap+(t-p)/(1-p)*(1-ap))*duration;};
  const times=Array.from({length:n},(_,i)=>time(i));
  const output={};for(const bn of bones)output[bn]=[];
  const byName=new Map(base.tracks.map(t=>[t.name,t]));
  const interp={};for(const bn of bones){const tr=byName.get(bn+'.quaternion');if(tr)interp[bn]=tr.createInterpolant();}
  const walking=name.startsWith('walk')||name==='dash', jumping=name.startsWith('jump')||name==='land', kicking=name.includes('kick')||name==='air_knee', punching=name.includes('punch')||name==='hook'||name==='uppercut'||name==='feral_lunge';
  const defense=['block','low_block','block_stun'].includes(name),reaction=name.startsWith('hit_')||name==='knockdown_ground'||name==='getup';
  function weight(bn,t){
   let w=name==='idle'?.24:walking?(LEG.test(bn)?.35:ARM.test(bn)?.06:.48):jumping?(LEG.test(bn)?.78:ARM.test(bn)?.28:.52):kicking?(LEG.test(bn)?.8:ARM.test(bn)?.12:.48):punching?(ARM.test(bn)?((name==='light_punch'&&bn.startsWith('Left'))||(name!=='light_punch'&&bn.startsWith('Right'))?.85:.2):LEG.test(bn)?.24:.62):.32;
   // Human capture contribution remains visible without flattening the authored deep knee tuck.
   if(jumping)w=LEG.test(bn)?.27:ARM.test(bn)?.30:.36;
   if(name==='jump_load'||name==='land')w=LEG.test(bn)?.22:.30;
   if(name==='air_knee'||name==='air_punch'||name==='feral_lunge'||name==='uppercut')w=ARM.test(bn)?.35:LEG.test(bn)?.20:.32;
   if(name==='hook')w=ARM.test(bn)?.48:LEG.test(bn)?.18:.46;
   if(defense)w=ARM.test(bn)?.10:LEG.test(bn)?.08:.20;
   if(reaction)w=name==='getup'?(LEG.test(bn)?.12:ARM.test(bn)?.10:.14):name==='knockdown_ground'?.27:.28;
   if(name==='low_kick')w=LEG.test(bn)?.18:.12;
   if(name==='crouch')w=LEG.test(bn)?.50:ARM.test(bn)?.1:.36;
   if(name==='dodge')w=LEG.test(bn)?.6:ARM.test(bn)?.12:.3;
   if(bn.endsWith('Foot')||bn.endsWith('Hand'))w*=.35;
   if(!walking&&name!=='idle') w*=Math.min(1,Math.max(0,t*8),Math.max(0,(1-t)*8));
   return w;
  }
  for(let i=0;i<n;i++){
   const world={};
   for(const bn of bones){
    if(!rest[bn]||!frames[i].q[bn])continue;
    world[bn]=Q(frames[i].q[bn]).multiply(alignment[bn]).multiply(rest[bn].q).normalize();
   }
   for(const bn of bones){
    if(!world[bn]||!interp[bn])continue;
    let par=rig.bones[bn].parent.name;
    let q=(world[par]||rest[bn].parent).clone().invert().multiply(world[bn]).normalize();
    const baseQ=Q(Array.from(interp[bn].evaluate(times[i]/duration*base.duration)));
    // Avoid extreme source twist causing armor interpenetration; blend only the human motion contribution.
    const w=weight(bn,i/(n-1));
    const maxAngular=bn==='Hips'||bn==='Spine'||bn==='Chest'?1.15:2.2;
    const angle=baseQ.angleTo(q); if(angle>maxAngular)q=baseQ.clone().slerp(q,maxAngular/angle);
    q=baseQ.slerp(q,w).normalize();output[bn].push(q.x,q.y,q.z,q.w);
   }
  }
  const tracks=base.tracks.filter(t=>!bones.includes(t.name.split('.')[0])||!t.name.endsWith('.quaternion'));
  for(const bn of bones)if(output[bn].length===n*4)tracks.push(new THREE.QuaternionKeyframeTrack(bn+'.quaternion',times,output[bn]));
  const pos=byName.get('Hips.position');if(pos){
    const ip=pos.createInterpolant(); const p=[];
    for(let i=0;i<n;i++){const a=Array.from(ip.evaluate(times[i]/duration*base.duration));if(!jumping&&!reaction)a[1]+=THREE.MathUtils.clamp(frames[i].hip,-.12,.12)*.35;p.push(...a);}
    const j=tracks.findIndex(t=>t.name==='Hips.position');if(j>=0)tracks.splice(j,1);
    tracks.push(new THREE.VectorKeyframeTrack('Hips.position',times,p));
  }
  clips[name]=new THREE.AnimationClip(name+'_cmu',duration,tracks);
  clips[name].userData={source:source.source,start:source.start,end:source.end,feet:frames.map(f=>f.feet)};
 }
 // Lower-body support for crouched strikes. Keep original limb strike timing.
 for(const [name,baseName] of [['crouch_punch','light_punch'],['crouch_kick','low_kick']]){
   const c=clips[baseName].clone();c.name=name;
   for(const tr of c.tracks){
     if(!(tr.name.startsWith('Hips.')||tr.name.startsWith('LeftUpperLeg')||tr.name.startsWith('LeftLowerLeg')))continue;
     const src=clips.crouch.tracks.find(t=>t.name===tr.name);if(!src)continue;
     const n=src.getValueSize(),val=src.values.slice(0,n);tr.times=new Float32Array([0,c.duration]);tr.values=new Float32Array([...val,...val]);
   }
   clips[name]=c;
 }
 // Match both recovery endpoints to the actual retargeted clips (including CMU and rest offsets).
 const rise=clips.getup, floor=clips.knockdown_ground, guard=clips.idle;
 if(rise&&floor&&guard){
  for(const tr of rise.tracks){
   const start=floor.tracks.find(t=>t.name===tr.name),end=guard.tracks.find(t=>t.name===tr.name),n=tr.getValueSize();
   if(start)tr.values.set(start.createInterpolant().evaluate(floor.duration),0);
   if(end)tr.values.set(end.createInterpolant().evaluate(0),tr.values.length-n);
  }
 }
 // Airborne victims land into the actual late-fall pose rather than snapping back to standing.
 const down=clips.knockdown_ground, begin=.28, duration=.36;
 if(down){
  const tt=Array.from({length:23},(_,i)=>duration*i/22);
  const tracks=down.tracks.map(t=>{const ip=t.createInterpolant(),v=[];for(const x of tt)v.push(...ip.evaluate(begin+x));return new t.constructor(t.name,tt,v);});
  clips.air_knockdown_land=new THREE.AnimationClip("air_knockdown_land",duration,tracks);
 }
 return clips;
}
const wp=(b)=>b.getWorldPosition(new THREE.Vector3());
function aim(b,child,target){
 const a=wp(b),v=wp(child).sub(a).normalize(),w=target.clone().sub(a).normalize();
 if(v.lengthSq()<.01||w.lengthSq()<.01)return;
 const parent=b.parent.getWorldQuaternion(new THREE.Quaternion());
 const current=b.getWorldQuaternion(new THREE.Quaternion());
 const next=new THREE.Quaternion().setFromUnitVectors(v,w).multiply(current);
 b.quaternion.copy(parent.invert().multiply(next).normalize());
 b.updateMatrixWorld(true);
}
// Correct anatomical guard in world space, independent of imported rest-axis handedness.
// Rotations only: the original upper-arm/forearm lengths never change.
function solveFrontGuard(f,dt){
 const b=f.rig.bones,root=f.rig.rootGroup,sideSign=f.facing||1;
 const b2=f.rig.anatomicalBatch2,mr=f.def?.id==='apex_vector'||b2,st=f.actionState;
 const anim=f.currentAnim,act=f.actions[anim],phase=act?act.time/(act.getClip().duration||1):0;
 const ordinary=['idle','walk_fwd','walk_back','block','blockstun','hitstun','crouch','jump_load','land'].includes(st);
 const extra=mr&&(['jump','dash','dodge'].includes(st)||(st==='getup'&&phase>.48)||(st==='attack'&&!UPRIGHT_STRIKES.has(anim)&&(!b2||BASIC_ATTACKS.has(f.moveKey))));
 if(!ordinary&&!extra){f.guardGain=0;return;}
 const guard=f.actionState==='block'||f.actionState==='blockstun',recoil=f.actionState==='hitstun';
 f.guardGain=Math.min(1,(f.guardGain||0)+dt/.12);
 const gain=mr?(st==='getup'?ease((phase-.48)/.28):1):recoil?Math.max(.72,f.guardGain):f.guardGain,chest=wp(b.Chest),head=wp(b.Head);
 for(const side of ['Left','Right']){
  const upper=b[side+'UpperArm'],lower=b[side+'LowerArm'],hand=b[side+'Hand'];
  if(!upper||!lower||!hand)continue;
  const shoulder=wp(upper),elbow=wp(lower),wrist=wp(hand),l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(wrist);
  if(l1<.01||l2<.01)continue;
  const lead=side==='Left',toward=(mr?(guard?.30:lead?.36:.29):recoil?(lead?.18:.12):guard?.32:lead?.35:.23)*(l1+l2)/.55;
  if(mr&&st==='attack'&&anim==='air_punch'&&side==='Right')continue;
  const height=mr?(guard?head.y-.11:chest.y+.13+(lead?0:.025)):recoil?chest.y-.12:guard?head.y-.12:chest.y+.17+(lead?0:.025);
  const lateral=mr?chest.z+(shoulder.z-chest.z)*.66:shoulder.z*.68+(lead?.008:-.008)*sideSign;
  const desired=new THREE.Vector3(shoulder.x+sideSign*toward,height,lateral);
  const anchor=wrist.clone().lerp(desired,gain*(guard?1:.94));
  const delta=anchor.sub(shoulder),dist=THREE.MathUtils.clamp(delta.length(),.04,l1+l2-.035),axis=delta.normalize();
  const pole=new THREE.Vector3(-sideSign*.2,-1,Math.sign(shoulder.z-chest.z||1)*.25);
  pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const a=(l1*l1-l2*l2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  const elbowGoal=shoulder.clone().addScaledVector(axis,a).addScaledVector(pole,h);
  aim(upper,lower,elbowGoal);aim(lower,hand,shoulder.clone().addScaledVector(axis,dist));
  if(mr){const rest=f.rig.boneRest[side+'Hand']?.quat;if(rest){hand.quaternion.copy(rest);hand.updateMatrixWorld(true);}}
 }
 root.updateMatrixWorld(true);
}
function solveForwardStrike(f,dt){
 const b=f.rig.bones,root=f.rig.rootGroup,act=f.actions[f.currentAnim],clip=act?.getClip();
 const b2=f.rig.anatomicalBatch2;if(f.actionState!=='attack'||!clip||(!UPRIGHT_STRIKES.has(f.currentAnim)&&!(b2&&f.currentAnim==='air_punch')))return;
 const phase=THREE.MathUtils.clamp(act.time/clip.duration,0,1),w=ease(phase/.22)*(1-ease((phase-.64)/.36)),mr=f.def?.id==='apex_vector'||b2;
 const cast=['cast_wave','cast_trap','cast_burst','super_art','mech_burst'].includes(f.currentAnim);
 const striker=f.currentAnim==='light_punch'||f.currentAnim==='crouch_punch'?'Left':'Right';
 for(const side of ['Left','Right']){
  const upper=b[side+'UpperArm'],lower=b[side+'LowerArm'],hand=b[side+'Hand'];if(!upper||!lower||!hand)continue;
  const h=wp(upper),elbow=wp(lower),wrist=wp(hand),l1=h.distanceTo(elbow),l2=elbow.distanceTo(wrist),reach=l1+l2;
  if(reach<.1)continue;
  const strong=side===striker||cast,forward=strong?reach*.91:reach*.37;
  const desired=h.clone().add(new THREE.Vector3(f.facing*(b2&&f.currentAnim==='uppercut'&&strong?reach*.60:forward),b2&&f.currentAnim==='uppercut'&&strong?reach*.55:strong?-.06:.17,-h.z*.30));
  if(mr){const ready=h.clone().add(new THREE.Vector3(f.facing*reach*.49,.14,-(h.z-wp(b.Chest).z)*.22));desired.lerp(ready,1-w);}else desired.lerp(wrist,1-w);
  if(b2){const chest=wp(b.Chest);desired.x=chest.x+f.facing*Math.max(.14,(desired.x-chest.x)*f.facing);}
  const delta=desired.sub(h),dist=THREE.MathUtils.clamp(delta.length(),.04,reach-.025),axis=delta.normalize();
  const pole=new THREE.Vector3(-f.facing*.22,-1,Math.sign(h.z||1)*.32);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const len=(l1*l1-l2*l2+dist*dist)/(2*dist),y=Math.sqrt(Math.max(0,l1*l1-len*len));
  aim(upper,lower,h.clone().addScaledVector(axis,len).addScaledVector(pole,y));aim(lower,hand,h.clone().addScaledVector(axis,dist));if(mr){const rest=f.rig.boneRest[side+'Hand']?.quat;if(rest){hand.quaternion.copy(rest);hand.updateMatrixWorld(true);}}
 }
 root.updateMatrixWorld(true);
}
// Preserve a modest natural forward lean or recoil; avoid broken torso pitch.
function balanceSagittal(f,maxForward,maxBack){
 const b=f.rig.bones,hips=b.Hips,neck=b.Neck||b.Chest;if(!hips||!neck)return;
 const h=wp(hips),n=wp(neck),pitch=Math.atan2((n.x-h.x)*f.facing,Math.max(.01,n.y-h.y));
 const limit=THREE.MathUtils.clamp(pitch,-THREE.MathUtils.degToRad(maxBack),THREE.MathUtils.degToRad(maxForward));
 if(Math.abs(limit-pitch)<.001)return;
 const q=hips.getWorldQuaternion(new THREE.Quaternion());
 q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),(pitch-limit)*f.facing));
 hips.quaternion.copy(hips.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));f.rig.rootGroup.updateMatrixWorld(true);
}
function solveLeg(f,s,anchor,forwardPole=false){
 const hip=f.rig.bones[s+'UpperLeg'], knee=f.rig.bones[s+'LowerLeg'], foot=f.rig.bones[s+'Foot'];
 const h=wp(hip),k=wp(knee),a=wp(foot);
 const l1=h.distanceTo(k),l2=k.distanceTo(a);
 const delta=anchor.clone().sub(h),rawLen=delta.length(),length=THREE.MathUtils.clamp(rawLen,.03,l1+l2-.005),axis=delta.normalize();
 const target=h.clone().addScaledVector(axis,length);
 let pole=forwardPole?new THREE.Vector3(f.facing,0,0):k.clone().sub(h);pole.addScaledVector(axis,-pole.dot(axis));
 if(pole.lengthSq()<.00001)pole.set(f.facing,0,0).addScaledVector(axis,-f.facing*axis.x);
 pole.normalize();
 const x=(l1*l1-l2*l2+length*length)/(2*length),y=Math.sqrt(Math.max(0,l1*l1-x*x));
 const desiredKnee=h.clone().addScaledVector(axis,x).addScaledVector(pole,y);
 aim(hip,knee,desiredKnee);aim(knee,foot,target);
 const worldRest=f.rig.groundRest[s].q.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),f.facing*Math.PI/2));
 const inv=foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
 foot.quaternion.copy(inv.multiply(worldRest).normalize());foot.updateMatrixWorld(true);
 return wp(foot).distanceTo(anchor);
}
// Grounded hand strikes use the same shared skeletal support solver for every humanoid.
const BASIC_ATTACKS=new Set(['LP','HP','HK','LK','FRONT_KICK','CROUCH_KICK','CROUCH_PUNCH','UPPERCUT','AIR_PUNCH','AIR_KICK','AIR_KNEE','HOOK']);
const UPRIGHT_STRIKES=new Set(["light_punch","heavy_punch","hook","uppercut","crouch_punch","feral_lunge","silk_zip","mech_burst","cast_wave","cast_trap","cast_burst","super_art"]);
const ease=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);};
function supportStrike(f,dt){
 const root=f.rig.rootGroup,b=f.rig.bones,hips=b.Hips,neck=b.Neck||b.Chest;
 const action=f.actions[f.currentAnim],clip=action?.getClip();
 const phase=THREE.MathUtils.clamp(action&&clip?.duration?action.time/clip.duration:0,0,1);
 const h0=wp(hips),n0=wp(neck),pitch=Math.atan2((n0.x-h0.x)*f.facing,Math.max(.01,n0.y-h0.y));
 const limit=THREE.MathUtils.degToRad((f.def?.id==='apex_vector'||f.rig.anatomicalBatch2)?10:13);
 // Remove only global sagittal pitch. Preserve the authored shoulder/hip yaw and arm swing.
 if(pitch>limit||pitch< -limit){
  const q=hips.getWorldQuaternion(new THREE.Quaternion());
  q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),(pitch-THREE.MathUtils.clamp(pitch,-limit,limit))*f.facing));
  hips.quaternion.copy(hips.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));
  root.updateMatrixWorld(true);
  const n1=wp(neck),advance=THREE.MathUtils.clamp((n0.x-n1.x)*f.facing,0,.24);
  // Replace excessive lean with a short center-of-mass weight transfer under the lead foot.
  const local=hips.parent.worldToLocal(h0.clone().add(new THREE.Vector3(f.facing*advance,0,0)));
  hips.position.copy(local);root.updateMatrixWorld(true);
 }
 const lead='Left',rear='Right';
 const active=ease(phase/.24)*(1-ease((phase-.64)/.36));
 const centre=wp(hips);
 const stride=f.currentAnim==='crouch_punch'?.12:.24;
 const prev=f.strikeSupport;
 if(!prev||prev.name!==f.currentAnim||prev.facing!==f.facing||phase+0.05<prev.phase){
  f.strikeSupport={name:f.currentAnim,facing:f.facing,phase,from:{}};
  for(const s of [lead,rear]){
   const foot=wp(b[s+'Foot']),saved=f.plants?.[s];
   const x=saved&&Math.abs(saved.x-centre.x)<.65?saved.x:foot.x;
   f.strikeSupport.from[s]=THREE.MathUtils.clamp((x-centre.x)*f.facing,-.38,.38);
  }
 }
 const support=f.strikeSupport;support.phase=phase;
 const targets={};
 for(const s of [lead,rear]){
  const base=s===lead?.19:-.23;
  const offset=base+(s===lead?stride:-.03)*active;
  const load=ease(phase/.20);
  const rel=THREE.MathUtils.lerp(support.from[s],offset,load);
  const r=f.rig.groundRest[s];
  const lift=s===lead&&phase<.24?.065*Math.sin(Math.PI*phase/.24):0;
  targets[s]=new THREE.Vector3(centre.x+f.facing*rel,r.height+lift,-f.facing*r.position.x);
 }
 // Lower the pelvis just enough to allow flexed knees, never overextend either leg.
 let lower=0;
 for(const s of [lead,rear]){
  const h=wp(b[s+'UpperLeg']),k=wp(b[s+'LowerLeg']),a=wp(b[s+'Foot']),t=targets[s];
  const reach=h.distanceTo(k)+k.distanceTo(a)-(s===lead?.075:.035);
  const lateral=Math.hypot(h.x-t.x,h.z-t.z);
  const maxY=Math.sqrt(Math.max(.05,reach*reach-lateral*lateral));
  lower=Math.max(lower,h.y-t.y-maxY);
 }
 if(lower>0){hips.position.y-=Math.min(.24,lower);root.updateMatrixWorld(true);}
 for(const s of [lead,rear]){
  f.plantError=Math.max(f.plantError,solveLeg(f,s,targets[s],true));
  // Preserve the last planted point so recovery and confirmed cancels start on this foot.
  f.plants[s]=targets[s].clone();
 }
}
// Mr F's high kick strikes at chest/shoulder height from its planted left
// foot. Use actual anatomical segment lengths and a raised knee rather than
// relying on the mocap's lower kicking arc. No limb stretching in basic kicks.
function solveMrHighKick(f,phase){
 const b=f.rig.bones,hip=b.RightUpperLeg,knee=b.RightLowerLeg,foot=b.RightFoot;
 const h=wp(hip),k=wp(knee),a=wp(foot),l1=h.distanceTo(k),l2=k.distanceTo(a),reach=l1+l2;
 const w=ease(phase/.28)*(1-ease((phase-.64)/.36));
 if(w<.001)return;
 const desired=h.clone().add(new THREE.Vector3(f.facing*reach*.80,reach*.48,(h.z-wp(b.Hips).z)*.12));
 const delta=a.clone().lerp(desired,w).sub(h),len=THREE.MathUtils.clamp(delta.length(),.05,reach-.018),axis=delta.normalize();
 const pole=new THREE.Vector3(0,1,Math.sign(h.z-wp(b.Hips).z||1)*.30);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
 const x=(l1*l1-l2*l2+len*len)/(2*len),y=Math.sqrt(Math.max(0,l1*l1-x*x));
 aim(hip,knee,h.clone().addScaledVector(axis,x).addScaledVector(pole,y));aim(knee,foot,h.clone().addScaledVector(axis,len));
 f.rig.rootGroup.updateMatrixWorld(true);
}
// Low sweeps hit the opponent's ankle/shin with a planted supporting leg.
function solveBatch2LowKick(f,phase){
 const b=f.rig.bones,hip=b.RightUpperLeg,knee=b.RightLowerLeg,foot=b.RightFoot;
 const h=wp(hip),k=wp(knee),a=wp(foot),l1=h.distanceTo(k),l2=k.distanceTo(a),reach=l1+l2;
 const w=ease(phase/.26)*(1-ease((phase-.66)/.34));if(w<.001)return;
 const dy=THREE.MathUtils.clamp(f.rig.groundRest.Right.height+.19-h.y,-reach*.78,-reach*.35);
 const dx=Math.sqrt(Math.max(.03,reach*reach-dy*dy))*.91;
 const desired=h.clone().add(new THREE.Vector3(f.facing*dx,dy,0));
 const delta=a.clone().lerp(desired,w).sub(h),len=THREE.MathUtils.clamp(delta.length(),.05,reach-.018),axis=delta.normalize();
 const pole=new THREE.Vector3(f.facing,.5,Math.sign(h.z-wp(b.Hips).z||1)*.20);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
 const x=(l1*l1-l2*l2+len*len)/(2*len),y=Math.sqrt(Math.max(0,l1*l1-x*x));
 aim(hip,knee,h.clone().addScaledVector(axis,x).addScaledVector(pole,y));aim(knee,foot,h.clone().addScaledVector(axis,len));f.rig.rootGroup.updateMatrixWorld(true);
}
export function plantFeet(f,dt=1/60){
 if(!f.rig.groundRest)return;
 const state=f.actionState,b2=f.rig.anatomicalBatch2; f.plantError=0;
 const root=f.rig.rootGroup;root.updateMatrixWorld(true);
 // Keep the intentional fall/get-up, roll and airborne poses intact. On the ground
 // all normal standing and recoil animations stay balanced over the feet.
 if(!['knockdown_ground','knockdown_air','getup','victory','jump'].includes(state)&&f.grounded){
  const allowRecoil=state==='hitstun'||state==='blockstun';
  const mr=f.def?.id==='apex_vector'||b2;balanceSagittal(f,mr?10:state==='hitstun'?3:state==='dash'||state==='dodge'?20:13,mr?8:allowRecoil?16:12);
 }
 if(['red_mercenary','apex_vector'].includes(f.def?.id)||b2)solveFrontGuard(f,dt);
 if(b2&&state==='attack'&&f.moveKey==='AIR_PUNCH')solveForwardStrike(f,dt);
 if(!f.grounded||(['knockdown_ground','knockdown_air','getup','victory'].includes(state)||(!['apex_vector'].includes(f.def?.id)&&!b2&&['dash','dodge'].includes(state)))||(state==='attack'&&f.moveKey==='AIR_KICK')){f.plants={};f.strikeSupport=null;f.plantGain=0;return;}
 if(!f.plants||f.plantFacing!==f.facing){f.plants={};f.plantFacing=f.facing;}f.plantState=state;
 f.plantGain=Math.min(1,(f.plantGain??1)+dt/.09);
 const gain=f.plantGain;
 if(state==="attack"&&UPRIGHT_STRIKES.has(f.currentAnim)){supportStrike(f,dt);if(['red_mercenary','apex_vector'].includes(f.def?.id)||(b2&&BASIC_ATTACKS.has(f.moveKey)))solveForwardStrike(f,dt);return;}
 f.strikeSupport=null;
 const walk=state==='walk_fwd'||state==='walk_back'||((f.def?.id==='apex_vector'||b2)&&['dash','dodge'].includes(state));
 const action=f.actions[f.currentAnim], clip=action?.getClip(),phase=action?((action.time/clip.duration)%1):0;
 let sides=['Left','Right'];
 if(walk&&f.rig.groundRest.Left.position){
  // Distance-synchronised alternating gait. For the stance portion, the world
  // contact point stays constant as the fighter moves; the swing foot clears
  // the ground and lands ahead. Use the authored pose for hips/spine/arms.
  const rate=action?.getEffectiveTimeScale()||1;
  const period=(clip?.duration||.62)/Math.max(.5,rate);
  if(!f.walkContact||f.walkContact.direction!==Math.sign(f.vx)||f.walkContact.facing!==f.facing)f.walkContact={direction:Math.sign(f.vx),facing:f.facing,feet:{}};
  const direction=Math.sign(f.vx)||f.facing;
  const stride=Math.min(1.12,Math.abs(f.vx)*period*.52);
  const boss=f.def?.id==="lord_doom";
  // A brief weighted knee/hip compression immediately after each planted
  // heel strike is visual only; gait period, attack frames and locomotion
  // speed remain exactly the original values. IK below keeps the boot planted.
  if(boss){
   const c=(phase*2)%1,pulse=c<.26?Math.sin(Math.PI*c/.26):0;
   f.rig.bones.Hips.position.y-=.045*pulse/(f.rig.visualScale||1);
   root.updateMatrixWorld(true);
  }
  const walkTargets={};let lower=0;
  for(const [i,s] of ['Left','Right'].entries()){
   const u=(phase+i*.5)%1,stance=u<.52,t=stance?u/.52:(u-.52)/.48;
   const travel=stance?.5-t:-.5+(t*t*(3-2*t)),r=f.rig.groundRest[s],current=wp(f.rig.bones[s+'Foot']);
   const anchor=new THREE.Vector3(f.x+direction*stride*travel,r.height+(stance?0:(boss?.25:.20)*Math.sin(Math.PI*t)),-f.facing*r.position.x);
   const saved=f.walkContact.feet[s];
   if(stance){if(!saved?.stance||Math.abs(saved.x-f.x)>.60)f.walkContact.feet[s]={stance:true,x:anchor.x};else anchor.x=saved.x;}
   else f.walkContact.feet[s]={stance:false,x:anchor.x};
   const h=wp(f.rig.bones[s+'UpperLeg']),k=wp(f.rig.bones[s+'LowerLeg']),reach=h.distanceTo(k)+k.distanceTo(current)-.065;
   const horizontal=Math.hypot(h.x-anchor.x,h.z-anchor.z),allowed=Math.sqrt(Math.max(.055,reach*reach-horizontal*horizontal));
   lower=Math.max(lower,h.y-anchor.y-allowed);
   walkTargets[s]=anchor.lerp(current,1-gain);
  }
  if(lower>0){f.rig.bones.Hips.position.y-=Math.min(.24,lower)*gain;root.updateMatrixWorld(true);}
  for(const s of ['Left','Right'])f.plantError=Math.max(f.plantError,solveLeg(f,s,walkTargets[s],true));
  f.plants={};return;
 }
 if(!walk)f.walkContact=null;
 if(walk){
  const cmu=clip?.userData?.feet;
  if(cmu){const sample=cmu[Math.min(cmu.length-1,Math.floor(phase*(cmu.length-1)))];sides=[sample[0]<=sample[1]?'Left':'Right'];}
  else sides=[phase<.5?'Left':'Right'];
 }else if(state==='attack'&&(['HK','LK','FRONT_KICK','CROUCH_KICK'].includes(f.moveKey)||(f.def?.id==='apex_vector'&&f.moveKey==='MF_ELASTIC_KICK')))sides=['Left'];
 // First collect both anchors and lower the pelvis once. Solving one leg and
 // subsequently dropping the pelvis for the other used to sink the first foot.
 const targets={};let lower=0;
 for(const s of ['Left','Right']){
  if(!sides.includes(s)){delete f.plants[s];continue;}
  const foot=f.rig.bones[s+'Foot'],current=wp(foot);
  let anchor=f.plants[s];
  if(!anchor||Math.abs(anchor.x-f.x)>((state==='hitstun'||state==='blockstun')?.40:.65)){
   anchor=current.clone();anchor.y=f.rig.groundRest[s].height;anchor.z=-f.facing*f.rig.groundRest[s].position.x;f.plants[s]=anchor;
  }
  const h=wp(f.rig.bones[s+"UpperLeg"]),k=wp(f.rig.bones[s+"LowerLeg"]),reach=h.distanceTo(k)+k.distanceTo(current)-.055;
  const horizontal=Math.hypot(h.x-anchor.x,h.z-anchor.z),maxY=Math.sqrt(Math.max(.04,reach*reach-horizontal*horizontal));
  lower=Math.max(lower,h.y-anchor.y-maxY);
  targets[s]=anchor;
 }
 if(lower>0){f.rig.bones.Hips.position.y-=gain*Math.min(.24,lower+.002);root.updateMatrixWorld(true);}
 for(const s of sides){
  if(!targets[s])continue;
  const foot=f.rig.bones[s+'Foot'],joints=gain<1?[f.rig.bones[s+'UpperLeg'],f.rig.bones[s+'LowerLeg'],foot]:null;
  const prior=joints?.map(b=>b.quaternion.clone());
  const error=solveLeg(f,s,targets[s],['idle','block','blockstun','hitstun','crouch','land','jump_load'].includes(state));
  if(joints){joints.forEach((b,i)=>b.quaternion.copy(prior[i].slerp(b.quaternion,gain)));root.updateMatrixWorld(true);}
  f.plantError=Math.max(f.plantError||0,error);
 }
 if((f.def?.id==='apex_vector'||b2)&&state==='attack'&&f.moveKey==='HK'&&f.currentAnim==='high_kick')solveMrHighKick(f,phase);
 if(b2&&state==='attack'&&['LK','CROUCH_KICK'].includes(f.moveKey))solveBatch2LowKick(f,phase);

}

// Final safety net for Batch 2 only, after each fighter's signature animation.
// Preserve its cast/weapon height, lateral flare and actual hand orientation;
// only correct a wrist that has fallen behind the opponent-facing guard plane.
export function protectBatch2SpecialGuard(f){
 if(!f.rig.anatomicalBatch2||f.actionState!=='attack')return;
 const b=f.rig.bones,chest=wp(b.Chest),scale=Math.abs(f.rig.rootGroup.getWorldScale(new THREE.Vector3()).y);
 for(const side of ['Left','Right']){
  const upper=b[side+'UpperArm'],lower=b[side+'LowerArm'],hand=b[side+'Hand'];if(!upper||!lower||!hand)continue;
  const shoulder=wp(upper),elbow=wp(lower),wrist=wp(hand),l1=shoulder.distanceTo(elbow),l2=elbow.distanceTo(wrist),reach=l1+l2;
  if((wrist.x-chest.x)*f.facing>=.08*scale||reach<.03)continue;
  const desired=wrist.clone();desired.x=chest.x+f.facing*.12*scale;
  const delta=desired.sub(shoulder),maxLen=reach-.012*scale;
  // Maintain wrist height/lateral pose whenever reachable, shortening only
  // that perpendicular component if a fully extended arm cannot reach.
  const yz=Math.hypot(delta.y,delta.z),maxYZ=Math.sqrt(Math.max(.00001,maxLen*maxLen-delta.x*delta.x));
  if(yz>maxYZ){delta.y*=maxYZ/yz;delta.z*=maxYZ/yz;}
  const len=THREE.MathUtils.clamp(delta.length(),.02*scale,maxLen),axis=delta.normalize();
  const pole=elbow.clone().sub(shoulder);pole.addScaledVector(axis,-pole.dot(axis));
  if(pole.lengthSq()<1e-8)pole.set(0,-1,Math.sign(shoulder.z-chest.z||1)*.25).addScaledVector(axis,-axis.dot(pole));
  pole.normalize();
  const x=(l1*l1-l2*l2+len*len)/(2*len),y=Math.sqrt(Math.max(0,l1*l1-x*x)),handWorld=hand.getWorldQuaternion(new THREE.Quaternion());
  aim(upper,lower,shoulder.clone().addScaledVector(axis,x).addScaledVector(pole,y));aim(lower,hand,shoulder.clone().addScaledVector(axis,len));
  hand.quaternion.copy(hand.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(handWorld)).normalize();hand.updateMatrixWorld(true);
 }
 f.rig.rootGroup.updateMatrixWorld(true);
}
