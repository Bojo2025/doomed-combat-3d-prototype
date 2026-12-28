// Batch 1: independent fighter move/visual implementations. Existing V5 kits remain intact.
import * as white from './batch1_white_elastic.js';
import * as rock from './batch1_rock_hammer.js';
import * as storm from './batch1_wing_storm.js';
export const modules=[white,rock,storm];
export const batchKits=Object.assign({},...modules.map(m=>m.kits));
export const batchSpecs=p=>Object.assign({},...modules.map(m=>m.specs(p)));
export const batchModule=f=>modules.find(m=>m.kits[f?.def?.id]);
