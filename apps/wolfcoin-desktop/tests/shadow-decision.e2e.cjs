'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-shadow-'));
const backend=new WolfNativeBackend({stateDir:tmp,moduleDir:path.join(__dirname,'..','backend-runtime')});

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const acct={id:'sports_shadow_1',name:'Shadow Fixture',url:'https://sports.example.invalid/',type:'Betting',currency:'ZMW'};
  await app.request('account.register',{domain:'sports',account_id:acct.id,platform_id:'site_shadow',currency:'ZMW',display_name:acct.name});
  await new Promise(r=>setTimeout(r,5));
  const now=new Date().toISOString();
  await app.request('session.record',{domain:'sports',account_id:acct.id,state:'ACTIVE',session_ref:'session_shadow_1',observed_at:now});
  await app.request('observation.ingest',{
    domain:'sports',account_id:acct.id,observation_id:'obs_shadow_1',session_ref:'session_shadow_1',
    observed_at:now,source:'DOM',origin:'sports.example.invalid',evidence_sha256:'1'.repeat(64),
    fields:{cash_balance:'23.75',pending_bets:'0'},transactions:[]
  });
  const cap=await app.request('decision.capsule.freeze',{
    domain:'sports',account_id:acct.id,decision_id:'decision_shadow_1',observation_id:'obs_shadow_1',
    instrument:'instrument_shadow_1',market_id:'match_1',selection_id:'home',
    odds_decimal:'2.2',estimated_probability:'0.52',implied_probability:String(1/2.2),
    market_probability:'0.421089',expected_value:'0.144',confidence:'0.62',
    bankroll:'23.75',open_exposure:'0',proposed_amount:'1',
    unknowns:[],falsifiers:['lineup_change'],reason_codes:[],
    recommendation:'ACT',strategy_generation:0,evidence_sha256:'2'.repeat(64),
    cognition_tier:'WARM',model_required:false
  });
  assert.equal(cap.frozen,true);

  const shadow=await app.request('shadow.propose',{
    domain:'sports',account_id:acct.id,decision_id:'decision_shadow_1',
    observation_id:'obs_shadow_1',instrument:'instrument_shadow_1',
    action_kind:'PLACE_BET',proposed_amount:'1'
  });
  assert.equal(shadow.status,'SHADOW_OPEN');
  assert.equal(shadow.execution_mode,'SHADOW');
  assert.equal(shadow.browser_action_executed,false);
  assert.equal(shadow.platform_effect_possible,false);
  assert.equal(shadow.capsule_bound,true);

  const detail=await app.request('account.read',{domain:'sports',account_id:acct.id});
  assert.equal(detail.transactions.length,0);
  const decisions=await app.request('decisions.list',{domain:'sports',account_id:acct.id});
  assert.equal(decisions.decisions.length,1);
  assert.equal(decisions.decisions[0].execution_mode,'SHADOW');
  assert.equal(decisions.decisions[0].status,'SHADOW_OPEN');

  const outcome=await app.request('shadow.outcome.record',{
    domain:'sports',account_id:acct.id,decision_id:'decision_shadow_1',
    event_ref:'event_match_1_20261206',outcome:'WON',
    observed_at:new Date(Date.now()+1000).toISOString(),evidence_sha256:'3'.repeat(64),
    detail:{source:'fixture_event_result'}
  });
  assert.equal(outcome.execution_mode,'SHADOW');
  assert.equal(outcome.outcome,'WON');
  assert.ok(Number(outcome.score.brier)>=0);
  assert.ok(Number(outcome.score.log_loss)>=0);
  assert.equal(outcome.theoretical_net,'1.2');

  const after=await app.request('decisions.list',{domain:'sports',account_id:acct.id});
  assert.equal(after.decisions[0].status,'SHADOW_RECONCILED');
  const learning=await app.request('learning.snapshot',{});
  assert.equal(learning.scored_decisions,1);
  assert.equal(learning.shadow_scored_decisions,1);
  assert.equal(learning.live_scored_decisions,0);

  const self=await app.request('self.snapshot',{domain:'sports',account_id:acct.id});
  assert.ok(self.capabilities.some(x=>x.capability_id==='shadow.decision'&&x.highest_state==='PROVEN'));
  assert.equal(self.runtime_donor_dependencies.length,0);
  console.log('WOLF_SHADOW_DECISION_PARITY_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
