'use strict';

const defaultSleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function evidenceKey(snapshot){
 const e=snapshot?.authEvidence||{},b=snapshot?.candidates?.balance||{};
 return JSON.stringify([
  snapshot?.auth||'',!!e.loginFormVisible,!!e.signInControlVisible,!!e.logoutControlVisible,
  !!e.accountPanelAuthenticated,!!e.compactWalletAuthenticated,!!e.balanceHeaderAuthenticated,
  b.value??null,b.currency??null
 ]);
}
function strongAuthenticated(snapshot){
 const e=snapshot?.authEvidence||{};
 return snapshot?.auth==='probable_authenticated'&&(
  e.logoutControlVisible||e.accountPanelAuthenticated||e.compactWalletAuthenticated||e.balanceHeaderAuthenticated
 );
}
function explicitLoggedOut(snapshot){
 const e=snapshot?.authEvidence||{};
 return snapshot?.auth==='login_required'||(
  snapshot?.auth==='unverified'&&e.signInControlVisible&&!e.logoutControlVisible&&
  !e.accountPanelAuthenticated&&!e.compactWalletAuthenticated&&!e.balanceHeaderAuthenticated
 );
}
function needsHydrationRetry(snapshot){
 const e=snapshot?.authEvidence||{};
 return snapshot?.auth==='unverified'&&!e.loginFormVisible&&!e.signInControlVisible&&
  !e.logoutControlVisible&&!e.accountPanelAuthenticated&&!e.compactWalletAuthenticated&&
  !e.balanceHeaderAuthenticated;
}
async function settleSnapshot(sample,{
 sleep=defaultSleep,now=Date.now,intervalMs=250,maxMs=4000,
 minLoggedOutMs=1500,stableLoggedOutSamples=3,stableAuthenticatedSamples=2
}={}){
 if(typeof sample!=='function')throw new TypeError('sample function required');
 const started=now();
 let prior='',stable=0,last=null;
 for(;;){
  last=await sample();
  const key=evidenceKey(last);
  if(key===prior)stable+=1;else{prior=key;stable=1}
  const elapsed=now()-started;
  if(strongAuthenticated(last)&&stable>=stableAuthenticatedSamples)return last;
  if(explicitLoggedOut(last)&&elapsed>=minLoggedOutMs&&stable>=stableLoggedOutSamples)return last;
  if(elapsed>=maxMs)return last;
  await sleep(intervalMs);
 }
}
module.exports={settleSnapshot,evidenceKey,strongAuthenticated,explicitLoggedOut,needsHydrationRetry};
