'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {WolfNativeBackend}=require('../backend_host.cjs');
const {WolfAppIntegration}=require('../backend_integration.cjs');

const stateDir=fs.mkdtempSync(path.join(os.tmpdir(),'wolf-account-rebind-'));
const backend=new WolfNativeBackend({stateDir,moduleDir:path.join(__dirname,'..','backend-runtime')});

(async()=>{
 try{
  await backend.start();
  const app=new WolfAppIntegration(backend);
  const stale={id:'binance_wallet_1',name:'binace',url:'https://www.binance.bh/',type:'Trading',financialCurrency:'ZMW'};
  const t1=new Date(Date.now()+1000).toISOString();
  const first=await app.observe(stale,{
   accountId:stale.id,url:'https://www.binance.bh/en/my/wallet/account/overview',observedAt:t1,
   auth:'probable_authenticated',
   authEvidence:{logoutControlVisible:true,signInControlVisible:false,accountHeaderVisible:true,accountPanelAuthenticated:true},
   candidates:{balance:{value:.105,currency:'ZMW'},pending:null,pnl:null},
   identity:{displayName:'Authenticated Binance fixture'},opportunities:[]
  });
  assert.equal(first.account.display_name,'binace');
  assert.equal(first.account.currency,'ZMW');
  assert.equal(first.account.session_state,'ACTIVE');
  assert.equal(first.account.freshness,'CURRENT_UNVERIFIED');
  assert.equal(first.account.observation_count,1);
  const registeredAt=first.account.registered_at;

  const corrected={...stale,name:'Binance',financialCurrency:'USDT'};
  const rebound=await app.ensureAccount(corrected);
  assert.equal(rebound.account_id,stale.id,'account identity must not change');
  assert.equal(rebound.display_name,'Binance');
  assert.equal(rebound.currency,'USDT');
  assert.equal(rebound.registered_at,registeredAt,'registration identity must be preserved');
  assert.equal(rebound.observation_count,1,'history must survive metadata correction');
  assert.equal(rebound.session_state,'PAUSED','denomination correction requires fresh provider revalidation');
  assert.equal(rebound.freshness,'STALE_LAST_KNOWN');

  const history=await app.request('financial.history',{domain:'trading',account_id:stale.id,kind:'OBSERVATIONS',limit:20});
  assert.equal(history.entries.length,1,'existing observation must be preserved');

  const t2=new Date(Date.parse(t1)+1000).toISOString();
  const current=await app.observe(corrected,{
   accountId:corrected.id,url:'https://www.binance.bh/en/my/wallet/account/overview',observedAt:t2,
   auth:'probable_authenticated',
   authEvidence:{logoutControlVisible:true,signInControlVisible:false,accountHeaderVisible:true,accountPanelAuthenticated:true},
   candidates:{balance:{value:.105,currency:'USDT'},pending:null,pnl:null},
   identity:{displayName:'Authenticated Binance fixture'},opportunities:[]
  });
  assert.equal(current.account.display_name,'Binance');
  assert.equal(current.account.currency,'USDT');
  assert.equal(current.account.session_state,'ACTIVE');
  assert.equal(current.account.freshness,'CURRENT_UNVERIFIED');
  assert.equal(current.account.observation_count,2);
  assert.equal(current.account.latest_financial.fields.cash_balance,'0.105');

  const activity=await app.request('activity.list',{limit:100});
  const update=activity.events.find(x=>x.kind==='account.update');
  assert(update,'account.update must be audited');
  assert.equal(update.detail.associated_state_preserved,true);
  assert.equal(update.detail.session_revalidation_required,true);
  assert(update.detail.changed_fields.includes('currency'));
  assert(update.detail.changed_fields.includes('display_name'));

  console.log('WOLF_ACCOUNT_METADATA_UPDATE_PASS');
 }finally{
  await backend.stop().catch(()=>{});
  fs.rmSync(stateDir,{recursive:true,force:true});
 }
})().catch(e=>{console.error('FAIL',e.stack||e);process.exitCode=2});
