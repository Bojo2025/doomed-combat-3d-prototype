// ============================================================================
// DOOMED COMBAT v0.6 — UI Controller, Character Select, 8-Way Multi-Touch & Keyboard
// ============================================================================

import { HEROES, FACTIONS, PROTOTYPE_FALLBACK, ALL_FIGHTERS, FIGHTER_BY_ID, getSpecialForFighter, getFighterProfile } from "./fighters.js?v=combat-v10-final";
import { STAGES, STAGE_BY_ID } from "./stages.js?v=combat-v10-final";
import {KITS,FIGHTER_IDS} from "./combat_kits.js?v=combat-v10-final";
import {icon,CONTROL_DESCS} from "./combat_icons.js?v=combat-v10-final";
import { KombatEngine } from "./engine3d.js?v=combat-v10-final";
import { sound } from "./audio.js?v=combat-v10-final";
import {createProgression,BOSS_ID,COIN_PRICES,TOWER_IDS,getTower,showRewardedAd,isProgressionDevMode} from "./progression.js?v=combat-v10-towers";
import {nativeAds} from "./native_ads.js";
let progressStorage=null;try{progressStorage=window.localStorage;}catch(_){}
const progression=createProgression(progressStorage);
const $=id=>document.getElementById(id);
const devProgression=isProgressionDevMode();
const PORTRAIT_CACHE_VERSION="combat-v10-store";
const portraitUrl=f=>{const [path,query=""]=f.portrait.split("?");const params=new URLSearchParams(query);params.set("v",PORTRAIT_CACHE_VERSION);return path+"?"+params.toString();};
let activeMatch=null,launchPending=false,lastReward=null,lockFighterId=null,announceQueue=[];
const nextMatchId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);


sound.installUnlockListeners();
if(new URLSearchParams(location.search).get("silent")==="1") sound.muted=true;
// Begin loading and decoding all roster portraits at boot, before character selection.
const portraitCache=new Map();
const portraitReady=Promise.allSettled(FIGHTER_IDS.map(id=>{
 const url=portraitUrl(FIGHTER_BY_ID[id]), img=new Image();
 img.loading="eager";img.decoding="async";img.src=url;portraitCache.set(id,img);
 return img.decode();
}));
let portraitBatchReady=false,selectRequest=0;
portraitReady.then(()=>{portraitBatchReady=true;});


const screens = {
  title: document.getElementById("screen-title"),
  select: document.getElementById("screen-select"),
  towers: document.getElementById("screen-towers"),
  tower: document.getElementById("screen-tower"),
  fight: document.getElementById("screen-fight"),
};

const state = {
  mode: "versus", // versus | ladder | boss
  activeSlot: 1,  // 1 = picking P1, 2 = picking P2
  activeFaction: "ALL",
  p1Id: "ironwolf",
  p2Id: "prism_veil",
  stageId: "iron_citadel",
  towerPrizeId: null,
  ladderQueue: [],
  ladderIndex: 0,
  towerStats: { totalTime: 0, maxCombo: 0, kos: 0 },
  towerWonRungs: new Set(),
  difficulty: "normal",
  survivalStreak: 0,
  survivalHpRatio: 1.0,
};

const RECORDS_KEY = "doomed_combat_v3_preview_records";
function loadRecords() {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (raw) return { wins: 0, bestStreak: 0, towerClears: 0, doomDefeats: 0, bestCombo: 0, ...JSON.parse(raw) };
  } catch (_) {}
  return { wins: 0, bestStreak: 0, towerClears: 0, doomDefeats: 0, bestCombo: 0 };
}
function saveRecords(r) {
  try { localStorage.setItem(RECORDS_KEY, JSON.stringify(r)); } catch (_) {}
}
function getPlayerRank(r) {
  if (r.doomDefeats >= 3 || r.towerClears >= 2) return "DOOMSLAYER";
  if (r.towerClears >= 1 || r.wins >= 20) return "GRANDMASTER";
  if (r.wins >= 10 || r.bestStreak >= 5) return "CHAMPION";
  if (r.wins >= 5) return "CONTENDER";
  if (r.wins >= 1) return "BRAWLER";
  return "ROOKIE";
}
function renderRecordsBar() {
  const el = document.getElementById("player-records-bar");
  if (!el) return;
  const r = loadRecords();
  const rank = getPlayerRank(r);
  el.innerHTML = '<span class="rec-rank">RANK: ' + rank + '</span><span class="rec-sep">|</span><span>WINS: ' + r.wins + '</span><span class="rec-sep">|</span><span>SURVIVAL BEST: ' + r.bestStreak + '</span><span class="rec-sep">|</span><span>TOWER CLEARS: ' + r.towerClears + '</span><span class="rec-sep">|</span><span>MAX COMBO: ' + r.bestCombo + '</span>';
}

const canvas = document.getElementById("kombat-canvas");
const engine = new KombatEngine(canvas, {
  onHudUpdate: updateHud,
  onMatchEnd: showMatchEnd,
});

window.addEventListener("resize", () => engine.resize());
window.addEventListener("orientationchange", () => setTimeout(() => engine.resize(), 120));

function showScreen(name) {
  nativeAds.setScreen(name);
  Object.entries(screens).forEach(([k, el]) => {
    el.classList.toggle("active", k === name);
  });
  if (name === "fight") engine.resize();
  else { sound.playMenuMusic(); if (name === "title") renderRecordsBar(); }
  if(name==="select"){
    const towerPick=state.mode==="ladder";
    screens.select.classList.toggle("tower-select-mode",towerPick);
    $("btn-select-back").textContent=towerPick?"← TOWERS":"← TITLE";
    $("btn-start-fight").textContent=towerPick?"CLIMB →":"FIGHT!";
    if(!towerPick){
      $("select-mode-label").textContent=state.mode==="survival"?"SURVIVAL • 5/10/15/20/30 WIN BONUSES":state.mode==="training"?"TRAINING MODE":"VERSUS";
      $("btn-random-opponent").classList.toggle("hidden",state.mode==="survival");
    }
    ensurePlayableChoice();updateSelectPreview();renderRoster();
  }
  refreshProgressionCounters();
}

// ============================================================================
// STAGE PICKER & FACTION TABS
// ============================================================================
const stagePicker = document.getElementById("stage-picker");
STAGES.forEach((st) => {
  const opt = document.createElement("option");
  opt.value = st.id;
  opt.textContent = st.name;
  stagePicker.appendChild(opt);
});
stagePicker.value = state.stageId;
stagePicker.addEventListener("change", () => {
  state.stageId = stagePicker.value;
});

const EXTENDED_FACTIONS = [{ id:"ALL", label:`ALL ${HEROES.length} APPROVED FIGHTERS`}];

const factionTabsEl = document.getElementById("faction-tabs");
function renderFactionTabs() {
  factionTabsEl.innerHTML = "";
  EXTENDED_FACTIONS.forEach((fac) => {
    const btn = document.createElement("button");
    btn.className = "faction-tab" + (state.activeFaction === fac.id ? " active" : "");
    btn.textContent = fac.label;
    btn.addEventListener("click", () => {
      state.activeFaction = fac.id;
      renderFactionTabs();
      renderRoster();
    });
    factionTabsEl.appendChild(btn);
  });
}

const rosterGridEl = document.getElementById("roster-grid");
function canSelectP1(id){
 return FIGHTER_IDS.includes(id)&&(state.mode==="ladder"?progression.isUnlocked(id):progression.available(id,state.mode))&&
  (id!==BOSS_ID||["versus","training","ladder"].includes(state.mode));
}
function ensurePlayableChoice(){
 if(!canSelectP1(state.p1Id))state.p1Id=FIGHTER_IDS.find(id=>canSelectP1(id))||"ironwolf";

}
function refreshProgressionCounters(){
 const v=progression.snapshot();
 document.querySelectorAll("[data-prog-coins]").forEach(el=>{el.textContent=v.coins.toLocaleString("en-US");});
 document.querySelectorAll("[data-unlocked-count]").forEach(el=>{el.textContent=String(v.unlocked.length);});
 const titleShop=$("btn-title-shop");
 if(titleShop)titleShop.title=v.coins+" coins • "+v.unlocked.length+"/30 fighters unlocked";
 const quick=$("btn-realism-versus");
 if(quick){quick.textContent=v.trial?"QUICK MATCH · TRIAL READY":"QUICK MATCH";quick.title=v.trial?"Play one trial match as "+FIGHTER_BY_ID[v.trial].name:"Random unlocked fighter against CPU";}
}
function refreshProgressionUI(){
 refreshProgressionCounters();
 if(screens.select.classList.contains("active")){ensurePlayableChoice();updateSelectPreview();renderRoster();}
 if($("unlock-shop")?.open)renderShop();
 if(screens.towers.classList.contains("active"))renderTowers();
}
const shopDialog=$("unlock-shop"),lockDialog=$("fighter-lock-dialog"),unlockDialog=$("new-fighter-unlocked");
function showDialog(dialog){if(!dialog.open)dialog.showModal();}
const purchaseDialog=$("purchase-confirm"),howDialog=$("how-it-works");
let purchaseId=null;
const coinLabel=n=>Number(n).toLocaleString("en-US");
function shopRole(f){
 const tags={apex_vector:"Tactician",cragtitan:"Brawler",skywarden:"Interceptor",nightviper:"Assassin",iron_phantom:"Brawler",red_titan:"Juggernaut",phase_wraith:"Speedster",sol_apex:"Elemental",onyx_fang:"Assassin",crag_warden:"Brawler",abyssal_king:"Elemental",optic_blaze:"Blaster",cobalt_brute:"Brawler",mirage_shift:"Tactician",void_jumper:"Speedster",ace_spark:"Trickster",flux_lord:"Controller",mind_sovereign:"Psychic",crimson_hex:"Sorceress",lord_doom:"Boss"};
 return tags[f.id]||getFighterProfile(f).archetype.toLowerCase().replace(/^./,c=>c.toUpperCase());
}
function buyLabel(id,coins){const cost=COIN_PRICES[id];return coins>=cost?"BUY ◆"+coinLabel(cost):"NEED "+coinLabel(cost-coins)+" MORE ◆";}
function renderShop(){
 const v=progression.snapshot();
 refreshProgressionCounters();
 const trialEl=$("shop-trial");
 trialEl.hidden=!v.trial;trialEl.textContent=v.trial?"TRIAL READY: "+FIGHTER_BY_ID[v.trial].name:"";
 const grid=$("shop-grid"),scroll=shopDialog.scrollTop;grid.replaceChildren();
 const ids=[...Object.keys(COIN_PRICES).sort((a,b)=>COIN_PRICES[a]-COIN_PRICES[b]),BOSS_ID,...FIGHTER_IDS.filter(id=>id!==BOSS_ID&&!(id in COIN_PRICES))];
 for(const id of ids){
  const f=FIGHTER_BY_ID[id],own=progression.isUnlocked(id),ticket=v.trial===id;
  const card=document.createElement("article");card.className="prog-shop-card"+(own?" owned":ticket?" trial-ready":" locked")+(id===BOSS_ID?" boss-shop":"");card.dataset.shopId=id;
  const img=document.createElement("img");img.src=portraitUrl(f);img.alt=f.name;img.loading="lazy";
  const info=document.createElement("div");info.className="prog-shop-info";
  const name=document.createElement("h3");name.textContent=f.name;info.append(name);
  const role=document.createElement("p");role.className="shop-role";role.textContent=shopRole(f);info.append(role);
  const btn=document.createElement("button");btn.type="button";btn.className="shop-buy";btn.dataset.shopAction=id;
  btn.textContent=own?"OWNED ✓":id===BOSS_ID?"BEAT CHALLENGE":buyLabel(id,v.coins);
  btn.disabled=own||(id!==BOSS_ID&&v.coins<COIN_PRICES[id]);
  btn.addEventListener("click",()=>id===BOSS_ID?openLockDetails(id):confirmBuy(id));info.append(btn);
  if(!own&&id===BOSS_ID){const hint=document.createElement("p");hint.textContent="Beat the DoomZilla Challenge to unlock.";info.append(hint);}
  if(!own&&id!==BOSS_ID){
   const trial=document.createElement("button");trial.type="button";trial.className="shop-try";trial.textContent=ticket?"✓ TRIAL READY":"▶ TRY FREE";trial.title="Watch a rewarded ad to try for 1 match";trial.disabled=!!v.trial;trial.hidden=!ticket&&!nativeAds.rewardReady();
   trial.addEventListener("click",()=>requestTrial(id,trial,$("shop-status")));info.append(trial);
  }
  card.append(img,info);grid.append(card);
 }
 $("prog-dev-actions").hidden=!devProgression;
 shopDialog.scrollTop=scroll;
}
function openShop(){
 sound.unlock();$("shop-status").textContent="Earn coins in every fight. Buy any fighter you like!";
 renderShop();showDialog(shopDialog);
}
$("btn-title-shop").addEventListener("click",openShop);
$("btn-select-shop").addEventListener("click",openShop);
$("btn-shop-close").addEventListener("click",()=>shopDialog.close());
for(const id of ["btn-title-how","btn-select-how"])$(id).addEventListener("click",()=>showDialog(howDialog));
$("btn-how-close").addEventListener("click",()=>howDialog.close());
$("btn-prog-dev-reset").addEventListener("click",()=>{if(!devProgression)return;progression.devReset();$("shop-status").textContent="Test progression reset to 10 starters and 0 coins.";refreshProgressionUI();});
$("btn-prog-dev-unlock").addEventListener("click",()=>{if(!devProgression)return;progression.devUnlockAll();$("shop-status").textContent="Development test: all 30 fighters unlocked.";refreshProgressionUI();});
function openLockDetails(id,reason=""){
 lockFighterId=id;const f=FIGHTER_BY_ID[id];if(!f)return;
 const v=progression.snapshot(),own=progression.isUnlocked(id),ticket=v.trial===id,hint=progression.hint(id);
 $("fighter-lock-img").src=portraitUrl(f);$("fighter-lock-img").alt=f.name;
 $("fighter-lock-img").classList.toggle("revealed",own||ticket);
 $("fighter-lock-name").textContent=f.name;$("fighter-lock-role").textContent=shopRole(f);
 $("btn-lock-shop").hidden=shopDialog.open;
 $("fighter-lock-hint").textContent=own?"OWNED ✓":id===BOSS_ID?hint.full:"Win this fighter’s Tower or buy with coins.";
 $("btn-lock-tower").hidden=own;
 $("fighter-lock-status").textContent=reason||("◆ "+coinLabel(v.coins)+(ticket?" • TRIAL READY":""));
 const buy=$("btn-lock-buy"),trial=$("btn-lock-trial");
 buy.hidden=own||id===BOSS_ID;buy.disabled=own||id===BOSS_ID||v.coins<COIN_PRICES[id];buy.textContent=buy.hidden?"OWNED ✓":buyLabel(id,v.coins);
 trial.hidden=own||id===BOSS_ID||(!ticket&&!nativeAds.rewardReady());trial.disabled=!!v.trial;trial.textContent=ticket?"✓ TRIAL READY":"▶ TRY FREE";trial.title="Watch a rewarded ad to try for 1 match";
 $("btn-lock-cpu").hidden=!(screens.select.classList.contains("active")&&state.activeSlot===2&&["versus","training"].includes(state.mode));
 showDialog(lockDialog);
}
$("btn-lock-close").addEventListener("click",()=>lockDialog.close());
$("btn-lock-tower").addEventListener("click",()=>{const id=lockFighterId;lockDialog.close();if(shopDialog.open)shopDialog.close();openTowers(id);});
$("btn-lock-shop").addEventListener("click",()=>{lockDialog.close();openShop();});
$("btn-lock-cpu").addEventListener("click",()=>{if($("btn-lock-cpu").hidden)return;state.p2Id=lockFighterId;lockDialog.close();updateSelectPreview();renderRoster();});
function selectNewlyAvailable(id){
 if(!screens.select.classList.contains("active")||state.activeSlot!==1||!canSelectP1(id))return;
 state.p1Id=id;
 if(["versus","training"].includes(state.mode))state.activeSlot=2;
 updateSelectPreview();renderRoster();
}
function confirmBuy(id){
 if(progression.isUnlocked(id)||!(id in COIN_PRICES)||progression.snapshot().coins<COIN_PRICES[id])return;
 purchaseId=id;$("purchase-question").textContent="Unlock "+FIGHTER_BY_ID[id].name+" for ◆"+coinLabel(COIN_PRICES[id])+"?";
 $("purchase-status").textContent="";showDialog(purchaseDialog);
}
$("btn-buy-no").addEventListener("click",()=>purchaseDialog.close());
purchaseDialog.addEventListener("close",()=>{purchaseId=null;});
$("btn-buy-yes").addEventListener("click",()=>{
 const id=purchaseId;if(!id)return;
 const result=progression.buy(id);
 if(!result.ok){$("purchase-status").textContent=result.reason;return;}
 purchaseDialog.close();if(lockDialog.open)lockDialog.close();selectNewlyAvailable(id);refreshProgressionUI();announceUnlocks(result.unlocked,"Purchased with earned coins.");
});
$("btn-lock-buy").addEventListener("click",()=>confirmBuy(lockFighterId));
async function requestTrial(id,btn,status){
 if(btn.disabled||btn.hidden)return;
 btn.disabled=true;
 const completion=await showRewardedAd(()=>{
  const result=progression.grantTrial(id);
  if(!result.ok){status.textContent=result.reason;return;}
  if(lockDialog.open&&lockFighterId===id)lockDialog.close();
  if(shopDialog.open)$("shop-status").textContent="Trial ready for 1 match.";
  selectNewlyAvailable(id);refreshProgressionUI();
 });
 if(!completion.ok)status.textContent=completion.reason;
 if(btn.isConnected)btn.disabled=!!progression.snapshot().trial;
}
$("btn-lock-trial").addEventListener("click",()=>requestTrial(lockFighterId,$("btn-lock-trial"),$("fighter-lock-status")));
function announceUnlocks(ids,note){
 for(const id of ids||[])if(FIGHTER_BY_ID[id])announceQueue.push({id,note});
 if(!unlockDialog.open)showNextUnlock();
}
function showNextUnlock(){
 const next=announceQueue.shift();if(!next)return;
 const f=FIGHTER_BY_ID[next.id];
 $("new-fighter-img").src=portraitUrl(f);$("new-fighter-img").alt=f.name;
 $("new-fighter-name").textContent=f.name;$("new-fighter-note").textContent=next.note;
 showDialog(unlockDialog);
}
$("btn-unlock-continue").addEventListener("click",()=>unlockDialog.close());
unlockDialog.addEventListener("close",()=>{if(announceQueue.length)requestAnimationFrame(showNextUnlock);});
refreshProgressionCounters();

function renderRoster() {
  rosterGridEl.innerHTML = "";
  const all = ALL_FIGHTERS.filter(f=>FIGHTER_IDS.includes(f.id)&&(state.activeFaction==="ALL"||f.faction===state.activeFaction));
  const rank=new Map(TOWER_IDS.map((id,i)=>[id,i]));
  const owned=all.filter(f=>progression.isUnlocked(f.id));
  const locked=all.filter(f=>!progression.isUnlocked(f.id)).sort((a,b)=>(rank.get(a.id)??999)-(rank.get(b.id)??999));
  const list=state.mode==="ladder"?owned:[...owned,...locked];

  list.forEach((fighter) => {
    const card = document.createElement("div");
    const owned=progression.isUnlocked(fighter.id),ticket=progression.snapshot().trial===fighter.id,locked=!owned&&!ticket;
    const hint=progression.hint(fighter.id);
    card.className = "roster-card" +
      (locked?" fighter-locked":ticket?" fighter-trial":"") +
      (fighter.isBoss ? " boss-tile" : "") +
      (fighter.id === state.p1Id ? " selected-p1" : "") +
      (state.mode!=="ladder"&&fighter.id === state.p2Id ? " selected-p2" : "");
    card.dataset.id = fighter.id; card.tabIndex=0; card.setAttribute("role","button"); card.setAttribute("aria-label",fighter.name+(locked?" — locked. "+hint.full:ticket?" — trial ready":"")); card.title=fighter.name+" • "+(ticket?"ONE-MATCH TRIAL":hint.full); card.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();card.click();}});

    if (fighter.id === state.p1Id) {
      const b = document.createElement("span");
      b.className = "roster-badge"; b.textContent = "P1";
      card.appendChild(b);
    }
    if (state.mode!=="ladder" && fighter.id === state.p2Id) {
      const b = document.createElement("span");
      b.className = "roster-badge p2"; b.textContent = "P2";
      card.appendChild(b);
    }
    // v0.6.1: MK sticker removed — all 32/32 fighters are MK-animated, so portraits stay clear
    if (fighter.isBoss) {
      const b = document.createElement("span");
      b.className = "roster-badge boss"; b.textContent = "BOSS";
      card.appendChild(b);
    }

    const img = document.createElement("img");
    img.src = portraitUrl(fighter);
    img.alt = fighter.name;
    img.loading = "lazy";
    card.appendChild(img);

    const nm = document.createElement("div");
    nm.className = "roster-card-name";
    nm.textContent = fighter.name;
    if(locked){
      nm.classList.add("lock-name");
      const lock=document.createElement("span");lock.className="roster-lock-icon";lock.setAttribute("aria-hidden","true");lock.textContent="🔒";card.appendChild(lock);
      const tip=document.createElement("small");tip.className="roster-lock-hint";tip.textContent="WIN TOWER";nm.appendChild(tip);
    }else if(ticket){
      const mark=document.createElement("span");mark.className="roster-trial-label"; mark.textContent="TRIAL";card.appendChild(mark);
    }
    card.appendChild(nm);

    card.addEventListener("click", () => {
      sound.unlock();
      if (state.activeSlot === 1) {
        if (!canSelectP1(fighter.id)) {
          openLockDetails(fighter.id,owned?"DoomZilla can be played in Versus or Training.":ticket?"Your trial is available in Versus or Training.":"");
          return;
        }
        state.p1Id = fighter.id;
        if (state.mode === "versus" || state.mode === "training") {
          state.activeSlot = 2;
        }
      } else {
        if (state.mode === "boss") return;
        if(locked){openLockDetails(fighter.id);return;}
        state.p2Id = fighter.id;
      }
      updateSelectPreview();
      renderRoster();
    });

    rosterGridEl.appendChild(card);
  });
}

function updateSelectPreview() {
  const p1 = FIGHTER_BY_ID[state.p1Id] || FIGHTER_BY_ID.ironwolf;
  const p2 = FIGHTER_BY_ID[state.p2Id] || FIGHTER_BY_ID.prism_veil;
  const sp1 = getSpecialForFighter(p1);
  $("slot-p1").querySelector(".slot-tag").textContent=progression.canTrial(p1.id,state.mode)?"P1 • ONE-MATCH TRIAL":"P1 • YOUR FIGHTER";
  const sp2 = getSpecialForFighter(p2);

  document.getElementById("p1-preview-img").src = portraitUrl(p1);
  document.getElementById("p1-preview-img").alt = p1.name + " portrait";
  document.getElementById("p1-preview-name").textContent = p1.name;
  document.getElementById("p1-preview-power").textContent = "SUPER: " + (KITS[p1.id]?.super[0]||sp1.label);
  const pr1 = getFighterProfile(p1);
  const s1El = document.getElementById("p1-preview-stats");
  if (s1El) s1El.innerHTML = '<span class="arch-pill">' + pr1.archetype + '</span><span class="stat-chip">PWR<span class="stat-bar pwr"><i style="width:' + pr1.pwr + '%"></i></span></span><span class="stat-chip">SPD<span class="stat-bar spd"><i style="width:' + pr1.spd + '%"></i></span></span><span class="stat-chip">ARM<span class="stat-bar arm"><i style="width:' + pr1.arm + '%"></i></span></span>';

  document.getElementById("p2-preview-img").src = portraitUrl(p2);
  document.getElementById("p2-preview-img").alt = p2.name + " portrait";
  document.getElementById("p2-preview-name").textContent = p2.name;
  document.getElementById("p2-preview-power").textContent =
    "SUPER: " + (KITS[p2.id]?.super[0]||sp2.label);
  const pr2 = getFighterProfile(p2);
  const s2El = document.getElementById("p2-preview-stats");
  if (s2El) s2El.innerHTML = '<span class="stat-chip">PWR<span class="stat-bar pwr"><i style="width:' + pr2.pwr + '%"></i></span></span><span class="stat-chip">SPD<span class="stat-bar spd"><i style="width:' + pr2.spd + '%"></i></span></span><span class="stat-chip">ARM<span class="stat-bar arm"><i style="width:' + pr2.arm + '%"></i></span></span><span class="arch-pill">' + pr2.archetype + '</span>';

  document.getElementById("slot-p1").classList.toggle("active-slot", state.activeSlot === 1);
  document.getElementById("slot-p2").classList.toggle("active-slot", state.activeSlot === 2);

  const stepEl = document.getElementById("select-step-title");
  if (state.mode === "boss") {
    stepEl.textContent = "PICK YOUR CHAMPION TO FACE DOOMZILLA";
  } else if (state.mode === "ladder") {
    stepEl.textContent = "CHOOSE YOUR FIGHTER";
  } else {
    stepEl.textContent = state.activeSlot === 1 ? "STEP 1: PICK YOUR FIGHTER" : "STEP 2: PICK OPPONENT OR RANDOM";
  }
}

document.getElementById("slot-p1").addEventListener("click", () => {
  state.activeSlot = 1;
  updateSelectPreview();
});
document.getElementById("slot-p2").addEventListener("click", () => {
  if (state.mode === "versus" || state.mode === "training") {
    state.activeSlot = 2;
    updateSelectPreview();
  }
});

document.getElementById("btn-random-opponent").addEventListener("click", () => {
  sound.unlock();
  if (state.mode === "boss") return;
  const pool = HEROES.filter((h) => FIGHTER_IDS.includes(h.id)&&h.id !== state.p1Id);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  state.p2Id = pick.id;
  updateSelectPreview();
  renderRoster();
});

// ============================================================================
// MODE NAVIGATION
// ============================================================================
async function openSelect(mode) {
  if(mode==="boss"||(mode==="ladder"&&!getTower(state.towerPrizeId))){openTowers(mode==="boss"?BOSS_ID:null);return;}
  const request=++selectRequest;
  sound.unlock();
  state.mode = mode;
  state.activeSlot = 1;
  state.activeFaction = "ALL";
  ensurePlayableChoice();

  const labelEl = document.getElementById("select-mode-label");
  const randBtn = document.getElementById("btn-random-opponent");

  const towerPick=mode==="ladder";
  screens.select.classList.toggle("tower-select-mode",towerPick);
  $("btn-select-back").textContent=towerPick?"← TOWERS":"← TITLE";
  $("btn-start-fight").textContent=towerPick?"CLIMB →":"FIGHT!";
  if (towerPick) {
    const t=getTower(state.towerPrizeId);
    labelEl.textContent="WIN: "+FIGHTER_BY_ID[t.id].name+" • "+t.floors+" FIGHTS";
    state.p2Id=t.id;
    randBtn.classList.add("hidden");
  } else if (mode === "survival") {
    labelEl.textContent = "SURVIVAL • 5/10/15/20/30 WIN BONUSES";
    const pool = HEROES.filter((h) => FIGHTER_IDS.includes(h.id)&&h.id !== state.p1Id);
    state.p2Id = pool[Math.floor(Math.random() * pool.length)].id;
    state.survivalStreak = 0;
    state.survivalHpRatio = 1.0;
    randBtn.classList.add("hidden");
  } else if (mode === "training") {
    labelEl.textContent = "TRAINING MODE";
    if (state.p2Id === state.p1Id) state.p2Id = FIGHTER_IDS.find(x=>x!==state.p1Id);
    randBtn.classList.remove("hidden");
  } else {
    labelEl.textContent = "VERSUS";
    if (state.p2Id === state.p1Id) state.p2Id = FIGHTER_IDS.find(x=>x!==state.p1Id);
    randBtn.classList.remove("hidden");
  }

  stagePicker.value = state.stageId;
  renderFactionTabs();
  updateSelectPreview();
  renderRoster();
  if(!portraitBatchReady) await portraitReady;
  if(request===selectRequest) showScreen("select");
}

document.getElementById("btn-select-back").addEventListener("click", () => state.mode==="ladder"?openTowers(state.towerPrizeId):showScreen("title"));

function renderTowers(){
 const list=$("towers-list"),scroll=list.scrollLeft;list.replaceChildren();
 for(const id of TOWER_IDS){
  const t=getTower(id),f=FIGHTER_BY_ID[id],own=progression.isUnlocked(id),boss=id===BOSS_ID;
  const card=document.createElement("article");card.className="prize-tower-card tier-"+t.stars+(boss?" boss-prize":"")+(own?" owned":"");card.dataset.towerId=id;
  card.innerHTML='<div class="prize-index">'+(boss?'FINAL BOSS':('TOWER '+String(t.order+1).padStart(2,"0")))+'</div><div class="prize-illustration" aria-hidden="true"><div class="prize-portrait-wrap"><img src="'+portraitUrl(f)+'" alt=""></div><div class="prize-spire"></div><div class="prize-tower-stacks">'+Array.from({length:t.floors},(_,i)=>'<i style="--level:'+i+'"></i>').join("")+'</div></div><h3>'+(boss?'DOOMZILLA CHALLENGE':'WIN: '+f.name)+'</h3><div class="prize-difficulty" aria-label="'+t.stars+' out of 3 difficulty stars">'+'★'.repeat(t.stars)+'<span>'+'★'.repeat(3-t.stars)+'</span> <small>'+t.floors+' FIGHTS</small></div><div class="prize-owned">'+(own?'UNLOCKED ✓':'🔒 PRIZE FIGHTER')+'</div><button type="button" class="btn-fight climb-tower">'+(own?'REPLAY':'CLIMB')+' →</button>';
  card.querySelector("button").addEventListener("click",()=>{state.towerPrizeId=id;openSelect("ladder");});
  list.appendChild(card);
 }
 list.scrollLeft=scroll;
}
function openTowers(focusId=null){
 sound.unlock();selectRequest++;renderTowers();showScreen("towers");
 if(focusId&&getTower(focusId)){const card=$("towers-list").querySelector('[data-tower-id="'+focusId+'"]');if(card)card.scrollIntoView({block:"nearest",inline:"center"});}
 else $("towers-list").scrollLeft=0;
}
$("btn-towers-back").addEventListener("click",()=>showScreen("title"));
for(const [id,d] of [["btn-towers-left",-1],["btn-towers-right",1]])$(id).addEventListener("click",()=>{$("towers-list").scrollBy({left:d*($("towers-list").clientWidth*.8),behavior:"smooth"});});
$("towers-list").addEventListener("wheel",e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();e.currentTarget.scrollLeft+=e.deltaY;}},{passive:false});
function resetTowerRun(newQueue=false){
 const t=getTower(state.towerPrizeId);if(!t)return false;
 if(newQueue){
  const pool=FIGHTER_IDS.filter(id=>id!==state.p1Id&&id!==t.id&&id!==BOSS_ID);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  state.ladderQueue=[...pool.slice(0,t.floors-1),t.id];
 }
 state.ladderIndex=0;state.towerStats={totalTime:0,maxCombo:0,kos:0};state.towerWonRungs=new Set();state.p2Id=state.ladderQueue[0];state.stageId="iron_citadel";
 return true;
}
function renderTowerScreen() {
  const p1=FIGHTER_BY_ID[state.p1Id]||FIGHTER_BY_ID.ironwolf;
  const floor=state.ladderIndex+1;
  const total=state.ladderQueue.length,prize=FIGHTER_BY_ID[state.towerPrizeId];
  $("tower-progress-badge").textContent="FLOOR "+floor+" / "+total;
  $("tower-prize-label").textContent="WIN: "+prize.name+" • +500 ◆ BONUS";
  $("tower-header-title").textContent=prize.id===BOSS_ID?"DOOMZILLA CHALLENGE":prize.name+" TOWER";
  $("tower-player-card").innerHTML='<img src="'+portraitUrl(p1)+'" alt="'+p1.name+'"><div class="citadel-kicker">CHALLENGER</div><strong>'+p1.name+'</strong><span>'+shopRole(p1)+'</span><div class="citadel-earn">CLEAR BONUS<br><b>+500 ◆</b></div><span>'+state.towerWonRungs.size+' OF '+total+' DEFEATED</span>';
  const rungs=$("tower-rungs");rungs.replaceChildren();rungs.style.gridTemplateRows="repeat("+total+",minmax(0,1fr))";
  [...state.ladderQueue].reverse().forEach((fid,rev)=>{
    const idx=state.ladderQueue.length-1-rev,opp=FIGHTER_BY_ID[fid]||PROTOTYPE_FALLBACK;
    const cleared=state.towerWonRungs.has(idx),current=idx===state.ladderIndex,prizeFloor=idx===total-1;
    const div=document.createElement("div");div.className="tower-rung"+(cleared?" cleared":"")+(current?" current":"")+(opp.isBoss?" boss":"")+(prizeFloor?" prize-floor":"");
    div.dataset.floor=idx+1;div.style.setProperty("--taper",(100-idx*3)+"%");
    div.innerHTML='<span class="citadel-floor">'+String(idx+1).padStart(2,"0")+'</span><img src="'+portraitUrl(opp)+'" alt="'+opp.name+'"><div class="rung-meta"><div class="rung-name">'+opp.name+'</div><div class="rung-status">'+(cleared?"✓ DEFEATED":current?"▶ NEXT FIGHT":"UPCOMING")+'</div></div>'+(prizeFloor?'<span class="citadel-boss-tag">'+(opp.isBoss?"BOSS":"PRIZE")+'</span>':'');
    if(current){const marker=document.createElement("div");marker.className="citadel-marker"+(idx>0?" climb":"");marker.innerHTML='<img src="'+portraitUrl(p1)+'" alt="Your fighter"><span>YOU</span>';div.appendChild(marker);}
    rungs.appendChild(div);
  });
  showScreen("tower");
  if(rungs.children.length>1){const step=Math.abs(rungs.children[1].offsetTop-rungs.children[0].offsetTop);rungs.style.setProperty("--floor-rise",step+"px");}
}
document.getElementById("btn-tower-back").addEventListener("click", () => openTowers(state.towerPrizeId));
document.getElementById("btn-tower-fight").addEventListener("click", launchCurrentFight);

function launchCurrentFight() {
  if(launchPending)return;
  if(state.mode==="ladder"&&(!getTower(state.towerPrizeId)||!state.ladderQueue.length||state.p2Id!==state.ladderQueue[state.ladderIndex]))return;
  if(!canSelectP1(state.p1Id)){
    const expired=state.p1Id;
    state.activeSlot=1;ensurePlayableChoice();showScreen("select");
    if(FIGHTER_BY_ID[expired])openLockDetails(expired,"Trial expired or fighter unavailable in this mode. Choose an unlocked fighter.");
    return;
  }
  sound.unlock();
  const isTrial=progression.consumeTrial(state.p1Id,state.mode);
  activeMatch={id:nextMatchId(),mode:state.mode,trial:isTrial,finished:false};lastReward=null;
  launchPending=true;
  $("btn-pause-restart").classList.toggle("hidden",isTrial);
  $("btn-pause-select").textContent=state.mode==="ladder"?"TOWERS":"CHARACTER SELECT";
  $("btn-rematch").classList.toggle("hidden",isTrial);
  $("btn-double-coins").classList.add("hidden");
  $("modal-rewards").classList.add("hidden");
  refreshProgressionCounters();
  const p1 = FIGHTER_BY_ID[state.p1Id] || FIGHTER_BY_ID.ironwolf
  const p2 = FIGHTER_BY_ID[state.p2Id] || FIGHTER_BY_ID.prism_veil
  const stage = STAGE_BY_ID[p2.isBoss ? "iron_citadel" : state.stageId] || STAGES[0];

  document.getElementById("hud-p1-portrait").src = portraitUrl(p1);
  document.getElementById("hud-p1-name").textContent = p1.name;
  document.getElementById("hud-p2-portrait").src = portraitUrl(p2);
  document.getElementById("hud-p2-name").textContent = p2.name;
  configureV3Icons(p1.id);
  document.getElementById("match-end-modal").classList.add("hidden");
  document.getElementById("pause-modal").classList.add("hidden");
  document.getElementById("movelist-modal").classList.add("hidden");

  const survEl = document.getElementById("survival-badge");
  const trEl = document.getElementById("training-bar");
  const rec = loadRecords();
  if (state.mode === "survival") {
    survEl.textContent = "SURVIVAL STREAK: " + state.survivalStreak + " • BEST: " + rec.bestStreak;
    survEl.classList.remove("hidden");
  } else {
    survEl.classList.add("hidden");
  }
  trEl.classList.toggle("hidden", state.mode !== "training");

  showScreen("fight");
  engine.resize();
  engine.startMatch(p1, p2, stage, state.difficulty, {
    training: state.mode === "training",
    carryHpRatio: state.mode === "survival" ? state.survivalHpRatio : null,
  }).catch(err => {
    if(isTrial)progression.grantTrial(p1.id); // a failed load is not a played match
    activeMatch=null;console.error(err);
    engine.stop();
    engine._showBanner("MODEL LOAD FAILED", err.message || "Reload and try again", "#ff3a5c", 0);
  }).finally(()=>{launchPending=false;});
}

document.getElementById("btn-start-fight").addEventListener("click", () => {
  if (state.mode === "ladder") {
    if(resetTowerRun(true))renderTowerScreen();
  } else {
    launchCurrentFight();
  }
});

// ============================================================================
// HUD & MATCH END
// ============================================================================
function updateHud(h) {
  const percent = (hp,max) => Math.min(100,Math.max(0, hp / Math.max(1,max) * 100));
  const p1Pct = percent(h.p1Hp,h.p1MaxHp);
  document.getElementById("hud-p1-hp").style.width = p1Pct + "%";
  document.querySelector(".hud-p1")?.classList.toggle("rage-active", p1Pct > 0 && p1Pct <= 28);
  document.getElementById("hud-p1-hp-drain").style.width = percent(h.p1DisplayHp,h.p1MaxHp) + "%";
  const hm1 = document.getElementById("hud-p1-meter");
  hm1.style.width = Math.min(100, h.p1Meter) + "%";
  hm1.classList.toggle("super-ready", h.p1Meter >= 100);

  const p2Pct = percent(h.p2Hp,h.p2MaxHp);
  document.getElementById("hud-p2-hp").style.width = p2Pct + "%";
  document.querySelector(".hud-p2")?.classList.toggle("rage-active", p2Pct > 0 && p2Pct <= 28);
  document.getElementById("hud-p2-hp-drain").style.width = percent(h.p2DisplayHp,h.p2MaxHp) + "%";
  const hm2 = document.getElementById("hud-p2-meter");
  hm2.style.width = Math.min(100, h.p2Meter) + "%";
  hm2.classList.toggle("super-ready", h.p2Meter >= 100);

  document.getElementById("hud-round").textContent = "R" + h.round;
  document.getElementById("hud-timer").textContent = String(h.timer).padStart(2, "0");

  const p1Orbs = document.querySelectorAll("#hud-p1-orbs .orb");
  p1Orbs.forEach((o, i) => o.classList.toggle("won", i < h.p1Wins));
  const p2Orbs = document.querySelectorAll("#hud-p2-orbs .orb");
  p2Orbs.forEach((o, i) => o.classList.toggle("won", i < h.p2Wins));

  updateV3Cooldowns(h);
  const spBtn = document.getElementById("btn-special");
  spBtn.classList.toggle("ready", !!h.specialReady);

  const c1 = document.getElementById("combo-p1");
  if (h.p1Combo >= 2) {
    c1.classList.remove("hidden");
    document.getElementById("combo-p1-num").textContent = h.p1Combo + " HITS!";
    document.getElementById("combo-p1-name").textContent = h.p1ComboName || "KOMBO CHAIN";
  } else {
    c1.classList.add("hidden");
  }

  const c2 = document.getElementById("combo-p2");
  if (h.p2Combo >= 2) {
    c2.classList.remove("hidden");
    document.getElementById("combo-p2-num").textContent = h.p2Combo + " HITS!";
  } else {
    c2.classList.add("hidden");
  }
}

function showMatchEnd(res) {
  if(!activeMatch||activeMatch.finished)return; // engine callback must be idempotent
  activeMatch.finished=true;
  const modal = document.getElementById("match-end-modal");
  const winner = res.winnerSide === 1 ? FIGHTER_BY_ID[state.p1Id] : FIGHTER_BY_ID[state.p2Id];
  const prof = getFighterProfile(winner);
  const rec = loadRecords();

  if (res.maxCombo && res.maxCombo > rec.bestCombo) rec.bestCombo = res.maxCombo;
  if (res.winnerSide === 1) {
    rec.wins++;
    if (res.wasBoss) rec.doomDefeats++;
    if (state.mode === "ladder"&&!state.towerWonRungs.has(state.ladderIndex)) {
      state.towerWonRungs.add(state.ladderIndex);
      state.towerStats.totalTime += (res.matchTimeSec || 0);
      state.towerStats.maxCombo = Math.max(state.towerStats.maxCombo, res.maxCombo || 0);
      state.towerStats.kos += res.p1Wins || 2;
      if (state.towerWonRungs.size === state.ladderQueue.length) rec.towerClears++;
    } else if (state.mode === "survival") {
      state.survivalStreak++;
      if (state.survivalStreak > rec.bestStreak) rec.bestStreak = state.survivalStreak;
      state.survivalHpRatio = Math.min(1.0, (res.p1HpRatio || 0.5) + 0.35);
    }
  } else if (state.mode === "survival") {
    state.survivalStreak = 0;
    state.survivalHpRatio = 1.0;
  }
  saveRecords(rec);

  const isGrandChamp = state.mode === "ladder" && res.winnerSide === 1 && state.ladderIndex + 1 >= state.ladderQueue.length && state.towerWonRungs.size === state.ladderQueue.length;
  lastReward=progression.awardMatch(res,{id:activeMatch.id,mode:activeMatch.mode,ladderCleared:isGrandChamp,towerPrizeId:state.towerPrizeId,opponentId:state.p2Id,survivalStreak:state.survivalStreak});
  const coinText=$("modal-rewards"),doubleBtn=$("btn-double-coins");
  coinText.classList.toggle("hidden",!lastReward.ok);
  doubleBtn.classList.toggle("hidden",!lastReward.ok);doubleBtn.hidden=!nativeAds.rewardReady();doubleBtn.disabled=false;doubleBtn.textContent="WATCH AD • 2× COINS";
  if(lastReward.ok)nativeAds.matchCompleted(activeMatch.id,activeMatch.mode);else nativeAds.setScreen("results");
  if(lastReward.ok)coinText.textContent="◆ +"+lastReward.amount+" COINS"+(lastReward.bonus?" (+"+lastReward.bonus+" BONUS)":"")+(lastReward.perfect?" • "+lastReward.perfect+" PERFECT":"")+(lastReward.superFinish?" • SUPER FINISH":"")+" • BALANCE: "+coinLabel(lastReward.coins);
  modal.classList.toggle("citadel-victory",isGrandChamp);
  refreshProgressionCounters();
  document.getElementById("modal-title").textContent = isGrandChamp ? ("GRAND CHAMPION: " + winner.name + "!") : (winner.name + " WINS!");
  document.getElementById("modal-subtitle").textContent =
    isGrandChamp ? "TOWER CONQUERED! • +500 ◆ CLEAR BONUS" : state.mode==="ladder"&&res.winnerSide!==1?"TOWER LOST • RESTART FROM FLOOR 1"
    : (res.winnerSide === 1 && res.wasBoss ? "DOOMZILLA DEFEATED!"
    : (state.mode === "survival" && res.winnerSide === 1 ? ("SURVIVAL STREAK: " + state.survivalStreak + " (+35% HP)") : "COMBAT COMPLETE"));
  document.getElementById("modal-quote").textContent = '"' + prof.quote + '"';
  document.getElementById("modal-winner-img").src = portraitUrl(winner);
  document.getElementById("modal-score").textContent = res.p1Wins + " — " + res.p2Wins;

  const extraEl = document.getElementById("modal-extra-stats");
  if (isGrandChamp) {
    extraEl.textContent = "TOWER TIME: " + state.towerStats.totalTime + "s • MAX COMBO: " + state.towerStats.maxCombo + " • KOs: " + state.towerStats.kos + " • CLEARS: " + rec.towerClears;
    extraEl.classList.remove("hidden");
  } else if (state.mode === "survival") {
    extraEl.textContent = "STREAK: " + state.survivalStreak + " • BEST SURVIVAL STREAK: " + rec.bestStreak;
    extraEl.classList.remove("hidden");
  } else {
    extraEl.classList.add("hidden");
  }

  const nextBtn = document.getElementById("btn-next-ladder");
  const hasNextLadder = state.mode === "ladder" && res.winnerSide === 1 && state.ladderIndex + 1 < state.ladderQueue.length;
  nextBtn.classList.toggle("hidden", !hasNextLadder);
  const survBtn = document.getElementById("btn-next-survival");
  survBtn.classList.toggle("hidden", !(state.mode === "survival" && res.winnerSide === 1));
  $("btn-rematch").classList.toggle("hidden",!!activeMatch.trial||isGrandChamp||hasNextLadder||(state.mode==="survival"&&res.winnerSide===1));
  $("btn-rematch").textContent=state.mode==="ladder"?"RESTART TOWER":"REMATCH";
  $("btn-back-select").textContent=state.mode==="ladder"?"TOWERS":"CHARACTER SELECT";
  modal.classList.remove("hidden");
  if(lastReward.ok&&lastReward.unlocked.length)announceUnlocks(lastReward.unlocked,"Tower conquered. This fighter is yours!");
  if(state.mode==="ladder"&&res.winnerSide!==1)resetTowerRun(false);
}
$("btn-double-coins").addEventListener("click",async()=>{
 const receipt=lastReward,btn=$("btn-double-coins");if(resultTransitionPending||!nativeAds.rewardReady()||!receipt?.ok||btn.disabled||btn.hidden)return;
 const id=receipt.id;btn.disabled=true;
 const stillHere=()=>lastReward?.id===id&&!$("match-end-modal").classList.contains("hidden");
 const completion=await showRewardedAd(()=>{
  const result=progression.doubleCoins(id);
  if(result.ok&&stillHere()){btn.hidden=true;$("modal-rewards").textContent="◆ +"+(receipt.amount+result.extra)+" COINS • REWARD DOUBLED • BALANCE: "+result.coins;btn.textContent="✓ DOUBLE COINS CLAIMED";}
  refreshProgressionCounters();
 });
 if(!completion.ok&&stillHere()){
  $("modal-rewards").textContent="◆ +"+receipt.amount+" COINS • BALANCE: "+progression.snapshot().coins+" • "+completion.reason;
  btn.disabled=false;
 }
});


let resultTransitionPending=false;
async function leaveResults(action){
 if(resultTransitionPending||$("match-end-modal").classList.contains("hidden"))return;
 resultTransitionPending=true;
 try{if(lastReward?.ok&&activeMatch?.finished)await nativeAds.betweenMatches(activeMatch.id);action();}
 finally{resultTransitionPending=false;}
}
document.getElementById("btn-rematch").addEventListener("click",()=>{if(resultTransitionPending||$("btn-rematch").classList.contains("hidden")||activeMatch?.trial)return;if(state.mode==="ladder")leaveResults(()=>{$("match-end-modal").classList.add("hidden");engine.stop();renderTowerScreen();});else launchCurrentFight();});
document.getElementById("btn-next-ladder").addEventListener("click", () => {
  if(resultTransitionPending||$("btn-next-ladder").classList.contains("hidden")||$("match-end-modal").classList.contains("hidden"))return;
  leaveResults(()=>{
    $("btn-next-ladder").classList.add("hidden");
    state.ladderIndex++;
    state.p2Id = state.ladderQueue[state.ladderIndex];
    const st = state.p2Id === "lord_doom" ? STAGES[0] : STAGES[(state.ladderIndex + 1) % STAGES.length];
    state.stageId = st.id;
    document.getElementById("match-end-modal").classList.add("hidden");
    engine.stop();
    renderTowerScreen();
  });
});
document.getElementById("btn-next-survival").addEventListener("click", () => {
  if(resultTransitionPending||$("btn-next-survival").classList.contains("hidden")||launchPending)return;
  $("btn-next-survival").classList.add("hidden");
  const pool = HEROES.filter((h) => h.id !== state.p1Id && h.id !== state.p2Id);
  state.p2Id = pool[Math.floor(Math.random() * pool.length)].id;
  state.stageId = STAGES[Math.floor(Math.random() * STAGES.length)].id;
  launchCurrentFight();
});
document.getElementById("btn-back-select").addEventListener("click", () => {
  leaveResults(()=>{
    engine.stop();
    document.getElementById("match-end-modal").classList.add("hidden");
    if(state.mode==="ladder")openTowers(state.towerPrizeId);else showScreen("select");
  });
});
function clearPauseInput(){
  keysDown.clear();engine.setJoystick(0,0);engine.setBlock(false);
  engine.queuedAttack=null;engine.queuedAttackTimer=0;engine.queuedDash=0;
  joyKnob.style.transform="translate(0px, 0px)"; updateJoyVisuals(0,0);
}
function openPauseMenu() {
  if(!screens.fight.classList.contains("active")||!engine.running||engine.phase==="match_end")return;
  clearPauseInput();
  document.getElementById("movelist-modal").classList.add("hidden");
  engine.setPaused(true);
  document.getElementById("btn-pause-sound").textContent = sound.muted ? "SOUND: OFF" : "SOUND: ON";
  document.getElementById("pause-modal").classList.remove("hidden");
}
function closePauseMenu() {
  clearPauseInput();
  document.getElementById("pause-modal").classList.add("hidden");
  document.getElementById("movelist-modal").classList.add("hidden");
  engine.setPaused(false);
}
function openMoveList() {
  engine.setPaused(true);
  const p1 = FIGHTER_BY_ID[state.p1Id] || FIGHTER_BY_ID.ironwolf
  const sp = getSpecialForFighter(p1);
  const pr = getFighterProfile(p1);
  document.getElementById("movelist-fighter-title").textContent = p1.name + " — " + pr.archetype;
  const kit=KITS[p1.id];
  document.getElementById("movelist-content").innerHTML=
   '<div class="ml-box"><h4>CONTROLS</h4><div class="ml-row"><span>Move / jump / crouch</span><span class="ml-cmd">ARROWS / WASD</span></div>'+Object.values(CONTROL_DESCS).map(([k,v,n,key])=>'<div class="ml-row"><span class="mini-icon">'+icon(k,v)+n+'</span><span class="ml-cmd">'+key+'</span></div>').join("")+'<div class="ml-row"><span>Diagonal jump</span><span class="ml-cmd">NW/NE or W+A/D</span></div><div class="ml-row"><span>Guard</span><span class="ml-cmd">SHIFT</span></div></div>'+
   '<div class="ml-box"><h4>'+p1.name+' POWERS</h4>'+kit.powers.map(([cmd,label,kind,cd],i)=>'<div class="ml-row"><span class="mini-icon">'+icon(kind)+label+'</span><span class="ml-cmd">'+(i+1)+' • '+cd+'s</span></div>').join("")+
   kit.combos.map(([name],i)=>'<div class="ml-row"><span class="mini-icon">'+icon(i?"combo2":"combo")+name+'</span><span class="ml-cmd">'+(i+5)+'</span></div>').join("")+'<div class="ml-row"><span class="mini-icon">'+icon("burst")+kit.super[0]+'</span><span class="ml-cmd">SPACE • 100%</span></div><p>'+kit.passive+'</p></div>';
  document.getElementById("pause-modal").classList.add("hidden");
  document.getElementById("movelist-modal").classList.remove("hidden");
}

document.getElementById("btn-quit-fight").addEventListener("click", openPauseMenu);
document.getElementById("btn-pause-resume").addEventListener("click", closePauseMenu);
document.getElementById("btn-pause-moves").addEventListener("click", openMoveList);
document.getElementById("btn-hud-moves").addEventListener("click",()=>{clearPauseInput();openMoveList();});
document.getElementById("btn-pause-touch").addEventListener("click",e=>{
  const on=screens.fight.classList.toggle("touch-mode");
  e.currentTarget.textContent="TOUCH PAD: "+(on?"ON":"OFF");
  e.currentTarget.setAttribute("aria-pressed",String(on));
});
document.getElementById("btn-movelist-close").addEventListener("click", openPauseMenu);
document.getElementById("btn-pause-restart").addEventListener("click",()=>{if(!activeMatch?.trial)launchCurrentFight();});
document.getElementById("btn-pause-select").addEventListener("click", () => {
  closePauseMenu(); engine.stop(); state.mode==="ladder"?openTowers(state.towerPrizeId):showScreen("select");
});
document.getElementById("btn-pause-title").addEventListener("click", () => {
  closePauseMenu(); engine.stop(); showScreen("title");
});
document.getElementById("btn-pause-sound").addEventListener("click", (e) => {
  sound.unlock();
  const muted = sound.toggleMute();
  e.currentTarget.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
  const topMute = document.getElementById("btn-mute");
  if (topMute) { topMute.innerHTML = muted ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'; topMute.classList.toggle("muted", muted); }
});

document.querySelectorAll("#training-bar .tr-btn[data-dummy]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#training-bar .tr-btn[data-dummy]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    engine.setTrainingDummy(btn.dataset.dummy);
  });
});
document.getElementById("btn-tr-meter").addEventListener("click", () => engine.refillTrainingMeter());
document.getElementById("btn-tr-moves").addEventListener("click", openMoveList);

renderRecordsBar();
document.getElementById("btn-mute").addEventListener("click", (e) => {
  sound.unlock();
  const muted = sound.toggleMute();
  e.currentTarget.innerHTML = muted ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' : '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  e.currentTarget.classList.toggle("muted", muted);
  e.currentTarget.setAttribute("aria-pressed", muted ? "true" : "false");
});

// ============================================================================
// MULTI-TOUCH CONTROLS: JOYSTICK + LEFT LEG ZONES + RIGHT HAND ZONES + SPECIAL + BLOCK
// ============================================================================
const joyBase = document.getElementById("joystick-base");
const joyKnob = document.getElementById("joystick-knob");
const joyGlow = document.getElementById("joy-sector-glow");
const joyArrows = Array.from(joyBase.querySelectorAll(".joy-arrow"));
let joyPointerId = null;
let lastFlickDir = 0;
let lastFlickTime = 0;
let prevHorizSector = 0;

// 8-way sector helper: maps normalized (nx, ny) -> { dir, deg } or null inside 18% deadzone
function getJoySector(nx, ny) {
  const mag = Math.hypot(nx, ny);
  if (mag < 0.18) return null;
  const deg = Math.atan2(ny, nx) * (180 / Math.PI); // -180..180, 0 = Right, -90 = Up
  if (deg >= -22.5 && deg < 22.5) return { dir: "E", cssRot: 90 };
  if (deg >= -67.5 && deg < -22.5) return { dir: "NE", cssRot: 45 };
  if (deg >= -112.5 && deg < -67.5) return { dir: "N", cssRot: 0 };
  if (deg >= -157.5 && deg < -112.5) return { dir: "NW", cssRot: 315 };
  if (deg >= 157.5 || deg < -157.5) return { dir: "W", cssRot: 270 };
  if (deg >= 112.5 && deg < 157.5) return { dir: "SW", cssRot: 225 };
  if (deg >= 67.5 && deg < 112.5) return { dir: "S", cssRot: 180 };
  return { dir: "SE", cssRot: 135 };
}

function updateJoyVisuals(nx, ny) {
  const sec = getJoySector(nx, ny);
  if (!sec) {
    if (joyGlow) joyGlow.classList.remove("active");
    joyArrows.forEach((a) => a.classList.remove("active"));
    prevHorizSector = 0;
    return;
  }
  if (joyGlow) {
    joyGlow.classList.add("active");
    joyGlow.style.transform = "rotate(" + sec.cssRot + "deg)";
  }
  joyArrows.forEach((a) => a.classList.toggle("active", a.dataset.dir === sec.dir));

  // Double-flick E or W on the joystick triggers a crisp MK dash
  const horiz = sec.dir === "E" ? 1 : (sec.dir === "W" ? -1 : 0);
  if (horiz !== 0 && prevHorizSector === 0) {
    const now = performance.now();
    if (horiz === lastFlickDir && (now - lastFlickTime) < 280) {
      engine.triggerDash(horiz);
      lastFlickDir = 0;
    } else {
      lastFlickDir = horiz;
      lastFlickTime = now;
    }
  }
  prevHorizSector = horiz;
}

function getJoyMaxR() {
  const rect = joyBase.getBoundingClientRect();
  return Math.max(26, (rect.width || 96) * 0.36);
}

function updateJoystickFromClient(clientX, clientY) {
  const rect = joyBase.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxR = getJoyMaxR();
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  const nx = dx / maxR;
  const ny = dy / maxR;
  joyKnob.style.transform = "translate(" + dx + "px, " + dy + "px)";
  engine.setJoystick(nx, ny);
  updateJoyVisuals(nx, ny);
}

function resetJoystick() {
  joyPointerId = null;
  joyKnob.style.transform = "translate(0px, 0px)";
  engine.setJoystick(0, 0);
  updateJoyVisuals(0, 0);
}

joyBase.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  sound.unlock();
  joyPointerId = e.pointerId;
  joyBase.setPointerCapture(e.pointerId);
  updateJoystickFromClient(e.clientX, e.clientY);
});
joyBase.addEventListener("pointermove", (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.preventDefault();
  updateJoystickFromClient(e.clientX, e.clientY);
});
joyBase.addEventListener("pointerup", (e) => {
  if (e.pointerId === joyPointerId) resetJoystick();
});
joyBase.addEventListener("pointercancel", (e) => {
  if (e.pointerId === joyPointerId) resetJoystick();
});

// V3 icon-only mobile attack pad; names and key bindings remain discoverable in title/ARIA and move list.
const controls=document.querySelector(".right-controls-grid");
const normalButtons=[...controls.querySelectorAll(".attack-zone")];
for(const b of normalButtons){const [kind,variant,label,key]=CONTROL_DESCS[b.dataset.cmd];b.innerHTML=icon(kind,variant);b.title=label+" ("+key+")";b.setAttribute("aria-label",b.title);}
for(const [id,kind,label] of [["btn-block","shield","Guard (Shift)"],["btn-special","burst","Super (Space)"]]){
 const b=document.getElementById(id);b.innerHTML=icon(kind);b.title=label;b.setAttribute("aria-label",label);
}
for(let i=1;i<=4;i++){const b=document.createElement("button");b.className="attack-zone power-zone";b.dataset.cmd="POWER"+i;b.id="power-"+i;b.innerHTML=icon("burst");controls.appendChild(b);}
for(let i=1;i<=2;i++){const b=document.createElement("button");b.className="attack-zone combo-zone";b.dataset.cmd="COMBO"+i;b.id="combo-"+i;b.innerHTML=icon(i===1?"combo":"combo2");controls.appendChild(b);}
for(const id of ["zone-light-punch","zone-heavy-punch","zone-high-kick","zone-low-kick","power-1","power-2","power-3","power-4","btn-block","combo-1","combo-2","btn-special"])controls.appendChild(document.getElementById(id));
function configureV3Icons(id){
 const kit=KITS[id];if(!kit)return;
 for(let i=0;i<4;i++){const b=document.getElementById("power-"+(i+1));if(!b)continue;const [cmd,label,kind,cd]=kit.powers[i];b.dataset.cooldown=cmd;b.dataset.cdMax=cd;b.innerHTML=icon(kind);b.title=label+" ("+(i+1)+")";b.setAttribute("aria-label",b.title);b.style.setProperty("--accent",kit.color);}
 for(let i=0;i<2;i++){const b=document.getElementById("combo-"+(i+1));b.dataset.cooldown="COMBO"+(i+1);b.dataset.cdMax=2.25;b.title=kit.combos[i][0]+" ("+(i+5)+")";b.setAttribute("aria-label",b.title);}
 const b=document.getElementById("btn-special");b.title=kit.super[0]+" (Space)";b.setAttribute("aria-label",b.title);b.style.setProperty("--accent",kit.color);
 const panel=document.getElementById('power-move-hud');if(panel){panel.innerHTML='';const all=[...kit.powers.map(([key,name,kind,cd],i)=>({key,name,kind,cd,cmd:'POWER'+(i+1),hotkey:String(i+1)})),...kit.combos.map(([name],i)=>({key:'COMBO'+(i+1),name,kind:'combo',cd:2.25,cmd:'COMBO'+(i+1),hotkey:String(i+5)})),{key:'SUPER',name:kit.super[0],kind:'burst',cd:0,cmd:'SPECIAL',hotkey:'SPACE'}];
 for(const m of all){const b=document.createElement('button');b.setAttribute('aria-label',m.name+' ('+m.hotkey+')');b.dataset.cooldown=m.key;b.dataset.cdMax=m.cd||1;b.dataset.move=m.cmd;b.innerHTML='<kbd>'+m.hotkey+'</kbd><span>'+m.name+'</span><small>READY</small>';b.style.setProperty('--accent',kit.color);b.addEventListener('pointerdown',ev=>{ev.preventDefault();sound.unlock();engine.queueAttack(m.cmd)});panel.appendChild(b);}
 }
}
function updateV3Cooldowns(h){
 for(const b of document.querySelectorAll("#power-move-hud [data-cooldown],.right-controls-grid [data-cooldown]")){const t=h.p1Cooldowns?.[b.dataset.cooldown]||0;b.style.setProperty("--cooldown",Math.min(100,100*t/Number(b.dataset.cdMax||1))+"%");b.classList.toggle("cooling",t>.03);const status=b.querySelector("small");if(status){const v=b.dataset.cooldown==="SUPER"?(h.specialReady?"READY":"CHARGE"):t>.03?t.toFixed(1)+"s":"READY";if(status.textContent!==v)status.textContent=v;b.classList.toggle("current",h.p1Move===b.dataset.cooldown);}}
}
configureV3Icons(state.p1Id);

// Left Leg Attack Zones & Right Hand Attack Zones
document.querySelectorAll(".attack-zone").forEach((btn) => {
  const cmd = btn.dataset.cmd;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    sound.unlock();
    btn.classList.add("pressed");
    engine.queueAttack(cmd);
  });
  const release = () => btn.classList.remove("pressed");
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  btn.addEventListener("pointercancel", release);
});

// Special Power button
const specialBtn = document.getElementById("btn-special");
specialBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  sound.unlock();
  specialBtn.classList.add("pressed");
  engine.queueAttack("SPECIAL");
});
const releaseSpecial = () => specialBtn.classList.remove("pressed");
specialBtn.addEventListener("pointerup", releaseSpecial);
specialBtn.addEventListener("pointerleave", releaseSpecial);
specialBtn.addEventListener("pointercancel", releaseSpecial);

// Block button (hold)
const blockBtn = document.getElementById("btn-block");
blockBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  sound.unlock();
  blockBtn.classList.add("pressed");
  engine.setBlock(true);
});
const releaseBlock = () => {
  blockBtn.classList.remove("pressed");
  engine.setBlock(false);
};
blockBtn.addEventListener("pointerup", releaseBlock);
blockBtn.addEventListener("pointerleave", releaseBlock);
blockBtn.addEventListener("pointercancel", releaseBlock);

// ============================================================================
// KEYBOARD SUPPORT (FOR KEVIN'S MACBOOK AIR)
// ============================================================================
const keysDown = new Set();

function syncKeyboardJoystick() {
  if (joyPointerId !== null) return;
  let x = 0;
  let y = 0;
  if (keysDown.has("KeyA") || keysDown.has("ArrowLeft")) x -= 1;
  if (keysDown.has("KeyD") || keysDown.has("ArrowRight")) x += 1;
  if (keysDown.has("KeyW") || keysDown.has("ArrowUp")) y -= 1;
  if (keysDown.has("KeyS") || keysDown.has("ArrowDown")) y += 1;
  engine.setJoystick(x, y);
  const maxR = getJoyMaxR();
  const mag = Math.hypot(x, y) || 1;
  const kx = x !== 0 && y !== 0 ? (x / mag) * maxR : x * maxR;
  const ky = x !== 0 && y !== 0 ? (y / mag) * maxR : y * maxR;
  joyKnob.style.transform = "translate(" + kx + "px, " + ky + "px)";
  updateJoyVisuals(x, y);
}

window.addEventListener("keydown", (e) => {
  if (!screens.fight.classList.contains("active")) return;
  if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if(e.code==="Escape"){
    e.preventDefault();
    if(!document.getElementById("movelist-modal").classList.contains("hidden"))openPauseMenu();
    else if(!document.getElementById("pause-modal").classList.contains("hidden"))closePauseMenu();
    else openPauseMenu();
    return;
  }
  if(engine.paused)return;
  sound.unlock();
  keysDown.add(e.code);

  if(/^Digit[1-4]$/.test(e.code))engine.queueAttack("POWER"+e.code.slice(-1));
  else if(e.code==="Digit5"||e.code==="Digit6")engine.queueAttack("COMBO"+(+e.code.slice(-1)-4));
  else if(e.code==="KeyG") engine.queueAttack("DODGE");
  else if(e.code==="KeyH") engine.queueAttack("HOOK");
  else if(e.code==="KeyF") engine.queueAttack("FRONT_KICK");
  else if (e.code === "KeyQ" || e.code === "KeyU") engine.queueAttack("HK");
  else if (e.code === "KeyE" || e.code === "KeyJ") engine.queueAttack("LK");
  else if (e.code === "KeyI" || e.code === "KeyK") engine.queueAttack("LP");
  else if (e.code === "KeyO" || e.code === "KeyL") engine.queueAttack("HP");
  else if (e.code === "Space" || e.code === "KeyP") { e.preventDefault(); engine.queueAttack("SPECIAL"); }
  else if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "Semicolon") engine.setBlock(true);

  syncKeyboardJoystick();
});

window.addEventListener("keyup", (e) => {
  keysDown.delete(e.code);
  if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "Semicolon") engine.setBlock(keysDown.has("ShiftLeft") || keysDown.has("ShiftRight") || keysDown.has("Semicolon"));
  syncKeyboardJoystick();
});

window.addEventListener("blur",()=>{keysDown.clear();engine.setBlock(false);syncKeyboardJoystick();});

// Expose engine & sound on window for automated Playwright verification
window.__doomedKombat = { engine, state, sound, launchCurrentFight, openSelect };
window.__doomedCombat = window.__doomedKombat;


// Difficulty toggle (EASY | NORMAL | HARD)
document.querySelectorAll("#difficulty-toggle .diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sound.unlock();
    const diff = btn.dataset.diff || "normal";
    state.difficulty = diff;
    engine.setDifficulty(diff);
    document.querySelectorAll("#difficulty-toggle .diff-btn").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
  });
});

window.__dc = { engine, sound };

// Separate opt-in pilot launch; normal title, music toggle, and menu retain their behavior.
function launchPilot(swap=false,versus=false){
 state.mode=versus?"versus":"training";state.p1Id=swap?"prism_veil":"ironwolf";state.p2Id=swap?"ironwolf":"prism_veil";state.stageId="iron_citadel";launchCurrentFight();
}
const titleControls = document.getElementById("title-controls");
document.getElementById("btn-title-controls").addEventListener("click",()=>titleControls.showModal());
for(const id of ["btn-controls-close","btn-controls-done"]) document.getElementById(id).addEventListener("click",()=>titleControls.close());
titleControls.addEventListener("click",e=>{if(e.target===titleControls){const r=titleControls.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) titleControls.close();}});
document.getElementById("btn-realism-pilot").addEventListener("click",()=>openSelect("training"));
document.getElementById("btn-realism-swap").addEventListener("click",()=>openSelect("versus"));
document.getElementById("btn-realism-versus").addEventListener("click",()=>{
 state.mode="versus";state.activeSlot=1;
 const players=FIGHTER_IDS.filter(id=>progression.isUnlocked(id));
 const ticket=progression.snapshot().trial;state.p1Id=ticket&&progression.canTrial(ticket,"versus")?ticket:players[Math.floor(Math.random()*players.length)]||"ironwolf";
 const bots=FIGHTER_IDS.filter(id=>id!==state.p1Id);state.p2Id=bots[Math.floor(Math.random()*bots.length)];
 state.stageId="iron_citadel";launchCurrentFight();
});
for(const btn of document.querySelectorAll('[data-realism-move]'))btn.addEventListener("click",()=>engine.queueAttack(btn.dataset.realismMove));

$("btn-arcade-v9").addEventListener("click",()=>openTowers());
$("btn-survival-v9").addEventListener("click",()=>openSelect("survival"));

// Native-only availability, privacy controls, and Android SDK lifecycle.
const reflectNativeAds=()=>{
 const ready=nativeAds.rewardReady(),v=progression.snapshot();
 if(shopDialog.open){for(const card of shopDialog.querySelectorAll("[data-shop-id]")){const id=card.dataset.shopId,button=card.querySelector(".shop-try");if(button)button.hidden=!ready&&v.trial!==id;}}
 if(lockDialog.open&&lockFighterId){const id=lockFighterId;const trial=$("btn-lock-trial");trial.hidden=progression.isUnlocked(id)||id===BOSS_ID||(!ready&&v.trial!==id);}
 const receipt=lastReward?.ok?v.receipts.find(r=>r.id===lastReward.id):null;
 $("btn-double-coins").hidden=!ready||!receipt||receipt.doubled;
 $("btn-native-privacy-options").hidden=!nativeAds.privacyRequired();
};
$("btn-native-privacy-policy").addEventListener("click",()=>nativeAds.openPrivacyPolicy());
$("btn-native-privacy-options").addEventListener("click",()=>nativeAds.privacyOptions());
nativeAds.start(reflectNativeAds);reflectNativeAds();
