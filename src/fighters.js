import {V9_FIGHTERS} from "./roster_v9.js?v=combat-v10-final";
// Ten approved fighters: existing four plus six Batch 1 combat integrations.
export const FACTIONS=[{id:"ALL",label:"ALL 30"}];
export const HEROES=[
  {
    "id": "web_slinger",
    "name": "WEB SLINGER",
    "realName": "Crimson Acrobat",
    "role": "AGILE WEB-SLINGER",
    "faction": "VANGUARD",
    "vfxStyle": "web",
    "art": "assets/characters/portrait_web_slinger.webp",
    "portrait": "assets/characters/portrait_web_slinger.webp",
    "color": "#ff2a4a",
    "accent": "#00e5ff",
    "desc": "A stealth-tech acrobat with articulated mechanical limbs and energy filament attacks.",
    "baseHp": 135,
    "baseAtk": 21,
    "speed": 375,
    "jumpPower": 790,
    "attackRange": 108,
    "scale": 1,
    "skill1": {
      "name": "SILK ZIP",
      "short": "ZIP",
      "cd": 3,
      "desc": "High-speed crimson web grapple dash slicing through every foe in line."
    },
    "skill2": {
      "name": "WEB SNARE",
      "short": "SNARE",
      "cd": 5,
      "desc": "Detonates an energy filament net that binds nearby enemies."
    },
    "ult": {
      "name": "CRIMSON CONVERGENCE",
      "desc": "Tethers all nearby enemies in a web storm and shatters them simultaneously."
    },
    "synergyName": "CRIMSON WEB TETHER"
  },
  {
    "id": "ironwolf",
    "regenPerSec": 1.6,
    "name": "IRONWOLF",
    "realName": "Apex Clawed Berserker",
    "role": "FERAL BERSERKER",
    "faction": "VANGUARD",
    "vfxStyle": "claw",
    "art": "assets/characters/portrait_ironwolf.webp",
    "portrait": "assets/characters/portrait_ironwolf.webp",
    "color": "#ffb700",
    "accent": "#ff6600",
    "desc": "A rugged graphite-and-orange combatant with curved wrist claws and rapid regeneration.",
    "baseHp": 180,
    "baseAtk": 27,
    "speed": 335,
    "jumpPower": 745,
    "attackRange": 106,
    "scale": 1.04,
    "skill1": {
      "name": "FERAL LUNGE",
      "short": "LUNGE",
      "cd": 3.4,
      "desc": "Savage leaping claw pounce that rips through armored lines."
    },
    "skill2": {
      "name": "STEEL HOWL",
      "short": "RAGE",
      "cd": 6,
      "desc": "Ignites berserker overdrive for +35% damage and heavy knockback."
    },
    "ult": {
      "name": "FERAL REND",
      "desc": "Supercharges triple plasma claws in a devastating golden fury chain."
    },
    "synergyName": "GOLDEN CLAW CYCLONE"
  },
  {
    "id": "prism_veil",
    "name": "VANISH WOMAN",
    "realName": "Refractive Sentinel",
    "role": "FORCEFIELD TACTICIAN",
    "faction": "COSMIC",
    "vfxStyle": "prism",
    "art": "assets/characters/portrait_prism_veil.webp",
    "portrait": "assets/characters/portrait_prism_veil.webp",
    "color": "#66e0ff",
    "accent": "#d4f7ff",
    "desc": "A midnight-blue force-field tactician who bends light and shields herself.",
    "baseHp": 145,
    "baseAtk": 22,
    "speed": 365,
    "jumpPower": 775,
    "attackRange": 120,
    "scale": 0.99,
    "skill1": {
      "name": "PRISM LANCE",
      "short": "LANCE",
      "cd": 3,
      "desc": "Fires a piercing triad of hard-light crystalline bolts."
    },
    "skill2": {
      "name": "AEGIS DOME",
      "short": "AEGIS",
      "cd": 5.5,
      "desc": "Detonates an expanding refractive shock-barrier that knocks foes back."
    },
    "ult": {
      "name": "SUPERNOVA PRISM",
      "desc": "Locks enemies inside a collapsing hard-light prism that shatters into shards."
    },
    "synergyName": "REFRACTIVE AEGIS PULSE"
  },
  {
    "id": "pyronova",
    "name": "PYRONOVA",
    "realName": "Solar Ignition",
    "role": "THERMAL BLAZER",
    "faction": "COSMIC",
    "vfxStyle": "flame",
    "art": "assets/characters/portrait_pyronova.webp",
    "portrait": "assets/characters/portrait_pyronova.webp",
    "color": "#ff5a14",
    "accent": "#ffcf33",
    "desc": "An agile thermal fighter with a copper heat suit and explosive fire powers.",
    "baseHp": 140,
    "baseAtk": 26,
    "speed": 380,
    "jumpPower": 810,
    "attackRange": 118,
    "scale": 1,
    "skill1": {
      "name": "FLAME JET",
      "short": "FLAME",
      "cd": 2.9,
      "desc": "Ignites a blistering fireball salvo that torches everything ahead."
    },
    "skill2": {
      "name": "SOLAR FLARE",
      "short": "FLARE",
      "cd": 5.2,
      "desc": "Erupts in a superheated plasma ring that scorches all nearby foes."
    },
    "ult": {
      "name": "NOVA OVERDRIVE",
      "desc": "Unleashes a blinding solar supernova engulfing the entire combat zone."
    },
    "synergyName": "THERMAL NOVA BURST"
  },
{"id": "red_mercenary", "name": "WHITE POOL", "realName": "Regenerating Mercenary", "role": "DUAL-BLADE MERCENARY", "faction": "BATCH1", "vfxStyle": "blade", "art": "assets/characters/portrait_red_mercenary.webp", "portrait": "assets/characters/portrait_red_mercenary.webp", "color": "#e8efff", "accent": "#ffffff", "desc": "Dual katanas, flash-step counterattacks and limited regeneration.", "baseHp": 158, "baseAtk": 24, "speed": 365, "jumpPower": 780, "attackRange": 118, "scale": 1, "skill1": {"name": "Regeneration", "short": "POWER", "cd": 3}, "skill2": {"name": "SIGNATURE", "short": "SPECIAL", "cd": 4}, "ult": {"name": "Whiteout", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Whiteout"},
{"id": "apex_vector", "name": "MR F", "realName": "Elastic Specialist", "role": "ELASTIC TACTICIAN", "faction": "BATCH1", "vfxStyle": "elastic", "art": "assets/characters/portrait_apex_vector.webp", "portrait": "assets/characters/portrait_apex_vector.webp", "color": "#f75062", "accent": "#ffc3cf", "desc": "Elastic limbs, coiling grapples and oversized fist attacks.", "baseHp": 155, "baseAtk": 23, "speed": 357, "jumpPower": 780, "attackRange": 118, "scale": 1, "skill1": {"name": "Elastic Strike", "short": "POWER", "cd": 3}, "skill2": {"name": "SIGNATURE", "short": "SPECIAL", "cd": 4}, "ult": {"name": "Maximum Extension", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Maximum Extension"},
{"id": "cragtitan", "name": "THE SUBSTANCE", "realName": "Blue Mineral Juggernaut", "role": "MINERAL JUGGERNAUT", "faction": "BATCH1", "vfxStyle": "rock", "art": "assets/characters/portrait_cragtitan.webp", "portrait": "assets/characters/portrait_cragtitan.webp", "color": "#609be9", "accent": "#8bcfff", "desc": "Blue mineral body, earth-shattering slams and boulder throwing.", "baseHp": 196, "baseAtk": 29, "speed": 325, "jumpPower": 780, "attackRange": 118, "scale": 1, "skill1": {"name": "Seismic Slam", "short": "POWER", "cd": 3}, "skill2": {"name": "SIGNATURE", "short": "SPECIAL", "cd": 4}, "ult": {"name": "Fault Line", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Fault Line"},
{"id": "vanguard_prime", "name": "VANGUARD PRIME", "realName": "Kinetic Commander", "role": "HAMMER COMMANDER", "faction": "BATCH1", "vfxStyle": "hammer", "art": "assets/characters/portrait_vanguard_prime.webp", "portrait": "assets/characters/portrait_vanguard_prime.webp", "color": "#68aaff", "accent": "#97e2ff", "desc": "Armored kinetic warrior with a returning energy hammer.", "baseHp": 172, "baseAtk": 25, "speed": 348, "jumpPower": 780, "attackRange": 118, "scale": 1, "skill1": {"name": "Hammer Throw & Recall", "short": "POWER", "cd": 3}, "skill2": {"name": "SIGNATURE", "short": "SPECIAL", "cd": 4}, "ult": {"name": "Titan Impact", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Titan Impact"},
{"id": "skywarden", "name": "SKYWARDEN", "realName": "Aerial Commander", "role": "WINGED INTERCEPTOR", "faction": "BATCH1", "vfxStyle": "sonic", "art": "assets/characters/portrait_skywarden.webp", "portrait": "assets/characters/portrait_skywarden.webp", "color": "#51c7da", "accent": "#b6faff", "desc": "Mechanical folding wings, sonic flight and energy disc.", "baseHp": 151, "baseAtk": 23, "speed": 380, "jumpPower": 780, "attackRange": 118, "scale": 1, "skill1": {"name": "Jet Flight", "short": "POWER", "cd": 3}, "skill2": {"name": "SIGNATURE", "short": "SPECIAL", "cd": 4}, "ult": {"name": "Stratosphere Strike", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Stratosphere Strike"},
{"id": "volt_king", "name": "VOLT-KING", "realName": "Storm Sovereign", "role": "THUNDER WARLORD", "faction": "BATCH1", "vfxStyle": "lightning", "art": "assets/characters/portrait_volt_king.webp", "portrait": "assets/characters/portrait_volt_king.webp", "color": "#eac75f", "accent": "#83daff", "desc": "Storm-forged armor, battle-axe and crackling lightning powers.", "baseHp": 185, "baseAtk": 28, "speed": 340, "jumpPower": 780, "attackRange": 118, "scale": 1, "skill1": {"name": "Storm Cleave", "short": "POWER", "cd": 3}, "skill2": {"name": "SIGNATURE", "short": "SPECIAL", "cd": 4}, "ult": {"name": "Crown of the Storm", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Crown of the Storm"},
{"id": "hex_sovereign", "name": "HEX SOVEREIGN", "realName": "Weave Trickster", "role": "CHRONO SORCERER", "faction": "BATCH2", "vfxStyle": "hex", "color": "#00ff88", "accent": "#c8ff3d", "desc": "Emerald rune magic, mirror illusions, chrono snares and spectral daggers.", "baseHp": 150, "baseAtk": 26, "speed": 360, "jumpPower": 775, "attackRange": 124, "scale": 1.03, "skill1": {"name": "Rune Volley", "short": "RUNES", "cd": 3}, "skill2": {"name": "Mirror Shift", "short": "SHIFT", "cd": 5}, "ult": {"name": "Timeline Unravel", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Timeline Unravel", "art": "assets/characters/portrait_hex_sovereign.webp", "portrait": "assets/characters/portrait_hex_sovereign.webp"},
{"id": "micro_strike", "name": "MICRO-STRIKE", "realName": "Sub-Atomic Raider", "role": "QUANTUM SKIRMISHER", "faction": "BATCH2", "vfxStyle": "kinetic", "color": "#ff3344", "accent": "#99d6ff", "desc": "Quantum mass-shifting armor, miniature evasions and giant stomps.", "baseHp": 145, "baseAtk": 23, "speed": 385, "jumpPower": 805, "attackRange": 108, "scale": 0.98, "skill1": {"name": "Shrink & Evade", "short": "SHRINK", "cd": 3}, "skill2": {"name": "Quantum Blink", "short": "BLINK", "cd": 5}, "ult": {"name": "Sub-Atomic Overload", "desc": "Unleash the fighter’s signature ultimate."}, "synergyName": "Sub-Atomic Overload", "art": "assets/characters/portrait_micro_strike.webp", "portrait": "assets/characters/portrait_micro_strike.webp"}
,
...V9_FIGHTERS
];
export const ALL_FIGHTERS=HEROES;
export const FIGHTER_BY_ID=Object.fromEntries(HEROES.map(f=>[f.id,f]));
export const PROTOTYPE_FALLBACK=FIGHTER_BY_ID.pyronova;
export const SPECIAL_BY_STYLE={
  "web": {
    "type": "silk_zip",
    "label": "SILK ZIP",
    "desc": "Fires a glowing silk tether, zips forward and lands an impact strike!",
    "damage": 18,
    "meterCost": 35,
    "stun": 1.05
  },
  "claw": {
    "type": "claw_frenzy",
    "label": "FERAL CLAW FRENZY",
    "desc": "Leaping triple-claw slash barrage with golden afterimages!",
    "damage": 22,
    "meterCost": 35
  },
  "prism": {
    "type": "prism_wave",
    "label": "PRISM TIDAL SURGE",
    "desc": "Sends a refracted crystal-energy wave crashing across the stage!",
    "damage": 20,
    "meterCost": 35
  },
  "flame": {
    "type": "flame_nova",
    "label": "INFERNO NOVA BLAST",
    "desc": "Launches a roaring fireball volley and rising flame pillar!",
    "damage": 21,
    "meterCost": 35
  },
  "kinetic": {
    "type": "kinetic_burst",
    "label": "KINETIC OVERDRIVE",
    "desc": "Blink-speed dash punch followed by an explosive kinetic shockwave!",
    "damage": 21,
    "meterCost": 35
  }
};
export const FIGHTER_PROFILES={
  "web_slinger": {
    "archetype": "ACROBAT",
    "quote": "Too fast to catch, too sharp to break!"
  },
  "ironwolf": {
    "archetype": "BERSERKER",
    "quote": "Steel claws always settle the score."
  },
  "prism_veil": {
    "archetype": "TACTICIAN",
    "quote": "Refracted your best shot right back at you."
  },
  "pyronova": {
    "archetype": "ELEMENTAL",
    "quote": "Step into the inferno and you burn!"
  },
"red_mercenary":{"archetype": "DUAL-BLADE MERCENARY", "quote": "Dual katanas, flash-step counterattacks and limited regeneration."},
"apex_vector":{"archetype": "ELASTIC TACTICIAN", "quote": "Elastic limbs, coiling grapples and oversized fist attacks."},
"cragtitan":{"archetype": "MINERAL JUGGERNAUT", "quote": "Blue mineral body, earth-shattering slams and boulder throwing."},
"vanguard_prime":{"archetype": "HAMMER COMMANDER", "quote": "Armored kinetic warrior with a returning energy hammer."},
"skywarden":{"archetype": "WINGED INTERCEPTOR", "quote": "Mechanical folding wings, sonic flight and energy disc."},
"volt_king":{"archetype": "THUNDER WARLORD", "quote": "Storm-forged armor, battle-axe and crackling lightning powers."},
"hex_sovereign":{"archetype": "CHRONO SORCERER", "quote": "Emerald rune magic, mirror illusions, chrono snares and spectral daggers."},
"micro_strike":{"archetype": "QUANTUM SKIRMISHER", "quote": "Quantum mass-shifting armor, miniature evasions and giant stomps."}
};
export function getSpecialForFighter(fighter){const base=SPECIAL_BY_STYLE[fighter.vfxStyle]||SPECIAL_BY_STYLE.kinetic;return {...base,label:fighter.skill1?.name||base.label};}
export function getFighterProfile(f) {
  const p = FIGHTER_PROFILES[f && f.id] || { archetype: f.role || "FIGHTER", quote: f.desc || "Victory belongs to the bold!" };
  const pwr = Math.max(40, Math.min(100, Math.round(((f.baseAtk || 24) - 16) * 5.2 + 35)));
  const spd = Math.max(35, Math.min(100, Math.round(((f.speed || 350) - 270) * 0.65 + 20)));
  const arm = Math.max(35, Math.min(100, Math.round(((f.baseHp || 150) - 115) * 0.75 + 25)));
  return { ...p, pwr, spd, arm };
}
