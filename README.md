# Doomed Combat 3D — Combat V8.1 • Twelve-fighter public playtest

Bojo Solutions (Mauritius). Twelve-fighter browser prototype: Ironwolf, Vanish Woman, Pyronova, Web Slinger, White Pool, Mr F, The Substance, Vanguard Prime, Skywarden, Volt-King, Hex Sovereign, and Micro-Strike. Use Training or Versus AI. Not the final game.

**Controls:** WASD or on-screen joystick (W+A/D diagonal jump), I/O punches, Q/E kicks, 1–4 powers, 5–6 combos, Shift guard, Space super. The named Power/Move HUD also activates all four powers, both combos, and Super; cooldown and meter readiness are displayed. Touch controls are available. Play in landscape on mobile; a recent WebGL2 browser is recommended.

Public playable runtime only. No editable source models, development pipeline, unreleased roster models, APK or private project files. Game artwork, code and original assets © Bojo Solutions; all rights reserved, except third-party components under their own terms. Public playtest access does not grant permission to redistribute the game.

## Third-party credits
- Three.js r170 and bundled utilities: MIT, see THIRD_PARTY_NOTICES.txt.
- Meshoptimizer decoder: MIT, see THIRD_PARTY_NOTICES.txt.
- MakeHuman/MPFB human core assets: CC0; models authored and adapted by Bojo Solutions.
- Selected adapted CMU Graphics Lab motion capture clips, BVH conversion by Bruce Hahn (https://mocap.cs.cmu.edu/).
- CC0 environment maps: Poly Haven Empty Warehouse and Damaged Concrete Floor, ambientCG Metal032.

This build is separate from the original game and remains a work in progress.

## Batch 1 combat
- White Pool: Regeneration, Twin Blade Storm, Ricochet Shot, Shadow Roll; Crossblade Rush, Mercenary Mayhem; Whiteout.
- Mr F: Elastic Strike, Coil Grab, Giant Fist, Rubber Rebound; Elastic Barrage, Coil & Crush; Maximum Extension.
- The Substance: Seismic Slam, Boulder Toss, Granite Guard, Titan Charge; Bedrock Barrage, Avalanche; Fault Line.
- Vanguard Prime: Hammer Throw & Recall, Kinetic Slam, Shockwave, Deflection Guard; Vanguard Rush, Hammerstorm; Titan Impact.
- Skywarden: Jet Flight, Mach Dive, Wing Shield, Sonic Disc; Aerial Rush, Twin Wing Blitz; Stratosphere Strike.
- Volt-King: Storm Cleave, Lightning Bolt, Thunderclap, Storm Flight; Tempest Rush, Thunder Reaver; Crown of the Storm.

The six models have individual 19-joint rigs, original signature effects and character voices. All twelve approved fighters are available, including Batch 2.

## V7 combat polish & Batch 2
- Hex Sovereign: Rune Volley, Mirror Shift, Chrono Snare, Illusion Dagger; Emerald Weave, Phantom Ambush; Timeline Unravel.
- Micro-Strike: Shrink & Evade, Quantum Blink, Giant Stomp, Mass Surge; Micro Barrage, Colossal Counter; Sub-Atomic Overload.
- Front-facing guard and recoil retargeting, grounded strides, corrected Mr F ankle cuffs, floor-safe Volt-King cape.
- Standard arcade AI responds to observed animation, mixes basics and special actions, and retains distinct Easy/Hard settings.
- Rim-lit shield domes, pre-contact telegraphs, energy ribbons, branching lightning, live 3D comic impact words and cinematic super camera.


## V8.1 combat balance

- One queued attack for keyboard, desktop move buttons and mobile touch controls. Standalone repeated attacks cannot cancel early into themselves; authored signature combo chains remain intact.
- Clean, blocked and missed heavy punches have separate recovery; repeated basics reduce damage, stagger and meter reward. Repeated powers and combo commands have progressive cooldowns. After a capped basic string or repeated knockdown, the defending fighter has a brief escape window.
- Normal opponents react to observable attack starts, not queued input. Repeated attacks invite delayed guard/dodge and a committed riposte; diverse fighting invites more active but recovery-bound counterplay. Easy and Hard remain distinct.
- Hex Sovereign's heavy strike includes a grounded step for contact at ordinary close range. AI refrains from attacks during the initial round grace.
- Existing fighter models, animations, audio, effects and mobile UI are unchanged.
