import {V9_IDS} from "./roster_v9.js?v=combat-v10-final";
import * as m0 from "./v9_rings_night_arctic.js?v=combat-v10-final";
import * as m1 from "./v9_purple_phase_sol.js?v=combat-v10-final";
import * as m2 from "./v9_pink_crag_sea.js?v=combat-v10-final";
import * as m3 from "./v9_optic_beast_mirage.js?v=combat-v10-final";
import * as m4 from "./v9_jumper_ace_flux.js?v=combat-v10-final";
import * as m5 from "./v9_mind_witch_doom.js?v=combat-v10-final";
// Batch 1: independent fighter move/visual implementations. Existing V5 kits remain intact.
import * as white from './batch1_white_elastic.js?v=combat-v10-final';
import * as rock from './batch1_rock_hammer.js?v=combat-v10-final';
import * as storm from './batch1_wing_storm.js?v=combat-v10-final';
import * as hexMicro from "./batch2_hex_micro.js?v=combat-v10-final";
import * as webIron from "./v8_web_iron.js?v=combat-v10-final";
import * as vanishPyro from "./v8_vanish_pyro.js?v=combat-v10-final";
export const modules=[white,rock,storm,hexMicro,webIron,vanishPyro,m0,m1,m2,m3,m4,m5];
export const V8_BATCH2=new Set(["web_slinger","ironwolf","prism_veil","pyronova","hex_sovereign","micro_strike",...V9_IDS]);
export const batchKits=Object.assign({},...modules.map(m=>m.kits));
export const batchSpecs=p=>Object.assign({},...modules.map(m=>m.specs(p)));
export const batchModule=f=>modules.find(m=>m.kits[f?.def?.id]);
