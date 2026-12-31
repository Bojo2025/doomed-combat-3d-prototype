// ============================================================================
// DOOMED COMBAT 3D — Original 2.5D Three.js Rigged Skeletal Engine
// Locked 2D X/Y Combat Plane, Tracking Camera, Real Ground Shadows,
// THREE.AnimationMixer Cross-Fade State Machine, Hitstop, Bone-Attached Particles
// ============================================================================
import * as THREE from "../vendor/three.module.min.js";
import {updateCombatVFX7,impactCombatVFX7,disposeCombatVFX7} from "./combat_vfx7.js?v=combat-v10-final";
import {cinema,impactJuice,tickJuice,clearJuice} from "./combat_juice7.js?v=combat-v10-final";
import { RoomEnvironment } from "../vendor/RoomEnvironment.js";
import { buildFighterRig3D, getFighterWeightProfile, preloadFighterModels, hasGlbModel } from "./rig3d.js?v=combat-v10-final";
import { ANIMATION_CLIPS, LOOPING_STATES, buildClipsForRig } from "./animations3d.js?v=combat-v10-final";
import { sound } from "./audio.js?v=combat-v10-final";
import {applyMocapClips,plantFeet,protectBatch2SpecialGuard} from "./realism_motion.js?v=combat-v10-final";
import {KITS,makePowerSpecs,addPowerClips,initV3Fighter,updateV3Visual} from "./combat_kits.js?v=combat-v10-final";
import {batchModule,V8_BATCH2} from "./batch1_combat.js?v=combat-v10-final";
import {isBatchProjectile,spawnBatchProjectile,updateBatchProjectile} from "./batch1_projectiles.js?v=combat-v10-final";
import {prepareRealism,dressArena} from "./realism_arena.js?v=combat-v10-final";

const ARENA_MIN_X = -6.8;
const ARENA_MAX_X = 6.8;
const BASE_GRAVITY = 36.5;
const JUMP_LOAD = .072, LAND_RECOVERY = .145, WAKE_GRACE = .075;

const MOVE_SPECS = {
  LP: {
    anim: "light_punch", duration: 0.24, activeStart: 0.06, activeEnd: 0.14,
    damage: 7, meterGain: 8, chip: 1, hitstop: 0.065, knockback: 1.8,
    hitZone: "high", bone: "L_Hand", reach: 0.82, launchVy: 0, knockdown: false,
  },
  HP: {
    anim: "heavy_punch", duration: 0.38, activeStart: 0.11, activeEnd: 0.22,
    damage: 14, meterGain: 14, chip: 3, hitstop: 0.092, knockback: 3.6,
    hitZone: "mid", bone: "R_Hand", reach: 0.96, launchVy: 0, knockdown: false,
  },
  HK: {
    anim: "high_kick", duration: 0.36, activeStart: 0.10, activeEnd: 0.25,
    damage: 13, meterGain: 13, chip: 2, hitstop: 0.090, knockback: 3.8,
    hitZone: "high", bone: "R_Foot", reach: 1.26, launchVy: 0, knockdown: false,
  },
  LK: {
    anim: "low_kick", duration: 0.32, activeStart: 0.08, activeEnd: 0.23,
    damage: 9, meterGain: 9, chip: 1, hitstop: 0.072, knockback: 2.2,
    hitZone: "low", bone: "R_Foot", reach: 1.22, launchVy: 4.4, knockdown: true,
  },
  UPPERCUT: {
    anim: "uppercut", duration: 0.42, activeStart: 0.12, activeEnd: 0.24,
    damage: 16, meterGain: 16, chip: 3, hitstop: 0.100, knockback: 2.6,
    hitZone: "high", bone: "R_Hand", reach: 0.95, launchVy: 9.8, knockdown: true,
  },
  AIR_KICK: {
    anim: "air_kick", duration: 0.34, activeStart: 0.08, activeEnd: 0.24,
    damage: 11, meterGain: 11, chip: 2, hitstop: 0.080, knockback: 2.8,
    hitZone: "high", bone: "R_Foot", reach: 1.00, launchVy: 0, knockdown: false,
  },
  SILK_ZIP: {
    anim: "silk_zip", duration: .72, activeStart: .40, activeEnd: .56,
    damage: 28, meterGain: 0, chip: 6, hitstop: .115, knockback: 5.8,
    hitZone: "mid", bone: "R_Hand", reach: 1.20, launchVy: 0, knockdown: true, isSuper: true,
  },
  SPECIAL: {
    anim: "super_art", duration: 0.72, activeStart: 0.24, activeEnd: 0.48,
    damage: 28, meterGain: 0, chip: 6, hitstop: 0.115, knockback: 5.8,
    hitZone: "mid", bone: "R_WeaponSocket", reach: 1.65, launchVy: 9.4, knockdown: true,
    isSuper: true,
  },
};

MOVE_SPECS.CROUCH_PUNCH={...MOVE_SPECS.LP,anim:"crouch_punch",hitZone:"mid"};
MOVE_SPECS.CROUCH_KICK={...MOVE_SPECS.LK,anim:"crouch_kick"};
MOVE_SPECS.HOOK={...MOVE_SPECS.HP,anim:"hook",duration:.42,activeStart:.14,activeEnd:.24,hitstop:.060};
MOVE_SPECS.AIR_PUNCH={...MOVE_SPECS.LP,anim:"air_punch",duration:.28,activeStart:.08,activeEnd:.17,bone:"R_Hand",hitZone:"mid",damage:9,hitstop:.047};
MOVE_SPECS.AIR_KNEE={...MOVE_SPECS.HK,anim:"air_knee",duration:.34,activeStart:.10,activeEnd:.22,bone:"R_Shin",hitZone:"mid",damage:12,knockdown:false,hitstop:.061};
MOVE_SPECS.FRONT_KICK={...MOVE_SPECS.HK,anim:"front_kick",hitZone:"mid",hitstop:.06};
Object.assign(MOVE_SPECS,makePowerSpecs(MOVE_SPECS));
// Faster readable startup, active frames and short confirmed-cancel recovery.
Object.assign(MOVE_SPECS.LP,{duration:.215,activeStart:.045,activeEnd:.14,hitstop:.030});
Object.assign(MOVE_SPECS.HP,{duration:.30,activeStart:.075,activeEnd:.205,hitstop:.047});
Object.assign(MOVE_SPECS.HK,{duration:.31,activeStart:.08,activeEnd:.21,hitstop:.047});
Object.assign(MOVE_SPECS.LK,{duration:.27,activeStart:.065,activeEnd:.18,hitstop:.038});
Object.assign(MOVE_SPECS.UPPERCUT,{duration:.34,activeStart:.095,activeEnd:.24,hitstop:.05,launchVy:9.8});
// Shared normal input/recovery rules. Alternate variants of a basic still
// count as the same attack family (e.g. crouching LP or an airborne punch).
const BASIC_FAMILY={LP:"LP",CROUCH_PUNCH:"LP",AIR_PUNCH:"LP",HP:"HP",HOOK:"HP",UPPERCUT:"HP",HK:"HK",FRONT_KICK:"HK",AIR_KICK:"HK",LK:"LK",CROUCH_KICK:"LK",AIR_KNEE:"LK"};
const REPEAT_DAMAGE=[1,.85,.65,.5,.25,.12],REPEAT_METER=[1,.55,.35,.2];
const repeatValue=(table,n)=>table[Math.min(table.length-1,Math.max(0,(n||1)-1))];
const COMBO_NAMES = [
  "DOUBLE STRIKE", "BRUTAL CHAIN", "SAVAGE KOMBO", "OBSIDIAN FURY",
  "GODLIKE ASSAULT", "DOOMSDAY ANNIHILATION",
];

function makeStoneFloorTexture(floorHex, accentHex) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = floorHex || "#18151a";
  ctx.fillRect(0, 0, 512, 512);

  // Sculpted stone slabs
  ctx.strokeStyle = "rgba(0,0,0,0.65)";
  ctx.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    const off = ((y / 64) % 2) * 64;
    for (let x = off; x < 512; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke();
    }
  }
  // Subtle mineral speckles & arena center seam glow
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    const v = (i % 2 === 0) ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.14)";
    ctx.fillStyle = v;
    ctx.fillRect(x, y, 3, 3);
  }
  ctx.fillStyle = accentHex || "#ff3a5c";
  ctx.globalAlpha = 0.14;
  ctx.fillRect(0, 250, 512, 12);
  ctx.globalAlpha = 1.0;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class KombatEngine3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.onHudUpdate = callbacks.onHudUpdate || (() => {});
    this.onMatchEnd = callbacks.onMatchEnd || (() => {});

    this.running = false;
    this.paused = false;
    this.rafId = null;
    this.lastTime = 0;
    this.difficulty = "normal";
    this.trainingMode = false;
    this.trainingDummy = "stand";

    this.p1 = null;
    this.p2 = null;
    this.stage = null;
    this.round = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.timer = 99;
    this.timerAcc = 0;
    this.phase = "idle"; // intro | fight | ko_slowmo | victory | match_end
    this.phaseTimer = 0;
    this.matchStartTime = 0;
    this.maxComboP1 = 0;

    // Input state
    this.joyX = 0;
    this.joyY = 0;
    this.blockHeld = false;
    this.queuedAttack = null;
    this.queuedAttackTimer = 0;
    this.queuedDash = 0;

    // Combat juice timers
    this.hitstopTimer = 0;
    this.lastHitstopMs = 0;
    this.slowMoTimer = 0;
    this.slowMoScale = 1.0;
    this.camShake = 0;
    this.camZoomBoost = 0;
    this.camFocusX = 0;
    this.camFocusY = 1.45;
    this.camPos = new THREE.Vector3(0, 2.05, 7.2);
    this.camTarget = new THREE.Vector3(0, 1.38, 0);

    // Reusable vectors
    this._vA = new THREE.Vector3();
    this._vB = new THREE.Vector3();
    this._vC = new THREE.Vector3();

    this.particles = [];
    this.v3Projectiles=[];
    this.v3Events=[];
    this.webTether = null;
    this.embers = [];
    this.stageGroup = new THREE.Group();
    this.fighterGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();

    this._initThree();
    if (typeof window !== "undefined") window.__doomEngine3D = this;
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b080e);
    this.scene.fog = new THREE.FogExp2(0x120912, 0.036);

    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 65);
    this.camera.position.copy(this.camPos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;

    // Realistic PBR Image-Based Lighting (RoomEnvironment via PMREMGenerator)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.envRenderTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmrem.dispose();

    // Ambient Hemisphere Light (Bleeding Sky crimson top + warm ground bounce)
    this.hemiLight = new THREE.HemisphereLight(0xb8788a, 0x3b261e, 1.05);
    this.scene.add(this.hemiLight);

    // Strong Warm Directional Key Light casting crisp dynamic ground shadows under fighters' boots
    this.keyLight = new THREE.DirectionalLight(0xfff1dc, 2.85);
    this.keyLight.position.set(2.8, 9.5, 6.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 1.0;
    this.keyLight.shadow.camera.far = 26;
    this.keyLight.shadow.camera.left = -9.5;
    this.keyLight.shadow.camera.right = 9.5;
    this.keyLight.shadow.camera.top = 6.5;
    this.keyLight.shadow.camera.bottom = -4.5;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    // Dramatic Rim Backlight highlighting metallic armor edges & volcanic rock silhouettes
    this.rimLight = new THREE.DirectionalLight(0xff425e, 1.95);
    this.rimLight.position.set(-3.2, 5.2, -6.2);
    this.scene.add(this.rimLight);

    // Subtle Front-Left Cool Fill Light so metallic armor & cracked rock textures read crisply
    this.fillLight = new THREE.DirectionalLight(0x7caaff, 0.72);
    this.fillLight.position.set(-4.5, 3.6, 6.5);
    this.scene.add(this.fillLight);

    // Preload rigged GLB fighter models immediately in background
    preloadFighterModels().catch((err) => console.warn("GLB preload warning:", err));

    // Dynamic PointLights for Super Arts & heavy impacts
    this.superLight = new THREE.PointLight(0x00e5ff, 0, 10, 1.5);
    this.superLight.position.set(0, 1.8, 1.2);
    this.scene.add(this.superLight);

    this.impactLight = new THREE.PointLight(0xffaa33, 0, 7, 1.6);
    this.impactLight.position.set(0, 1.5, 0.8);
    this.scene.add(this.impactLight);
    this.impactLightDecay = 0;

    // Dramatic Victory Spotlight
    this.victorySpot = new THREE.SpotLight(0xffffff, 0, 18, Math.PI / 5, 0.45, 1.2);
    this.victorySpot.position.set(0, 7.5, 3.2);
    this.scene.add(this.victorySpot);
    this.scene.add(this.victorySpot.target);

    this.scene.add(this.stageGroup);
    this.scene.add(this.fighterGroup);
    this.scene.add(this.fxGroup);

    // Shared particle geometries
    this.sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
    this.streakGeo = new THREE.ConeGeometry(0.026, 0.52, 4);
    this.streakGeo.rotateX(Math.PI / 2);
    this.coreFlashGeo = new THREE.OctahedronGeometry(0.18, 0);
    this.dustGeo = new THREE.DodecahedronGeometry(0.09, 0);
    this.texLoader = new THREE.TextureLoader();

    this.resize();
  }

  resize() {
    if (!this.canvas || !this.renderer) return;
    const parent = this.canvas.parentElement;
    const w = Math.max(320, parent ? parent.clientWidth : window.innerWidth);
    const h = Math.max(200, parent ? parent.clientHeight : window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _buildStage3D(stage) {
    while (this.stageGroup.children.length) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }
    this.embers = [];

    const accentHex = stage?.ambientColor || "#ff3a5c";
    const floorHex = stage?.floorColor || "#1a1218";
    const accentColor = new THREE.Color(accentHex);

    this.rimLight.color.copy(accentColor);
    this.scene.fog.color.set(floorHex).multiplyScalar(0.55);

    // 1. Real 3D Obsidian Stone Battleground Floor (receives dynamic fighter shadows)
    const floorTex = makeStoneFloorTexture(floorHex, accentHex);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.24,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 14), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -1.0);
    floor.receiveShadow = true;
    this.stageGroup.add(floor);

    // Dedicated darkened dynamic shadow catcher so boots look firmly grounded on the obsidian floor
    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 14),
      new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.72 })
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.set(0, 0.004, -1.0);
    shadowCatcher.receiveShadow = true;
    this.stageGroup.add(shadowCatcher);

    // Raised back arena stone curb
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x1e1820, roughness: 0.8, metalness: 0.3 });
    const curb = new THREE.Mesh(new THREE.BoxGeometry(24, 0.36, 0.8), curbMat);
    curb.position.set(0, 0.18, -2.5);
    curb.receiveShadow = true;
    this.stageGroup.add(curb);

    // Glowing rune strip along back curb
    const runeMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.55 });
    const runeStrip = new THREE.Mesh(new THREE.BoxGeometry(22, 0.04, 0.06), runeMat);
    runeStrip.position.set(0, 0.37, -2.12);
    this.stageGroup.add(runeStrip);

    // 2. Deep 3D Parallax Arena Backdrop (Bleeding Sky, Iron Citadel, etc.)
    const bgMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    if (stage?.bg) {
      const tex = this.texLoader.load(stage.bg);
      tex.colorSpace = THREE.SRGBColorSpace;
      bgMat.map = tex;
    } else {
      bgMat.color.set(0x281018);
    }
    this.backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(38, 17), bgMat);
    this.backdropMesh.position.set(0, 5.2, -10.5);
    this.stageGroup.add(this.backdropMesh);

    // 3. 3D Parallax Gothic / Obsidian Monoliths & Braziers
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x18151d, roughness: 0.78, metalness: 0.35 });
    const emberGlowMat = new THREE.MeshBasicMaterial({ color: accentColor });
    this.parallaxPillars = new THREE.Group();
    for (const px of [-9.5, -5.2, 5.2, 9.5]) {
      const h = Math.abs(px) > 7 ? 7.2 : 5.4;
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.9, h, 0.9), pillarMat);
      pil.position.set(px, h / 2, -4.4);
      pil.castShadow = true;
      pil.receiveShadow = true;
      this.parallaxPillars.add(pil);

      // Glowing brazier beacon on inner pillars
      if (Math.abs(px) < 7) {
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), emberGlowMat);
        cap.position.set(px, h + 0.35, -4.4);
        this.parallaxPillars.add(cap);
      }
    }
    this.stageGroup.add(this.parallaxPillars);
    if(stage?.id==="iron_citadel")dressArena(this,floor,curb,this.parallaxPillars,this.backdropMesh);

    // 3b. Subtle Dynamic Bleeding Sky Atmosphere (drifting crimson mist, gentle floating obsidian islands, lava-horizon glow)
    this.mistPlanes = [];
    this.floatingIslands = [];
    this.horizonGlow = null;
    const isBleedingSky = !stage?.id || stage.id === "bleeding_sky" || stage.id === "molten_foundry";
    if (isBleedingSky) {
      // Soft procedural mist texture
      const mc = document.createElement("canvas");
      mc.width = 512; mc.height = 128;
      const mctx = mc.getContext("2d");
      mctx.clearRect(0, 0, 512, 128);
      for (let i = 0; i < 9; i++) {
        const cx = 40 + i * 54;
        const cy = 64 + Math.sin(i * 1.4) * 18;
        const grd = mctx.createRadialGradient(cx, cy, 8, cx, cy, 78);
        grd.addColorStop(0, "rgba(180, 38, 62, 0.34)");
        grd.addColorStop(0.55, "rgba(95, 18, 34, 0.16)");
        grd.addColorStop(1, "rgba(0, 0, 0, 0)");
        mctx.fillStyle = grd;
        mctx.fillRect(0, 0, 512, 128);
      }
      const mistTex = new THREE.CanvasTexture(mc);
      mistTex.wrapS = THREE.RepeatWrapping;
      mistTex.wrapT = THREE.ClampToEdgeWrapping;
      mistTex.repeat.set(2.2, 1);

      for (const [my, mz, op, spd] of [[2.9, -7.4, 0.38, 0.068], [1.5, -5.4, 0.28, -0.048]]) {
        const mistMat = new THREE.MeshBasicMaterial({
          map: mistTex, transparent: true, opacity: op, depthWrite: false, blending: THREE.NormalBlending,
        });
        const mist = new THREE.Mesh(new THREE.PlaneGeometry(34, 4.6), mistMat);
        mist.position.set(0, my, mz);
        mist.userData = { speed: spd, tex: mistTex };
        this.stageGroup.add(mist);
        this.mistPlanes.push(mist);
      }

      // Subtle pulsing lava-horizon glow bar at the far edge
      const hMat = new THREE.MeshBasicMaterial({
        color: 0xff3b2f, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      this.horizonGlow = new THREE.Mesh(new THREE.PlaneGeometry(36, 2.4), hMat);
      this.horizonGlow.position.set(0, 0.9, -9.5);
      this.stageGroup.add(this.horizonGlow);
    }

    // 4. Clearly Visible Glowing Rising Ember Particles (56 soft-glow additive sprites across Bleeding Sky)
    const ec = document.createElement("canvas");
    ec.width = 64; ec.height = 64;
    const ectx = ec.getContext("2d");
    const egrd = ectx.createRadialGradient(32, 32, 2, 32, 32, 30);
    egrd.addColorStop(0.0, "rgba(255, 250, 210, 1.0)");
    egrd.addColorStop(0.3, "rgba(255, 130, 36, 0.95)");
    egrd.addColorStop(0.65, "rgba(255, 45, 30, 0.45)");
    egrd.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
    ectx.fillStyle = egrd;
    ectx.fillRect(0, 0, 64, 64);
    const emberTex = new THREE.CanvasTexture(ec);

    const EMBER_COUNT = 56;
    const ePos = new Float32Array(EMBER_COUNT * 3);
    const eMeta = [];
    for (let i = 0; i < EMBER_COUNT; i++) {
      const ex = (Math.random() - 0.5) * 19;
      const ey = 0.1 + Math.random() * 6.2;
      const ez = -1.8 - Math.random() * 5.6;
      ePos[i * 3] = ex;
      ePos[i * 3 + 1] = ey;
      ePos[i * 3 + 2] = ez;
      eMeta.push({ baseX: ex, vy: 0.75 + Math.random() * 1.15, phase: Math.random() * 6.28, sway: 0.25 + Math.random() * 0.45 });
    }
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute("position", new THREE.BufferAttribute(ePos, 3));
    const eMat = new THREE.PointsMaterial({
      map: emberTex,
      size: 0.28,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.emberPoints = new THREE.Points(eGeo, eMat);
    this.emberPoints.userData = { meta: eMeta };
    this.stageGroup.add(this.emberPoints);
    if (this.backdropMesh) this.backdropMesh.userData.baseY = this.backdropMesh.position.y;
  }

  _createFighterState(fighterDef, side, startX) {
    const rig = buildFighterRig3D(fighterDef);
    const mixer = new THREE.AnimationMixer(rig.rootGroup);
    const clips = addPowerClips(rig,applyMocapClips(rig,buildClipsForRig(rig)));
    const actions = {}, poseSamplers = {};
    for (const [name, clip] of Object.entries(clips)) {
      const act = mixer.clipAction(clip);
      if (LOOPING_STATES.has(name)) {
        act.setLoop(THREE.LoopRepeat, Infinity);
      } else {
        act.setLoop(THREE.LoopOnce, 1);
        act.clampWhenFinished = true;
      }
      actions[name] = act;
      poseSamplers[name] = clip.tracks.map(track=>{
        const [bone,prop]=track.name.split(".");
        return {bone:rig.bones[bone],prop,ip:track.createInterpolant()};
      }).filter(s=>s.bone&&(s.prop==="quaternion"||s.prop==="position"));
    }

    const maxHp = Math.round((fighterDef.baseHp || 150) * (fighterDef.id === "lord_doom" ? 1.25 : 1.0));
    const f = {
      side,
      def: fighterDef,
      rig,
      wp: rig.groundRest?{...rig.weightProfile, walkSpeed:batchModule({def:fighterDef})&&!["web_slinger","ironwolf","prism_veil","pyronova"].includes(fighterDef.id)?(rig.weightProfile.weightClass==="HEAVY"?2.45:3.05):fighterDef.id==="web_slinger"?3.15:fighterDef.id==="prism_veil"?2.9:2.65,jumpVel:fighterDef.id==="pyronova"?9.15:8.8,gravityMult:1}:rig.weightProfile,
      mixer,
      actions,
      poseSamplers,
      currentAnim: null,
      stateHistory: [],
      x: startX,
      y: 0,
      vx: 0,
      vy: 0,
      facing: side === 1 ? 1 : -1, // +1 right, -1 left
      grounded: true,
      crouching: false,
      blocking: false,
      hp: maxHp,
      displayHp: maxHp,
      maxHp,
      meter: 25,
      combo: 0,
      comboTimer: 0,
      basicRepeat:0,basicFamily:null,basicRepeatTime:0,basicLinkCount:0,basicLinkTime:0,basicGuardGrace:0,basicWakeGrace:false,authoredChain:false,moveBlocked:false,
      signatureLast:null,signatureRepeat:0,signatureRepeatTime:0,signatureActive:null,
      // Combat state machine
      actionState: "idle", // idle|walk_fwd|walk_back|dash|crouch|jump|land|attack|block|hitstun|air_tumble|knockdown_ground|getup|victory
      moveKey: null,
      moveTimer: 0,
      moveHitDone: false,
      stunTimer: 0,
      knockdownTimer: 0,
      wakeInvulnerable: 0,
      bouncedOnce: false,
      dashTimer: 0,
      stepDustTimer: 0,
      aiCooldown: 0.4,
      aiIntent: "approach",
    };

    // Crisp soft-radial dark contact shadow disc directly under boots (shrinks/fades during jumps)
    if (!this._contactShadowTex) {
      const sc = document.createElement("canvas");
      sc.width = 128; sc.height = 128;
      const sctx = sc.getContext("2d");
      const sg = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
      sg.addColorStop(0.0, "rgba(0, 0, 0, 0.88)");
      sg.addColorStop(0.55, "rgba(0, 0, 0, 0.48)");
      sg.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 128, 128);
      this._contactShadowTex = new THREE.CanvasTexture(sc);
    }
    const csRad = (rig.weightProfile.weightClass === "HEAVY" ? 1.45 : 1.05)*(rig.visualScale||1);
    const csMat = new THREE.MeshBasicMaterial({
      map: this._contactShadowTex, transparent: true, opacity: 0.88, depthWrite: false,
    });
    const csMesh = new THREE.Mesh(new THREE.PlaneGeometry(csRad * 1.45, csRad * 0.92), csMat);
    csMesh.rotation.x = -Math.PI / 2;
    csMesh.position.set(startX, 0.008, 0);
    f.contactShadow = csMesh;
    this.fighterGroup.add(csMesh);

    initV3Fighter(f);
    batchModule(f)?.init?.(f,this);
    this._playAnim(f, "idle", 0.01);
    this._syncFighterTransform(f);
    this.fighterGroup.add(rig.rootGroup);
    return f;
  }

  // Blend the actually displayed local pose (including earlier crossfades / planted feet)
  // into the incoming clip. This also handles a forced restart of the SAME action.
  // One active mixer action + cached pose at state changes, no extra mixer or per-frame allocations.
  _playAnim(f,name,fadeSec=.07,forceRestart=false){
    const next=f.actions[name];if(!next)return;
    if(f.currentAnim===name&&!forceRestart)return;
    const previous=f.actions[f.currentAnim], pose=[];
    if(previous&&fadeSec>0){
      const names=new Set([...previous.getClip().tracks,...next.getClip().tracks].map(t=>t.name.split('.')[0]));
      const seen=new Set();
      for(const n of names){
        const bone=f.rig.bones[n];if(!bone||seen.has(bone))continue;seen.add(bone);
        const qTrack=next.getClip().tracks.find(t=>t.name===n+'.quaternion');
        const pTrack=next.getClip().tracks.find(t=>t.name===n+'.position');
        pose.push({bone,q:bone.quaternion.clone(),p:bone.position.clone(),
          qi:qTrack?.createInterpolant(),pi:pTrack?.createInterpolant()});
      }
    }
    f.mixer.stopAllAction();
    next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
    // stopAllAction restores bind transforms. Do not expose that intermediate
    // pose to the current render or a hitstop frame before the next mixer tick.
    for(const {bone,q,p} of pose){bone.quaternion.copy(q);bone.position.copy(p);}
    const attack=f.actionState==="attack";
    f.animBlend=pose.length?{pose,next,t:0,duration:fadeSec,attack}:null;
    f.currentAnim=name;f.stateHistory.push(name);if(f.stateHistory.length>40)f.stateHistory.shift();
  }
  _stepMixer(f,dt){
    f.mixer.timeScale=1;
    f.mixer.update(dt);
    // Mixer time is authoritative; evaluate full local poses on the actual registered
    // bones every tick, including constant tracks. IK may have overwritten them last frame.
    const active=f.actions[f.currentAnim];
    if(active)for(const {bone,prop,ip} of f.poseSamplers[f.currentAnim]||[]){
      bone[prop].fromArray(ip.evaluate(active.time));
    }
    const tr=f.animBlend;
    if(tr){
      tr.t+=dt;const x=THREE.MathUtils.clamp(tr.t/tr.duration,0,1);
      // Responsive attacks reach the contact pose early; locomotion uses zero-slope endpoints.
      const k=tr.attack?1-Math.pow(1-x,3):x*x*(3-2*x);
      for(const {bone,q,p,qi,pi} of tr.pose){
        // Three.js skips writing unchanged values; sample constant tracks explicitly as well.
        if(qi)bone.quaternion.fromArray(qi.evaluate(tr.next.time));
        if(pi)bone.position.fromArray(pi.evaluate(tr.next.time));
        if(x<1){bone.quaternion.slerp(q,1-k);if(pi)bone.position.lerp(p,1-k);}
      }
      if(x>=1)f.animBlend=null;
    }
  }
  _syncAirAction(f){
    const a=f.actions[f.airAnim];if(!a||f.grounded||!f.airDuration)return;
    // Sample the exact physics phase, not physics age plus a second mixer step.
    a.paused=true;
    a.time=THREE.MathUtils.clamp((f.airAge||0)/f.airDuration,0,1)*a.getClip().duration;
  }
  _jumpLaunch(f){
    f.grounded=false;f.crouching=false;f.blocking=false;f.lungeLaunched=false;f.vy=f.wp.jumpVel;f.vx=f.jumpDirection*(f.def.id==="web_slinger"?6.4:5.8);
    f.airAge=0;f.airDuration=2*f.vy/(BASE_GRAVITY*f.wp.gravityMult);f.jumpPhase="launch";
    f.airAnim=f.jumpDirection===0?"jump":f.jumpDirection===f.facing?"jump_fwd":"jump_back";
    f.actionState="jump";this._playAnim(f,f.airAnim,.045,true);this._syncAirAction(f);
    f.takeoffCount=(f.takeoffCount||0)+1;
    this._spawnParticles(new THREE.Vector3(f.x,.055,0),10,"#a79b89",{dust:true,speed:2.8,scale:.7,life:.34,dirX:-f.jumpDirection*.4});
    sound.playJump?.(false);
  }
  _landJump(f,velocity,keepAttack=false){
    f.y=0;f.vy=0;f.vx=0;f.grounded=true;f.jumpPhase="land";f.airAge=0;f.airDuration=0;f.plants={};f.plantGain=0;
    if(!keepAttack){
      f.actionState="land";f.moveKey=null;f.moveHitDone=true;f.stunTimer=LAND_RECOVERY;
      this._playAnim(f,"land",.035,true);
      f.actions.land?.setEffectiveTimeScale(f.actions.land.getClip().duration/LAND_RECOVERY);
    }
    f.landingCount=(f.landingCount||0)+1;
    sound.playLand?.(true);
    const big=f.def.id==="lord_doom";if(big)f.bossLandingCount=(f.bossLandingCount||0)+1;
    this.camShake=Math.max(this.camShake,big?.20+Math.min(.08,Math.abs(velocity)*.008):.075+Math.min(.06,Math.abs(velocity)*.006));
    this._spawnParticles(new THREE.Vector3(f.x,.055,0),big?22:14,"#a39787",{dust:true,speed:big?3.9:3.4,scale:big?1.2:.78,life:big?.52:.43});
  }
  // Only DoomZilla's presentation: contact impulses fire on the same
  // alternating gait phase that plantFeet uses, never on a repeating input
  // timer. This adds weight to both controlled and AI movement without
  // modifying speed, recovery, physics or attack input.
  _updateDoomzillaStomp(f,dt){
    if(f.def.id!=="lord_doom")return;
    const walk=f.grounded&&Math.abs(f.vx)>.3&&["walk_fwd","walk_back","dash","dodge"].includes(f.actionState);
    if(!walk){f.bossStompPose=null;return;}
    const a=f.actions[f.currentAnim],clip=a?.getClip();if(!clip)return;
    const phase=((a.time/clip.duration)%1+1)%1;
    const next={name:f.currentAnim,facing:f.facing,left:phase,right:(phase+.5)%1};
    const prev=f.bossStompPose;f.bossStompPose=next;
    if(!prev||prev.name!==next.name||prev.facing!==next.facing)return;
    for(const [side,field] of [["Left","left"],["Right","right"]]){
      if(!(prev[field]>.52&&next[field]<.24))continue;
      const foot=this._getBoneWorldPos(f,side+"Foot",new THREE.Vector3());foot.y=.045;
      f.bossStompCount=(f.bossStompCount||0)+1;
      f.bossStompLastSide=side;
      this.camShake=Math.max(this.camShake,.075);
      sound.playLand?.(true);
      this._spawnParticles(foot,8,"#9c9085",{dust:true,speed:1.55,scale:.95,life:.38,dirX:-Math.sign(f.vx)*.3});
    }
  }
  _strikeBlend(spec){
    // Same active windows / cancel rules; only the presentation changes.
    return THREE.MathUtils.clamp((spec?.activeStart||.075)*.86,.060,.095);
  }
  _wakeProtected(f){return f.actionState==="getup"||(f.wakeInvulnerable||0)>0;}
  _swingTrail(f,dt){
    if(!f.rig.groundRest||f.actionState!=="attack"){f.trailFrom=null;return;}
    const spec=MOVE_SPECS[f.moveKey];const heavy=spec&&(spec.isSuper||["HP","HK","HOOK","UPPERCUT","AIR_KICK","AIR_KNEE","FRONT_KICK"].includes(f.moveKey));
    if(!heavy||f.moveTimer<spec.activeStart-.055||f.moveTimer>spec.activeEnd+.04){f.trailFrom=null;return;}
    const pos=this._getBoneWorldPos(f,spec.bone,new THREE.Vector3());
    const prev=f.trailFrom;f.trailFrom=pos.clone();if(!prev)return;
    const gap=pos.distanceTo(prev);if(gap<.016||gap>.75)return;
    const m=new THREE.Mesh(this.streakGeo,new THREE.MeshBasicMaterial({color:spec.isSuper?(f.def.accent||"#ff8d45"):"#e7e2d7",transparent:true,opacity:spec.isSuper?.37:.17,depthWrite:false,blending:THREE.AdditiveBlending}));
    m.position.copy(pos).lerp(prev,.5);m.scale.set(.22,.22,Math.max(.06,gap*2.2));m.lookAt(pos);this.fxGroup.add(m);
    this.particles.push({mesh:m,vx:0,vy:0,vz:0,gravity:0,life:.09,maxLife:.09,isTrail:true,opacity:spec.isSuper?.37:.17});
  }

  _facePair() {
    if (!this.p1 || !this.p2) return;
    const dx = this.p2.x - this.p1.x;
    const dir = Math.abs(dx) < .0001 ? this.p1.facing : Math.sign(dx);
    this.p1.facing = dir; this.p2.facing = -dir;
  }

  _syncFighterTransform(f) {
    f.rig.rootGroup.position.set(f.x, f.y, 0);
    f.rig.rootGroup.rotation.y = f.facing > 0 ? Math.PI / 2 : -Math.PI / 2;
    if (f.rig.clawNodes?.length || f.rig.clawMorphs?.length) {
      const deployed = f.actionState === "attack" && (MOVE_SPECS[f.moveKey]?.claw || f.moveKey === "SPECIAL") && f.moveTimer >= .025;
      for (const group of f.rig.clawNodes || []) group.visible = deployed;
      for (const {mesh,index} of f.rig.clawMorphs || []) mesh.morphTargetInfluences[index] = deployed ? 0 : 1;
    }
    if (f.contactShadow) {
      f.contactShadow.position.set(f.x, 0.008, 0);
      const airFade=THREE.MathUtils.clamp(1.0-f.y*.53,.20,1.0);
      f.contactShadow.scale.setScalar(THREE.MathUtils.clamp(1-f.y*.40,.38,1));
      f.contactShadow.material.opacity=.88*airFade*airFade;
    }
  }

  _getBoneWorldPos(f, boneName, out) {
    const b = f.rig.bones[boneName] || f.rig.bones.Hips;
    f.rig.rootGroup.updateMatrixWorld(true);
    return b.getWorldPosition(out);
  }

  _showBanner(mainText, subText = "", color = "#ffcc33", durationMs = 1100) {
    const el = document.getElementById("arena-banner");
    if (!el) return;
    const m = document.getElementById("arena-banner-main");
    const s = document.getElementById("arena-banner-sub");
    if (m) { m.textContent = mainText; m.style.color = color; }
    if (s) s.textContent = subText;
    el.classList.remove("hidden");
    clearTimeout(this._bannerTimeout);
    if (durationMs > 0) {
      this._bannerTimeout = setTimeout(() => el.classList.add("hidden"), durationMs);
    }
  }

  async startMatch(p1Def, p2Def, stage, difficulty = "normal", opts = {}) {
    this.stop();
    const matchToken = (this._matchToken = (this._matchToken || 0) + 1);
    if (hasGlbModel(p1Def?.id) || hasGlbModel(p2Def?.id)) {
      try {
        await Promise.all([preloadFighterModels([p1Def?.id,p2Def?.id]),sound.loadFighterVoices?.([p1Def?.id,p2Def?.id])]);
      } catch (err) {
        console.error("Failed loading GLB fighter model:", err);
        throw err;
      }
      if (this._matchToken !== matchToken) return;
    }
    this.difficulty = difficulty || "normal";
    this.trainingMode = !!opts.training;
    this.stage = stage;
    this.round = 1;
    this.p1Wins = 0;
    this.p2Wins = 0;
    this.maxComboP1 = 0;
    this.rewardPerfectRounds = 0;
    this.rewardSuperFinish = false;
    this.matchStartTime = performance.now();

    while (this.fighterGroup.children.length) {
      this.fighterGroup.remove(this.fighterGroup.children[0]);
    }
    this._clearParticles();this._clearV3Projectiles();
    if(stage?.id==="iron_citadel") await prepareRealism(this);
    if(this._matchToken!==matchToken)return;
    this._buildStage3D(stage);

    this.p1 = this._createFighterState(p1Def, 1, -2.5);
    this.p2 = this._createFighterState(p2Def, 2, 2.5);
    if (opts.carryHpRatio && opts.carryHpRatio > 0 && opts.carryHpRatio <= 1) {
      this.p1.hp = Math.max(10, Math.round(this.p1.maxHp * opts.carryHpRatio));
      this.p1.displayHp = this.p1.hp;
    }

    sound.startBgm?.(p2Def.id === "lord_doom");
    this._startRound();

    this.running = true;
    this.paused = false;
    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _startRound() {
    this.rewardRoundDamaged = false;
    this.rewardSuperFinish = false;
    clearJuice(this);
    this.timer = 99;
    this.timerAcc = 0;
    this.hitstopTimer = 0;
    this.slowMoTimer = 0;
    this.slowMoScale = 1.0;
    this.camZoomBoost = 0;
    this._clearWebTether();this._clearV3Projectiles();
    this.queuedAttack = null; this.queuedAttackTimer = 0; this.queuedDash = 0;
    this.superLight.intensity = 0;
    this.victorySpot.intensity = 0;

    for (const [f, sx, face] of [[this.p1, -2.5, 1], [this.p2, 2.5, -1]]) {
      f.x = sx; f.y = 0; f.vx = 0; f.vy = 0; f.facing = face;
      f.grounded = true; f.crouching = false; f.blocking = false;f.plants={};f.jumpLatch=false;
      f.actionState = "idle"; f.moveKey = null; f.moveTimer = 0; f.moveHitDone = false; f.stunTimer = 0; f.knockdownTimer = 0;
      f.aiCooldown = .4; f.aiIntent = "approach"; f.aiGuardTimer=0;f.aiReaction=null;f.aiObservedAttack=null;f.aiObservedTime=0;f.aiObservedChain=false;f.aiLastChainAt=-999;f.aiClock=0;f.aiGrace=.8+Math.random()*.4;f.aiOpening=["approach","idle","backoff"][Math.floor(Math.random()*3)];f.aiHistory=[];f.aiActivity=[];f.aiIndependentKey=null;f.aiIndependentAt=-999;f.aiIndependentRepeat=0;f.aiSignaturePressureUntil=0;f.aiEngageGuardSeen=false;f.aiNeutralAt=0;f.aiPunish=0;f.aiCounterPending=false; f.dashTimer = 0; f.damageDelay = 0; f.trainingHealDelay = 0;
      f.mixer.stopAllAction(); f.currentAnim = null; f.animBlend=null; f.wakeInvulnerable=0;f.plantGain=1; f.airAge=0; f.airDuration=0; f.jumpPhase="ground";f.trailFrom=null;f.mixer.timeScale = 1;
      batchModule(f)?.restore?.(f);f.hammerInFlight=false;f.flightTarget=0;f.batchJuggleGrace=0;f.batchJuggleOwner=0;f.combo = 0; f.comboTimer = 0; f.comboPlan=[];f.superSequence=false;f.juggleCount=0;f.buff=null;f.buffTimer=0;f.cooldowns={};f.regenBudget=15;f.lastDamageTime=0;f.moveConfirmed=false;f.mechBlend=1;f.basicRepeat=0;f.basicFamily=null;f.basicRepeatTime=0;f.basicLinkCount=0;f.basicLinkTime=0;f.basicGuardGrace=0;f.basicWakeGrace=false;f.authoredChain=false;f.moveBlocked=false;f.basicVaried=false;f.comboCommand=null;f.moveInputFamily=null;f.signatureLast=null;f.signatureRepeat=0;f.signatureRepeatTime=0;f.signatureActive=null;
      if (this.round > 1) {
        f.hp = f.maxHp; f.displayHp = f.maxHp;
      }
      this._playAnim(f, "idle", 0.05, true);
      this._syncFighterTransform(f);
    }

    this._facePair();
    if(this.round===1){sound.playV3Voice?.(this.p1.def.id,"intro");const token=this._matchToken;setTimeout(()=>{if(this.running&&this._matchToken===token&&this.phase==="intro")sound.playV3Voice?.(this.p2.def.id,"intro");},750);}
    this.phase = "intro";
    this.phaseTimer = 2.15;
    this._showBanner("ROUND " + this.round, "GET READY", "#ffcc33", 900);
    setTimeout(() => {
      if (this.running && this.phase === "intro") {
        this._showBanner("FIGHT!", this.stage?.name || "DOOMED COMBAT 3D", "#ff3a5c", 650);
        sound.playAnnouncerFight?.();
      }
    }, 1600);
    this._emitHud();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this._clearWebTether();this._clearV3Projectiles();clearJuice(this);
    for(const f of [this.p1,this.p2])if(f)disposeCombatVFX7(f);
    // Release only the V8 fighter-owned effect pools; GLB templates share
    // geometry, textures and bindings, which must never be disposed here.
    for(const f of [this.p1,this.p2])if(f&&V8_BATCH2.has(f.def.id)){
      batchModule(f)?.restore?.(f);
      for(const name of ["webIron","v8VP","hexMicro","rna","v9PPS","pcs9","v9OBM","jaf","mindArc"]){
        const pool=f[name]?.g;if(!pool)continue;
        const geometries=new Set(),materials=new Set();
        pool.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);});
        pool.removeFromParent();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();f[name]=null;
      }
    }
    for(const f of [this.p1,this.p2])if(f?.shieldFx){this.fxGroup.remove(f.shieldFx);f.shieldFx.geometry.dispose();f.shieldFx.material.dispose();f.shieldFx=null;}
    clearTimeout(this._bannerTimeout);
    document.getElementById("arena-banner")?.classList.add("hidden");
  }

  setPaused(p) { this.paused = !!p; }
  setDifficulty(d) { this.difficulty = d || "normal"; }
  setTrainingDummy(mode) { this.trainingDummy = mode || "stand"; }
  refillTrainingMeter() {
    if (this.p1) { this.p1.hp = this.p1.displayHp = this.p1.maxHp; this.p1.meter = 100; this.p1.trainingHealDelay = 0; }
    if (this.p2) { this.p2.hp = this.p2.displayHp = this.p2.maxHp; this.p2.meter = 100; this.p2.trainingHealDelay = 0; }
    this._emitHud();
  }

  setJoystick(nx, ny) { this.joyX = nx; this.joyY = ny; }
  setBlock(b) { this.blockHeld = !!b; }
  triggerDash(dir) { this.queuedDash = dir > 0 ? 1 : -1; }
  queueAttack(cmd) {
    // Both touch pointerdown and keyboard keydown enter exactly this one slot.
    // No overwrite, multi-action queue, or repeated tap extending its lifetime.
    if(this.paused||this.phase!=="fight"||!cmd)return false;
    if(this.queuedAttack&&this.queuedAttackTimer>0)return false;
    this.queuedAttack=cmd;this.queuedAttackTimer=.40;return true;
  }

  // ================= PARTICLE SYSTEM (BONE-ATTACHED IN 3D) =================
  _spawnParticles(worldPos, count, colorHex, opts = {}) {
    const isDust = !!opts.dust;
    const baseCol = new THREE.Color(colorHex);
    const hotCol = new THREE.Color(0xffffff).lerp(baseCol, 0.35);
    const geo=this.streakGeo;
    if(isDust&&!this.dustTexture){
      const c=document.createElement("canvas");c.width=c.height=96;const g=c.getContext("2d");
      // Soft translucent dirt motes instead of solid polygon rocks.
      const grad=g.createRadialGradient(48,48,1,48,48,46);
      grad.addColorStop(0,"rgba(255,255,255,.65)");grad.addColorStop(.34,"rgba(255,255,255,.48)");grad.addColorStop(.75,"rgba(255,255,255,.13)");grad.addColorStop(1,"rgba(255,255,255,0)");
      g.fillStyle=grad;g.fillRect(0,0,96,96);this.dustTexture=new THREE.CanvasTexture(c);
    }
    for (let i = 0; i < count; i++) {
      const col = (!isDust && i % 3 === 0) ? hotCol : baseCol;
      const mat = isDust ? new THREE.SpriteMaterial({map:this.dustTexture,color:col,transparent:true,opacity:.60,depthWrite:false}) : new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: isDust ? 0.75 : 1.0,
        blending: isDust ? THREE.NormalBlending : THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = isDust ? new THREE.Sprite(mat) : new THREE.Mesh(geo, mat);
      m.position.copy(worldPos);
      const speed = (opts.speed || 5.4) * (0.55 + Math.random() * 0.9);
      const ang = Math.random() * Math.PI * 2;
      const vx = Math.cos(ang) * speed * (opts.dirX ? 0.5 : 1) + (opts.dirX || 0) * speed * 0.95;
      const vy = isDust ? (0.4 + Math.random() * 1.4) : ((Math.random() - 0.35) * speed * 1.1);
      const vz = Math.sin(ang) * speed * 0.55;
      const sc = opts.scale || 1.0;
      if (isDust) {
        m.scale.set(.31*sc,.24*sc,1);
      } else {
        m.scale.set(0.65 * sc, 0.65 * sc, (0.7 + Math.random() * 0.95) * sc);
        m.lookAt(worldPos.x + vx, worldPos.y + vy, worldPos.z + vz);
      }
      this.fxGroup.add(m);
      this.particles.push({
        mesh: m, vx, vy, vz,
        life: opts.life || (isDust ? 0.38 : 0.24),
        maxLife: opts.life || (isDust ? 0.38 : 0.24),
        gravity: isDust ? 1.35 : 11.0,
        isDust,dustScale:sc,
        isStreak: !isDust,
      });
    }
  }

  // Crisp white-hot core impact flash + razor-sharp radial starburst streaks (ZERO flat translucent yellow disc!)
  _spawnShockwave(worldPos, colorHex, maxScale = 2.0, dirX = 0) {
    // 1. White-hot diamond core flash
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const core = new THREE.Mesh(this.coreFlashGeo, coreMat);
    core.position.copy(worldPos);
    core.position.z += 0.22;
    core.scale.setScalar(0.55 * Math.min(maxScale, 2.2));
    this.fxGroup.add(core);
    this.particles.push({
      mesh: core, vx: 0, vy: 0, vz: 0,
      life: 0.11, maxLife: 0.11, gravity: 0,
      isFlashCore: true, maxScale: Math.min(maxScale, 2.2),
    });

    // 2. High-contrast radial starburst spark needles
    const rayCount = maxScale > 2.2 ? 14 : 10;
    const baseCol = new THREE.Color(colorHex);
    const whiteHot = new THREE.Color(0xfff6dd);
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const spd = (4.8 + Math.random() * 4.5) * Math.min(maxScale * 0.65, 1.5);
      const vx = Math.cos(a) * spd + dirX * 2.8;
      const vy = Math.sin(a) * spd;
      const vz = (Math.random() - 0.5) * 2.2;
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? whiteHot : baseCol,
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ray = new THREE.Mesh(this.streakGeo, mat);
      ray.position.copy(worldPos);
      ray.position.z += 0.18;
      ray.scale.set(0.75, 0.75, 0.9 + Math.random() * 1.1);
      ray.lookAt(ray.position.x + vx, ray.position.y + vy, ray.position.z + vz);
      this.fxGroup.add(ray);
      this.particles.push({
        mesh: ray, vx, vy, vz,
        life: 0.17, maxLife: 0.17, gravity: 4.5,
        isStreak: true,
      });
    }
  }

  _clearWebTether() {
    if (!this.webTether) return;
    for (const mesh of this.webTether.meshes) {
      this.fxGroup.remove(mesh);
      mesh.geometry.dispose(); mesh.material.dispose();
    }
    this.webTether = null;
  }

  _updateWebTether() {
    const attacker = [this.p1,this.p2].find(f => f?.actionState === "attack" && (f.moveKey === "SILK_ZIP" || f.moveKey === "WS_ZIP") && f.moveTimer >= .08 && f.moveTimer <= .39);
    if (!attacker) { this._clearWebTether(); return; }
    const opponent = attacker === this.p1 ? this.p2 : this.p1;
    if (!this.webTether || this.webTether.attacker !== attacker) {
      this._clearWebTether();
      const meshes = [ [.018,0xffffff,.95], [.052,0x86eaff,.30], [.095,0x27cfff,.12] ].map(([r,color,opacity]) => {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,8),new THREE.MeshBasicMaterial({
          color, opacity, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false,
        }));
        mesh.renderOrder = 5;
        this.fxGroup.add(mesh); return mesh;
      });
      this.webTether = {attacker,meshes};
    }
    const hand = this._getBoneWorldPos(attacker,"R_Hand",new THREE.Vector3());
    const target = this._getBoneWorldPos(opponent,"Chest",new THREE.Vector3());
    const dir = target.clone().sub(hand);
    const length = Math.max(.01,dir.length());
    dir.normalize();
    for (const mesh of this.webTether.meshes) {
      mesh.position.copy(hand).lerp(target,.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
      mesh.scale.y = length;
    }
  }

  _clearParticles() {
    for (const p of this.particles){this.fxGroup.remove(p.mesh);p.mesh.material?.dispose();}
    this.particles = [];
    this.v3Projectiles=[];
    this.v3Events=[];
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.fxGroup.remove(p.mesh);p.mesh.material?.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      const ratio = p.life / p.maxLife;
      if(p.isTrail){p.mesh.material.opacity=ratio*p.opacity;continue;}
      if(p.isDust){
        p.vy-=p.gravity*dt;p.mesh.position.x+=p.vx*dt;p.mesh.position.y=Math.max(.06,p.mesh.position.y+p.vy*dt);p.mesh.position.z+=p.vz*dt;
        const growth=1+(1-ratio)*1.6;p.mesh.scale.set(.31*p.dustScale*growth,.24*p.dustScale*growth,1);p.mesh.material.opacity=.62*ratio*ratio;continue;
      }
      if (p.isRing) {
        const s = 0.5 + (1 - ratio) * p.maxScale;
        p.mesh.scale.setScalar(s);
        p.mesh.material.opacity = ratio * 0.85;
      } else {
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y = Math.max(0.03, p.mesh.position.y + p.vy * dt);
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += 8 * dt;
        p.mesh.rotation.y += 6 * dt;
        p.mesh.scale.setScalar(Math.max(0.08, ratio));
      }
    }
  }

  // ================= MAIN LOOP =================
  _loop(now) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    if(this._fpsLast&&now>this._fpsLast){(this._frameTimes??=[]).push(now-this._fpsLast);if(this._frameTimes.length>180)this._frameTimes.shift();}this._fpsLast=now;
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    if (this.paused) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // 1. Hitstop Manager: freeze both fighters' AnimationMixers for 65-115ms on clean hits!
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - rawDt);
      this.p1.mixer.timeScale = 0;
      this.p2.mixer.timeScale = 0;
      this._updateParticles(rawDt * 0.35);
      this._updateDamageBars(rawDt);
      this._emitHud();
      this._updateWebTether();
      this._updateCamera(rawDt);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // 2. Real-time Slow-Motion (unscaled wall clock)
    let timeScale = 1.0;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer = Math.max(0, this.slowMoTimer - rawDt);
      timeScale = this.slowMoScale;
      if (this.slowMoTimer <= 0) this.slowMoScale = 1.0;
    }
    const dt = rawDt * timeScale;
    this.p1.mixer.timeScale = 1;
    this.p2.mixer.timeScale = 1;

    // 3. Phase management
    if (this.phase === "intro") {
      this.phaseTimer -= rawDt;
      if (this.phaseTimer <= 0) this.phase = "fight";
    } else if (this.phase === "fight") {
      if (!this.trainingMode) {
        this.timerAcc += dt;
        if (this.timerAcc >= 1.0) {
          this.timerAcc -= 1.0;
          this.timer = Math.max(0, this.timer - 1);
          if (this.timer <= 0) this._triggerRoundEnd(this.p1.hp >= this.p2.hp ? 1 : 2);
        }
      }
      if (this.phase === "fight") {
        this._facePair();
        this._handlePlayerInput(this.p1, this.p2, dt);
        this._handleAIInput(this.p2, this.p1, dt);
      }
    } else if (this.phase === "ko_slowmo") {
      this.phaseTimer -= rawDt;
      if (this.phaseTimer <= 0) this._enterVictoryPose();
    } else if (this.phase === "victory") {
      this.phaseTimer -= rawDt;
      if (this.phaseTimer <= 0) this._finishRoundOrMatch();
    }

    // 4. Physics & skeletal animation update
    this._updateFighter(this.p1, this.p2, dt);
    this._updateFighter(this.p2, this.p1, dt);
    this._resolvePushbox(this.p1, this.p2);
    this._facePair();
    batchModule(this.p1)?.restore?.(this.p1);batchModule(this.p2)?.restore?.(this.p2);
    this._stepMixer(this.p1,dt);
    this._stepMixer(this.p2,dt);
    this._syncFighterTransform(this.p1);
    this._syncFighterTransform(this.p2);
    plantFeet(this.p1,dt);plantFeet(this.p2,dt);
    this._updateDoomzillaStomp(this.p1,dt);this._updateDoomzillaStomp(this.p2,dt);
    for(const f of [this.p1,this.p2]){updateV3Visual(f,dt);this._updateV3BuffFx(f,dt);batchModule(f)?.update?.(f,f===this.p1?this.p2:this.p1,dt,this,MOVE_SPECS[f.moveKey]);protectBatch2SpecialGuard(f);updateCombatVFX7(f,f===this.p1?this.p2:this.p1,dt,this,MOVE_SPECS[f.moveKey]);}
    if(this.phase==="fight") this._updateV3Projectiles(dt);
    this._swingTrail(this.p1,dt);this._swingTrail(this.p2,dt);
    this._updateWebTether();

    // Test the actual current skeletal pose and current world transforms.
    if (this.phase === "fight") this._checkBoneHitbox(this.p1, this.p2);
    if (this.phase === "fight") this._checkBoneHitbox(this.p2, this.p1);

    // Decay impact light & update embers
    if (this.impactLightDecay > 0) {
      this.impactLightDecay = Math.max(0, this.impactLightDecay - rawDt * 6.0);
      this.impactLight.intensity = this.impactLightDecay * 5.5;
    }
    this._updateSuperLighting();
    this._updateParticles(dt);
    this._updateEmbers(rawDt);
    this._updateCamera(rawDt);

    // Smooth HP drain bar
    for (const f of [this.p1, this.p2]) {
      if (f.comboTimer > 0) {
        f.comboTimer -= dt;
        if (f.comboTimer <= 0) f.combo = 0;
      }
      f.trainingHealDelay = Math.max(0,(f.trainingHealDelay || 0) - rawDt);
      if (this.trainingMode && !f.trainingHealDelay && f.hp < f.maxHp && f.actionState === "idle") {
        f.hp = Math.min(f.maxHp, f.hp + rawDt * 35);
      }
    }

    this._updateDamageBars(rawDt);
    this._emitHud();
    this.renderer.render(this.scene, this.camera);
  }

  _updateDamageBars(dt) {
    for (const f of [this.p1,this.p2]) {
      if (!f) continue;
      f.damageDelay = Math.max(0,(f.damageDelay || 0)-dt);
      if (f.displayHp <= f.hp) f.displayHp = f.hp;
      else if (!f.damageDelay) f.displayHp = Math.max(f.hp, f.displayHp - f.maxHp * dt * .9);
    }
  }

  _damage(f, amount, min = 0) {
    f.displayHp = Math.max(f.displayHp,f.hp);
    const before = f.hp;
    f.hp = Math.max(min, f.hp - amount);
    if(f.side === 1 && f.hp < before) this.rewardRoundDamaged = true;
    f.damageDelay = .16;
    f.trainingHealDelay = 3.0; f.lastDamageTime=0;
    this._emitHud();
  }

  _canAct(f) {
    return f.actionState === "idle" || f.actionState === "walk_fwd" ||
           f.actionState === "walk_back" || f.actionState === "crouch" ||
           f.actionState === "block" || f.actionState === "jump";
  }

  _normalFamily(f,cmd){
    return BASIC_FAMILY[cmd]||null;
  }
  _recordBasicStart(f,key,cmd=key){
    const family=BASIC_FAMILY[cmd]||BASIC_FAMILY[key];f.moveInputFamily=family||null;
    if(!family){f.basicFamily=null;f.basicRepeat=0;f.basicRepeatTime=0;return;}
    f.basicVaried=Boolean(f.basicFamily&&f.basicFamily!==family&&f.basicRepeatTime>0);
    f.basicRepeat=f.basicFamily===family&&f.basicRepeatTime>0?(f.basicRepeat||0)+1:1;
    f.basicFamily=family;f.basicRepeatTime=2;
  }
  _resetSignatureHistory(f){
    f.signatureLast=null;f.signatureRepeat=0;f.signatureRepeatTime=0;
  }
  _finishSignatureCommand(f){
    const active=f.signatureActive;if(!active)return;
    f.cooldowns[active.key]=Math.max(f.cooldowns[active.key]||0,active.finishMin);
    f.signatureActive=null;
    // Measure inactivity from the end or interruption of a whole command,
    // never from its internal authored combo phase.
    f.signatureRepeatTime=active.historyTime||8;
  }
  _startSignatureCommand(f,cmd,key,base,combo=false){
    this._finishSignatureCommand(f);
    const repeat=f.signatureLast===cmd&&f.signatureRepeatTime>0?(f.signatureRepeat||0)+1:1;
    const historyTime=combo?15:8;f.signatureLast=cmd;f.signatureRepeat=repeat;f.signatureRepeatTime=historyTime;
    // The first execution and signature animations/damage are untouched.
    // Repeat casts become less efficient than alternating different powers.
    const multiplier=repeat===1?1:repeat===2?1.6:2.0;
    const cooldown=combo?(repeat===1?base:repeat===2?9:12):base*multiplier;
    const finishMin=combo?(repeat===1?.8:repeat===2?5.0:7.0):repeat===1?0:base*(repeat===2?.65:.90);
    f.cooldowns[key]=cooldown;
    f.signatureActive={key,finishMin,historyTime};
  }
  _canNormalCancel(f,cmd){
    if(f.actionState!=="attack"||f.authoredChain||!f.moveConfirmed||f.comboPlan?.length)return false;
    const old=f.moveInputFamily||BASIC_FAMILY[f.moveKey],next=this._normalFamily(f,cmd);
    if(!old||old===next||(!next&&!/^POWER[1-4]$/.test(cmd)))return false;
    const spec=MOVE_SPECS[f.moveKey];return f.moveTimer>=Math.max((spec?.activeEnd||.14)+.025,(spec?.duration||.3)*.80);
  }
  _startAttack(f, cmd) {
    if(!this._canAct(f)&&!this._canNormalCancel(f,cmd))return false;
    if(f.signatureActive&&f.actionState!=="attack")this._finishSignatureCommand(f);
    const kit=KITS[f.def.id];
    if(kit){
      if(/^POWER[1-4]$/.test(cmd)){
        const idx=+cmd.slice(-1)-1;const [key,label,icon,cd]=kit.powers[idx];
        if((f.cooldowns[key]||0)>0)return false;
        if(!f.grounded&&!MOVE_SPECS[key]?.airFollow&&!(["jetflight","stormflight"].includes(f.buff)&&f.buffTimer>0))return false;
        if(batchModule(f))f.comboPlan=[];
        if(key==="IW_SPIN"||key==="WS_QUAD"||key==="PY_RISE"||key==="WS_SWING"||key==="IW_LUNGE"||key==="VW_WAVE"||key==="VW_TRAP"||key==="PY_JET"||key==="WS_ZIP"||key==="WS_NET")f.comboPlan=[];
        this._startSignatureCommand(f,cmd,key,cd);this._recordBasicStart(f,key);f.comboCommand=null;
        sound.playV3Voice?.(f.def.id,"power"+(idx+1));
        return this._beginV3Move(f,key);
      }
      if(cmd==="COMBO1"||cmd==="COMBO2"||cmd==="SPECIAL"){
        const isSuper=cmd==="SPECIAL";const which=cmd==="COMBO2"?1:0;
        if(!f.grounded&&!(["jetflight","stormflight"].includes(f.buff)&&f.buffTimer>0))return false;
        if(isSuper&&f.meter<100&&!this.trainingMode)return false;
        if(!isSuper&&(f.cooldowns[cmd]||0)>0)return false;
        if(isSuper){this._resetSignatureHistory(f);f.meter=Math.max(0,f.meter-100);sound.playV3Voice?.(f.def.id,"super");sound.playSuperCutIn?.();this.camZoomBoost=1.15;cinema(this,f,.52);this.slowMoTimer=.16;this.slowMoScale=.48;}
        else {this._startSignatureCommand(f,cmd,cmd,2.25,true);}
        const [label,plan]=isSuper?kit.super:kit.combos[which];f.comboPlan=plan.slice(1);f.superSequence=isSuper;
        this._recordBasicStart(f,cmd);f.comboCommand=isSuper?null:cmd;
        this._showBanner(label,f.def.name,kit.color,isSuper?700:410);document.getElementById("arena-banner")?.classList.add("v3-combo-banner");
        return this._beginV3Move(f,plan[0],true);
      }
      // Raw signature keys also route through the exact same public cooldown.
      const powerIndex=kit.powers.findIndex(([key])=>key===cmd);
      if(powerIndex>=0)return this._startAttack(f,"POWER"+(powerIndex+1));
      if(MOVE_SPECS[cmd]?.power)return false;
      // An attack after invisibility reveals the character.
      if(f.buff==="cloak"){f.buff=null;f.buffTimer=0;}
    }
    let key = cmd;
    if(cmd==="DODGE"&&f.grounded&&f.actions.dodge){f.actionState="dodge";f.dashTimer=.25;f.vx=-f.facing*4.7;f.blocking=false;f.crouching=false;this._playAnim(f,"dodge",.04,true);sound.playDash?.();return true;}
    if (!f.grounded) {
      if(cmd==="DODGE"||cmd==="SPECIAL")return false;
      key = f.rig.groundRest ? (["LP","HP","HOOK"].includes(cmd)?"AIR_PUNCH":["LK","FRONT_KICK"].includes(cmd)?"AIR_KNEE":"AIR_KICK") : "AIR_KICK";
    } else if(f.grounded && f.actions.hook && cmd==="HOOK"){key="HOOK";
    } else if(f.grounded && f.actions.front_kick && cmd==="FRONT_KICK"){key="FRONT_KICK";
    } else if(f.crouching && f.actions.crouch_punch && cmd==="LP"){key="CROUCH_PUNCH";
    } else if(f.crouching && f.actions.crouch_kick && cmd==="LK"){key="CROUCH_KICK";
    } else if (cmd === "HP" && f.crouching) {
      key = "UPPERCUT";
    } else if (cmd === "SPECIAL") {
      if (f.meter < 100 && !this.trainingMode) return false;
      f.meter = Math.max(0, f.meter - 100);
      key = f.def.id === "web_slinger" ? "SILK_ZIP" : "SPECIAL";
      sound.playSuperCutIn?.();
      this._showBanner(f.def.skill1?.name || f.def.ult?.name || "SUPER ART!", f.def.name, f.def.accent || "#00e5ff", 900);
      this.camZoomBoost = 1.45;
      this.slowMoTimer = 0.28;
      this.slowMoScale = 0.35;
    }

    const spec = MOVE_SPECS[key];
    if (!spec) return false;
    this._facePair();
    f.blocking = false;
    f.actionState = "attack";
    f.moveKey = key;
    f.moveTimer = 0;
    f.moveHitDone = false; f.authoredChain=false;f.moveBlocked=false;f.comboCommand=null;
    this._recordBasicStart(f,key,cmd);this._resetSignatureHistory(f);
    if (f.grounded) f.vx = f.facing*(key==="LP"?.5:key==="HP"?(f.def.id==="hex_sovereign"?1.75:.85):0);
    f.trailFrom=null;f.lungeLaunched=false;f.moveConfirmed=false;f.multiHits=0;f.nextMultiAt=0;f.powerFired=false;f.lastStrike=null;f.contactAt=-1;
    this._playAnim(f,key==="SPECIAL"&&f.def.id==="ironwolf"&&f.actions.feral_lunge?"feral_lunge":spec.anim,this._strikeBlend(spec),true);
    const a=f.actions[f.currentAnim];if(a)a.setEffectiveTimeScale(a.getClip().duration/spec.duration);

    if (["HK","LK","AIR_KICK","AIR_KNEE","FRONT_KICK","CROUCH_KICK"].includes(key)) sound.playKickWhoosh?.(key === "HK");
    else if (key === "SPECIAL" || key === "SILK_ZIP") sound.playSpecial?.(f.def.vfxStyle || "energy");
    else sound.playPunchWhoosh?.(key === "HP" || key === "UPPERCUT");
    return true;
  }

  _handlePlayerInput(f, opp, dt) {
    if (this.queuedAttackTimer > 0) {
      this.queuedAttackTimer = Math.max(0, this.queuedAttackTimer - dt);
      if (this.queuedAttackTimer <= 0) this.queuedAttack = null;
    }
    if (!this._canAct(f)) {
      if(f.actionState==="blockstun")f.blocking=this.blockHeld&&f.grounded;
      if(this.queuedAttack&&this._canNormalCancel(f,this.queuedAttack)){
        const cmd=this.queuedAttack;this.queuedAttack=null;this.queuedAttackTimer=0;
        if(this._startAttack(f,cmd))return;
      }
      this.queuedDash = 0;
      return;
    }

    // Attack takes top priority
    if (this.queuedAttack) {
      const cmd = this.queuedAttack;
      this.queuedAttack = null;this.queuedAttackTimer=0;
      if (this._startAttack(f, cmd)) return;
    }

    // Dash
    if (this.queuedDash && f.grounded) {
      const d = this.queuedDash;
      this.queuedDash = 0;
      f.actionState = "dash";
      f.dashTimer = 0.24;
      f.vx = d * f.wp.dashSpeed;
      this._playAnim(f, "dash", 0.05, true);
      sound.playDash?.();
      const footPos = this._getBoneWorldPos(f, "R_Foot", this._vA);
      this._spawnParticles(footPos, 6, "#8a7f78", { dust: true, speed: 2.2, life: 0.28 });
      return;
    }

    // Block
    f.blocking = this.blockHeld && f.grounded;
    if (f.blocking) {
      f.vx = 0;
      f.crouching = this.joyY > .55;
      f.actionState = "block";
      this._playAnim(f, f.crouching && f.actions.low_block ? "low_block" : "block", 0.06);
      return;
    }

    // Jump (neutral, forward arc, or backward evasive arc)
    if (this.joyY < -0.55 && f.grounded && !f.jumpLatch && f.actions.jump_load) {
      f.jumpLatch=true; f.actionState="jump_load";f.stunTimer=JUMP_LOAD;f.vx=0;f.jumpDirection=Math.abs(this.joyX)>.25?Math.sign(this.joyX):0;
      this._playAnim(f,"jump_load",.025,true);f.actions.jump_load.setEffectiveTimeScale(f.actions.jump_load.getClip().duration/JUMP_LOAD);return;
    }
    if(this.joyY>=-.55) f.jumpLatch=false;
    if (this.joyY < -0.55 && f.grounded && !f.actions.jump_load) {
      f.grounded = false;
      f.crouching = false;
      f.vy = f.wp.jumpVel;
      let jumpAnim = "jump";
      if (Math.abs(this.joyX) > 0.25) {
        const dir = Math.sign(this.joyX);
        const isFwd = dir === f.facing;
        f.vx = dir * f.wp.walkSpeed * (isFwd ? 1.22 : 1.05);
        jumpAnim = isFwd ? "jump_fwd" : "jump_back";
      } else {
        f.vx = 0;
      }
      f.actionState = "jump";
      this._playAnim(f, jumpAnim, 0.05, true);
      sound.playJump?.(false);
      const footPos = this._getBoneWorldPos(f, "L_Foot", this._vA);
      this._spawnParticles(footPos, 6, "#9e938a", { dust: true, speed: 2.0, life: 0.28 });
      return;
    }

    if (!f.grounded) {if(f.buffTimer>0&&["jetflight","stormflight"].includes(f.buff)){f.vx=this.joyX*f.wp.walkSpeed*1.25;f.flightTarget=THREE.MathUtils.clamp((f.flightTarget||1.25)-this.joyY*dt*2.2,.65,2.55);f.actionState="jump";this._playAnim(f,"jump",.08);}return;}

    // Crouch
    if (this.joyY > 0.55) {
      f.crouching = true;
      f.vx = 0;
      f.actionState = "crouch";
      this._playAnim(f, "crouch", 0.07);
      return;
    }
    f.crouching = false;

    // Walk forward / backward — ZERO ice-skating (immediate stop on neutral!)
    if (Math.abs(this.joyX) > 0.22) {
      const dir = Math.sign(this.joyX);
      f.vx = dir * f.wp.walkSpeed;
      const movingFwd = dir === f.facing;
      f.actionState = movingFwd ? "walk_fwd" : "walk_back";
      this._playAnim(f, f.actionState, 0.08);
      f.stepDustTimer -= dt;
      if (f.stepDustTimer <= 0 && f.def.id!=="lord_doom") {
        f.stepDustTimer = 0.28;
        const footPos = this._getBoneWorldPos(f, "L_Foot", this._vA);
        this._spawnParticles(footPos, 3, "#7a7068", { dust: true, speed: 1.1, scale: 0.65, life: 0.22 });
      }
    } else {
      f.vx = 0; // ZERO SLIDE
      f.actionState = "idle";
      this._playAnim(f, "idle", 0.09);
    }
  }

  _handleAIInput(f, opp, dt) {
    if (this.trainingMode && this.trainingDummy !== "fight") {
      if (this.trainingDummy === "block" && this._canAct(f)) {
        f.blocking = true; f.vx = 0; f.actionState = "block";
        this._playAnim(f, "block", 0.07);
      } else if (this.trainingDummy === "crouch" && this._canAct(f)) {
        f.blocking = false; f.crouching = true; f.vx = 0; f.actionState = "crouch";
        this._playAnim(f, "crouch", 0.07);
      } else if (this._canAct(f)) {
        f.blocking = false; f.crouching = false; f.vx = 0; f.actionState = "idle";
        this._playAnim(f, "idle", 0.09);
      }
      return;
    }

    const difficulty=this.difficulty;
    const cfg=difficulty==="hard"?{min:.25,max:.52,guard:.43,adapt:.91,power:.66,combo:.20,super:.80,walk:1.02,react:.09,idleGuard:.20,recover:.20}:
      difficulty==="easy"?{min:1.72,max:2.24,guard:.10,adapt:.34,power:.22,combo:.035,super:.36,walk:.70,react:.24,idleGuard:.035,recover:1.08}:
      {min:1.35,max:1.72,guard:.22,adapt:.75,power:.34,combo:.05,super:.58,walk:.94,react:.135,idleGuard:.11,recover:.82};
    const dist=Math.abs(opp.x-f.x),kit=KITS[f.def.id],canAct=this._canAct(f);
    const graceFrame=f.aiGrace>0;f.aiGrace=Math.max(0,(f.aiGrace||0)-dt);
    f.aiClock=(f.aiClock||0)+dt;f.aiHistory=(f.aiHistory||[]).filter(a=>f.aiClock-a.at<=3);
    f.aiActivity=(f.aiActivity||[]).filter(a=>f.aiClock-a.at<=3);
    f.aiCooldown=Math.max(0,(f.aiCooldown||0)-dt);
    f.aiGuardTimer=Math.max(0,(f.aiGuardTimer||0)-dt);
    // Committed adaptive retaliation lasts through guard, dodge and hit recovery.
    if(canAct&&f.aiGuardTimer<=0)f.aiPunish=Math.max(0,(f.aiPunish||0)-dt);
    // Observe only the public motion already playing, never queued player input.
    const observed=opp.actionState==="attack"?opp.moveKey:null;
    // Authored combo/super displays are one deliberate action, not separate spam.
    if(!observed)f.aiObservedChain=false;
    const starting=observed&&(observed!==f.aiObservedAttack||opp.moveTimer+.03<(f.aiObservedTime||0));
    const isChain=!!(opp.superSequence||opp.comboPlan?.length);
    let repeatedCommand=false;
    if(starting&&!f.aiObservedChain){
      f.aiActivity.push({key:(isChain?"chain:":"")+observed,at:f.aiClock});
      // comboCommand / signatureActive identify the move already started and
      // displayed, not any future queued phase. Only independent starts count.
      const signedKey=opp.comboCommand||opp.signatureActive?.key||(opp.superSequence?"SUPER":null);
      const independent=signedKey?"signature:"+signedKey:observed;
      const same=independent===f.aiIndependentKey&&f.aiClock-(f.aiIndependentAt||0)<=11;
      f.aiIndependentRepeat=same?(f.aiIndependentRepeat||1)+1:1;
      f.aiIndependentKey=independent;f.aiIndependentAt=f.aiClock;
      repeatedCommand=!!signedKey&&f.aiIndependentRepeat>=2;
      if(!same)f.aiSignaturePressureUntil=0;
      if(repeatedCommand){
        f.aiSignaturePressureUntil=f.aiClock+6;
        const spec=MOVE_SPECS[observed],inReach=dist<Math.max(3.4,(spec?.range||0)+.40);
        const rate=difficulty==="easy"?.36:difficulty==="hard"?.91:.80;
        if(inReach&&!f.aiPunish&&!f.aiCounterPending&&!f.aiReaction&&Math.random()<rate){
          f.aiReaction={delay:cfg.react+Math.random()*.045,expires:f.aiClock+1.5,key:String(signedKey),adaptive:true,kind:Math.random()<.18?"dodge":"guard"};
          this.v3Events.push("ai:adapt:signature:"+signedKey);if(this.v3Events.length>100)this.v3Events.shift();
        }
      }else if(isChain&&canAct&&f.grounded&&!f.aiPunish&&!f.aiCounterPending&&!f.aiReaction){
        // One ordinary reaction to the visible start of an authored chain.
        // Its internal phases never earn separate defense or spam rolls.
        const spec=MOVE_SPECS[observed],rate=difficulty==="normal"?.24:cfg.guard;
        if(spec&&!spec.buff&&dist<Math.max(2.4,(spec.range||0)+.25)&&Math.random()<rate){
          f.aiReaction={delay:cfg.react+Math.random()*.045,expires:f.aiClock+.68,key:observed,adaptive:false,kind:"guard"};
          this.v3Events.push("ai:chain_guard:"+observed);
        }
      }
    }
    if(observed&&isChain)f.aiObservedChain=true;
    const repeatedPressure=f.aiSignaturePressureUntil>f.aiClock;
    if(observed&&f.aiObservedChain)f.aiLastChainAt=f.aiClock;
    const recentChain=f.aiClock-(f.aiLastChainAt??-999)<3;
    const engaged=difficulty==="normal"&&(new Set(f.aiActivity.map(a=>a.key)).size>=2||repeatedPressure||recentChain);
    if(engaged){
      // An actively fighting opponent deserves a livelier reply, independent of
      // their health or hidden inputs. Idle-player pressure stays unchanged.
      Object.assign(cfg,{min:.25,max:.42,recover:.23,power:.52,combo:.20,super:.68});
      f.aiCooldown=Math.min(cfg.max,f.aiCooldown);
    }
    if(observed&&!f.aiObservedChain&&!repeatedCommand&&(observed!==f.aiObservedAttack||opp.moveTimer+.03<(f.aiObservedTime||0))){
      const spec=MOVE_SPECS[observed];
      if(spec&&!spec.buff){
        f.aiHistory.push({key:observed,at:f.aiClock});
        const repeats=f.aiHistory.filter(a=>a.key===observed).length;
        const adaptive=repeats>=3, inReach=dist < Math.max(2.4,(spec.range||0)+.25);
        if(inReach&&f.grounded&&!f.aiPunish&&!f.aiCounterPending&&!f.aiReaction&&(adaptive||canAct)&&Math.random()<(adaptive?cfg.adapt:cfg.guard)){
          // Response has human-like reaction latency. Fast strikes can beat it.
          const roll=Math.random();
          f.aiReaction={delay:cfg.react+Math.random()*.045,expires:f.aiClock+.68,key:observed,adaptive,kind:adaptive&&roll<.24?"dodge":"guard"};
          if(adaptive){this.v3Events.push("ai:adapt:"+observed);if(this.v3Events.length>100)this.v3Events.shift();}
        }
      }
    }
    f.aiObservedAttack=observed;f.aiObservedTime=opp.moveTimer;
    if(f.aiReaction){f.aiReaction.delay-=dt;if(f.aiClock>f.aiReaction.expires)f.aiReaction=null;}
    // A counter callout requires an actual confirmed impact, not an attempted attack.
    if(f.aiCounterPending&&f.moveConfirmed){f.aiCounterPending=false;this._showBanner("COUNTER!",f.def.name,"#ffce65",460);document.getElementById("arena-banner")?.classList.add("v3-combo-banner");this.v3Events.push("ai:counter:hit");}else if(f.aiCounterPending&&f.actionState!=="attack")f.aiCounterPending=false;
    if(!canAct){
      if(f.actionState==="blockstun"&&!f.aiEngageGuardSeen){
        f.aiEngageGuardSeen=true;
        if(engaged&&f.aiPunish<=0&&Math.random()<.32){f.aiPunish=.95;f.aiCooldown=0;f.aiGuardTimer=0;f.aiReaction=null;}
      }else if(f.actionState!=="blockstun")f.aiEngageGuardSeen=false;
      const recoil=["hitstun","blockstun","knockdown_air","knockdown_ground","getup","land"].includes(f.actionState);
      if(engaged&&recoil)f.aiCooldown=Math.min(repeatedPressure?.08:.08,f.aiCooldown||.08);
      else f.aiCooldown=Math.max(cfg.recover,f.aiCooldown);
      if(f.actionState==="blockstun"&&f.aiPunish>0)f.aiGuardTimer=0;
      if(f.actionState==="blockstun"&&!f.aiGuardTimer)f.blocking=false;
      return;
    }
    f.aiEngageGuardSeen=false;
    // The grace begins only after the intro actually finishes, including round 2/3.
    if(graceFrame){
      f.aiReaction=null;f.aiPunish=0;f.blocking=false;f.crouching=false;
      const opening=f.aiOpening;
      if(opening==="approach"&&dist>1.65){f.vx=f.facing*f.wp.walkSpeed*.72;f.actionState="walk_fwd";}
      else if(opening==="backoff"&&dist<5.4){f.vx=-f.facing*f.wp.walkSpeed*.52;f.actionState="walk_back";}
      else{f.vx=0;f.actionState="idle";}
      this._playAnim(f,f.actionState,.08);return;
    }
    if(f.aiReaction&&f.aiReaction.delay<=0&&f.grounded){
      const r=f.aiReaction;f.aiReaction=null;
      // React to startup or recovery visible on-screen; no perfect prediction.
      if(r.adaptive){f.aiPunish=1.25;f.aiCooldown=0;}
      if(r.kind==="dodge"&&dist<2.5&&this._startAttack(f,"DODGE")){
        f.aiCooldown=Math.max(f.aiCooldown,.20);this.v3Events.push("ai:dodge:"+r.key);return;
      }
      f.aiGuardTimer=r.adaptive?.24+Math.random()*.10:difficulty==="normal"?.31+Math.random()*.11:.20+Math.random()*.13;
      f.aiNeutralAt=f.aiClock+f.aiGuardTimer+.22;
      f.aiCooldown=Math.max(f.aiCooldown,.15);this.v3Events.push("ai:guard:"+r.key);
    }
    // Between attacks, occasionally keep guard up against a recently aggressive
    // opponent. This independent timer is not aligned to their next input/frame.
    if(f.aiGuardTimer<=0&&!f.aiReaction&&f.grounded&&dist<1.75&&f.aiPunish<=0&&
       f.aiHistory.some(a=>f.aiClock-a.at<1.40)&&f.aiClock>=(f.aiNeutralAt||0)){
      f.aiNeutralAt=f.aiClock+.55+Math.random()*.26;
      if(Math.random()<(difficulty==="hard"?.56:difficulty==="normal"?.30:.12)){
        f.aiGuardTimer=.35+Math.random()*.11;
        f.aiNeutralAt+=f.aiGuardTimer*.50;
        this.v3Events.push("ai:neutral_guard");
      }
    }
    if(f.aiGuardTimer>0&&f.grounded){
      f.aiIntent="block";f.blocking=true;f.vx=0;f.actionState="block";this._playAnim(f,"block",.07);return;
    }
    f.blocking=false;f.crouching=false;
    if(f.aiIntent==="block")f.aiIntent="approach";
    const attempt=cmd=>{
      if(!this._startAttack(f,cmd))return false;
      f.aiIntent="approach";f.aiCooldown=(cfg.min+Math.random()*(cfg.max-cfg.min))*(cmd==="SPECIAL"?1.18:1);
      if(/^(POWER|COMBO)/.test(cmd)||cmd==="SPECIAL")f.aiCooldown+=difficulty==="normal"?.12:0;
      return true;
    };
    const close=dist<1.40, mid=dist<4.9;
    if(f.aiPunish>0&&f.grounded){
      const enemySpec=MOVE_SPECS[observed],recovering=opp.actionState!=="attack"||opp.moveTimer>(enemySpec?.activeEnd||999);
      // A precommitted fast riposte can also interrupt visible startup; it cannot
      // cancel our own current move/stun or evade an active hit without defense.
      const startup=observed&&opp.moveTimer<Math.min(.10,(enemySpec?.activeStart||0)*.65);
      if((recovering||startup)&&!["knockdown_ground","getup"].includes(opp.actionState)){
        const clearRecovery=observed&&opp.moveTimer>(enemySpec?.activeEnd||999);
        let cmd=dist<1.42?(Math.random()<(startup?.92:clearRecovery?.22:.48)?"LP":"HP"):null;
        if(!cmd&&kit&&dist<4.5){
          const p=kit.powers.map(([key],i)=>({key,cmd:"POWER"+(i+1),spec:MOVE_SPECS[key]})).filter(({spec,key})=>spec&&spec.damage>0&&!spec.buff&&!(f.cooldowns[key]>0)&&
            (spec.projectile||spec.zip||spec.field&&dist<=spec.range-.15||spec.advance&&dist<=1.1+spec.advance*spec.activeEnd));
          p.sort((a,b)=>a.spec.activeStart-b.spec.activeStart);cmd=p[0]?.cmd||null;
        }
        if(cmd&&attempt(cmd)){f.aiPunish=0;f.aiCounterPending=true;this.v3Events.push("ai:counter:attempt:"+cmd);return;}
      }
      if(dist>1.12){f.vx=f.facing*f.wp.walkSpeed*cfg.walk;f.actionState="walk_fwd";this._playAnim(f,"walk_fwd",.08);}
      else{f.vx=0;f.actionState="idle";this._playAnim(f,"idle",.07);}
      return;
    }
    if(f.aiCooldown<=0){
      f.aiCooldown=cfg.min+Math.random()*(cfg.max-cfg.min);f.aiIntent="approach";
      if(close&&f.grounded&&Math.random()<cfg.idleGuard){
        f.aiGuardTimer=.25+Math.random()*.15;f.aiIntent="block";f.blocking=true;f.vx=0;f.actionState="block";this._playAnim(f,"block",.07);return;
      }
      if(opp.actionState==="knockdown_ground"||opp.actionState==="getup"){f.aiIntent="backoff";return;}
      if(kit&&f.meter>=100&&dist<2.1&&Math.random()<cfg.super&&attempt("SPECIAL"))return;
      if(kit&&close&&Math.random()<cfg.combo){
        const c=Math.random()<.5?"COMBO1":"COMBO2";if(attempt(c)||attempt(c==="COMBO1"?"COMBO2":"COMBO1"))return;
      }
      if(kit&&mid&&Math.random()<cfg.power){
        const viable=kit.powers.map(([key],i)=>({spec:MOVE_SPECS[key],cmd:"POWER"+(i+1),key})).filter(({spec,key})=>{
          if(!spec||(f.cooldowns[key]||0)>0)return false;
          if(spec.buff==="regen"&&(f.hp>f.maxHp-5||f.regenBudget<2))return false;
          if(spec.buff&&f.buffTimer>0)return false;
          if(spec.buff)return dist<2.5||["jetflight","stormflight","ignite","rage","ferocity","regen"].includes(spec.buff);
          return close||spec.projectile||spec.zip||spec.field&&dist<spec.range-.25||spec.advance&&dist<1.55+spec.advance*(spec.activeEnd-spec.activeStart*.45);
        });
        if(viable.length&&attempt(viable[Math.floor(Math.random()*viable.length)].cmd))return;
      }
      if(close){
        const r=Math.random(),cmd=r<.26?"LP":r<.54?"HP":r<.77?"HK":"LK";
        if(attempt(cmd))return;
      }
      // Short neutral beats keep the CPU readable rather than relentlessly pursuing.
      if(Math.random()<(difficulty==="easy"?.28:.07))f.aiIntent="idle";
      else if(dist<1.26&&Math.random()<.10)f.aiIntent="backoff";
      else if(!close&&dist<2.8)f.aiCooldown=Math.min(f.aiCooldown,.28);
    }
    if(f.aiIntent==="approach"&&dist>1.05){
      f.vx=f.facing*f.wp.walkSpeed*cfg.walk;f.actionState="walk_fwd";this._playAnim(f,"walk_fwd",.08);
    }else if(f.aiIntent==="backoff"&&dist<1.65){
      f.vx=-f.facing*f.wp.walkSpeed*.66;f.actionState="walk_back";this._playAnim(f,"walk_back",.08);
    }else{
      f.vx=0;f.actionState=f.grounded?"idle":"jump";this._playAnim(f,f.grounded?"idle":(f.airAnim||"jump"),.08);
    }
  }

  _updateFighter(f, opp, dt) {
    f.wakeInvulnerable=Math.max(0,(f.wakeInvulnerable||0)-dt);f.batchJuggleGrace=Math.max(0,(f.batchJuggleGrace||0)-dt);
    // The two-second fatigue reset means a voluntary pause: only count
    // actionable neutral frames, not an attack's own recovery or time the
    // fighter is forced to spend in recoil, knockdown or get-up.
    if(this.phase==="fight"&&this._canAct(f))f.basicRepeatTime=Math.max(0,(f.basicRepeatTime||0)-dt);
    if(!f.basicRepeatTime){f.basicRepeat=0;f.basicFamily=null;}
    f.basicLinkTime=Math.max(0,(f.basicLinkTime||0)-dt);if(!f.basicLinkTime)f.basicLinkCount=0;
    f.basicGuardGrace=Math.max(0,(f.basicGuardGrace||0)-dt);
    if(f.signatureActive&&f.actionState!=="attack")this._finishSignatureCommand(f);
    if(!f.signatureActive){
      f.signatureRepeatTime=Math.max(0,(f.signatureRepeatTime||0)-dt);
      if(!f.signatureRepeatTime)this._resetSignatureHistory(f);
    }
    let motionDt=dt;
    if(KITS[f.def.id]){
      for(const k of Object.keys(f.cooldowns||{}))f.cooldowns[k]=Math.max(0,f.cooldowns[k]-dt);
      f.buffTimer=Math.max(0,(f.buffTimer||0)-dt);if(!f.buffTimer)f.buff=null;
      f.lastDamageTime=(f.lastDamageTime||0)+dt;
      if(f.buff==="regen"&&f.buffTimer>0&&f.hp<f.maxHp&&f.regenBudget>0&&this.phase==="fight"){const n=Math.min(dt*10,f.regenBudget,f.maxHp-f.hp);f.hp+=n;f.regenBudget-=n;}
      if(f.def.id==="ironwolf"&&f.lastDamageTime>4&&f.hp<f.maxHp&&f.regenBudget>0&&this.phase==="fight"&&f.actionState!=="attack"){
        const heal=Math.min(dt*3,f.regenBudget,f.maxHp-f.hp);f.hp+=heal;f.regenBudget-=heal;
      }
    }
    // State timers
    if(f.actionState==="jump_load"){
      f.stunTimer-=dt;if(f.stunTimer<=0){motionDt=Math.max(0,-f.stunTimer);this._jumpLaunch(f);}
    } else if(f.actionState==="knockdown_air"){
      if(f.trapTime>0){f.trapTime=Math.max(0,f.trapTime-dt);f.vx=0;f.vy=0;return;}f.vx*=Math.pow(.20,dt);
    } else if (f.actionState === "dash"||f.actionState==="dodge") {
      f.dashTimer -= dt;
      if (f.dashTimer <= 0) {
        f.vx = 0;
        f.actionState = "idle";
        this._playAnim(f, "idle", 0.08);
      }
    } else if (f.actionState === "attack") {
      const spec = MOVE_SPECS[f.moveKey];
      const previousMoveTime = f.moveTimer;
      f.moveTimer += dt;
      if(["SK_DIVE","SK_SKYFALL","VK_CRASH","VP_CRATER","PY_DIVE"].includes(f.moveKey)){
        if(!f.lungeLaunched&&f.grounded&&f.moveTimer>.035){f.lungeLaunched=true;f.grounded=false;f.y=.06;f.vy=spec.leap||5.8;}
        if(f.moveTimer>spec.activeStart*.72&&!f.grounded){f.vx=Math.sign(opp.x-f.x)*Math.min(9,Math.max(0,(Math.abs(opp.x-f.x)-.7)*8));f.vy=Math.min(f.vy,-7.5);}
      }
      if(f.moveKey==="PY_NOVA"&&f.def.id==="pyronova"){
        if(!f.lungeLaunched&&f.moveTimer>.045){f.lungeLaunched=true;f.grounded=false;f.y=Math.max(.025,f.y);f.vy=5.6;}
        if(!f.grounded&&f.moveTimer>.15&&f.moveTimer<.47){f.vy=THREE.MathUtils.clamp((1.02-f.y)*7,-1,4)+BASE_GRAVITY*dt;}
        else if(!f.grounded&&f.moveTimer>=.47)f.vy=Math.min(f.vy,-7);
      }
      if(spec?.power){
        if(spec.zip&&f.moveTimer>.10&&f.moveTimer<.28){const gap=Math.abs(opp.x-f.x);f.x+=Math.sign(opp.x-f.x)*Math.min(12*dt,Math.max(0,gap-.82));}
        if(spec.advance&&f.moveTimer>spec.activeStart*.45&&f.moveTimer<spec.activeEnd){
          const d=opp.x-f.x;
          f.vx=Math.sign(d)*Math.min(spec.advance, Math.max(0,(Math.abs(d)-.77)*7));
          if(spec.leap&&!f.lungeLaunched&&f.grounded){f.lungeLaunched=true;f.grounded=false;f.vy=spec.leap;f.y=.025;f.airAge=0;f.airDuration=.3;}
        } else if(f.grounded&&!spec.backstep)f.vx*=Math.pow(.02,dt);
        if(spec.buff&&!f.powerFired&&f.moveTimer>=spec.activeStart){f.powerFired=true;f.moveHitDone=true;f.buff=spec.buff;f.buffTimer=spec.buffTime;if(KITS[f.def.id]){f.moveConfirmed=true;this.v3Events.push(f.def.id+":"+f.moveKey+":buff");if(["jetflight","stormflight"].includes(spec.buff)){f.grounded=false;f.y=Math.max(.06,f.y);f.vy=spec.leap||5.5;f.flightTarget=1.35;f.lungeLaunched=true;}}this._spawnShockwave(new THREE.Vector3(f.x,1.1,0),KITS[f.def.id].color,1.5);sound.playV3Impact?.(spec.fx,false);}
      }
      if(f.comboPlan?.length&&f.moveConfirmed&&(!V8_BATCH2.has(f.def.id)||!spec?.multi||f.moveHitDone||f.moveTimer>=spec.activeEnd)&&f.moveTimer>=Math.max(spec?.activeStart+.055||.13,(spec?.duration||.3)*.58)){
        const next=f.comboPlan.shift();
        if(this._beginV3Move(f,next,true))return;
        f.comboPlan=[];f.superSequence=false;
      }
      if (f.moveKey === "SILK_ZIP" && f.moveTimer >= .19 && f.moveTimer <= .42) {
        const gap = Math.abs(opp.x - f.x);
        const targetGap = .82 * (f.wp.modelScale + opp.wp.modelScale) * .5;
        const remaining = Math.max(.015,.42 - previousMoveTime);
        const step = Math.max(0,gap-targetGap)*Math.min(1,dt/remaining);
        f.x += Math.sign(opp.x-f.x)*step;
      }
      if(f.rig.groundRest&&f.def.id==="ironwolf"&&f.moveKey==="SPECIAL"&&!f.lungeLaunched&&f.moveTimer>=.19){
        f.lungeLaunched=true;const gap=Math.abs(opp.x-f.x);
        f.vx=f.facing*Math.min(4.4,Math.max(0,(gap-.88)/.22));f.vy=3.2;f.grounded=false;f.airAge=0;f.airDuration=.24;
        this._spawnParticles(new THREE.Vector3(f.x,.045,0),9,"#a88d72",{dust:true,speed:2.8,life:.32,dirX:-f.facing});sound.playJump?.(false);
      }
      // Emit bone-attached Super Art energy particles during active window
      if (spec?.isSuper && f.moveTimer >= 0.12 && f.moveTimer <= 0.50 && Math.random() < 0.7) {
        const handPos = this._getBoneWorldPos(f, "R_WeaponSocket", this._vA);
        this._spawnParticles(handPos, 3, f.def.accent || "#00e5ff", {
          speed: 4.5, dirX: f.facing, scale: 1.3, life: 0.28,
        });
      }
      // A standalone heavy punch has a genuinely punishable dead recovery on
      // block or whiff. Authored combo attacks keep their original timing.
      if(!f.authoredChain&&f.moveKey==="HP"&&f.grounded&&f.moveTimer>=spec.activeEnd)f.vx=0;
      const heavyRecovery=!f.authoredChain&&f.moveKey==="HP"?(f.moveBlocked?.16:!f.moveConfirmed?.20:.04):0;
      // Repeated normal strings become progressively easier to punish.
      // First/second attack and authored combo timing are unchanged.
      const repeatRecovery=!f.authoredChain&&BASIC_FAMILY[f.moveKey]&&(f.basicRepeat||0)>=3
        ? (["HP","HK"].includes(f.moveInputFamily)?(f.basicRepeat===3?.20:f.basicRepeat>=6?.40:.30):(f.basicRepeat===3?.09:.15)) : 0;
      if (!spec || f.moveTimer >= spec.duration+heavyRecovery+repeatRecovery+(spec.projectile&&f.comboPlan?.length&&!f.moveConfirmed ? .58 : 0)) {
        this._finishSignatureCommand(f);f.comboCommand=null;
        f.comboPlan=[];f.superSequence=false;f.moveKey=null;if(f.grounded)f.vx=0;
        f.actionState=f.grounded?"idle":"jump";
        if(!f.grounded){f.airAge=0;f.airDuration=(f.vy+Math.sqrt(f.vy*f.vy+2*BASE_GRAVITY*f.wp.gravityMult*f.y))/(BASE_GRAVITY*f.wp.gravityMult);}
        this._playAnim(f,f.grounded?"idle":(f.airAnim||"jump"),.075);if(!f.grounded)this._syncAirAction(f);
      }
    } else if (f.actionState === "hitstun" || f.actionState === "blockstun") {
      f.stunTimer -= dt;
      f.vx *= Math.pow(0.06, dt);
      if (f.stunTimer <= 0) {
        f.vx = 0;
        const holdGuard=f.actionState==="blockstun"&&f.grounded&&(f.side===1?this.blockHeld:f.blocking);
        f.actionState = holdGuard?"block":f.grounded?"idle":"jump";
        f.blocking=holdGuard;
        this._playAnim(f, holdGuard?(f.crouching&&f.actions.low_block?"low_block":"block"):f.grounded?"idle":"jump", 0.055);
      }
    } else if (f.actionState === "land") {
      f.stunTimer -= dt;
      f.vx = 0; // ZERO SLIDE ON LANDING
      if (f.stunTimer <= 0) {
        f.actionState = "idle";
        this._playAnim(f, "idle", 0.07);
      }
    } else if (f.actionState==="knockdown_ground"){
      f.vx=f.vy=f.y=0;f.grounded=true;
      const action=f.actions[f.currentAnim],duration=action?.getClip().duration||.64;
      if(!f.groundImpactDone&&(action?.time||0)>=duration-.055){
        f.groundImpactDone=true;f.groundImpactCount=(f.groundImpactCount||0)+1;f.downHold=.54;this._groundImpact(f);
      }
      if(f.groundImpactDone){f.downHold-=dt;
        if(f.downHold<=0&&f.hp>0&&this.phase==="fight"){
          f.actionState="getup";f.stunTimer=f.actions.getup.getClip().duration;f.wakeInvulnerable=f.stunTimer+WAKE_GRACE;this._playAnim(f,"getup",.045,true);
        }
      }
    } else if(f.actionState==="getup"){
      f.vx=f.vy=f.y=0;f.grounded=true;
      f.stunTimer-=dt;const a=f.actions.getup;
      if(f.stunTimer<=0&&a.time>=a.getClip().duration-.025){
        f.actionState="idle";f.plants={};f.plantGain=0;f.wakeInvulnerable=WAKE_GRACE;
        if(f.basicWakeGrace){f.basicGuardGrace=Math.max(f.basicGuardGrace||0,.50);f.basicWakeGrace=false;}
        this._playAnim(f,"idle",.09);
      }
    }

    // Sync walk animation playback rate to horizontal ground speed so boots grip without sliding
    if ((f.currentAnim === "walk_fwd" || f.currentAnim === "walk_back") && f.actions[f.currentAnim]) {
      const refSpeed = f.wp.walkSpeed * 0.92;
      const rate = THREE.MathUtils.clamp(Math.abs(f.vx) / Math.max(0.5, refSpeed), 0.75, 1.55);
      f.actions[f.currentAnim].setEffectiveTimeScale(rate);
    }

    // Horizontal & Vertical integration
    if(f.actionState==="jump"&&f.airDuration>0&&!f.lungeLaunched&&f.vy<=0)motionDt=Math.min(motionDt,Math.max(0,f.airDuration-(f.airAge||0)));
    f.x += f.vx * motionDt;
    f.x = Math.max(ARENA_MIN_X, Math.min(ARENA_MAX_X, f.x));

    if(!f.grounded||f.vy>0){
      const flying=f.buffTimer>0&&["jetflight","stormflight"].includes(f.buff)&&["idle","jump","walk_fwd","walk_back","attack"].includes(f.actionState)&&!["SK_DIVE","SK_SKYFALL","VK_CRASH"].includes(f.moveKey)&&!MOVE_SPECS[f.moveKey]?.flightDive;
      if(flying){f.grounded=false;const aim=f.flightTarget||1.35;f.vy=THREE.MathUtils.clamp((aim-f.y)*9,-4,6);f.y=Math.max(.06,f.y+f.vy*motionDt);f.jumpPhase="hover";return;}
      const oldVy=f.vy;const g=BASE_GRAVITY*f.wp.gravityMult*(f.batchJuggleGrace>0&&f.actionState==="knockdown_air"?.68:1);
      f.y+=f.vy*motionDt-.5*g*motionDt*motionDt;f.vy-=g*motionDt;f.airAge=(f.airAge||0)+motionDt;
      if(f.actionState==="jump"){
        f.jumpPhase=f.vy>1.2?"ascent":f.vy<-1.2?"descent":"apex";
        this._syncAirAction(f);
      }
      if(f.y<=0&&f.vy<=0 || (f.actionState==="jump"&&f.airDuration>0&&!f.lungeLaunched&&f.airAge>=f.airDuration-1e-6)){
        const impactVy=f.vy;
        if(f.actionState==="knockdown_air"){if(f.batchJuggleGrace>0){f.y=f.vy=0;f.vx=0;f.grounded=true;f.actionState="hitstun";f.stunTimer=Math.max(.32,f.batchJuggleGrace);f.jumpPhase="ground";this._playAnim(f,"hit_mid",.06,true);}else this._groundKnockdown(f,true);f.juggleCount=0;}
        else if(f.rig.groundRest){this._landJump(f,impactVy,f.actionState==="attack"&&(f.lungeLaunched||Boolean(KITS[f.def.id]&&MOVE_SPECS[f.moveKey]?.power)));}
        else {f.y=f.vx=f.vy=0;f.grounded=true;f.actionState="land";f.stunTimer=.20;this._playAnim(f,"land",.04,true);sound.playLand?.(false);}
      }
    }
  }
  _groundKnockdown(f,fromAir=false){
    f.y=f.vy=f.vx=0;f.wakeInvulnerable=0;f.grounded=true;f.blocking=false;f.crouching=false;f.plants={};f.airAge=0;f.airDuration=0;f.jumpPhase="ground";
    f.comboPlan=[];f.superSequence=false;f.moveKey=null;f.moveHitDone=true;f.actionState="knockdown_ground";f.knockdownTimer=1.2;f.groundImpactDone=false;f.downHold=.54;
    this._playAnim(f,fromAir&&f.actions.air_knockdown_land?"air_knockdown_land":"knockdown_ground",.055,true);
  }
  _launchKnockdown(f,dir,vy){
    f.trapTime=0;f.grounded=false;f.y=Math.max(.08,f.y);f.vy=vy;f.vx=dir*2.25;f.actionState="knockdown_air";f.blocking=false;f.crouching=false;f.moveKey=null;f.moveHitDone=true;f.plants={};f.jumpPhase="tumble";
    this._playAnim(f,"air_tumble",.05,true);
  }

  _groundImpact(f) {
    const hip = this._getBoneWorldPos(f,"Hips",new THREE.Vector3());
    hip.y=.08;
    this._spawnParticles(hip,16,"#9a8a7e",{dust:true,speed:3.6,life:.48,scale:.85});this.camShake=Math.max(this.camShake,.13);
    this._spawnShockwave(hip,"#ff7744",1.8);
    sound.playBodySlam?.();
  }

  _resolvePushbox(a, b) {
    if (a.actionState === "knockdown_ground" || a.actionState==="knockdown_air" || b.actionState==="knockdown_air" || b.actionState === "knockdown_ground" || a.actionState === "getup" || b.actionState === "getup") return;
    const minDist = 0.85 * ((a.wp.modelScale + b.wp.modelScale) * 0.5);
    const dx = b.x - a.x;
    if (Math.abs(dx) < minDist && Math.abs(a.y - b.y) < 1.2) {
      const push = (minDist - Math.abs(dx)) * 0.5;
      const dir = dx >= 0 ? 1 : -1;
      a.x = Math.max(ARENA_MIN_X, Math.min(ARENA_MAX_X, a.x - dir * push));
      b.x = Math.max(ARENA_MIN_X, Math.min(ARENA_MAX_X, b.x + dir * push));
    }
  }

  // ================= BONE-ALIGNED HITBOXES & HURTBOXES =================
  _checkBoneHitbox(att, def) {
    if (att.actionState !== "attack" || att.moveHitDone || att.hp <= 0 || def.hp <= 0) return;
    const chainedBatch=Boolean(KITS[att.def.id]&&def.batchJuggleGrace>0&&def.batchJuggleOwner===att.side&&(att.comboPlan?.length||att.superSequence||att.combo>0));
    if ((def.actionState === "knockdown_ground"&&!chainedBatch) || this._wakeProtected(def) || (def.actionState==="knockdown_air"&&(def.juggleCount||0)>=5&&!chainedBatch)) return;
    const spec = MOVE_SPECS[att.moveKey];
    if (!spec || att.moveTimer < spec.activeStart || att.moveTimer > spec.activeEnd) return;

    if(spec.buff||att.moveTimer<(att.nextMultiAt||0))return;
    if(spec.projectile){if(!att.powerFired){att.powerFired=true;this._spawnV3Projectile(att,def,spec);}return;}
    if(spec.field){
      if(Math.abs(def.x-att.x)<=spec.range&&Math.abs(def.y-att.y)<(chainedBatch?4.2:spec.finisher?3.2:2.35)){
        const target=this._getBoneWorldPos(def,"Chest",new THREE.Vector3());
        this._spawnShockwave(target,KITS[att.def.id]?.color||"#ffaa44",2.15,att.facing);
        this._applyV3Impact(att,def,spec,target);
      } else if(!att.powerFired){att.powerFired=true;this._spawnShockwave(new THREE.Vector3(att.x,1,0),KITS[att.def.id]?.color||"#ffaa44",2.15,att.facing);}
      return;
    }
    const strikePos=this._getBoneWorldPos(att,spec.bone,this._vA);
    const clawStrike=(spec.isSuper||spec.claw)&&att.rig.groundRest&&att.def.id==="ironwolf"&&att.rig.clawMorphs?.length;
    if(clawStrike){
      const hand=strikePos.clone();let far=hand.clone();
      for(const {mesh} of att.rig.clawMorphs){
        if(!/Talon_Right/.test(mesh.name))continue;
        mesh.updateWorldMatrix(true,false);mesh.skeleton?.update();
        const p=mesh.geometry.attributes.position;const v=new THREE.Vector3();
        for(let i=0;i<p.count;i+=2){
          mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
          if(Number.isFinite(v.x)&&v.distanceTo(hand)<.72&&v.x*att.facing>far.x*att.facing)far.copy(v);
        }
      }
      strikePos.lerp(far,.75);
    }
    if (spec.bone === "R_Foot" || spec.bone === "L_Foot") {
      strikePos.x += att.facing * 0.20 * att.wp.modelScale;
    }
    let hit = false;
    let impactPos = this._vC.copy(strikePos);
    const hurtBones = spec.hitZone === "low"
      ? ["Hips", "L_Shin", "R_Shin", "L_Foot", "R_Foot"]
      : ["Head", "Chest", "Hips", "L_Shin", "R_Shin"];
    if(spec.mech&&att.rig.mechBones){/* visual rig uses actual mechanical tip positions below */}
    if(spec.mech&&att.mechBones?.length){const candidates=Object.entries(att.rig.bones).filter(([n])=>n.startsWith("Mech_")&&n.endsWith("_3"));let closest=Infinity;const target=this._getBoneWorldPos(def,"Chest",new THREE.Vector3());for(const [n,b] of candidates){const tip=b.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.27,0).applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())));if(tip.distanceTo(target)<closest){closest=tip.distanceTo(target);strikePos.copy(tip);}}}
    const precise=att.rig.groundRest&&def.rig.groundRest&&(!spec.isSuper||clawStrike);
    const hurtRadius = (precise?.34:.46) * def.wp.modelScale;
    const strikeRadius = (precise?(clawStrike?.36:spec.mech?.34:spec.bone.endsWith("Foot")?.28:.25):spec.reach*.58)*att.wp.modelScale;

    for (const hb of hurtBones) {
      const hp = this._getBoneWorldPos(def, hb, this._vB);
      const dx = strikePos.x - hp.x;
      const dy = strikePos.y - hp.y;
      let distance=Math.hypot(dx,dy,precise?(strikePos.z-hp.z)*.30:0);
      if(att.lastStrike){const A=att.lastStrike,B=strikePos;const l=B.clone().sub(A);const t=THREE.MathUtils.clamp(hp.clone().sub(A).dot(l)/Math.max(.00001,l.lengthSq()),0,1);const swept=A.clone().addScaledVector(l,t);distance=Math.min(distance,Math.hypot(swept.x-hp.x,swept.y-hp.y,(swept.z-hp.z)*.30));}

      if (distance <= hurtRadius + strikeRadius) {
        hit = true;
        this.lastContactDistance=distance;
        impactPos.lerpVectors(strikePos, hp, 0.45);
        break;
      }
    }
    att.lastStrike=strikePos.clone();
    if (!hit && spec.finisher && att.superSequence && Math.abs(def.x-att.x)<1.08 && Math.abs(def.y-att.y)<.95){hit=true;impactPos.copy(this._getBoneWorldPos(def,"Chest",new THREE.Vector3()));}
    // Broad-phase contact assists the swept bone capsule only late in the active window.
    // It is intentionally restricted to close fighting range, facing, and a real vertical overlap.
    if(!hit&&!spec.projectile&&!spec.field&&att.moveTimer>=spec.activeStart+(spec.activeEnd-spec.activeStart)*.42){
      const gap=(def.x-att.x)*att.facing, dy=Math.abs(def.y-att.y);
      const limit=Math.min(spec.power?1.48:1.27, (spec.reach||.9)*.72+.46)*(att.wp.modelScale+def.wp.modelScale)*.5;
      const chainReach=chainedBatch?Math.min(2.0,limit+.38):limit;
      if(gap>=-.05&&gap<=chainReach&&dy<(chainedBatch?1.65:spec.bone?.includes("Foot")?.95:.83)){
        hit=true;impactPos.copy(this._getBoneWorldPos(def,spec.hitZone==="low"?"L_Shin":"Chest",new THREE.Vector3()));
      }
    }
    if (!hit) return;
    this._applyV3Impact(att,def,spec,impactPos.clone());
  }
  _applyV3Impact(att,def,spec,impactPos,sourceKey=att.moveKey,projectileSuper=null){
    if(def.hp<=0||this.phase!=="fight"||this._wakeProtected(def))return;
    const current=att.actionState==="attack"&&att.moveKey===sourceKey;
    // A projectile may land after its animation ends. It still damages once,
    // but must not consume a newer attack's hit window or confirm a different combo.
    if(current){
      if(att.moveTimer<(att.nextMultiAt||0))return;
      att.multiHits=(att.multiHits||0)+1;
      att.moveHitDone=!spec.multi||att.multiHits>=spec.multi;
      att.nextMultiAt=att.moveHitDone?0:att.moveTimer+.10;
      if(V8_BATCH2.has(att.def.id)&&spec.multi&&spec.finisher&&!att.moveHitDone)spec={...spec,knockdown:false,finisher:false};
    }
    // A cloak evades one real contact, barriers absorb and reflex counter reverses.
    if(def.buffTimer>0&&def.buff==="cloak"){def.buff=null;def.buffTimer=0;att.moveHitDone=true;this._spawnParticles(impactPos,14,"#79e8ff",{speed:2.8,life:.28});this.v3Events.push("cloak evasion");return;}
    if(def.buffTimer>0&&def.buff==="counter"){
      def.buff=null;def.buffTimer=0;att.moveHitDone=true;this._finishSignatureCommand(def);this._finishSignatureCommand(att);this._beginV3Move(def,"IW_CLAW",true);att.actionState="hitstun";att.moveKey=null;att.comboPlan=[];att.stunTimer=.24;this._playAnim(att,"hit_mid",.025,true);sound.playV3Impact?.("claw",true);return;
    }
    const defense=def.buffTimer>0?def.buff:null;const defenseSpec=MOVE_SPECS[def.moveKey];
    if(defenseSpec?.evade&&def.actionState==="attack"&&def.moveTimer<defenseSpec.duration*.52){att.moveHitDone=true;this.v3Events.push(def.def.id+":roll evade");this._spawnParticles(impactPos,9,"#ffffff",{speed:3,life:.24});return;}
    if(defense==="rebound"||defense==="deflect"){
      const key=defense==="rebound"?"MF_REBOUND_HIT":"VP_WAVE";this._finishSignatureCommand(def);this._finishSignatureCommand(att);def.buffTimer=0;def.buff=null;att.moveHitDone=true;att.comboPlan=[];att.superSequence=false;att.actionState="hitstun";att.stunTimer=.27;att.moveKey=null;this._playAnim(att,"hit_mid",.025,true);this._beginV3Move(def,key,true);this._spawnShockwave(impactPos,KITS[def.def.id].color,2.25);sound.playV3Impact?.(defense==="rebound"?"elastic":"guard",true);this.hitstopTimer=.045;this.lastHitstopMs=45;this.v3Events.push(def.def.id+":counter:"+key);return;
    }
    if(defense==="granite"||defenseSpec?.armor&&def.actionState==="attack"){
      const chip=Math.max(1,Math.round(spec.damage*(defense==="granite"?.10:.28)));this._damage(def,chip,1);att.moveConfirmed=true;this._spawnShockwave(impactPos,"#8bcfff",1.7);this._spawnParticles(impactPos,10,"#a9c9e5",{speed:3,life:.27});sound.playV3Impact?.("rock",true);this.lastHitstopMs=35;this.hitstopTimer=.035;this.v3Events.push(def.def.id+":armor:"+chip);return;
    }
    const protectedState=def.buffTimer>0&&["barrier","heatshield","wingshield"].includes(def.buff);
    const blocked = protectedState || def.blocking && def.grounded;

    if (blocked) {
      // Normals are fully guarded; damaging powers/supers inflict at most 10–15% chip.
      const chip=(spec.power||spec.isSuper)&&spec.damage>0?Math.max(1,Math.floor(spec.damage*.12)):0;
      const guardedDamage=protectedState?Math.floor(chip*.5):chip;
      if(guardedDamage>0)this._damage(def,guardedDamage,1);
      this.v3Events.push("block:"+def.def.id+":"+guardedDamage);
      if(this.v3Events.length>100)this.v3Events.shift();
      att.comboPlan=[];att.superSequence=false;if(current)att.moveBlocked=true;
      def.vx = att.facing * spec.knockback * 0.6;
      def.actionState = "blockstun"; def.stunTimer = !att.authoredChain&&BASIC_FAMILY[sourceKey]?(BASIC_FAMILY[sourceKey]==="HP"?.17:BASIC_FAMILY[sourceKey]==="LP"?.10:.12):.24; def.moveKey=null;
      this._playAnim(def, "block_stun", 0.025, true);
      this.hitstopTimer = 0.045;
      this.lastHitstopMs = 45;
      this.camShake = Math.max(this.camShake, 0.08);
      sound.playBlockHeavy?.();
      this.impactLight.position.set(impactPos.x,impactPos.y,impactPos.z+.45);
      const bossWard=protectedState&&def.def.id==="lord_doom";
      this.impactLight.color.set(bossWard?"#ff233d":"#27dfff"); this.impactLightDecay=.75;
      this._spawnParticles(impactPos, 12,bossWard?"#ff7685":"#88eeff", { speed: 4.6, dirX: -att.facing, life: 0.24 });
      this._spawnShockwave(impactPos,bossWard?"#ff2941":"#36dfff", 1.5);
      this._showBanner("BLOCK",guardedDamage?("CHIP "+guardedDamage):"NO DAMAGE","#72edff",420);
      this._emitHud();
      return;
    }

    // CLEAN HIT!
    const batchChain=Boolean(current&&KITS[att.def.id]&&(att.comboPlan?.length||(V8_BATCH2.has(att.def.id)&&att.superSequence&&spec.multi&&!att.moveHitDone)));
    if(KITS[att.def.id]){def.batchJuggleGrace=batchChain?1.05:0;def.batchJuggleOwner=batchChain?att.side:0;}
    const independentBasic=Boolean(current&&!att.authoredChain&&BASIC_FAMILY[sourceKey]);
    const repeat=independentBasic?Math.max(1,att.basicRepeat||1):1;
    const basicArmor=independentBasic&&(def.basicGuardGrace||0)>0;
    if(independentBasic&&!basicArmor){def.basicLinkCount=(def.basicLinkCount||0)+1;def.basicLinkTime=.95;}
    else if(!independentBasic){def.basicLinkCount=0;def.basicLinkTime=0;def.basicWakeGrace=false;}
    const breakBasic=independentBasic&&!basicArmor&&def.basicLinkCount>=4;
    const atkMult = (att.def.baseAtk || 22) / 22;
    const scaling=independentBasic?repeatValue(REPEAT_DAMAGE,repeat):Math.max(.55,1-att.combo*.095);
    const dmg = Math.max(independentBasic?1:3, Math.round(spec.damage * atkMult * scaling * (["ignite","rage","ferocity"].includes(att.buff)?1.13:1)));
    if(current){att.moveConfirmed=true;att.contactAt=att.moveTimer;}this.v3Events.push(att.def.id+":"+sourceKey+":hit");if(this.v3Events.length>100)this.v3Events.shift();
    this._damage(def,dmg);
    if(current)batchModule(att)?.impact?.(att,def,spec,impactPos,this);impactCombatVFX7(att,def,spec,impactPos,this);
    const meterFactor=independentBasic?repeatValue(REPEAT_METER,repeat)*(att.basicVaried?1.20:1):spec.power&&!att.superSequence?1.30:1;
    att.meter = Math.min(100, att.meter + Math.round(spec.meterGain*meterFactor));
    def.meter = Math.min(100, def.meter + Math.round(spec.meterGain * 0.6));
    att.combo++;
    att.comboTimer = 1.65;
    if (att.side === 1 && att.combo > this.maxComboP1) this.maxComboP1 = att.combo;

    // Hitstop Manager: freeze AnimationMixer for 65-115ms!
    const dramatic=spec.finisher||spec.isSuper||def.hp<=0;
    const heavy=spec.damage>=13||spec.knockdown||spec.launchVy>=6;
    this.hitstopTimer=V8_BATCH2.has(att.def.id)&&def.hp>0?(dramatic?.100:heavy?.083:Math.max(.035,Math.min(.055,spec.hitstop||0))):dramatic?.115:heavy?Math.max(.078,Math.min(.096,spec.hitstop||0)):Math.max(.035,Math.min(.055,spec.hitstop||0));
    impactJuice(this,att,def,spec,impactPos);
    this.lastHitstopMs = Math.round(this.hitstopTimer * 1000);

    // Dynamic impact point light + camera shake + bone-attached sparks
    this.impactLight.position.set(impactPos.x, impactPos.y, impactPos.z + 0.6);
    this.impactLight.color.set(att.def.id==="lord_doom"&&spec.power?"#ff263e":spec.isSuper ? (att.def.accent || "#00e5ff") : "#ff9933");
    this.impactLightDecay = 1.0;
    this.camShake = Math.max(this.camShake, dramatic ? 0.40 : (heavy ? 0.25 : 0.11));

    const sparkCount = spec.isSuper ? 22 : (spec.knockdown ? 14 : 9);
    const sparkColor = spec.power ? (KITS[att.def.id]?.color||"#ffcc77") : spec.isSuper ? (att.def.accent || "#00e5ff") : (att.wp.hitSfx === "boulder" ? "#ff7722" : "#ffdd44");
    this._spawnParticles(impactPos, sparkCount, sparkColor, {
      speed: spec.isSuper ? 7.2 : 5.2, dirX: att.facing, scale: spec.isSuper ? 1.35 : 1.0, life: 0.34,
    });
    this._spawnShockwave(impactPos, sparkColor, spec.isSuper ? 2.6 : 1.7, att.facing);

    // Original layered combat effects per attack family.
    sound.playV3Impact?.(spec.fx||(spec.bone?.includes("Foot")||spec.bone?.includes("Shin")?"kick":"punch"),spec.damage>=13||spec.finisher);
    if(spec.finisher&&att.superSequence){this.slowMoTimer=.36;this.slowMoScale=.35;this.camZoomBoost=Math.max(this.camZoomBoost,1.45);}
    else if(spec.launchVy>6){this.camZoomBoost=Math.max(this.camZoomBoost,.35);}
    // Basic strings have a finite defensive escape window. Damage and
    // impact feedback remain real, but a protected opponent keeps their
    // current guard/evade/attack rather than being forced into another stun.
    if(basicArmor&&def.hp>0){this._emitHud();return;}
    if(breakBasic&&def.hp>0){def.basicLinkCount=0;def.basicLinkTime=0;if(def.grounded)def.basicGuardGrace=.50;else def.basicWakeGrace=true;}
    // A repeated low sweep/launcher must not evade the basic-string escape
    // just because its knockdown lasts longer than the link timer.
    if(independentBasic&&(repeat>1||def.basicLinkCount>=2)&&(spec.knockdown||spec.launchVy>0||!def.grounded))def.basicWakeGrace=true;
    // No hit-driven ragdoll or bounce: all reactions use fixed bone lengths.
    this._finishSignatureCommand(def);
    def.moveKey = null; def.moveHitDone = true; def.blocking = false;def.comboPlan=[];def.superSequence=false;
    if (def.hp <= 0) {
      this._groundKnockdown(def);
      this._triggerRoundEnd(att.side, (projectileSuper ?? Boolean(current && att.superSequence)) || Boolean(spec.isSuper));
      return;
    }
    if(breakBasic&&def.grounded){
      def.actionState="hitstun";def.stunTimer=.09;def.vx=att.facing*6.0;
      this._playAnim(def,"hit_mid",.025,true);this.v3Events.push(def.def.id+":basic-break");
    }else if(spec.trap){
      def.trapTime=spec.trapDuration||.48;def.y=Math.max(spec.trapHeight||.50,def.y);def.vx=0;def.vy=0;def.grounded=false;def.actionState="knockdown_air";def.juggleCount=(def.juggleCount||0)+1;this._playAnim(def,"hit_mid",.028,true);
    }else if(spec.launchVy>0||!def.grounded||spec.knockdown&&!batchChain){
      if(def.rig.groundRest&&(spec.launchVy>0||!def.grounded)){
        const wasAir=!def.grounded;def.juggleCount=wasAir?(def.juggleCount||0)+1:0;
        const launch=spec.knockdown&&wasAir&&!batchChain?Math.min(-2,def.vy):Math.max(2.8,Math.min(batchChain?6.4:10.8,spec.launchVy||5.8)-(def.juggleCount||0)*(batchChain?.50:.65));
        this._launchKnockdown(def,att.facing,launch);def.vx=att.facing*(spec.knockdown?2.6:1.3);
      }else this._groundKnockdown(def);
    } else {
      def.actionState = "hitstun";
      def.stunTimer = independentBasic?(repeat>1?Math.max(.085,.14-(repeat-2)*.035):sourceKey==="HP"||sourceKey==="HK"?.20:.18):att.comboPlan?.length ? .34 :(att.moveKey === "HP" || att.moveKey === "HK") ? .30 : .22;
      def.vx = att.facing * spec.knockback*(att.comboPlan?.length ? .35 : 1);
      const hitAnim = spec.hitZone === "high" ? "hit_high" : spec.hitZone === "low" ? "hit_low" : "hit_mid";
      this._playAnim(def, hitAnim, .025, true);
    }
    this._emitHud();
  }

  _beginV3Move(f,key,chain=false){
    const spec=MOVE_SPECS[key];if(!spec)return false;
    // Use core moves directly for chained moves, allowing deliberate air follow-ups.
    if(!spec.power&&key==="SPECIAL")return false;
    if(f.buff==="cloak"&&key!=="VW_CLOAK"){f.buff=null;f.buffTimer=0;}
    this._facePair();f.blocking=false;f.crouching=false;f.actionState="attack";f.moveKey=key;f.moveTimer=0;
    f.authoredChain=chain;f.moveBlocked=false;f.moveHitDone=false;f.moveConfirmed=false;f.multiHits=0;f.nextMultiAt=0;f.powerFired=false;f.lastStrike=null;f.lungeLaunched=false;f.trailFrom=null;
    const opp=f===this.p1?this.p2:this.p1;
    if(f.grounded)f.vx=spec.backstep?-f.facing*spec.backstep:0;
    if(chain&&(!spec.field||batchModule(f)&&spec.range<3.2)&&!spec.projectile&&!spec.buff&&!spec.zip&&f.grounded){
      const gap=Math.abs(opp.x-f.x);f.vx=f.facing*Math.min(3.1,Math.max(0,(gap-.82)*5));
      if(opp.y>.25&&spec.airFollow){f.grounded=false;f.y=.025;f.vy=Math.max(4.2,Math.min(6.4,opp.vy+.8));f.lungeLaunched=true;}
    }
    if(chain&&spec.airFollow&&!f.grounded&&opp.y>.25){f.vy=Math.max(f.vy,3.0);f.lungeLaunched=true;}
    this._playAnim(f,spec.anim,this._strikeBlend(spec),true);
    const action=f.actions[f.currentAnim];if(action)action.setEffectiveTimeScale(action.getClip().duration/spec.duration);
    batchModule(f)?.start?.(f,opp,this,spec,key);
    this.v3Events.push(f.def.id+":"+key+":start");
    if(spec.power)sound.playV3Whoosh?.(spec.fx||"punch");
    else sound.playV3Whoosh?.(spec.bone?.endsWith("Foot")?"kick":"punch");
    return true;
  }
  _spawnV3Projectile(att,def,spec){
    if(isBatchProjectile(spec.projectile)){spawnBatchProjectile(this,att,def,spec);sound.playV3Whoosh?.(spec.fx);return;}
    const p=this._getBoneWorldPos(att,"R_Hand",new THREE.Vector3());
    const target=this._getBoneWorldPos(def,"Chest",new THREE.Vector3());
    const color=KITS[att.def.id]?.color||"#ff9933";
    const g=new THREE.Group();const mesh=new THREE.Mesh(new THREE.SphereGeometry(spec.projectile==="web"?.12:.18,12,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.90}));
    const halo=new THREE.Mesh(new THREE.SphereGeometry(.27,12,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.19,depthWrite:false,blending:THREE.AdditiveBlending}));g.add(halo,mesh);g.position.copy(p);this.fxGroup.add(g);
    const heading=target.clone().sub(p);heading.z=0;heading.normalize();
    this.v3Projectiles.push({att,def,spec,g,velocity:heading.multiplyScalar(spec.projectileSpeed),life:spec.range/spec.projectileSpeed+.06,key:att.moveKey,superSequence:Boolean(att.superSequence)});
    sound.playV3Whoosh?.(spec.fx);
  }
  _updateV3Projectiles(dt){
    for(let i=this.v3Projectiles.length-1;i>=0;i--){
      const q=this.v3Projectiles[i];if(q.batch){if(updateBatchProjectile(this,q,dt)){this.fxGroup.remove(q.g);q.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});this.v3Projectiles.splice(i,1);}continue;}const old=q.g.position.clone();q.g.position.addScaledVector(q.velocity,dt);q.life-=dt;
      const p=this._getBoneWorldPos(q.def,"Chest",new THREE.Vector3()),d=q.g.position.clone().sub(old);
      const t=THREE.MathUtils.clamp(p.clone().sub(old).dot(d)/Math.max(.00001,d.lengthSq()),0,1);const closest=old.clone().addScaledVector(d,t);
      const hit=q.def.hp>0&&q.def.actionState!=="knockdown_ground"&&!this._wakeProtected(q.def)&&Math.hypot(closest.x-p.x,closest.y-p.y)<.52;
      if(hit){this._applyV3Impact(q.att,q.def,q.spec,closest,q.key,q.superSequence);q.life=0;}
      if(q.life<=0){this.fxGroup.remove(q.g);q.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});this.v3Projectiles.splice(i,1);}
      else if(Math.random()<.5)this._spawnParticles(q.g.position,1,KITS[q.att.def.id]?.color||"#ffaa22",{speed:.7,life:.19,scale:.55});
    }
  }
  _clearV3Projectiles(){for(const q of this.v3Projectiles||[]){if(q.att)q.att.hammerInFlight=false;this.fxGroup.remove(q.g);q.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}this.v3Projectiles=[];}
  _updateV3BuffFx(f,dt){

    if(f.buff==="ignite"&&f.buffTimer>0){f.flameTick=(f.flameTick||0)-dt;if(f.flameTick<0){f.flameTick=.055;for(const n of ["L_Hand","R_Hand","L_Foot","R_Foot","Head"]){const p=this._getBoneWorldPos(f,n,new THREE.Vector3());this._spawnParticles(p,2,"#ff7a18",{speed:1.8,life:.24,scale:.7});}}}
  }

  _triggerRoundEnd(winnerSide, superHit=false) {
    if (this.phase !== "fight") return;
    this.phase = "ko_slowmo";
    this.phaseTimer = .48;
    this.slowMoTimer = .48;
    this.slowMoScale = .30;
    this.camZoomBoost = 1.85;
    this.hitstopTimer = .13;
    this.lastHitstopMs = 130;
    this._roundWinnerSide = winnerSide;
    if (winnerSide === 1) {
      this.p1Wins++;
      if(!this.rewardRoundDamaged) this.rewardPerfectRounds++;
    } else this.p2Wins++;
    this.rewardSuperFinish = winnerSide === 1 && Boolean(superHit);

    const winner = winnerSide === 1 ? this.p1 : this.p2;
    const loser = winnerSide === 1 ? this.p2 : this.p1;
    if (!["knockdown_ground","knockdown_air"].includes(loser.actionState)) this._groundKnockdown(loser);
    winner.vx = 0; winner.vy = 0; winner.y=0; winner.grounded=true;
    this._clearWebTether();this._clearV3Projectiles();
    sound.playAnnouncerKO?.();
    this._showBanner("K.O.!", winner.def.name + " WINS ROUND " + this.round, "#ff2a4a", 0);
    this._emitHud();
  }

  _enterVictoryPose() {
    this.phase = "victory";
    this.phaseTimer = 2.02;
    this.slowMoTimer = 0;
    this.slowMoScale = 1.0;

    const winner = this._roundWinnerSide === 1 ? this.p1 : this.p2;
    const loser = this._roundWinnerSide === 1 ? this.p2 : this.p1;
    winner.vx = 0; winner.vy = 0; winner.y = 0; winner.grounded = true;
    winner.actionState = "victory";
    this._playAnim(winner, "victory", 0.12, true);

    if(!["knockdown_ground","knockdown_air"].includes(loser.actionState))this._groundKnockdown(loser);

    // Dramatic spotlight on the winner
    this.victorySpot.position.set(winner.x, 7.2, 3.4);
    this.victorySpot.target.position.set(winner.x, 1.1, 0);
    this.victorySpot.color.set(winner.def.accent || "#ffffff");
    this.victorySpot.intensity = 6.5;

    // Keep the K.O. and round winner banner visible until the full 2.5 s transition ends.
  }

  _finishRoundOrMatch() {
    if (this.p1Wins >= 2 || this.p2Wins >= 2) {
      this.phase = "match_end";
      document.getElementById("arena-banner")?.classList.add("hidden");
      const winnerSide = this.p1Wins >= 2 ? 1 : 2;
      const elapsedSec = Math.max(1, Math.round((performance.now() - this.matchStartTime) / 1000));
      this.onMatchEnd({
        winnerSide,
        p1Wins: this.p1Wins,
        p2Wins: this.p2Wins,
        maxCombo: this.maxComboP1,
        wasBoss: this.p2.def.id === "lord_doom",
        matchTimeSec: elapsedSec,
        p1HpRatio: this.p1.hp / this.p1.maxHp,
        perfectRounds: this.rewardPerfectRounds || 0,
        superFinish: winnerSide === 1 && Boolean(this.rewardSuperFinish),
      });
    } else {
      this.round++;
      this._startRound();
    }
  }

  _updateSuperLighting() {
    let active = null;
    if (this.p1?.actionState === "attack" && ["SPECIAL","SILK_ZIP"].includes(this.p1.moveKey)) active = this.p1;
    else if (this.p2?.actionState === "attack" && ["SPECIAL","SILK_ZIP"].includes(this.p2.moveKey)) active = this.p2;

    if (active) {
      const pos = this._getBoneWorldPos(active, "R_WeaponSocket", this._vA);
      this.superLight.position.set(pos.x, pos.y + 0.25, pos.z + 1.1);
      this.superLight.color.set(active.def.accent || "#00e5ff");
      this.superLight.intensity = 7.5;
    } else {
      this.superLight.intensity *= 0.85;
    }
  }

  _updateEmbers(dt) {
    const now = performance.now() * 0.001;
    if (this.emberPoints) {
      const posAttr = this.emberPoints.geometry.getAttribute("position");
      const meta = this.emberPoints.userData.meta;
      for (let i = 0; i < meta.length; i++) {
        const m = meta[i];
        let y = posAttr.getY(i) + m.vy * dt;
        if (y > 6.5) y = 0.1;
        const x = m.baseX + Math.sin(now * 1.4 + m.phase) * m.sway;
        posAttr.setXYZ(i, x, y, posAttr.getZ(i));
      }
      posAttr.needsUpdate = true;
    }
    if (this.mistPlanes) {
      for (const m of this.mistPlanes) {
        m.userData.tex.offset.x += m.userData.speed * dt;
      }
    }
    if (this.floatingIslands) {
      for (const isl of this.floatingIslands) {
        isl.position.y = isl.userData.baseY + Math.sin(now * 0.75 + isl.userData.phase) * 0.24;
      }
    }
    if (this.backdropMesh && this.backdropMesh.userData.baseY !== undefined) {
      this.backdropMesh.position.y = this.backdropMesh.userData.baseY + Math.sin(now * 0.7) * 0.22;
    }
    if (this.horizonGlow) {
      this.horizonGlow.material.opacity = 0.18 + Math.sin(now * 1.4) * 0.07;
    }
  }

  // ================= SIDE-ON TRACKING CAMERA =================
  _updateCamera(dt) {
    if (!this.p1 || !this.p2) return;
    let midX = (this.p1.x + this.p2.x) * 0.5;
    const airY = Math.max(this.p1.y, this.p2.y);
    let midY = 1.25 + Math.max(0, airY-.08) * 0.48;
    const sep = Math.abs(this.p1.x - this.p2.x);
    const airZoomOut = airY > 0.08 ? airY * 2.35 : 0;
    let desiredZ = THREE.MathUtils.clamp(4.85 + sep * 0.52 + airZoomOut, 5.4, 10.6);

    if (this.phase === "victory") {
      const w = this._roundWinnerSide === 1 ? this.p1 : this.p2;
      midX = w.x;
      midY = 1.42;
      desiredZ = 5.25;
    } else {
      desiredZ = Math.max(4.0, desiredZ - this.camZoomBoost);
      // Short landscape viewports reserve the fixed V7.1 banner band.
      // Frame V8 aerial Supers slightly wider and lower in screen space so
      // both bodies remain visible without moving or changing the HUD.
      if(this.canvas.clientHeight<=470&&[this.p1,this.p2].some(f=>V8_BATCH2.has(f.def.id)&&f.superSequence)){
        desiredZ=Math.min(11.7,desiredZ+.78+(airY>.6?.32:0));
        midY+=.18;
      }
    }

    // Taller boss gets modest composition room without changing any normal
    // matchup or the V7.1 touch HUD. Retain cinematic super/KO framing.
    const bossExtra=Math.max(this.p1.rig.visualScale||1,this.p2.rig.visualScale||1)-1;
    if(bossExtra>0){midY+=bossExtra*.76;desiredZ=Math.min(12.1,desiredZ+bossExtra*2.2);}
    this.camZoomBoost = Math.max(0, this.camZoomBoost - dt * 1.6);
    this.camShake = Math.max(0, this.camShake - dt * 1.8);

    const shakeX = (Math.random() - 0.5) * this.camShake;
    const shakeY = (Math.random() - 0.5) * this.camShake;

    const lerp = Math.min(1, dt * 7.5);
    this.camPos.x = THREE.MathUtils.lerp(this.camPos.x, midX, lerp);
    this.camPos.y = THREE.MathUtils.lerp(this.camPos.y, midY + 0.58, lerp);
    this.camPos.z = THREE.MathUtils.lerp(this.camPos.z, desiredZ, lerp);

    this.camTarget.x = THREE.MathUtils.lerp(this.camTarget.x, midX, lerp);
    this.camTarget.y = THREE.MathUtils.lerp(this.camTarget.y, midY, lerp);

    const shot=tickJuice(this,dt);
    this.camera.position.set(this.camPos.x + shakeX + shot.orbit, this.camPos.y + shakeY - shot.low, this.camPos.z);
    this.camera.lookAt(this.camTarget.x, this.camTarget.y, 0);

    // Track shadow frustum & subtle 3D parallax
    this.keyLight.position.x = this.camPos.x + 2.5;
    this.keyLight.target.position.set(this.camPos.x, 0, 0);
    if (this.backdropMesh) this.backdropMesh.position.x = this.camPos.x * 0.45;
    if (this.parallaxPillars) this.parallaxPillars.position.x = this.camPos.x * 0.22;
  }

  _emitHud() {
    if (!this.p1 || !this.p2) return;
    const comboName = this.p1.combo >= 2
      ? COMBO_NAMES[Math.min(COMBO_NAMES.length - 1, this.p1.combo - 2)]
      : "";
    this.onHudUpdate({
      p1Hp: this.p1.hp, p1DisplayHp: this.p1.displayHp, p1MaxHp: this.p1.maxHp, p1Meter: this.p1.meter,
      p2Hp: this.p2.hp, p2DisplayHp: this.p2.displayHp, p2MaxHp: this.p2.maxHp, p2Meter: this.p2.meter,
      round: this.round, timer: this.timer, p1Wins: this.p1Wins, p2Wins: this.p2Wins,
      specialReady: this.p1.meter >= 100 || this.trainingMode,
      p1Cooldowns:{...this.p1.cooldowns},p1Move:this.p1.moveKey,p1Buff:this.p1.buff,p1BuffTimer:this.p1.buffTimer,
      p1Combo: this.p1.combo, p1ComboName: comboName, p2Combo: this.p2.combo,
    });
  }

  getDebugState() {
    const gl = this.renderer?.getContext?.();
    const pack = (f) => f ? ({
      id: f.def.id,
      weightClass: f.wp.weightClass,
      gravityMult: f.wp.gravityMult,
      juggleHeightMult: f.wp.juggleHeightMult,
      landingShake: f.wp.landingShake,
      facing: f.facing, model: f.rig.rootGroup.name, displayHp: f.displayHp,
      x: +f.x.toFixed(3),
      y: +f.y.toFixed(3),
      vx: +f.vx.toFixed(3),
      vy: +f.vy.toFixed(3),
      hp: f.hp,
      meter: f.meter,
      grounded: f.grounded,
      actionState: f.actionState,
      currentAnim: f.currentAnim,
      mixerTimeScale: f.mixer.timeScale,
      stateHistory: f.stateHistory.slice(-15),
    }) : null;
    return {
      webglActive: !!gl && !gl.isContextLost(),
      phase: this.phase, round: this.round, p1Wins: this.p1Wins, p2Wins: this.p2Wins, webActive: !!this.webTether,
      hitstopActive: this.hitstopTimer > 0,
      lastHitstopMs: this.lastHitstopMs,
      slowMoActive: this.slowMoTimer > 0,
      slowMoScale: this.slowMoScale,
      superLightIntensity: +this.superLight.intensity.toFixed(2),
      victorySpotIntensity: +this.victorySpot.intensity.toFixed(2),
      cameraZ: +this.camera.position.z.toFixed(2),
      camShake: +this.camShake.toFixed(3),
      particleCount: this.particles.length,
      p1: pack(this.p1),
      p2: pack(this.p2),
    };
  }
}

export { KombatEngine3D as KombatEngine };
