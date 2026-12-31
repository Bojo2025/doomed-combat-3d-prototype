// Android-only Google Mobile Ads bridge. No ads, mocks or reward grants on the web.
const unavailable=Object.freeze({rewardedReady:false,privacyRequired:false,bannerVisible:false,fullscreen:false});
let status=unavailable,handler=()=>{},screen="title",inFlight=false,screenQueue=Promise.resolve(),matchQueue=Promise.resolve();
const bridge=()=>{
 const c=globalThis.Capacitor;
 return c?.isNativePlatform?.()===true&&c?.getPlatform?.()==="android"&&typeof c.nativePromise==="function"?c:null;
};
const call=async(name,args={})=>{
 const c=bridge();if(!c)return null;
 try{return await c.nativePromise("BojoAds",name,args)}catch(_){return null}
};
function update(next){
 if(!next)return;
 const changed=["rewardedReady","privacyRequired","bannerVisible","fullscreen"].some(k=>!!status[k]!==!!next[k]);
 status=next;
 if(changed)handler(status);
}
async function refresh(){
 if(inFlight||screen==="fight")return;
 inFlight=true;
 try{update(await call("getStatus"));}finally{inFlight=false;}
}
export const nativeAds={
 rewardReady:()=>status.rewardedReady===true,
 privacyRequired:()=>status.privacyRequired===true,
 isNative:()=>!!bridge(),
 start(onStatus){
  handler=onStatus;
  if(!bridge())return;
  globalThis.BojoMonetization=Object.freeze({
   showRewardedAd:async()=>{
    if(!status.rewardedReady)return {completed:false,rewardEarned:false};
    const result=await call("showRewardedAd");
    await refresh();
    return result?.completed===true&&result?.rewardEarned===true?result:{completed:false,rewardEarned:false};
   }
  });
  call("initialize").then(update);this.setScreen(screen);
  setInterval(refresh,1500);
 },
 setScreen(next){
  screen=next;
  if(!bridge())return Promise.resolve();
  screenQueue=screenQueue.then(async()=>update(await call("setScreen",{screen:next})));
  return screenQueue;
 },
 matchCompleted(id,mode){
  matchQueue=this.setScreen("results").then(()=>call("matchCompleted",{id,mode}));
  return matchQueue;
 },
 async betweenMatches(id){
  await matchQueue;return await call("showInterstitial",{id});
 },
 async privacyOptions(){update(await call("privacyOptions"));},
 async openPrivacyPolicy(){await call("openPrivacyPolicy");}
};
