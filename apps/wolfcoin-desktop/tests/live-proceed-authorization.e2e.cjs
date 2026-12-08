'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const crypto=require('node:crypto');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-live-auth-'));
const backend=new WolfNativeBackend({stateDir:tmp,moduleDir:path.join(__dirname,'..','backend-runtime')});

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const acct={id:'sports_auth_1',name:'Authorize Fixture',url:'https://sports.example.invalid/',type:'Betting',currency:'ZMW'};
  await app.request('account.register',{domain:'sports',account_id:acct.id,platform_id:'site_auth',currency:'ZMW',display_name:acct.name});
  await new Promise(r=>setTimeout(r,5));
  const sessionRef='session_auth_1';
  const sessionAt=new Date().toISOString();
  await app.request('session.record',{domain:'sports',account_id:acct.id,state:'ACTIVE',session_ref:sessionRef,observed_at:sessionAt});
  await new Promise(r=>setTimeout(r,5));
  const observedAt=new Date().toISOString();
  await app.request('observation.ingest',{
   domain:'sports',account_id:acct.id,observation_id:'obs_auth_1',session_ref:sessionRef,
   observed_at:observedAt,source:'DOM',origin:'sports.example.invalid',evidence_sha256:'1'.repeat(64),
   fields:{cash_balance:'13.5',pending_bets:'0'},transactions:[]
  });
  const frozen=await app.request('decision.capsule.freeze',{
   domain:'sports',account_id:acct.id,decision_id:'decision_auth_1',observation_id:'obs_auth_1',
   instrument:'instrument_auth_match',market_id:'match_auth_1x2',selection_id:'home',
   odds_decimal:'2.05',estimated_probability:'0.54',implied_probability:String(1/2.05),
   market_probability:'0.49',expected_value:'0.107',confidence:'0.61',
   bankroll:'13.5',open_exposure:'0',proposed_amount:'1',
   unknowns:[],falsifiers:['quote_change'],reason_codes:[],
   recommendation:'ACT',strategy_generation:0,evidence_sha256:'2'.repeat(64),
   cognition_tier:'WARM',model_required:false
  });
  const proposed=await app.request('decision.propose',{
   domain:'sports',account_id:acct.id,decision_id:'decision_auth_1',observation_id:'obs_auth_1',
   instrument:'instrument_auth_match',action_kind:'PLACE_BET',proposed_amount:'1',
   browser_capabilities:['PLACE_BET'],platform_permissions:['TRANSACT'],money_budget:'1'
  });
  assert.equal(proposed.status,'BROWSER_HANDOFF_READY');

  await assert.rejects(
   ()=>app.request('decision.receipt',{
    domain:'sports',account_id:acct.id,decision_id:'decision_auth_1',
    outcome:'NATIVE_REPORTED_SUBMITTED',result_ref:'receipt_before_auth',
    receipt_evidence_sha256:'3'.repeat(64)
   }),
   /AppConflict/
  );

  const auth=await app.request('decision.authorize',{
   domain:'sports',account_id:acct.id,decision_id:'decision_auth_1',
   capsule_sha256:frozen.capsule_sha256,authorized_at:new Date().toISOString()
  });
  assert.equal(auth.status,'AUTHORIZED_FOR_PLATFORM_SUBMIT');
  assert.equal(auth.user_authorization,'PROCEED');
  assert.equal(auth.account_id,acct.id);
  assert.equal(auth.proposed_amount,'1');
  assert.equal(auth.capsule_sha256,frozen.capsule_sha256);
  assert.match(auth.authorization_sha256,/^[0-9a-f]{64}$/);

  const list=await app.request('decision.authorizations',{domain:'sports',account_id:acct.id});
  assert.equal(list.authorizations.length,1);
  assert.equal(list.authorizations[0].status,'ACTIVE');
  const snap=await app.snapshot();
  assert.equal(snap.authorizations[0].authorizations[0].status,'ACTIVE');

  const again=await app.request('decision.authorize',{
   domain:'sports',account_id:acct.id,decision_id:'decision_auth_1',
   capsule_sha256:frozen.capsule_sha256,authorized_at:new Date().toISOString()
  });
  assert.equal(again.authorization_sha256,auth.authorization_sha256);
  assert.equal(again.idempotent,true);

  const rec=await app.request('decision.receipt',{
   domain:'sports',account_id:acct.id,decision_id:'decision_auth_1',
   outcome:'NATIVE_REPORTED_SUBMITTED',result_ref:'receipt_after_auth',
   receipt_evidence_sha256:'4'.repeat(64)
  });
  assert.equal(rec.status,'AWAITING_PLATFORM_RECONCILIATION');
  assert.equal(rec.authorization_consumed,true);

  const after=await app.request('decision.authorizations',{domain:'sports',account_id:acct.id});
  assert.equal(after.authorizations[0].status,'CONSUMED');

  const decisions=await app.request('decisions.list',{domain:'sports',account_id:acct.id});
  assert.equal(decisions.decisions[0].status,'AWAITING_PLATFORM_RECONCILIATION');
  assert.equal(decisions.decisions[0].execution_mode,'LIVE');

  const frozenCancel=await app.request('decision.capsule.freeze',{
   domain:'sports',account_id:acct.id,decision_id:'decision_cancel_1',observation_id:'obs_auth_1',
   instrument:'instrument_cancel_match',market_id:'match_cancel_1x2',selection_id:'away',
   odds_decimal:'2.2',estimated_probability:'0.50',implied_probability:String(1/2.2),
   market_probability:'0.45',expected_value:'0.10',confidence:'0.58',
   bankroll:'13.5',open_exposure:'0',proposed_amount:'1',
   unknowns:[],falsifiers:['quote_change'],reason_codes:[],
   recommendation:'ACT',strategy_generation:0,evidence_sha256:'5'.repeat(64),
   cognition_tier:'WARM',model_required:false
  });
  await app.request('decision.propose',{
   domain:'sports',account_id:acct.id,decision_id:'decision_cancel_1',observation_id:'obs_auth_1',
   instrument:'instrument_cancel_match',action_kind:'PLACE_BET',proposed_amount:'1',
   browser_capabilities:['PLACE_BET'],platform_permissions:['TRANSACT'],money_budget:'1'
  });
  const cancelled=await app.request('decision.authorization.cancel',{
   domain:'sports',account_id:acct.id,decision_id:'decision_cancel_1',
   capsule_sha256:frozenCancel.capsule_sha256
  });
  assert.equal(cancelled.status,'CANCELLED');
  assert.equal(cancelled.platform_effect,false);
  await assert.rejects(
   ()=>app.request('decision.authorize',{
    domain:'sports',account_id:acct.id,decision_id:'decision_cancel_1',
    capsule_sha256:frozenCancel.capsule_sha256,authorized_at:new Date().toISOString()
   }),
   /AppConflict/
  );
  console.log('WOLF_LIVE_PROCEED_AUTHORIZATION_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
