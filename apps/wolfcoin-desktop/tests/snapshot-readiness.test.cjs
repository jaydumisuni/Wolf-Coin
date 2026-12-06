'use strict';
const assert=require('node:assert/strict');
const {settleSnapshot,needsHydrationRetry}=require('../snapshot_readiness.cjs');
const fs=require('node:fs');
const path=require('node:path');
const mainSource=fs.readFileSync(path.join(__dirname,'..','main.cjs'),'utf8');
assert.match(mainSource,/new WebContentsView\(\{webPreferences:\{[^}]*backgroundThrottling:false/,'account monitoring WebContentsView must not be throttled while hidden');

assert.equal(needsHydrationRetry({auth:'unverified',authEvidence:{}}),true);
assert.equal(needsHydrationRetry({auth:'unverified',authEvidence:{signInControlVisible:true}}),false);
assert.equal(needsHydrationRetry({auth:'login_required',authEvidence:{loginFormVisible:true}}),false);
assert.equal(needsHydrationRetry({auth:'probable_authenticated',authEvidence:{compactWalletAuthenticated:true}}),false);

(async()=>{
 let clock=0;
 const sleep=async ms=>{clock+=ms};
 const now=()=>clock;

 const sequence=[
  {auth:'unverified',authEvidence:{signInControlVisible:true},candidates:{balance:null}},
  {auth:'unverified',authEvidence:{signInControlVisible:true},candidates:{balance:null}},
  {auth:'probable_authenticated',authEvidence:{balanceHeaderAuthenticated:true},candidates:{balance:{value:.25,currency:'ZMW'}}}
 ];
 let i=0;
 const hydrated=await settleSnapshot(async()=>sequence[Math.min(i++,sequence.length-1)],{sleep,now,intervalMs:250,maxMs:2000,minLoggedOutMs:1000,stableLoggedOutSamples:3});
 assert.equal(hydrated.auth,'probable_authenticated','temporary login shell must not win over later authenticated wallet');

 clock=0;i=0;
 const logged=await settleSnapshot(async()=>({auth:'unverified',authEvidence:{signInControlVisible:true},candidates:{balance:null}}),
  {sleep,now,intervalMs:250,maxMs:2000,minLoggedOutMs:1000,stableLoggedOutSamples:3});
 assert.equal(logged.authEvidence.signInControlVisible,true);
 assert.ok(clock>=1000,'logged-out evidence must be stable beyond hydration window');

 clock=0;
 const unresolved=await settleSnapshot(async()=>({auth:'unverified',authEvidence:{},candidates:{balance:null}}),
  {sleep,now,intervalMs:250,maxMs:1000,minLoggedOutMs:500,stableLoggedOutSamples:2});
 assert.equal(unresolved.auth,'unverified');
 assert.ok(clock>=1000,'unresolved pages must receive the bounded settle window');

 console.log('WOLF_SNAPSHOT_READINESS_POLICY_PASS');
})().catch(e=>{console.error(e);process.exit(1)});
