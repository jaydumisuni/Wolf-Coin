'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-settlement-'));
const backend=new WolfNativeBackend({stateDir,moduleDir:path.join(__dirname,'..','backend-runtime')});

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const acct={id:'sports_settlement_1',name:'Settlement Fixture',url:'https://sports.example.invalid/',type:'Betting',currency:'ZMW'};
  const t0=new Date(Date.now()+1000).toISOString();
  const open={
   accountId:acct.id,url:'https://sports.example.invalid/?account=my-bets',observedAt:t0,
   auth:'probable_authenticated',
   authEvidence:{balanceHeaderAuthenticated:true},
   candidates:{balance:{value:3.5,currency:'ZMW'},pending:{value:1,currency:'ZMW'},pnl:null},
   identity:null,opportunities:[],
   transactions:[{
    transaction_id:'BET:BP-12345',kind:'BET',amount:1,currency:'ZMW',status:'PENDING',occurredAt:null,
    details:{provider_ref:'BP-12345',market:'Match Winner',selection:'Home',odds:2.1}
   }]
  };
  const a=await app.observe(acct,open);
  assert.equal(a.account.transaction_summary.pending_bet_count,1);
  assert.equal(a.account.transaction_summary.pending_stake,'1');
  let snap=await app.snapshot();
  let tx=snap.history[0].transactions[0];
  assert.equal(tx.transaction_id,'BET:BP-12345');
  assert.equal(tx.status,'PENDING');
  assert.equal(tx.amount,'1');
  assert.equal(tx.details.provider_ref,'BP-12345');
  assert.equal(tx.details.odds,'2.1');

  const t1=new Date(Date.parse(t0)+1000).toISOString();
  const settled={...open,observedAt:t1,url:'https://sports.example.invalid/?account=my-bets&state=Settled',
   candidates:{balance:{value:4.6,currency:'ZMW'},pending:{value:0,currency:'ZMW'},pnl:null},
   transactions:[{
    transaction_id:'BET:BP-12345',kind:'BET',amount:1,currency:'ZMW',status:'SETTLED',occurredAt:null,
    details:{provider_ref:'BP-12345',market:'Match Winner',selection:'Home',odds:2.1,payout:2.1,net_result:1.1,outcome:'WON'}
   }]
  };
  const b=await app.observe(acct,settled);
  assert.equal(b.account.transaction_summary.pending_bet_count,0);
  assert.equal(b.account.transaction_summary.settled_bet_count,1);
  assert.equal(b.account.transaction_summary.settled_stake,'1');
  assert.equal(b.account.transaction_summary.payout_total,'2.1');
  assert.equal(b.account.transaction_summary.realized_pnl,'1.1');
  assert.equal(b.account.transaction_summary.realized_pnl_complete,true);
  assert.equal(b.overview.currency_totals.ZMW.realized_pnl,'1.1');
  assert.deepEqual(b.overview.transaction_derived_realized_pnl_accounts,[acct.id]);

  snap=await app.snapshot();
  tx=snap.history[0].transactions[0];
  assert.equal(tx.status,'SETTLED');
  assert.equal(tx.details.outcome,'WON');
  assert.equal(tx.details.payout,'2.1');
  assert.equal(tx.details.net_result,'1.1');

  const changed={...settled,observedAt:new Date(Date.parse(t1)+500).toISOString(),
   transactions:[{...settled.transactions[0],details:{...settled.transactions[0].details,payout:2.2}}]};
  await assert.rejects(()=>app.observe(acct,changed),/Backend observation\.ingest: AppConflict/);

  const t2=new Date(Date.parse(t1)+1000).toISOString();
  const balanceOnly={...settled,observedAt:t2,url:'https://sports.example.invalid/',
   candidates:{balance:{value:4.6,currency:'ZMW'},pending:null,pnl:null},transactions:[]};
  const c=await app.observe(acct,balanceOnly);
  assert.equal(c.account.transaction_summary.realized_pnl,'1.1');
  assert.equal(c.account.transaction_summary.realized_pnl_complete,true);
  console.log('WOLF_TRANSACTION_SETTLEMENT_LEDGER_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(stateDir,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
