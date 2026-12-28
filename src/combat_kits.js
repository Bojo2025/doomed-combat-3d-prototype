import * as THREE from "../vendor/three.module.min.js";
import {batchKits,batchSpecs} from "./batch1_combat.js?v=combat-v8-20261228";
export const FIGHTER_IDS=[...new Set(["ironwolf","prism_veil","pyronova","web_slinger",...Object.keys(batchKits)])];
const moves={
 ironwolf:{color:"#ff9a4b",powers:[
  ["IW_LUNGE","Feral Lunge","claw",2.0],["IW_UP","Raptor Uppercut","launch",2.8],
  ["IW_SPIN","Tornado Slash","spin",3.4],["IW_COUNTER","Feral Reflex","counter",4.5]],
  combos:[["Razor Rush",["LP","IW_CLAW","IW_UP","IW_AIR"]],["Savage Pursuit",["IW_LUNGE","HP","IW_SPIN","IW_SLAM"]]],
  super:["Iron Fury",["IW_LUNGE","IW_CLAW","IW_UP","IW_AIR","IW_SLAM"]],
  passive:"Regenerates 3 HP/s after four seconds without damage (max 15 per round).",
  intro:"The hunt begins.",voice:["Out of my way!","Razor strike!","Tornado slash!","Too slow!"],finisher:"Iron fury!"},
 prism_veil:{color:"#79e8ff",powers:[
  ["VW_CLOAK","Vanish","vanish",4.0],["VW_BARRIER","Force Barrier","shield",4.0],
  ["VW_WAVE","Pressure Wave","wave",2.1],["VW_TRAP","Containment Field","trap",3.8]],
  combos:[["Refract & Strike",["LP","VW_WAVE","VW_TRAP","VW_BURST"]],["Phantom Counter",["HP","VW_TRAP","HK","VW_BURST"]]],
  super:["Prismatic Collapse",["VW_WAVE","VW_TRAP","VW_PULSE","VW_BURST"]],
  passive:"Cloak evades one hit; attacks reveal her. Barriers absorb damage.",
  intro:"You can't strike what you can't see.",voice:["Now you see me.","Barrier up!","Pressure wave!","Hold still!"],finisher:"Prismatic collapse!"},
 pyronova:{color:"#ff7427",powers:[
  ["PY_IGNITE","Ignition","fire",4.2],["PY_JET","Flame Jet","projectile",2.0],
  ["PY_RISE","Thermal Flight","flight",2.7],["PY_SHIELD","Heat Shield","shield",4.0]],
  combos:[["Cinder Blitz",["LP","PY_JET","PY_FLARE","PY_DIVE"]],["Solar Breaker",["HP","PY_FLARE","PY_DIVE"]]],
  super:["Nova Overdrive",["PY_JET","PY_FLARE","PY_FLASH","PY_NOVA"]],
  passive:"Ignition boosts heat attacks and allows an extra air burst; finite duration.",
  intro:"Let's turn up the heat.",voice:["Ignite!","Flame jet!","Up we go!","Heat shield!"],finisher:"Nova overdrive!"},
 web_slinger:{color:"#68b8ff",powers:[
  ["WS_ZIP","Silk Zip","web",2.0],["WS_NET","Net Burst","net",2.9],
  ["WS_SWING","Anchor Swing","swing",2.8],["WS_QUAD","Quad-Pincer","mech",3.3]],
  combos:[["Silk Pursuit",["LP","WS_NET","WS_ZIP","WS_QUAD"]],["Dorsal Assault",["HP","WS_SWING","WS_MECH","WS_SLAM"]]],
  super:["Threadstorm",["WS_NET","WS_ZIP","WS_MECH","WS_MECH2","WS_SLAM"]],
  passive:"Four mechanical limbs deploy for strikes and automatically brace when blocking.",
  intro:"My next move is already calculated.",voice:["Silk zip!","Net deployed!","Anchor locked!","Arms online!"],finisher:"Threadstorm!"},
};
export const KITS={...moves,...batchKits};
export function makePowerSpecs(base){
 const p=(key,anim,duration,start,end,damage,opts={})=>({...(base[key]||base.HP),anim,duration,activeStart:start,activeEnd:end,damage,meterGain:7,chip:2,hitstop:.047,knockback:2.1,hitZone:"mid",bone:"R_Hand",reach:1.05,knockdown:false,launchVy:0,isSuper:false,power:true,...opts});
 return {
  IW_LUNGE:p("HP","feral_lunge",.40,.15,.29,15,{advance:5.8,leap:2.5,claw:true,hitZone:"high",fx:"claw"}),
  IW_UP:p("UPPERCUT","uppercut",.32,.09,.22,13,{launchVy:10.5,claw:true,fx:"claw"}),
  IW_CLAW:p("LP","hook",.21,.055,.15,8,{advance:1.8,claw:true,fx:"claw"}),
  IW_SPIN:p("HP","hook",.42,.11,.32,11,{advance:2.6,multi:2,claw:true,fx:"claw"}),
  IW_AIR:p("AIR_PUNCH","air_punch",.26,.055,.19,10,{advance:4.4,leap:4.2,airFollow:true,claw:true,fx:"claw"}),
  IW_SLAM:p("HP","heavy_punch",.45,.14,.30,19,{advance:5.2,leap:3.6,airFollow:true,claw:true,knockdown:true,fx:"claw",finisher:true}),
  IW_COUNTER:p("LP","dodge",.26,.09,.20,0,{buff:"counter",buffTime:.82,backstep:4.5,fx:"claw"}),
  VW_CLOAK:p("LP","dodge",.24,.045,.15,0,{buff:"cloak",buffTime:1.45,backstep:2.7,fx:"prism"}),
  VW_BARRIER:p("LP","block",.24,.06,.17,0,{buff:"barrier",buffTime:1.2,fx:"prism"}),
  VW_WAVE:p("HP","cast_wave",.33,.09,.19,12,{projectile:"prism",projectileSpeed:10.8,range:5.3,fx:"prism"}),
  VW_TRAP:p("HP","cast_trap",.34,.12,.27,9,{field:true,range:4.1,trap:true,launchVy:5.8,fx:"prism"}),
  VW_PULSE:p("HP","cast_wave",.30,.09,.20,8,{field:true,range:3.8,multi:2,launchVy:4.0,fx:"prism"}),
  VW_BURST:p("HP","cast_burst",.40,.13,.27,16,{field:true,range:4.2,knockdown:true,fx:"prism",finisher:true}),
  PY_IGNITE:p("LP","cast_burst",.28,.07,.18,0,{buff:"ignite",buffTime:4.6,fx:"flame"}),
  PY_JET:p("HP","cast_wave",.28,.08,.18,12,{projectile:"flame",projectileSpeed:12.6,range:6,fx:"flame"}),
  PY_RISE:p("UPPERCUT","air_knee",.37,.10,.24,13,{advance:5.8,leap:5.4,airFollow:true,launchVy:8.0,fx:"flame"}),
  PY_DIVE:p("AIR_KICK","air_kick",.32,.08,.24,14,{advance:5.2,leap:3,airFollow:true,launchVy:4.8,bone:"R_Foot",fx:"flame"}),
  PY_FLARE:p("HP","cast_burst",.34,.09,.21,13,{field:true,range:2.3,launchVy:6.0,fx:"flame"}),
  PY_SHIELD:p("LP","block",.25,.07,.18,0,{buff:"heatshield",buffTime:1.25,fx:"flame"}),
  PY_FLASH:p("HP","cast_wave",.25,.065,.18,9,{field:true,range:3.8,launchVy:5.6,fx:"flame"}),
  PY_NOVA:p("HP","cast_burst",.47,.12,.31,20,{field:true,range:4.5,knockdown:true,fx:"flame",finisher:true}),
  WS_ZIP:p("SILK_ZIP","silk_zip",.43,.22,.35,14,{zip:true,fx:"web"}),
  WS_NET:p("HP","cast_wave",.29,.09,.20,8,{projectile:"web",projectileSpeed:13,range:5.2,trap:true,fx:"web"}),
  WS_SWING:p("AIR_KICK","air_kick",.38,.11,.26,14,{advance:6.2,leap:5.0,airFollow:true,launchVy:7.8,bone:"R_Foot",fx:"web"}),
  WS_QUAD:p("HP","mech_burst",.39,.10,.29,11,{advance:2.3,mech:true,multi:2,fx:"mech"}),
  WS_MECH:p("HP","mech_burst",.27,.075,.21,10,{advance:3.3,mech:true,fx:"mech"}),
  WS_MECH2:p("HP","hook",.25,.06,.19,10,{advance:3.8,mech:true,fx:"mech"}),
  WS_SLAM:p("HP","cast_burst",.43,.13,.31,17,{field:true,range:2.3,mech:true,knockdown:true,fx:"web",finisher:true}),
  ...batchSpecs(p)
 };
}
// Authored full-body power cast variants derived from base skeletal poses, not copied game animation.
// Pose at first frame is ready stance, wind-up and extension from existing retargeted clips,
// recovery blends back naturally or cancels immediately into the next confirmed attack.
export function addPowerClips(rig,clips){
 const map={cast_wave:["silk_zip",.22,.42],cast_trap:["block",.22,.3],cast_burst:["super_art",.24,.54],mech_burst:["heavy_punch",.20,.35]};
 const sample=(track,t)=>Array.from(track.createInterpolant().evaluate(t));
 for(const [name,[source,peak,hold]] of Object.entries(map)){
   let base=clips[source]||clips.heavy_punch, ready=clips.idle,dur=.42;
   const tracks=base.tracks.map(tr=>{
    const idle=ready.tracks.find(x=>x.name===tr.name);
    const a=idle?sample(idle,.08):sample(tr,0);
    const b=sample(tr,base.duration*.24), c=sample(tr,Math.min(base.duration*.85,peak)),d=sample(tr,Math.min(base.duration*.90,hold));
    return new tr.constructor(tr.name,[0,.075,.16,.30,dur],[...a,...b,...c,...d,...a]);
   });clips[name]=new THREE.AnimationClip(name,dur,tracks);
 }
 return clips;
}
export function initV3Fighter(f){
 f.cooldowns={};f.buff=null;f.buffTimer=0;f.lastDamageTime=0;f.regenBudget=15;f.comboPlan=[];f.juggleCount=0;f.moveConfirmed=false;f.multiHits=0;f.powerFired=false;f.recentStrike=null;f.mechBlend=1;f.lastVocal=0;
 f.materialBase=(f.rig.materials?.glbMaterials||[]).map(m=>({m,color:m.color?.clone(),emissive:m.emissive?.clone(),em: m.emissiveIntensity,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite}));
 if(f.def.id==="web_slinger"){
  const clip=f.rig.extraClips?.find(c=>c.name==="MECH_DEPLOY_STOW");
  f.mechBones=clip?clip.tracks.filter(t=>t.name.startsWith("Mech_")&&t.name.endsWith(".quaternion")).map(t=>({bone:f.rig.bones[t.name.split(".")[0]],deployed:new THREE.Quaternion().fromArray(t.createInterpolant().evaluate(0)),folded:new THREE.Quaternion().fromArray(t.createInterpolant().evaluate(clip.duration*.5))})).filter(x=>x.bone):[];
 }
}
export function updateV3Visual(f,dt){
 const active=f.buffTimer>0;
 for(const {m,color,emissive,em,opacity,transparent,depthWrite} of f.materialBase||[]){
  const cloak=active&&f.buff==="cloak",ignite=active&&f.buff==="ignite";
  if(cloak){m.transparent=true;m.opacity=.20;m.depthWrite=false;}else {m.transparent=transparent;m.opacity=opacity;m.depthWrite=depthWrite;}
  if(ignite&&m.color){m.color.copy(color).lerp(new THREE.Color(0xf54b07),.70);if(m.emissive){m.emissive.set(0xff4b05);m.emissiveIntensity=1.1;}}
  else {if(color)m.color.copy(color);if(emissive)m.emissive.copy(emissive);m.emissiveIntensity=em;}
 }
 const useMech=f.actionState==="attack"&&["WS_QUAD","WS_MECH","WS_MECH2","WS_SLAM","WS_THREAD"].includes(f.moveKey)||f.blocking;
 if(f.mechBones?.length){
  const target=useMech?0:1;
  f.mechBlend=THREE.MathUtils.lerp(f.mechBlend,target,Math.min(1,dt*18));
  for(const {bone,deployed,folded} of f.mechBones){bone.quaternion.copy(deployed).slerp(folded,f.mechBlend);if(useMech&&f.moveKey&&bone.name.endsWith("_2")){const swing=Math.sin(Math.PI*THREE.MathUtils.clamp(f.moveTimer/.28,0,1))*.47;bone.rotateZ((bone.name.includes("R")?-1:1)*swing);}}
  f.rig.rootGroup.updateMatrixWorld(true);
 }
}
