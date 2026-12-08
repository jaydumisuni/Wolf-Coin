'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const crypto=require('node:crypto');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-sovereign-'));
const backend=new WolfNativeBackend({stateDir:tmp,moduleDir:path.join(__dirname,'..','backend-runtime')});
const uid=p=>p+crypto.randomUUID().replace(/-/g,'');

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const acct={id:'sports_self_1',name:'Sovereign Fixture',url:'https://sports.example.invalid/',type:'Betting',currency:'ZMW'};
  await app.request('account.register',{domain:'sports',account_id:acct.id,platform_id:'site_fixture',currency:'ZMW',display_name:acct.name});
  const sessionRef='session_fixture_1';
  const sessionAt=new Date(Date.now()+100).toISOString();
  await app.request('session.record',{domain:'sports',account_id:acct.id,state:'ACTIVE',session_ref:sessionRef,observed_at:sessionAt});
  const observedAt=new Date(Date.parse(sessionAt)+100).toISOString();
  const obs=uid('obs_');
  await app.request('observation.ingest',{
   domain:'sports',account_id:acct.id,observation_id:obs,session_ref:sessionRef,
   observed_at:observedAt,source:'DOM',origin:'sports.example.invalid',evidence_sha256:'1'.repeat(64),
   fields:{cash_balance:'10',pending_bets:'0'},transactions:[]
  });

  let self=await app.request('self.snapshot',{domain:'sports',account_id:acct.id});
  assert.equal(self.runtime_donor_dependencies.length,0);
  assert.equal(self.model_required,false);
  assert.equal(self.account.session_state,'ACTIVE');
  assert.equal(self.account.freshness,'CURRENT_UNVERIFIED');
  assert.ok(self.capabilities.some(x=>x.capability_id==='account.observe'));
  assert.ok(Array.isArray(self.obligations));

  await app.request('capability.record',{
   domain:'sports',account_id:acct.id,capability_id:'settlement.observe',state:'PROVEN',
   evidence_sha256:'2'.repeat(64),observed_at:new Date().toISOString(),
   detail:{proof:'fixture_settlement_ledger'}
  });
  const caps=await app.request('capabilities.list',{domain:'sports',account_id:acct.id});
  assert.equal(caps.capabilities.find(x=>x.capability_id==='settlement.observe').state,'PROVEN');

  const decision='decision_fixture_1';
  const capsule=await app.request('decision.capsule.freeze',{
   domain:'sports',account_id:acct.id,decision_id:decision,observation_id:obs,
   instrument:'instrument_match_1',market_id:'match_1',selection_id:'home',
   odds_decimal:'2.2',estimated_probability:'0.52',implied_probability:String(1/2.2),
   market_probability:'0.421089',expected_value:'0.144',confidence:'0.62',
   bankroll:'10',open_exposure:'0',proposed_amount:'1',
   unknowns:[],falsifiers:['lineup_change'],reason_codes:[],
   recommendation:'ACT',strategy_generation:0,evidence_sha256:'3'.repeat(64),
   cognition_tier:'WARM',model_required:false
  });
  assert.equal(capsule.frozen,true);

  const proposed=await app.request('decision.propose',{
   domain:'sports',account_id:acct.id,decision_id:decision,observation_id:obs,
   instrument:'instrument_match_1',action_kind:'PLACE_BET',proposed_amount:'1',
   browser_capabilities:['PLACE_BET'],platform_permissions:['TRANSACT'],money_budget:'1'
  });
  assert.equal(proposed.status,'BROWSER_HANDOFF_READY');
  assert.equal(proposed.capsule_bound,true);
  const authorization=await app.request('decision.authorize',{
   domain:'sports',account_id:acct.id,decision_id:decision,
   capsule_sha256:capsule.capsule_sha256,authorized_at:new Date().toISOString()
  });
  assert.equal(authorization.status,'AUTHORIZED_FOR_PLATFORM_SUBMIT');

  await app.request('decision.receipt',{
   domain:'sports',account_id:acct.id,decision_id:decision,
   outcome:'NATIVE_REPORTED_SUBMITTED',result_ref:'receipt_fixture_1',
   receipt_evidence_sha256:'4'.repeat(64)
  });

  const settledObs=uid('obs_');
  const settledAt=new Date(Date.parse(observedAt)+1000).toISOString();
  await app.request('observation.ingest',{
   domain:'sports',account_id:acct.id,observation_id:settledObs,session_ref:sessionRef,
   observed_at:settledAt,source:'DOM',origin:'sports.example.invalid',
   evidence_sha256:'5'.repeat(64),fields:{cash_balance:'11.1',pending_bets:'0'},
   transactions:[{transaction_id:'BET:FIXTURE123',kind:'BET',amount:'1',status:'SETTLED',
     occurred_at:observedAt,details:{provider_ref:'FIXTURE123',payout:'2.1',net_result:'1.1',outcome:'WON'}}]
  });
  const outcome=await app.request('decision.outcome.record',{
   domain:'sports',account_id:acct.id,decision_id:decision,
   transaction_id:'BET:FIXTURE123',observed_at:new Date(Date.parse(settledAt)+100).toISOString()
  });
  assert.equal(outcome.outcome,'WON');
  assert.ok(Number(outcome.score.brier)>=0);
  assert.ok(Number(outcome.score.log_loss)>=0);

  const learn=await app.request('learning.candidate.record',{
   candidate_id:'lesson_fixture_1',scope:{domain:'sports',market:'match_winner'},
   hypothesis:{kind:'calibration_adjustment',claim:'fixture learning candidate'},
   source_decision_ids:[decision],falsifiers:['holdout_regression'],
   source_kind:'LOCAL',source_generation:'wolf-0.9.17',created_at:new Date().toISOString()
  });
  assert.equal(learn.status,'CANDIDATE');
  const stages=[
   ['HOLDOUT','6',{time_split:true,independent_case_ids:['holdout_a','holdout_b']}],
   ['COUNTERFACTUAL','7',{counterfactual_cases:3}],
   ['REGIME','b',{perturbations:['odds_move','provider_change']}],
   ['SECOND_USE','8',{independent_case_id:'second_case_fixture'}]
  ];
  for(const [stage,ch,detail] of stages){
    const q=await app.request('learning.candidate.challenge',{
      candidate_id:'lesson_fixture_1',stage,passed:true,evidence_sha256:ch.repeat(64),
      observed_at:new Date().toISOString(),detail
    });
    if(stage==='SECOND_USE')assert.equal(q.status,'QUALIFIED');
  }
  const idea=await app.request('idea.record',{
   idea_id:'idea_fixture_1',source_kind:'THINKER',source_generation:'thinker_fixture',
   title:'Fixture calibration idea',body:'Candidate-only calibration mechanism for testing.',
   tags:['calibration','fixture'],evidence_sha256:'c'.repeat(64),
   observed_at:new Date().toISOString()
  });
  assert.equal(idea.authority,'CANDIDATE_ONLY');
  const ideaSearch=await app.request('idea.search',{query:'calibration'});
  assert.equal(ideaSearch.ideas.length,1);
  assert.equal(ideaSearch.runtime_dependency,false);

  const model=await app.request('model.candidate.record',{
   model_id:'model_fixture_1',source_generation:'sup_fixture',
   artifact_sha256:'d'.repeat(64),training_data_sha256:'e'.repeat(64),
   runtime_kind:'COMPACT_CPU',resource_envelope:{max_memory_mb:64,max_cpu_fraction:.5},
   observed_at:new Date().toISOString()
  });
  assert.equal(model.status,'SHADOW_ONLY');
  const benchmark=await app.request('model.candidate.benchmark',{
   model_id:'model_fixture_1',baseline_score:'0.25',candidate_score:'0.20',
   lower_is_better:true,resource_fit:true,holdout_evidence_sha256:'f'.repeat(64),
   observed_at:new Date().toISOString(),detail:{metric:'brier',time_split:true}
  });
  assert.equal(benchmark.status,'QUALIFIED_ARTIFACT');
  assert.equal(benchmark.auto_activated,false);
  const models=await app.request('model.candidates',{});
  assert.equal(models.models[0].status,'QUALIFIED_ARTIFACT');
  assert.equal(models.auto_activation,false);

  const gen=await app.request('learning.generation.activate',{
   generation:1,parent_generation:0,candidate_ids:['lesson_fixture_1'],
   evidence_sha256:'9'.repeat(64),observed_at:new Date().toISOString()
  });
  assert.equal(gen.active_generation,1);
  const learning=await app.request('learning.snapshot',{});
  assert.equal(learning.active_generation,1);
  assert.equal(learning.qualified_candidates,1);

  const rolled=await app.request('learning.generation.rollback',{
   from_generation:1,to_generation:0,reason:'HOLDOUT_REGRESSION',
   evidence_sha256:'a'.repeat(64),observed_at:new Date().toISOString()
  });
  assert.equal(rolled.active_generation,0);

  self=await app.request('self.snapshot',{domain:'sports',account_id:acct.id});
  assert.equal(self.learning.active_generation,0);
  assert.ok(self.calibration.scored_decisions>=1);
  assert.ok(self.capabilities.some(x=>x.capability_id==='decision.capsule'));
  assert.ok(self.capabilities.some(x=>x.capability_id==='idea.memory'&&x.highest_state==='PROVEN'));
  assert.ok(self.capabilities.some(x=>x.capability_id==='model.shadow'&&x.highest_state==='PROVEN'));
  console.log('WOLF_SOVEREIGN_STORE_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
