'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-trade-auth-'));
const backend=new WolfNativeBackend({stateDir,moduleDir:path.join(__dirname,'..','backend-runtime')});

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const acct={id:'binance_trade_1',name:'Binance',url:'https://www.binance.bh/',type:'Trading',financialCurrency:'USDT'};
  let seq=0;
  async function observe(balance=.105){
   seq+=1;
   const observedAt=new Date(Date.now()+seq*1000).toISOString();
   return app.observe(acct,{
    accountId:acct.id,url:'https://www.binance.bh/en/futures/1000PEPEUSDT',observedAt,
    auth:'probable_authenticated',
    authEvidence:{logoutControlVisible:true,signInControlVisible:false,accountHeaderVisible:true,accountPanelAuthenticated:true},
    candidates:{balance:{value:balance,currency:'USDT'},pending:null,pnl:null},
    identity:{displayName:'Authenticated Binance fixture'},opportunities:[]
   });
  }
  await observe();

  const analysis={
   estimatedProbability:.58,targetMoveFraction:.04,stopMoveFraction:.02,
   feeFraction:.0005,fundingCostFraction:.0004,slippageFraction:.0005,
   leverage:20,maxLeverage:20,marginMode:'ISOLATED',marginVerified:true,
   liquidationDistanceFraction:.05,minLiquidationDistanceFraction:.03,
   marginAmount:2.25,capitalSource:'PROMO_VOUCHER',
   confidence:.62,unknowns:[],conflicts:[],falsifiers:['price_move','funding_flip']
  };
  async function propose(id,extra={}){
   return app.proposal({
    id,accountId:acct.id,
    candidate:{kind:'trade',side:'sell',market:'1000PEPEUSDT',quote:.00365,...extra},
    analysis,proposed_amount:'45',money_budget:'45',
    browser_capabilities:['PLACE_TRADE'],platform_permissions:['TRANSACT']
   });
  }
  async function authorize(decision){
   return app.request('decision.authorize',{
    domain:'trading',account_id:acct.id,decision_id:decision.decision_id,
    capsule_sha256:decision.capsule.capsule_sha256,authorized_at:new Date().toISOString()
   });
  }
  async function submitted(decision,ref,proof){
   return app.request('decision.receipt',{
    domain:'trading',account_id:acct.id,decision_id:decision.decision_id,
    outcome:'NATIVE_REPORTED_SUBMITTED',result_ref:ref,
    receipt_evidence_sha256:proof
   });
  }

  const first=await propose('trade_sell_authorized');
  assert.equal(first.status,'BROWSER_HANDOFF_READY');
  assert.equal(first.analysis.schema,'wolf.trade.capsule.v1');
  assert.equal(first.analysis.side,'SELL','bearish new exposure must remain PLACE_TRADE');
  await assert.rejects(()=>submitted(first,'before_proceed','1'.repeat(64)),/AppConflict/);

  const auth=await authorize(first);
  assert.equal(auth.status,'AUTHORIZED_FOR_PLATFORM_SUBMIT');
  assert.equal(auth.user_authorization,'PROCEED');
  assert.match(auth.authorization_sha256,/^[0-9a-f]{64}$/);
  const accepted=await submitted(first,'after_proceed','2'.repeat(64));
  assert.equal(accepted.status,'AWAITING_PLATFORM_RECONCILIATION');
  assert.equal(accepted.authorization_consumed,true);

  const refreshed=await propose('trade_same_state_refresh');
  const refreshedAuth=await authorize(refreshed);
  await observe(.105);
  const refreshedAccount=await app.request('account.read',{domain:'trading',account_id:acct.id});
  assert.notEqual(refreshedAccount.latest_financial.observation_id,refreshedAuth.observation_id,
    'provider handoff refresh must create newer observation evidence in this fixture');
  const refreshedAccepted=await submitted(refreshed,'after_same_state_refresh','6'.repeat(64));
  assert.equal(refreshedAccepted.status,'AWAITING_PLATFORM_RECONCILIATION');
  assert.equal(refreshedAccepted.authorization_consumed,true,
    'same-session same-financial-state refresh must not invalidate Proceed');

  const drift=await propose('trade_state_drift');
  await authorize(drift);
  await observe(.106);
  await assert.rejects(()=>submitted(drift,'after_drift','3'.repeat(64)),/AppConflict/);
  const driftAuth=(await app.request('decision.authorizations',{domain:'trading',account_id:acct.id})).authorizations.find(x=>x.decision_id===drift.decision_id);
  const driftAccount=await app.request('account.read',{domain:'trading',account_id:acct.id});
  assert.equal(driftAuth.status,'ACTIVE');
  assert.notEqual(driftAccount.latest_financial.observation_id,driftAuth.observation_id,'new provider evidence must differ from authorized observation');
  const driftCancelled=await app.request('decision.authorization.cancel',{
   domain:'trading',account_id:acct.id,decision_id:drift.decision_id,
   capsule_sha256:drift.capsule.capsule_sha256
  });
  assert.equal(driftCancelled.status,'CANCELLED');

  const expired=await propose('trade_expired_auth');
  await authorize(expired);
  execFileSync('python3',['-c',
   'import sqlite3,sys; p,d=sys.argv[1:]; c=sqlite3.connect(p); c.execute("update app_live_authorizations set expires_at=? where decision_id=?",("2000-01-01T00:00:00+00:00",d)); c.commit(); c.close()',
   backend.database,expired.decision_id
  ]);
  await assert.rejects(()=>submitted(expired,'after_expiry','4'.repeat(64)),/AppConflict/);
  const expiryAuth=(await app.request('decision.authorizations',{domain:'trading',account_id:acct.id})).authorizations.find(x=>x.decision_id===expired.decision_id);
  assert.equal(expiryAuth.status,'ACTIVE');
  assert(Date.parse(expiryAuth.expires_at)<Date.now(),'test must prove authorization is expired at rejection time');
  const expiredCancelled=await app.request('decision.authorization.cancel',{
   domain:'trading',account_id:acct.id,decision_id:expired.decision_id,
   capsule_sha256:expired.capsule.capsule_sha256
  });
  assert.equal(expiredCancelled.status,'CANCELLED');

  const close=await app.proposal({
   id:'trade_close_position',accountId:acct.id,
   candidate:{kind:'trade',side:'sell',market:'1000PEPEUSDT',quote:.00360,reduceOnly:true,positionId:'position_1000pepe_1'},
   proposed_amount:'0',
   browser_capabilities:['CLOSE_POSITION'],platform_permissions:['TRANSACT']
  });
  assert.equal(close.status,'BROWSER_HANDOFF_READY');
  const decisions=await app.request('decisions.list',{domain:'trading',account_id:acct.id});
  const closeRow=decisions.decisions.find(x=>x.decision_id===close.decision_id);
  assert.equal(closeRow.action_kind,'CLOSE_POSITION');
  const closeReceipt=await app.request('decision.receipt',{
   domain:'trading',account_id:acct.id,decision_id:close.decision_id,
   outcome:'NATIVE_REPORTED_SUBMITTED',result_ref:'close_submitted',
   receipt_evidence_sha256:'5'.repeat(64)
  });
  assert.equal(closeReceipt.status,'AWAITING_PLATFORM_RECONCILIATION');
  assert.equal(closeReceipt.authorization_consumed,false,'risk-reducing close must not require new-spend Proceed');

  console.log('WOLF_TRADING_PROCEED_AUTHORIZATION_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(stateDir,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
