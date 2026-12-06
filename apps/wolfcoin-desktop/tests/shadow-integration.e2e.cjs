'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-shadow-integration-'));
const backend=new WolfNativeBackend({stateDir:tmp,moduleDir:path.join(__dirname,'..','backend-runtime')});

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const acct={id:'sports_shadow_integration',name:'Shadow Integration',url:'https://sports.example.invalid/',type:'Betting',currency:'ZMW'};
  await app.request('account.register',{domain:'sports',account_id:acct.id,platform_id:'site_shadow_integration',currency:'ZMW',display_name:acct.name});
  await new Promise(r=>setTimeout(r,5));
  const now=new Date().toISOString();
  await app.request('session.record',{domain:'sports',account_id:acct.id,state:'ACTIVE',session_ref:'session_shadow_integration',observed_at:now});
  await app.request('observation.ingest',{
    domain:'sports',account_id:acct.id,observation_id:'obs_shadow_integration',session_ref:'session_shadow_integration',
    observed_at:now,source:'DOM',origin:'sports.example.invalid',evidence_sha256:'4'.repeat(64),
    fields:{cash_balance:'23.75',pending_bets:'0'},transactions:[]
  });
  const outcomes=[{selection:'Home',odds:2.2},{selection:'Away',odds:1.8}];
  const proposed=await app.proposal({
    id:'decision_shadow_integration',accountId:acct.id,execution_mode:'SHADOW',
    proposed_amount:'1',
    candidate:{kind:'bet',market:'Fixture Match',selection:'Home',quote:2.2,marketOutcomes:outcomes},
    analysis:{estimatedProbability:0.52,confidence:0.60,outcomes,unknowns:[],conflicts:[],falsifiers:['lineup_change']}
  });
  assert.equal(proposed.status,'SHADOW_OPEN');
  assert.equal(proposed.execution_mode,'SHADOW');
  assert.equal(proposed.browser_action_executed,false);
  assert.equal(proposed.platform_effect_possible,false);
  assert.equal(proposed.analysis.recommendation,'ACT');
  assert.ok(proposed.capsule.capsule_sha256);

  const settled=await app.shadowOutcome({
    accountId:acct.id,decision_id:'decision_shadow_integration',
    event_ref:'fixture_event_result_1',outcome:'WON',evidence_sha256:'5'.repeat(64),
    detail:{source:'fixture'}
  });
  assert.equal(settled.execution_mode,'SHADOW');
  assert.equal(settled.theoretical_net,'1.2');

  const snap=await app.snapshot();
  const account=snap.accounts.find(x=>x.account_id===acct.id);
  assert.equal(account.transactions.length,0);
  assert.equal(snap.learning.shadow_scored_decisions,1);
  assert.equal(snap.learning.live_scored_decisions,0);
  assert.equal(snap.schema,'wolf.host.snapshot.v3');
  assert.equal(snap.decisions[0].decisions[0].execution_mode,'SHADOW');
  assert.equal(snap.capsules[0].capsules[0].decision_id,'decision_shadow_integration');
  assert.equal(snap.shadowOutcomes[0].outcomes[0].outcome,'WON');
  console.log('WOLF_SHADOW_INTEGRATION_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
