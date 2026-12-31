# Doomed Combat 3D — Combat V10
Bojo Solutions, Mauritius. The original V9 roster of 30 playable 3D fighters, with an original cybernetic final boss, DoomZilla, and new local fighter progression. DoomZilla’s approved polished model stands approximately 3.00 world units tall (1.5× Ironwolf), with a wide continuously flowing plasma cape, heavy armoured talons and weighted stomp movement. The original 2D project and Battle Royale India remain separate.

## Play
[Play Combat V10](https://bojo2025.github.io/doomed-combat-3d-prototype/?v=combat-v10-towers) in a desktop or landscape mobile browser. Android test APK uses the existing native wrapper and starts title music automatically on launch while QA can remain silent. New fighter dialogue uses device speech synthesis when supported; existing audio/music and combat kits are preserved.

## Progression
- Start with Web Slinger, Ironwolf, Vanguard Prime, White Pool, Volt-King, Pyronova, Vanish Woman, Master of Rings, Hex Sovereign and Micro-Strike.
- Earn 100 coins per win, 50 per loss, +15 per perfect round, +25 for a Super finish. Training is practice rather than a scored competitive match. Normal matches take a variable amount of time; starting prices target approximately 30–45 minutes of ordinary play, with more expensive later fighters.
- Win a specific fighter’s Tower (4, 5 or 6 fights) to unlock them, or buy any regular fighter with earned coins. A complete Tower clear earns +500 bonus coins. Survival earns +100/+200/+300/+400/+600 coins at 5/10/15/20/30 consecutive wins in each run. Existing unlocks are preserved.
- Locked fighters can be opponents. DoomZilla is never purchasable/trialled and only unlocks after winning the dedicated DoomZilla Challenge.
- Rewarded-ad actions (one-match trial and one-time double coins) require confirmed SDK completion; without an SDK adapter they grant nothing. The separate Play Billing purchase hook is reserved for a future verified entitlement and does not grant fighters in the web release.
- Progress is saved in browser/device localStorage. A fresh device/browser starts independently. Dev-only controls are gated behind an explicit test query.

### Coin shop (prices unchanged)
| Price rank | Fighter | Coins |
|---:|---|---:|
|1|Mr F|800|
|2|The Substance|825|
|3|Skywarden|850|
|4|Nightviper|875|
|5|Arctic Phantom|900|
|6|Purple Titan|925|
|7|Phase-Wraith|950|
|8|Sol-Apex|975|
|9|Pink Cat|1000|
|10|Crag-Warden|1025|
|11|Sea King|1050|
|12|Optic Blaze|1075|
|13|Black Beast|1100|
|14|Mirage|1150|
|15|Jumper|1200|
|16|Ace|1250|
|17|Flux-Lord|1350|
|18|Mind X|1450|
|19|Witch X|1600|

DoomZilla is the final six-fight challenge reward, not a coin purchase.

## Launch presentation
- Eighteen current 3D fighters have chest-up portraits, matching the established framing. Locks retain recognisable portraits. Landscape touch attacks use 56 px or larger targets, with readable title controls.

## Modes and inputs
- Versus AI, Training, Quick Match, 20 individual fighter Towers, Survival and DoomZilla Challenge.
- Arrow keys / WASD, I/O punches, Q/E kicks, Shift guard, 1–4 powers, 5–6 combos, Space Super. Escape pauses.
- Landscape touch controls support equivalent inputs; Moves toggle reveals signature move names; Normal is default.
- 30 unique GLBs and portraits, 4 signature moves, 2 combo chains and a Super per fighter. Original V9 combat rules, anti-spam limits, animations and AI remain in use.
