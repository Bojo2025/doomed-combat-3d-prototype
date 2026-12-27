// Four approved public playtest fighters.
export const FACTIONS=[{id:"ALL",label:"ALL 4"}];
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
  }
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
  }
};
export function getSpecialForFighter(fighter){const base=SPECIAL_BY_STYLE[fighter.vfxStyle]||SPECIAL_BY_STYLE.kinetic;return {...base,label:fighter.skill1?.name||base.label};}
export function getFighterProfile(f) {
  const p = FIGHTER_PROFILES[f && f.id] || { archetype: "FIGHTER", quote: "Victory belongs to the bold!" };
  const pwr = Math.max(40, Math.min(100, Math.round(((f.baseAtk || 24) - 16) * 5.2 + 35)));
  const spd = Math.max(35, Math.min(100, Math.round(((f.speed || 350) - 270) * 0.65 + 20)));
  const arm = Math.max(35, Math.min(100, Math.round(((f.baseHp || 150) - 115) * 0.75 + 25)));
  return { ...p, pwr, spd, arm };
}
