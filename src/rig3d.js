import {V9_IDS} from "./roster_v9.js";
// ============================================================================
// DOOMED COMBAT 3D — Procedural Rigged 3D Humanoid Fighter Builder & Weight Classes
// 100% Free Three.js Articulated THREE.Bone Hierarchy + PBR Armor Silhouettes
// ============================================================================
import * as THREE from "../vendor/three.module.min.js";
import { MeshoptDecoder } from "../vendor/meshopt_decoder.module.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import * as SkeletonUtils from "../vendor/SkeletonUtils.js";

export const GLB_FIGHTER_MODELS = {
  web_slinger: "assets/models/web_slinger.glb",
  ironwolf: "assets/models/ironwolf.glb",
  prism_veil: "assets/models/prism_veil.glb",
  pyronova: "assets/models/pyronova.glb",
  red_mercenary:"assets/models/red_mercenary.glb", apex_vector:"assets/models/apex_vector.glb", cragtitan:"assets/models/cragtitan.glb",
  vanguard_prime:"assets/models/vanguard_prime.glb", skywarden:"assets/models/skywarden.glb", volt_king:"assets/models/volt_king.glb",
  hex_sovereign:"assets/models/hex_sovereign.glb", micro_strike:"assets/models/micro_strike.glb",
  ...Object.fromEntries(V9_IDS.map(id=>[id,"assets/models/"+id+".glb"])),
};

// The supplied meshes were authored in different directions. Normalize their
// visible fronts to +Z, without touching source geometry, skin weights or GLB files.
const BATCH2_ANATOMICAL=new Set(["ironwolf","prism_veil","pyronova","web_slinger","hex_sovereign","micro_strike",...V9_IDS]);
const FRONT_CORRECTION = {
  web_slinger: Math.PI / 2, ironwolf: Math.PI / 2,
  red_mercenary: Math.PI, apex_vector: Math.PI, pyronova: Math.PI,
  cragtitan: Math.PI, talonwing: Math.PI, lord_doom: Math.PI,
};
const _gltfLoader = new GLTFLoader();
_gltfLoader.setMeshoptDecoder(MeshoptDecoder);
const _glbTemplateCache = new Map();
const _glbExtraClips = new Map();
const _glbPromiseCache = new Map();
const _GLB_LRU_MAX = 6;

function _disposeObject3D(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const m of mats) {
      for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap"]) {
        if (m[k] && typeof m[k].dispose === "function") m[k].dispose();
      }
      if (typeof m.dispose === "function") m.dispose();
    }
  });
}

function _touchLru(id, scene, keepIds = new Set()) {
  if (_glbTemplateCache.has(id)) _glbTemplateCache.delete(id);
  _glbTemplateCache.set(id, scene);
  if (_glbTemplateCache.size > _GLB_LRU_MAX) {
    for (const oldestId of _glbTemplateCache.keys()) {
      if (_glbTemplateCache.size <= _GLB_LRU_MAX) break;
      if (oldestId === id || keepIds.has(oldestId)) continue;
      const oldScene = _glbTemplateCache.get(oldestId);
      _glbTemplateCache.delete(oldestId);
      _glbPromiseCache.delete(oldestId);
      // Live SkeletonUtils clones share geometry and textures with their template.
      // Eviction removes cache references only; disposing here corrupts an active fighter.
    }
  }
}

export function hasGlbModel(fighterId) {
  return Boolean(fighterId && GLB_FIGHTER_MODELS[fighterId]);
}

export async function preloadFighterModels(fighterIds = []) {
  const unique = [...new Set((fighterIds || []).filter((id) => hasGlbModel(id)))];
  const keepSet = new Set(unique);
  await Promise.all(
    unique.map((id) => {
      if (_glbTemplateCache.has(id)) {
        const s = _glbTemplateCache.get(id);
        _touchLru(id, s, keepSet);
        return Promise.resolve(s);
      }
      if (_glbPromiseCache.has(id)) return _glbPromiseCache.get(id);
      const url = GLB_FIGHTER_MODELS[id] + (id==="apex_vector"?"?v=combat-v72-20261228":["web_slinger","ironwolf","prism_veil","pyronova","hex_sovereign","micro_strike"].includes(id)?"?v=combat-v8-20261228":"?v=combat-v7-20261228");
      const p = new Promise((resolve, reject) => {
        _gltfLoader.load(
          url,
          (gltf) => {
            _glbExtraClips.set(id,gltf.animations || []);
            _touchLru(id, gltf.scene, keepSet);
            resolve(gltf.scene);
          },
          undefined,
          (err) => {
            _glbPromiseCache.delete(id);
            reject(new Error("Unable to load " + url + ": " + (err?.message || err?.type || "asset error")));
          }
        );
      });
      _glbPromiseCache.set(id, p);
      return p;
    })
  );
}

function buildGlbFighterRig3D(fighter, wp) {
  const id = fighter.id;
  const template = _glbTemplateCache.get(id);
  if (!template) return null;

  const rootGroup = new THREE.Group();
  rootGroup.name = "FighterRoot_GLB_" + id;

  const model = SkeletonUtils.clone(template);
  model.name = "GLBModel_" + id;
  const forwardYaw = FRONT_CORRECTION[id] || 0;
  model.rotation.y += forwardYaw;
  rootGroup.add(model);

  const realism = Boolean(GLB_FIGHTER_MODELS[id]);
  const isRocky = id === "cragtitan" || id === "crag_warden";
  const bones = {};
  const boneRest = {};
  const materials = [];

  model.traverse((obj) => {
    if (obj.isBone) {
      bones[obj.name] = obj;
      boneRest[obj.name] = {
        pos: obj.position.clone(),
        quat: obj.quaternion.clone(),
      };
    }
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      obj.frustumCulled = false;
      obj.material = Array.isArray(obj.material) ? obj.material.map(m => m.clone()) : obj.material.clone();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        // Keep the source PBR maps. Lower the excessive chrome response so
        // character-specific paint and textures stay legible under arena lights.
        m.envMapIntensity = realism ? 1.0 : isRocky ? 0.58 : 0.68;
        if (!realism && typeof m.metalness === "number") m.metalness = Math.min(m.metalness, .60);
        if (!realism && typeof m.roughness === "number") m.roughness = Math.max(.62, m.roughness);
        if (m.normalScale) {
          if(!realism) m.normalScale.set(isRocky ? .95 : .72, isRocky ? .95 : .72);
        }
        if (m.emissiveMap) {
          m.emissiveIntensity = isRocky ? 1.05 : 1.0;
        }
        m.needsUpdate = true;
        materials.push(m);
      }
    }
  });

  // Register combat bone aliases so hitboxes, hurtboxes & bone-attached VFX read live GLB bones
  const aliasMap = {
    L_Shoulder: "LeftShoulder",
    L_UpperArm: "LeftUpperArm",
    L_Forearm: "LeftLowerArm",
    L_Hand: "LeftHand",
    L_WeaponSocket: "LeftHand",
    R_Shoulder: "RightShoulder",
    R_UpperArm: "RightUpperArm",
    R_Forearm: "RightLowerArm",
    R_Hand: "RightHand",
    R_WeaponSocket: "RightHand",
    L_Thigh: "LeftUpperLeg",
    L_Shin: "LeftLowerLeg",
    L_Foot: "LeftFoot",
    R_Thigh: "RightUpperLeg",
    R_Shin: "RightLowerLeg",
    R_Foot: "RightFoot",
  };
  for (const [alias, target] of Object.entries(aliasMap)) {
    if (bones[target] && !bones[alias]) {
      bones[alias] = bones[target];
    }
  }

  // Ironwolf: original curved amber hard-light gauntlet talons. Cosmetic only.
  // Bone-attached groups follow the established hand rig without modifying skin weights.
  const clawNodes = [];
  const clawMorphs = [];
  if (id === "ironwolf") {
    model.traverse(obj => {
      const index = obj.morphTargetDictionary?.Retract;
      if (obj.isMesh && /Talon_(Left|Right)_/.test(obj.name) && Number.isInteger(index)) {
        obj.morphTargetInfluences[index] = 1;
        clawMorphs.push({ mesh: obj, index });
      }
    });
  }
  if (id === "ironwolf" && clawMorphs.length === 0) {
    const plasma = new THREE.MeshStandardMaterial({color:0xffb741,emissive:0xff6318,emissiveIntensity:2.5,metalness:.3,roughness:.35});
    const core = new THREE.MeshBasicMaterial({color:0xffedbd});
    for (const side of ["Left","Right"]) {
      const hand = bones[side+"Hand"];
      if (!hand) continue;
      const group = new THREE.Group(); group.name = "IronwolfGauntletTalons_"+side;
      const d = hand.position.clone().normalize();
      const across = new THREE.Vector3(1,0,0).addScaledVector(d,-d.x).normalize();
      const arc = new THREE.Vector3().crossVectors(d,across).normalize();
      for (let k=0;k<3;k++) {
        const offset=(k-1)*.033, length=[.21,.29,.235][k];
        const start=d.clone().multiplyScalar(.055).addScaledVector(across,offset);
        const points=[start,start.clone().addScaledVector(d,length*.43).addScaledVector(arc,.012),start.clone().addScaledVector(d,length*.82).addScaledVector(arc,.028),start.clone().addScaledVector(d,length).addScaledVector(arc,.065)];
        const path = new THREE.CatmullRomCurve3(points);
        const shell=new THREE.Mesh(new THREE.TubeGeometry(path,12,.012,6,false),plasma);
        const glow=new THREE.Mesh(new THREE.TubeGeometry(path,12,.005,5,false),core);
        group.add(shell,glow);
      }
      group.visible=false;
      hand.add(group); clawNodes.push(group);
    }
  }

  // Mr F's GLB has a 180-degree bind Hips rotation that cancels the model's
  // forward correction. Store real normalized world bind bases per bone,
  // without changing mesh orientation or the authored skin bind matrices.
  if(id==="apex_vector"||BATCH2_ANATOMICAL.has(id)){
    rootGroup.updateMatrixWorld(true);
    for(const [name,r] of Object.entries(boneRest)){
      r.combatBasis=bones[name].getWorldQuaternion(new THREE.Quaternion());
    }
  }
  return {
    rootGroup,
    fighterId:id,
    anatomicalBatch2:BATCH2_ANATOMICAL.has(id),
    bones,
    boneRest,
    isGlb: true,
    clawNodes,
    clawMorphs,
    extraClips:_glbExtraClips.get(id) || [],
    forwardYaw,
    isRocky,
    weightProfile: wp,
    materials: { glbMaterials: materials },
  };
}


const HEAVY_IDS = new Set([
  "cragtitan", "crag_warden", "red_titan", "cobalt_brute",
  "lord_doom", "bastion_x", "abyssal_king",
]);

const AGILE_IDS = new Set([
  "apex_vector", "prism_veil", "web_slinger", "void_jumper",
  "red_mercenary", "micro_strike", "phase_wraith", "nightviper",
  "mirage_shift", "ace_spark", "talonwing", "skywarden",
]);

export function getFighterWeightProfile(fighter) {
  const id = fighter?.id || "";
  if (HEAVY_IDS.has(id)) {
    const isTitan = id === "cragtitan" || id === "crag_warden" || id === "red_titan";
    return {
      weightClass: "HEAVY",
      modelScale: isTitan ? 1.24 : 1.16,
      torsoWidth: isTitan ? 1.34 : 1.20,
      limbThickness: isTitan ? 1.32 : 1.16,
      walkSpeed: isTitan ? 3.05 : 3.30,
      dashSpeed: isTitan ? 7.2 : 7.8,
      jumpVel: isTitan ? 6.1 : 6.4,
      gravityMult: isTitan ? 1.28 : 1.20,
      juggleHeightMult: isTitan ? 0.68 : 0.76,
      landingShake: isTitan ? 0.28 : 0.20,
      hitSfx: "boulder",
      mass: isTitan ? 1.45 : 1.28,
    };
  }
  if (AGILE_IDS.has(id)) {
    return {
      weightClass: "AGILE",
      modelScale: id === "micro_strike" ? 0.96 : 1.0,
      torsoWidth: 0.92,
      limbThickness: 0.90,
      walkSpeed: 4.55,
      dashSpeed: 10.6,
      jumpVel: 7.1,
      gravityMult: 0.95,
      juggleHeightMult: 1.08,
      landingShake: 0.04,
      hitSfx: "martial",
      mass: 0.85,
    };
  }
  return {
    weightClass: "MEDIUM",
    modelScale: 1.07,
    torsoWidth: 1.04,
    limbThickness: 1.02,
    walkSpeed: 3.85,
    dashSpeed: 9.0,
    jumpVel: 6.7,
    gravityMult: 1.05,
    juggleHeightMult: 0.94,
    landingShake: 0.10,
    hitSfx: "martial",
    mass: 1.0,
  };
}

function makeMat(colorHex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness: opts.metalness ?? 0.45,
    roughness: opts.roughness ?? 0.42,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
  });
}

function addMesh(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Builds a genuine THREE.Bone articulated 3D fighter with bespoke armor,
 * head/helm/hood, cape, and weapons tailored to each of the 32 fighters.
 */
export function buildFighterRig3D(fighter) {
  const wp = getFighterWeightProfile(fighter);
  if (hasGlbModel(fighter?.id)) {
    const glbRig = buildGlbFighterRig3D(fighter, wp);
    if (!glbRig) throw new Error("Fighter model not loaded: " + fighter.id);
    return glbRig;
  }
  const id = fighter.id || "web_slinger";
  const primaryHex = fighter.color || "#ff2a4a";
  const accentHex = fighter.accent || "#00e5ff";

  const isDoom = id === "lord_doom";
  const isRocky = id === "cragtitan" || id === "crag_warden";
  const isCrystal = id === "prism_veil" || id === "phase_wraith";
  const isMerc = id === "red_mercenary";
  const isWolf = id === "ironwolf" || id === "onyx_fang";
  const isVolt = id === "volt_king";
  const isShield = id === "vanguard_prime" || id === "bastion_x";
  const isApex = id === "apex_vector";
  const isWeb = id === "web_slinger";
  const hasCape = isDoom || isVolt || id === "hex_sovereign" || id === "crimson_hex" || id === "sol_apex" || id === "mind_sovereign";

  // Palette materials
  const armorMat = makeMat(
    isDoom ? "#202824" : isRocky ? primaryHex : primaryHex,
    {
      metalness: isRocky ? 0.14 : isCrystal ? 0.78 : 0.62,
      roughness: isRocky ? 0.85 : isCrystal ? 0.18 : 0.34,
    }
  );
  const darkSuitMat = makeMat(isDoom ? "#111615" : "#181b22", { metalness: 0.25, roughness: 0.65 });
  const trimMat = makeMat(
    isDoom ? "#d4af37" : isRocky ? "#4a2511" : accentHex,
    { metalness: 0.75, roughness: 0.28 }
  );
  const glowMat = makeMat(
    isDoom ? "#00ff9d" : isRocky ? "#ff7711" : accentHex,
    {
      metalness: 0.1,
      roughness: 0.2,
      emissive: isDoom ? "#00ff9d" : isRocky ? "#ff6600" : accentHex,
      emissiveIntensity: 2.1,
    }
  );
  const hoodCapeMat = makeMat(
    isDoom ? "#8a0e22" : isVolt ? "#9c1428" : primaryHex,
    { metalness: 0.12, roughness: 0.78 }
  );

  // Root container scaled by weight class
  const rootGroup = new THREE.Group();
  rootGroup.name = "FighterRoot_" + id;
  rootGroup.scale.setScalar(wp.modelScale);

  // ================= SKELETON (THREE.Bone hierarchy) =================
  const bones = {};
  const mkBone = (name, parent, x = 0, y = 0, z = 0) => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(x, y, z);
    parent.add(b);
    bones[name] = b;
    return b;
  };

  const tw = wp.torsoWidth;
  const lt = wp.limbThickness;

  const Root = mkBone("Root", rootGroup, 0, 0, 0);
  const Hips = mkBone("Hips", Root, 0, 0.96, 0);
  const Spine = mkBone("Spine", Hips, 0, 0.20, 0);
  const Chest = mkBone("Chest", Spine, 0, 0.26, 0);
  const Neck = mkBone("Neck", Chest, 0, 0.26, 0);
  const Head = mkBone("Head", Neck, 0, 0.13, 0);

  const L_Shoulder = mkBone("L_Shoulder", Chest, 0.24 * tw, 0.18, 0);
  const L_UpperArm = mkBone("L_UpperArm", L_Shoulder, 0.05 * tw, -0.02, 0);
  const L_Forearm = mkBone("L_Forearm", L_UpperArm, 0, -0.30, 0);
  const L_Hand = mkBone("L_Hand", L_Forearm, 0, -0.27, 0);
  const L_WeaponSocket = mkBone("L_WeaponSocket", L_Hand, 0, -0.06, 0.04);

  const R_Shoulder = mkBone("R_Shoulder", Chest, -0.24 * tw, 0.18, 0);
  const R_UpperArm = mkBone("R_UpperArm", R_Shoulder, -0.05 * tw, -0.02, 0);
  const R_Forearm = mkBone("R_Forearm", R_UpperArm, 0, -0.30, 0);
  const R_Hand = mkBone("R_Hand", R_Forearm, 0, -0.27, 0);
  const R_WeaponSocket = mkBone("R_WeaponSocket", R_Hand, 0, -0.06, 0.04);

  const L_Thigh = mkBone("L_Thigh", Hips, 0.13 * tw, -0.04, 0);
  const L_Shin = mkBone("L_Shin", L_Thigh, 0, -0.43, 0);
  const L_Foot = mkBone("L_Foot", L_Shin, 0, -0.42, 0);

  const R_Thigh = mkBone("R_Thigh", Hips, -0.13 * tw, -0.04, 0);
  const R_Shin = mkBone("R_Shin", R_Thigh, 0, -0.43, 0);
  const R_Foot = mkBone("R_Foot", R_Shin, 0, -0.42, 0);

  // ================= SCULPTED 3D ARMOR MESHES =================
  // Hips / Pelvis & Tactical Belt
  addMesh(Hips, new THREE.BoxGeometry(0.32 * tw, 0.18, 0.22 * lt), darkSuitMat, [0, 0.02, 0]);
  addMesh(Hips, new THREE.BoxGeometry(0.35 * tw, 0.07, 0.25 * lt), trimMat, [0, 0.09, 0]);
  addMesh(Hips, new THREE.BoxGeometry(0.10, 0.09, 0.27 * lt), glowMat, [0, 0.09, 0.02]);

  // Spine / Abs
  addMesh(Spine, new THREE.CylinderGeometry(0.17 * tw, 0.16 * tw, 0.36, 8), darkSuitMat, [0, 0.08, 0]);
  addMesh(Spine, new THREE.BoxGeometry(0.28 * tw, 0.28, 0.22 * lt), armorMat, [0, 0.10, 0.02]);

  // Chest / Pectoral Cuirass
  if (isRocky) {
    // Massive faceted granite chest + glowing magma core
    addMesh(Chest, new THREE.DodecahedronGeometry(0.29 * tw, 0), armorMat, [0, 0.12, 0.02], [0, 0.4, 0], [1.15, 0.95, 0.88]);
    addMesh(Chest, new THREE.DodecahedronGeometry(0.18 * tw, 0), armorMat, [0.16 * tw, 0.18, 0.08], [0.2, 0.3, 0]);
    addMesh(Chest, new THREE.DodecahedronGeometry(0.18 * tw, 0), armorMat, [-0.16 * tw, 0.18, 0.08], [-0.2, -0.3, 0]);
    addMesh(Chest, new THREE.OctahedronGeometry(0.11, 0), glowMat, [0, 0.13, 0.20 * lt]);
  } else {
    addMesh(Chest, new THREE.BoxGeometry(0.42 * tw, 0.32, 0.27 * lt), armorMat, [0, 0.12, 0]);
    // Sculpted chest plates
    addMesh(Chest, new THREE.BoxGeometry(0.18 * tw, 0.16, 0.08), trimMat, [0.10 * tw, 0.16, 0.13 * lt], [0, 0.12, 0]);
    addMesh(Chest, new THREE.BoxGeometry(0.18 * tw, 0.16, 0.08), trimMat, [-0.10 * tw, 0.16, 0.13 * lt], [0, -0.12, 0]);
    // Glowing chest emblem/reactor
    addMesh(Chest, new THREE.OctahedronGeometry(0.075, 0), glowMat, [0, 0.15, 0.16 * lt]);
  }

  // Cape for Doom, Volt-King, Arcane overlords
  if (hasCape) {
    addMesh(Chest, new THREE.BoxGeometry(0.50 * tw, 0.96, 0.04), hoodCapeMat, [0, -0.28, -0.17 * lt], [0.14, 0, 0]);
    addMesh(Chest, new THREE.BoxGeometry(0.52 * tw, 0.08, 0.06), trimMat, [0, 0.20, -0.14 * lt]);
  }

  // Neck
  addMesh(Neck, new THREE.CylinderGeometry(0.07 * lt, 0.085 * lt, 0.12, 8), darkSuitMat, [0, 0.05, 0]);

  // Head / Iconic Helmet / Hood / Visor
  if (isDoom) {
    // Lord Doom: Dark iron-gold mask + deep crimson hood + blazing emerald eyes
    addMesh(Head, new THREE.BoxGeometry(0.21, 0.25, 0.22), trimMat, [0, 0.05, 0.01]);
    addMesh(Head, new THREE.ConeGeometry(0.22, 0.32, 7), hoodCapeMat, [0, 0.13, -0.04], [-0.22, 0, 0]);
    addMesh(Head, new THREE.BoxGeometry(0.25, 0.26, 0.22), hoodCapeMat, [0, 0.06, -0.05]);
    // Glowing emerald eyes
    addMesh(Head, new THREE.BoxGeometry(0.06, 0.028, 0.04), glowMat, [0.052, 0.08, 0.115], [0, 0, -0.18]);
    addMesh(Head, new THREE.BoxGeometry(0.06, 0.028, 0.04), glowMat, [-0.052, 0.08, 0.115], [0, 0, 0.18]);
    // Metallic faceplate grille
    addMesh(Head, new THREE.BoxGeometry(0.12, 0.06, 0.04), darkSuitMat, [0, -0.01, 0.115]);
  } else if (isRocky) {
    // Cragtitan / Crag-Warden: Rocky horned brow & magma eyes
    addMesh(Head, new THREE.DodecahedronGeometry(0.16 * lt, 0), armorMat, [0, 0.06, 0]);
    addMesh(Head, new THREE.BoxGeometry(0.22, 0.06, 0.16), trimMat, [0, 0.13, 0.06]);
    addMesh(Head, new THREE.BoxGeometry(0.055, 0.032, 0.04), glowMat, [0.055, 0.07, 0.13]);
    addMesh(Head, new THREE.BoxGeometry(0.055, 0.032, 0.04), glowMat, [-0.055, 0.07, 0.13]);
  } else if (isApex || isCrystal || id === "optic_blaze" || id === "bastion_x") {
    // Cybernetic helmet + glowing full visor
    addMesh(Head, new THREE.SphereGeometry(0.135, 10, 10), armorMat, [0, 0.06, 0], [0, 0, 0], [0.95, 1.08, 1.02]);
    addMesh(Head, new THREE.BoxGeometry(0.21, 0.055, 0.10), glowMat, [0, 0.08, 0.095]);
    addMesh(Head, new THREE.BoxGeometry(0.05, 0.12, 0.22), trimMat, [0, 0.17, -0.01]);
  } else if (isVolt || isWolf) {
    // Horned / Wolf-eared battle helm
    addMesh(Head, new THREE.SphereGeometry(0.135, 10, 10), armorMat, [0, 0.06, 0]);
    addMesh(Head, new THREE.ConeGeometry(0.045, 0.18, 5), trimMat, [0.11, 0.19, 0.02], [0.1, 0, -0.45]);
    addMesh(Head, new THREE.ConeGeometry(0.045, 0.18, 5), trimMat, [-0.11, 0.19, 0.02], [0.1, 0, 0.45]);
    addMesh(Head, new THREE.BoxGeometry(0.052, 0.028, 0.04), glowMat, [0.05, 0.07, 0.12]);
    addMesh(Head, new THREE.BoxGeometry(0.052, 0.028, 0.04), glowMat, [-0.05, 0.07, 0.12]);
  } else {
    // Sleek martial cowl / masked fighter (Web Slinger, Red Mercenary, etc.)
    addMesh(Head, new THREE.SphereGeometry(0.132, 10, 10), armorMat, [0, 0.06, 0], [0, 0, 0], [0.94, 1.06, 1.0]);
    const eyeMat = (isWeb || isMerc) ? makeMat("#ffffff", { emissive: "#ffffff", emissiveIntensity: 1.8 }) : glowMat;
    addMesh(Head, new THREE.BoxGeometry(0.058, 0.036, 0.04), eyeMat, [0.052, 0.075, 0.115], [0, 0.2, -0.22]);
    addMesh(Head, new THREE.BoxGeometry(0.058, 0.036, 0.04), eyeMat, [-0.052, 0.075, 0.115], [0, -0.2, 0.22]);
  }

  // Shoulders / Pauldrons
  const pauldronGeo = isRocky
    ? new THREE.DodecahedronGeometry(0.155 * lt, 0)
    : new THREE.SphereGeometry(0.125 * lt, 8, 8);
  addMesh(L_Shoulder, pauldronGeo, isDoom ? trimMat : armorMat, [0.03, 0.02, 0], [0, 0, 0], [1.15, 0.9, 1.05]);
  addMesh(R_Shoulder, pauldronGeo, isDoom ? trimMat : armorMat, [-0.03, 0.02, 0], [0, 0, 0], [1.15, 0.9, 1.05]);
  if (isDoom) {
    addMesh(L_Shoulder, new THREE.ConeGeometry(0.04, 0.14, 5), trimMat, [0.10, 0.10, 0], [0, 0, -0.5]);
    addMesh(R_Shoulder, new THREE.ConeGeometry(0.04, 0.14, 5), trimMat, [-0.10, 0.10, 0], [0, 0, 0.5]);
  }

  // Arms (UpperArm, Forearm, Gauntlet Hand)
  for (const [ua, fa, ha] of [[L_UpperArm, L_Forearm, L_Hand], [R_UpperArm, R_Forearm, R_Hand]]) {
    addMesh(ua, new THREE.CylinderGeometry(0.068 * lt, 0.058 * lt, 0.28, 8), darkSuitMat, [0, -0.14, 0]);
    addMesh(ua, new THREE.BoxGeometry(0.12 * lt, 0.14, 0.12 * lt), armorMat, [0, -0.10, 0]);
    addMesh(fa, new THREE.CylinderGeometry(0.062 * lt, 0.054 * lt, 0.26, 8), armorMat, [0, -0.13, 0]);
    addMesh(fa, new THREE.BoxGeometry(0.11 * lt, 0.10, 0.11 * lt), trimMat, [0, -0.20, 0.01]);
    // Fist / Gauntlet
    const fistGeo = isRocky
      ? new THREE.DodecahedronGeometry(0.095 * lt, 0)
      : new THREE.BoxGeometry(0.095 * lt, 0.105 * lt, 0.105 * lt);
    addMesh(ha, fistGeo, isRocky ? armorMat : trimMat, [0, -0.04, 0.01]);
    if (isRocky || isDoom || isApex || isCrystal) {
      addMesh(ha, new THREE.BoxGeometry(0.07 * lt, 0.04, 0.07 * lt), glowMat, [0, -0.05, 0.05]);
    }
  }

  // Signature Weapons in Hand Sockets
  const bladeMat = makeMat("#e8f4ff", { metalness: 0.9, roughness: 0.12, emissive: accentHex, emissiveIntensity: 0.9 });
  if (isMerc || fighter.vfxStyle === "katana") {
    for (const sock of [R_WeaponSocket, L_WeaponSocket]) {
      addMesh(sock, new THREE.CylinderGeometry(0.018, 0.018, 0.18, 6), darkSuitMat, [0, 0, 0.04], [Math.PI / 2, 0, 0]);
      addMesh(sock, new THREE.BoxGeometry(0.022, 0.055, 0.68), bladeMat, [0, 0.01, 0.42]);
    }
  } else if (isWolf || fighter.vfxStyle === "claw") {
    for (const sock of [R_WeaponSocket, L_WeaponSocket]) {
      for (const ox of [-0.032, 0, 0.032]) {
        addMesh(sock, new THREE.BoxGeometry(0.012, 0.024, 0.30), glowMat, [ox, 0, 0.18]);
      }
    }
  } else if (isVolt || fighter.vfxStyle === "lightning") {
    addMesh(R_WeaponSocket, new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6), trimMat, [0, 0, 0.25], [Math.PI / 2, 0, 0]);
    addMesh(R_WeaponSocket, new THREE.BoxGeometry(0.05, 0.26, 0.22), glowMat, [0, 0.06, 0.54]);
  } else if (isShield) {
    addMesh(L_WeaponSocket, new THREE.CylinderGeometry(0.28, 0.28, 0.045, 16), armorMat, [0.06, 0, 0.06], [0, 0, Math.PI / 2]);
    addMesh(L_WeaponSocket, new THREE.TorusGeometry(0.24, 0.025, 6, 16), glowMat, [0.08, 0, 0.06], [0, Math.PI / 2, 0]);
  } else if (isCrystal || isApex) {
    addMesh(R_WeaponSocket, new THREE.ConeGeometry(0.045, 0.52, 6), glowMat, [0, 0, 0.26], [Math.PI / 2, 0, 0]);
  } else if (isDoom) {
    // Arcane Emerald Orb / Gauntlet Core on Right Hand
    addMesh(R_WeaponSocket, new THREE.OctahedronGeometry(0.09, 0), glowMat, [0, 0, 0.08]);
  }

  // Legs (Thigh, Shin/Greave, Combat Boot)
  for (const [th, sh, ft] of [[L_Thigh, L_Shin, L_Foot], [R_Thigh, R_Shin, R_Foot]]) {
    addMesh(th, new THREE.CylinderGeometry(0.092 * lt, 0.075 * lt, 0.40, 8), darkSuitMat, [0, -0.20, 0]);
    addMesh(th, new THREE.BoxGeometry(0.15 * lt, 0.22, 0.16 * lt), armorMat, [0, -0.18, 0.02]);
    addMesh(sh, new THREE.CylinderGeometry(0.075 * lt, 0.062 * lt, 0.40, 8), armorMat, [0, -0.20, 0]);
    addMesh(sh, new THREE.BoxGeometry(0.12 * lt, 0.11, 0.13 * lt), trimMat, [0, -0.04, 0.04]); // knee guard
    // Grounded Combat Boot (bottom sits cleanly at y = -0.07 below L_Foot/R_Foot => y=0 on floor!)
    addMesh(ft, new THREE.BoxGeometry(0.125 * lt, 0.09, 0.26 * lt), darkSuitMat, [0, -0.025, 0.055]);
    addMesh(ft, new THREE.BoxGeometry(0.13 * lt, 0.04, 0.27 * lt), trimMat, [0, -0.055, 0.055]);
  }

  // Compute foot-ground offset so boots rest flush on Y = 0
  Root.position.y = 0;

  return {
    rootGroup,
    bones,
    weightProfile: wp,
    materials: { armorMat, darkSuitMat, trimMat, glowMat, hoodCapeMat },
  };
}
