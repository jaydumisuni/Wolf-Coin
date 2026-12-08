'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const crypto=require('node:crypto');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-two-live-'));
const backend=new WolfNativeBackend({stateDir:tmp,moduleDir:path.join(__dirname,'..','backend-runtime')});
const uid=p=>p+crypto.randomUUID().replace(/-/g,'');

async function register(app,{id,name,balance,platform}){
  await app.request('account.register',{domain:'sports',account_id:id,platform_id:platform,currency:'ZMW',display_name:name});
  await new Promise(r=>setTimeout(r,5));
  const sessionRef='session_'+id;
  const sessionAt=new Date().toISOString();
  await app.request('session.record',{domain:'sports',account_id:id,state:'ACTIVE',session_ref:sessionRef,observed_at:sessionAt});
  await new Promise(r=>setTimeout(r,5));
  const observedAt=new Date().toISOString();
  const obs=uid('obs_');
  await app.request('observation.ingest',{
    domain:'sports',account_id:id,observation_id:obs,session_ref:sessionRef,
    observed_at:observedAt,source:'DOM',origin:platform+'.example.invalid',
    evidence_sha256:crypto.createHash('sha256').update(id+'-open').digest('hex'),
    fields:{cash_balance:String(balance),pending_bets:'0'},transactions:[]
  });
  return {sessionRef,obs,observedAt};
}

async function liveDecision(app,{acct,obs,instrument,market,selection,odds,p,stake,receipt}){
  const decision='decision_'+acct.id;
  const implied=1/odds;
  const capsule=await app.request('decision.capsule.freeze',{
    domain:'sports',account_id:acct.id,decision_id:decision,observation_id:obs,
    instrument,market_id:market,selection_id:selection,
    odds_decimal:String(odds),estimated_probability:String(p),
    implied_probability:String(implied),market_probability:String(implied),
    expected_value:String(p*odds-1),confidence:String(p),
    bankroll:String(acct.balance),open_exposure:'0',proposed_amount:String(stake),
    unknowns:[],falsifiers:['provider_quote_change'],reason_codes:[],
    recommendation:'ACT',strategy_generation:0,
    evidence_sha256:crypto.createHash('sha256').update(decision+'-capsule').digest('hex'),
    cognition_tier:'WARM',model_required:false
  });
  assert.equal(capsule.frozen,true);
  const proposed=await app.request('decision.propose',{
    domain:'sports',account_id:acct.id,decision_id:decision,observation_id:obs,
    instrument,action_kind:'PLACE_BET',proposed_amount:String(stake),
    browser_capabilities:['PLACE_BET'],platform_permissions:['TRANSACT'],
    money_budget:String(stake)
  });
  assert.equal(proposed.status,'BROWSER_HANDOFF_READY');
  const authorization=await app.request('decision.authorize',{
    domain:'sports',account_id:acct.id,decision_id:decision,
    capsule_sha256:capsule.capsule_sha256,authorized_at:new Date().toISOString()
  });
  assert.equal(authorization.status,'AUTHORIZED_FOR_PLATFORM_SUBMIT');
  const rec=await app.request('decision.receipt',{
    domain:'sports',account_id:acct.id,decision_id:decision,
    outcome:'NATIVE_REPORTED_SUBMITTED',result_ref:receipt,
    receipt_evidence_sha256:crypto.createHash('sha256').update(receipt).digest('hex')
  });
  assert.equal(rec.status,'AWAITING_PLATFORM_RECONCILIATION');
  return decision;
}

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const pawa={id:'acct_pawa_live',name:'betPawa',balance:13.5,platform:'betpawa'};
  const way={id:'acct_way_live',name:'betway',balance:10.25,platform:'betway'};
  const pa=await register(app,pawa);
  const wa=await register(app,way);

  const d1=await liveDecision(app,{acct:pawa,obs:pa.obs,instrument:'match_a',market:'match_a_1x2',selection:'home',odds:2.1,p:.55,stake:1,receipt:'PAWA-001'});
  const d2=await liveDecision(app,{acct:way,obs:wa.obs,instrument:'match_b',market:'match_b_1x2',selection:'away',odds:1.9,p:.57,stake:1,receipt:'WAY-001'});

  // Independent pending state: each provider owns its own stake/exposure.
  await app.request('observation.ingest',{
    domain:'sports',account_id:pawa.id,observation_id:uid('obs_'),session_ref:pa.sessionRef,
    observed_at:new Date(Date.now()+50).toISOString(),source:'DOM',origin:'betpawa.example.invalid',
    evidence_sha256:'a'.repeat(64),fields:{cash_balance:'12.5',pending_bets:'1'},
    transactions:[{transaction_id:'BET:PAWA-001',kind:'BET',amount:'1',status:'PENDING',
      occurred_at:pa.observedAt,details:{provider_ref:'PAWA-001',market:'match_a_1x2',selection:'home',odds:'2.1'}}]
  });
  await app.request('observation.ingest',{
    domain:'sports',account_id:way.id,observation_id:uid('obs_'),session_ref:wa.sessionRef,
    observed_at:new Date(Date.now()+100).toISOString(),source:'DOM',origin:'betway.example.invalid',
    evidence_sha256:'b'.repeat(64),fields:{cash_balance:'9.25',pending_bets:'1'},
    transactions:[{transaction_id:'BET:WAY-001',kind:'BET',amount:'1',status:'PENDING',
      occurred_at:wa.observedAt,details:{provider_ref:'WAY-001',market:'match_b_1x2',selection:'away',odds:'1.9'}}]
  });

  let snap=await app.snapshot();
  const byId=id=>snap.accounts.find(a=>a.account_id===id);
  assert.equal(byId(pawa.id).transaction_summary.pending_stake,'1');
  assert.equal(byId(way.id).transaction_summary.pending_stake,'1');
  assert.equal(byId(pawa.id).latest_financial.fields.cash_balance,'12.5');
  assert.equal(byId(way.id).latest_financial.fields.cash_balance,'9.25');

  // Separate settlement evidence: betPawa wins, betway loses.
  const settleA=new Date(Date.now()+200).toISOString();
  await app.request('observation.ingest',{
    domain:'sports',account_id:pawa.id,observation_id:uid('obs_'),session_ref:pa.sessionRef,
    observed_at:settleA,source:'DOM',origin:'betpawa.example.invalid',
    evidence_sha256:'c'.repeat(64),fields:{cash_balance:'14.6',pending_bets:'0'},
    transactions:[{transaction_id:'BET:PAWA-001',kind:'BET',amount:'1',status:'SETTLED',
      occurred_at:pa.observedAt,details:{provider_ref:'PAWA-001',odds:'2.1',payout:'2.1',net_result:'1.1',outcome:'WON'}}]
  });
  const settleB=new Date(Date.now()+250).toISOString();
  await app.request('observation.ingest',{
    domain:'sports',account_id:way.id,observation_id:uid('obs_'),session_ref:wa.sessionRef,
    observed_at:settleB,source:'DOM',origin:'betway.example.invalid',
    evidence_sha256:'d'.repeat(64),fields:{cash_balance:'9.25',pending_bets:'0'},
    transactions:[{transaction_id:'BET:WAY-001',kind:'BET',amount:'1',status:'SETTLED',
      occurred_at:wa.observedAt,details:{provider_ref:'WAY-001',odds:'1.9',payout:'0',net_result:'-1',outcome:'LOST'}}]
  });

  const o1=await app.request('decision.outcome.record',{domain:'sports',account_id:pawa.id,decision_id:d1,transaction_id:'BET:PAWA-001',observed_at:new Date(Date.now()+300).toISOString()});
  const o2=await app.request('decision.outcome.record',{domain:'sports',account_id:way.id,decision_id:d2,transaction_id:'BET:WAY-001',observed_at:new Date(Date.now()+350).toISOString()});
  assert.equal(o1.outcome,'WON');
  assert.equal(o2.outcome,'LOST');

  snap=await app.snapshot();
  const ap=byId(pawa.id),aw=byId(way.id);
  assert.equal(ap.transaction_summary.pending_stake,'0');
  assert.equal(aw.transaction_summary.pending_stake,'0');
  assert.equal(ap.transaction_summary.realized_pnl,'1.1');
  assert.equal(aw.transaction_summary.realized_pnl,'-1');
  assert.equal(ap.latest_financial.fields.cash_balance,'14.6');
  assert.equal(aw.latest_financial.fields.cash_balance,'9.25');
  assert.equal(snap.finance.currency_totals.ZMW.pending_bets,'0');
  assert.equal(snap.finance.currency_totals.ZMW.realized_pnl,'0.1');
  assert.equal(snap.finance.currency_totals.ZMW.cash_balance,'23.85');

  const decisions=snap.decisions.flatMap(x=>x.decisions);
  assert.equal(decisions.length,2);
  assert(decisions.every(d=>d.execution_mode==='LIVE'&&d.status==='PLATFORM_RECONCILED'));
  console.log('WOLF_TWO_ACCOUNT_LIVE_LEDGER_PASS '+JSON.stringify({
    accounts:2,independentDecisions:2,pendingAfterSettlement:'0',
    pawaPnl:'1.1',wayPnl:'-1',combinedPnl:'0.1',combinedBalance:'23.85',
    actualFinancialAction:false,syntheticProviderOnly:true
  }));
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
