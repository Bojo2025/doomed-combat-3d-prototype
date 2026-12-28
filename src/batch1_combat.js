// Batch 1: independent fighter move/visual implementations. Existing V5 kits remain intact.
import * as white from './batch1_white_elastic.js?v=combat-v72-20261228';
import * as rock from './batch1_rock_hammer.js';
import * as storm from './batch1_wing_storm.js?v=combat-v7-20261228';
import * as hexMicro from "./batch2_hex_micro.js?v=combat-v8-20261228";
import * as webIron from "./v8_web_iron.js?v=combat-v8-20261228";
import * as vanishPyro from "./v8_vanish_pyro.js?v=combat-v8-20261228";
export const modules=[white,rock,storm,hexMicro,webIron,vanishPyro];
export const V8_BATCH2=new Set(["web_slinger","ironwolf","prism_veil","pyronova","hex_sovereign","micro_strike"]);
export const batchKits=Object.assign({},...modules.map(m=>m.kits));
export const batchSpecs=p=>Object.assign({},...modules.map(m=>m.specs(p)));
export const batchModule=f=>modules.find(m=>m.kits[f?.def?.id]);
