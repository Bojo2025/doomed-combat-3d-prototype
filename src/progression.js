// COMBAT V10: local, deterministic, no network purchases. Boss ID remains stable for saves/rigs.
export const PROGRESSION_KEY="doomed_combat_v10_progression_v1";
export const BOSS_ID="lord_doom";
export const STARTER_IDS=Object.freeze(["web_slinger","ironwolf","vanguard_prime","red_mercenary","volt_king","pyronova","prism_veil","solar_striker","hex_sovereign","micro_strike"]);
export const ARCADE_ORDER=Object.freeze(["apex_vector","cragtitan","skywarden","nightviper","iron_phantom","red_titan","phase_wraith","sol_apex","onyx_fang","crag_warden","abyssal_king","optic_blaze","cobalt_brute","mirage_shift","void_jumper","ace_spark","flux_lord","mind_sovereign","crimson_hex"]);
const priceList=[800,825,850,875,900,925,950,975,1000,1025,1050,1075,1100,1150,1200,1250,1350,1450,1600];
export const COIN_PRICES=Object.freeze(Object.fromEntries(ARCADE_ORDER.map((id,i)=>[id,priceList[i]])));
export const SURVIVAL_AWARDS=Object.freeze({5:"skywarden",10:"onyx_fang",15:"void_jumper",20:"mind_sovereign",30:"crimson_hex"});
export const COIN_REWARDS=Object.freeze({win:100,loss:50,perfect:15,super:25});
export const ALL_IDS=Object.freeze([...STARTER_IDS,...ARCADE_ORDER,BOSS_ID]);
const all=new Set(ALL_IDS), purchasable=new Set(ARCADE_ORDER), milestones=Object.keys(SURVIVAL_AWARDS).map(Number);
const limit=(x,max=99999999)=>Number.isFinite(Number(x))?Math.max(0,Math.min(max,Math.floor(Number(x)))):0;
const clone=x=>JSON.parse(JSON.stringify(x));
function fresh(){return {version:1,coins:0,unlocked:[...STARTER_IDS],milestones:[],arcadeClears:0,trial:null,receipts:[]};}
function safe(raw){
 const v=fresh(); if(!raw||typeof raw!=="object"||Array.isArray(raw))return v;
 v.coins=limit(raw.coins);
 if(Array.isArray(raw.unlocked))v.unlocked=[...new Set([...v.unlocked,...raw.unlocked.filter(id=>all.has(id))])];
 if(Array.isArray(raw.milestones))v.milestones=[...new Set(raw.milestones.filter(n=>milestones.includes(n)))].sort((a,b)=>a-b);
 v.arcadeClears=limit(raw.arcadeClears);
 if(purchasable.has(raw.trial)&&!v.unlocked.includes(raw.trial))v.trial=raw.trial;
 if(Array.isArray(raw.receipts)){
  const seen=new Set();v.receipts=raw.receipts.filter(r=>r&&typeof r.id==="string"&&r.id.length<=120&&!seen.has(r.id)&&(seen.add(r.id),true)).slice(-64).map(r=>({id:r.id,amount:limit(r.amount,155),doubled:r.doubled===true}));
 }
 return v;
}
export function coinHint(id){return COIN_PRICES[id]??null;}
export function createProgression(storage){
 let p=fresh();try{p=safe(JSON.parse(storage?.getItem(PROGRESSION_KEY)||"null"));}catch(_){}
 const save=()=>{try{storage?.setItem(PROGRESSION_KEY,JSON.stringify(p));}catch(_){}};
 const unlocked=id=>p.unlocked.includes(id);
 const unlock=(id,list)=>{if(!all.has(id)||unlocked(id))return false;p.unlocked.push(id);if(p.trial===id)p.trial=null;list?.push(id);return true;};
 const nextArcade=()=>ARCADE_ORDER.find(id=>!unlocked(id));
 const canTrial=(id,mode)=>p.trial===id&&purchasable.has(id)&&!unlocked(id)&&["versus","training","quick"].includes(mode);
 return {
  snapshot:()=>clone(p), isUnlocked:unlocked,
  available:(id,mode)=>unlocked(id)||canTrial(id,mode), canTrial,
  nextArcade,
  hint(id){
   if(unlocked(id))return {short:"UNLOCKED",full:"Already unlocked."};
   if(id===BOSS_ID)return {short:"BEAT CHALLENGE",full:"Defeat DoomZilla in the DoomZilla Challenge. Cannot be purchased or trialled."};
   const pos=ARCADE_ORDER.filter(x=>!unlocked(x)).indexOf(id);
   const surv=milestones.find(x=>SURVIVAL_AWARDS[x]===id&&!p.milestones.includes(x));
   return {short:surv?"SURVIVE "+surv:pos===0?"CLEAR TOWER":"TOWER "+(pos+1),full:"Clear "+(pos+1)+" Arcade Tower "+(pos===0?"run":"runs")+" in the current unlock order"+(surv?" or reach "+surv+" consecutive Survival wins":"")+". Alternatively spend "+COIN_PRICES[id]+" coins.",price:COIN_PRICES[id]};
  },
  buy(id){
   if(!purchasable.has(id))return {ok:false,reason:"DoomZilla is challenge-only."};
   if(unlocked(id))return {ok:false,reason:"Fighter already unlocked."};
   const price=COIN_PRICES[id];if(p.coins<price)return {ok:false,reason:"You need "+(price-p.coins)+" more coins."};
   const freshUnlocks=[];p.coins-=price;unlock(id,freshUnlocks);save();return {ok:true,unlocked:freshUnlocks,coins:p.coins};
  },
  grantTrial(id){
   if(!purchasable.has(id)||unlocked(id))return {ok:false,reason:"Trial unavailable."};
   if(p.trial&&p.trial!==id)return {ok:false,reason:"Use your existing trial first."};
   p.trial=id;save();return {ok:true};
  },
  consumeTrial(id,mode){
   if(!canTrial(id,mode))return false;
   p.trial=null;save();return true;
  },
  awardMatch(res,{id,mode,ladderCleared=false,survivalStreak=0}={}){
   if(mode==="training"||!["versus","quick","ladder","survival","boss"].includes(mode)||typeof id!=="string"||!id||id.length>120||p.receipts.some(r=>r.id===id))return {ok:false,amount:0,unlocked:[]};
   const won=res?.winnerSide===1;
   const perfect=limit(res?.perfectRounds,2);
   const superFinish=won&&res?.superFinish===true;
   const amount=(won?COIN_REWARDS.win:COIN_REWARDS.loss)+perfect*COIN_REWARDS.perfect+(superFinish?COIN_REWARDS.super:0);
   const freshUnlocks=[];p.coins=limit(p.coins+amount);
   p.receipts.push({id,amount,doubled:false});p.receipts=p.receipts.slice(-64);
   if(won&&mode==="ladder"&&ladderCleared){p.arcadeClears++;unlock(nextArcade(),freshUnlocks);}
   if(won&&mode==="survival"){
    for(const n of milestones.filter(n=>n<=survivalStreak&&!p.milestones.includes(n))){
     p.milestones.push(n);const preferred=SURVIVAL_AWARDS[n];unlock(unlocked(preferred)?nextArcade():preferred,freshUnlocks);
    }
   }
   if(won&&mode==="boss"&&res?.wasBoss===true)unlock(BOSS_ID,freshUnlocks);
   save();return {ok:true,id,amount,perfect,superFinish,unlocked:freshUnlocks,coins:p.coins};
  },
  doubleCoins(id){
   const r=p.receipts.find(x=>x.id===id);if(!r||r.doubled)return {ok:false,reason:"Reward already claimed or unavailable."};
   r.doubled=true;p.coins=limit(p.coins+r.amount);save();return {ok:true,extra:r.amount,coins:p.coins};
  },
  devReset(){p=fresh();save();},
  devUnlockAll(){p.unlocked=[...ALL_IDS];p.trial=null;save();}
 };
}
// Platform integration contracts. The native host must install BojoMonetization and
// resolve only when the real SDK confirms completion and its reward event.
// No provider, cancelled/interrupted ad or failed SDK call never grants a reward.
export const UNLOCK_ALL_PRODUCT_ID="unlock_all_regular_fighters";
export function isProgressionDevMode(){
 try{return new URLSearchParams(globalThis.location?.search||"").get("devProgression")==="1";}catch(_){return false;}
}
let adPending=false,purchasePending=false;
export async function showRewardedAd(callback){
 if(typeof callback!=="function")return {ok:false,reason:"Reward unavailable."};
 if(adPending)return {ok:false,reason:"An ad is already in progress."};
 const adapter=globalThis.BojoMonetization;
 if(!isProgressionDevMode()&&typeof adapter?.showRewardedAd!=="function")return {ok:false,reason:"Rewarded ads are unavailable right now."};
 adPending=true;
 try{
  if(!isProgressionDevMode()){
   let result;
   try{result=await adapter.showRewardedAd();}catch(_){return {ok:false,reason:"Unable to load an ad right now."};}
   if(result?.completed!==true||result?.rewardEarned!==true)return {ok:false,reason:"Ad was not completed. No reward granted."};
  }
  // Explicit development-only mock or a completed SDK reward, never an automatic
  // production grant. The callback is invoked once for this invocation.
  callback();return {ok:true};
 }finally{adPending=false;}
}
// Reserved Play Billing adapter. There is deliberately no purchase UI or unlock
// bypass yet. A verified paid entitlement may be handled by a future caller for
// regular fighters only; DoomZilla remains locked until the Challenge is won.
export async function purchaseUnlockAll(callback){
 if(typeof callback!=="function")return {ok:false,reason:"Purchase unavailable."};
 if(purchasePending)return {ok:false,reason:"A purchase is already in progress."};
 const adapter=globalThis.BojoMonetization;
 if(typeof adapter?.purchaseUnlockAll!=="function")return {ok:false,reason:"Purchases are unavailable right now."};
 purchasePending=true;
 try{
  let receipt;
  try{receipt=await adapter.purchaseUnlockAll(UNLOCK_ALL_PRODUCT_ID);}catch(_){return {ok:false,reason:"Purchase could not be completed."};}
  if(receipt?.verified!==true||receipt?.completed!==true||receipt.productId!==UNLOCK_ALL_PRODUCT_ID)return {ok:false,reason:"Purchase was not verified."};
  callback(receipt);return {ok:true};
 }finally{purchasePending=false;}
}
