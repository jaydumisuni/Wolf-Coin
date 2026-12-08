'use strict';
/* Browser evidence -> signed backend bridge, using the existing app backend contract. */
const crypto=require('node:crypto');
const sovereign=require('./sovereign_core.cjs');
function uid(prefix){return prefix+'_'+crypto.randomUUID().replace(/-/g,'')}
function scope(a){
 if(!a||!a.id)throw Error('Account ID required');
 const domain=a.type==='Trading'?'trading':a.type==='Betting'?'sports':a.domain;
 if(domain!=='sports'&&domain!=='trading')throw Error('Backend domain missing for '+(a.type||'account'));
 return {domain,account_id:String(a.id)};
}
function platform(a){
 const url=new URL(a.url);
 return 'site_'+crypto.createHash('sha256').update(url.hostname).digest('hex').slice(0,20);
}
function currency(a,snapshot){
 const c=snapshot?.candidates?.balance?.currency||a.financialCurrency||a.currency;
 if(!/^[A-Z][A-Z0-9]{2,9}$/.test(String(c||'')))throw Error('Account currency must be supplied or observed');
 return c;
}
function numeric(value){
 if(typeof value!=='number'||!Number.isFinite(value))return null;
 return String(Number(value.toFixed(6)));
}
function normalizedFields(snapshot){
 const c=snapshot.candidates||{};
 const out={};
 for(const [from,to] of [['balance','cash_balance'],['pending','pending_bets'],['pnl','realized_pnl']]){
  if(c[from]?.currency!==c.balance?.currency)continue;
  const number=numeric(c[from]?.value);
  if(number!==null)out[to]=number;
 }
 return out;
}
function normalizedTransactionCandidate(tx,accountCurrency,observedAt,prior){
 if(!tx||!/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(String(tx.transaction_id||'')))return null;
 if(!['BET','TRADE','DEPOSIT','WITHDRAWAL','FEE','SETTLEMENT'].includes(tx.kind))return null;
 if(!['PENDING','SETTLED','CANCELLED'].includes(tx.status))return null;
 if(String(tx.currency||'')!==accountCurrency)return null;
 const amount=numeric(tx.amount);
 if(amount===null||Number(amount)<0)return null;
 let occurred=prior?.occurred_at||tx.occurredAt||observedAt;
 const when=Date.parse(occurred),seen=Date.parse(observedAt);
 if(!Number.isFinite(when)||!Number.isFinite(seen)||when>seen)occurred=prior?.occurred_at||observedAt;
 const raw=tx.details&&typeof tx.details==='object'?tx.details:{};
 const details={};
 for(const key of ['provider_ref','market','selection','outcome']){
  if(raw[key]!==undefined&&raw[key]!==null){
   const value=String(raw[key]).trim();
   if(value&&value.length<=160)details[key]=value;
  }
 }
 for(const key of ['odds','payout','net_result']){
  if(raw[key]===undefined||raw[key]===null)continue;
  const value=numeric(Number(raw[key]));
  if(value!==null)details[key]=value;
 }
 return {transaction_id:String(tx.transaction_id),kind:tx.kind,amount,status:tx.status,
  occurred_at:new Date(occurred).toISOString(),details};
}
class WolfAppIntegration{
 constructor(host){this.host=host;this.queues=new Map();}
 async serialize(a,fn){const key=scope(a).domain+':'+scope(a).account_id;const prev=this.queues.get(key)||Promise.resolve();const work=prev.then(fn,fn);this.queues.set(key,work.catch(()=>{}));return work;}
 request(operation,payload){return this.host.request(operation,payload)}
 async ensureAccount(a,snapshot){
  const {domain,account_id}=scope(a);
  const all=await this.request('accounts.list',{});
  const found=all.accounts.find(x=>x.domain===domain&&x.account_id===account_id);
  const desired={domain,account_id,platform_id:platform(a),currency:currency(a,snapshot),display_name:String(a.name||a.id).slice(0,80)};
  if(found){
   if(found.platform_id!==desired.platform_id||found.currency!==desired.currency||found.display_name!==desired.display_name)
    await this.request('account.update',desired);
   return this.request('account.read',{domain,account_id});
  }
  await this.request('account.register',desired);
  return this.request('account.read',{domain,account_id});
 }
 async observe(a,snapshot){
  return this.serialize(a,async()=>{
  const origin=new URL(snapshot.url).hostname;
  const d=scope(a);
  if(a.id!==snapshot.accountId)throw Error('Browser account mismatch');
  const registered=await this.ensureAccount(a,snapshot);
  const observedAt=snapshot.observedAt;
  const prior=Date.parse(registered.session_changed_at||'');
  if(Number.isFinite(prior)&&Date.parse(observedAt)<prior){
   return {registered:registered.account_id,skippedStale:true,account:await this.request('account.read',d),overview:await this.request('financial.overview',{})};
  }
  const explicitLogin=!!(snapshot.authEvidence?.signInControlVisible&&!snapshot.authEvidence?.logoutControlVisible&&
    !snapshot.authEvidence?.accountHeaderVisible&&!snapshot.authEvidence?.accountPanelAuthenticated);
  const state=snapshot.auth==='probable_authenticated'?'ACTIVE':
    snapshot.auth==='login_required'||snapshot.auth==='unverified'&&explicitLogin?'LOGGED_OUT':'PAUSED';
  const ref='browser_'+crypto.createHash('sha256').update(d.account_id).digest('hex').slice(0,22);
  const ses={...d,state,observed_at:observedAt,device_id:'wolf_desktop'};
  if(state==='ACTIVE')ses.session_ref=ref;
  await this.request('session.record',ses);
  const fields=normalizedFields(snapshot);
  let transactions=[];
  if(state==='ACTIVE'&&Array.isArray(snapshot.transactions)&&snapshot.transactions.length){
   const existing=await this.request('financial.history',{...d,kind:'TRANSACTIONS',limit:500});
   const prior=new Map(existing.entries.map(x=>[x.transaction_id,x]));
   const accountCurrency=currency(a,snapshot);
   const ids=new Set();
   for(const raw of snapshot.transactions){
    const tx=normalizedTransactionCandidate(raw,accountCurrency,observedAt,prior.get(raw?.transaction_id));
    if(!tx||ids.has(tx.transaction_id))continue;
    ids.add(tx.transaction_id);transactions.push(tx);
   }
  }
  let receipt=null;
  if(state==='ACTIVE'&&(Object.keys(fields).length||transactions.length)){
   const evidence_sha256=crypto.createHash('sha256').update(JSON.stringify({
     id:snapshot.accountId,url:snapshot.url,observedAt,auth:snapshot.auth,fields,transactions,
     identity:snapshot.identity||null,opportunities:snapshot.opportunities||[]
   })).digest('hex');
   receipt=await this.request('observation.ingest',{...d,observation_id:uid('obs'),session_ref:ref,observed_at:observedAt,source:'DOM',origin,evidence_sha256,fields,transactions});
  }
  const account=await this.request('account.read',d);
  const overview=await this.request('financial.overview',{});
  return {registered:registered.account_id,account,receipt,overview,identity:snapshot.identity||null,
    opportunities:snapshot.opportunities||[]};
  });
 }
 async session(a,state){
  return this.serialize(a,async()=>{
  const d=scope(a);
  const prior=await this.ensureAccount(a);
  const latest=Date.parse(prior.session_changed_at||'');
  const when=new Date(Math.max(Date.now(),Number.isFinite(latest)?latest+1:0)).toISOString();
  return this.request('session.record',{...d,state,observed_at:when});
  });
 }
 async remove(a){
  return this.request('account.remove',scope(a));
 }
 async snapshot(){
  const [accounts,finance,activity,learning]=await Promise.all([
    this.request('accounts.list',{}),this.request('financial.overview',{}),
    this.request('activity.list',{limit:100}),this.request('learning.snapshot',{})
  ]);
  const history=[],self=[],decisions=[],capsules=[],shadowOutcomes=[],authorizations=[];
  for(const a of accounts.accounts){
   const d={domain:a.domain,account_id:a.account_id};
   const [transactions,observations,selfState,decisionState,capsuleState,shadowState,authorizationState]=await Promise.all([
    this.request('financial.history',{...d,kind:'TRANSACTIONS',limit:150}),
    this.request('financial.history',{...d,kind:'OBSERVATIONS',limit:150}),
    this.request('self.snapshot',d),
    this.request('decisions.list',d),
    this.request('decision.capsules',d),
    this.request('shadow.outcomes',d),
    this.request('decision.authorizations',d)
   ]);
   history.push({domain:a.domain,account_id:a.account_id,transactions:transactions.entries,observations:observations.entries});
   self.push(selfState);
   decisions.push({domain:a.domain,account_id:a.account_id,decisions:decisionState.decisions});
   capsules.push({domain:a.domain,account_id:a.account_id,capsules:capsuleState.capsules});
   shadowOutcomes.push({domain:a.domain,account_id:a.account_id,outcomes:shadowState.outcomes});
   authorizations.push({domain:a.domain,account_id:a.account_id,authorizations:authorizationState.authorizations});
  }
  return {schema:'wolf.host.snapshot.v4',accounts:accounts.accounts,finance,activity:activity.events,history,self,learning,decisions,capsules,shadowOutcomes,authorizations};
 }
 async proposal(p){
  const available=await this.request('accounts.list',{});
  const found=available.accounts.find(x=>x.account_id===p.accountId);
  if(!found)throw Error('Account not registered in backend');
  const candidateKind=String(p.candidate?.kind||'').toLowerCase();
  if(!['bet','trade'].includes(candidateKind))throw Error('Candidate kind must be bet or trade');
  const closeIntent=candidateKind==='trade'&&(p.candidate?.reduceOnly===true||
    ['close','reduce'].includes(String(p.candidate?.intent||p.candidate?.action||'').toLowerCase()));
  const kind=candidateKind==='bet'?'PLACE_BET':closeIntent?'CLOSE_POSITION':'PLACE_TRADE';
  const executionMode=String(p.execution_mode||'LIVE').toUpperCase();
  if(!['LIVE','SHADOW'].includes(executionMode))throw Error('execution_mode must be LIVE or SHADOW');
  if(executionMode==='SHADOW'&&!['PLACE_BET','PLACE_TRADE'].includes(kind))
   throw Error('Shadow mode supports new-exposure proposals only');
  const human=[p.candidate?.market,p.candidate?.selection].filter(Boolean).join(' / ');
  const instrument='instrument_'+crypto.createHash('sha256').update(human).digest('hex').slice(0,32);
  const observations=await this.request('financial.history',{domain:found.domain,account_id:found.account_id,kind:'OBSERVATIONS',limit:1});
  const latest=observations.entries[0];
  if(!latest)throw Error('Backend has no matching account observation');
  const amount=p.proposed_amount;
  if(amount===undefined||amount===null||String(amount).trim()==='')
    return {status:'NEED_ACTION_AMOUNT',next_step:'SPECIFY_AMOUNT',candidate:p.candidate};
  const decisionId=p.id?.replace(/[^A-Za-z0-9_.:-]/g,'_').slice(0,95)||uid('decision');
  let frozen=null,analysis=null;
  if(kind==='PLACE_BET'){
   const a=p.analysis||{};
   if(a.estimatedProbability===undefined||a.estimatedProbability===null){
    return {status:'NEED_DECISION_ANALYSIS',next_step:'CALIBRATED_PROBABILITY_REQUIRED',
      decision_id:decisionId,candidate:p.candidate,
      required:['estimatedProbability','outcomes','unknowns','falsifiers']};
   }
   const learning=await this.request('learning.snapshot',{});
   const bankroll=Number(found.latest_financial?.fields?.cash_balance??0);
   const openExposure=Number(found.latest_financial?.fields?.pending_bets??
     found.transaction_summary?.pending_stake??0);
   const outcomes=a.outcomes||p.candidate?.marketOutcomes||[];
   const evidenceSha=latest.evidence_sha256;
   const capsule=sovereign.buildDecisionCapsule({
    decisionId,observationId:latest.observation_id,instrument,
    marketId:String(p.candidate?.market||instrument),selectionId:String(p.candidate?.selection||'selection'),
    odds:Number(p.candidate?.quote??a.odds),
    estimatedProbability:Number(a.estimatedProbability),outcomes,
    bankroll,openExposure,proposedAmount:Number(amount),
    confidence:Number(a.confidence??a.estimatedProbability),
    unknowns:a.unknowns||[],conflicts:a.conflicts||[],falsifiers:a.falsifiers||[],
    resources:a.resources||{},maxStakeFraction:a.maxStakeFraction??1,
    correlatedExposure:a.correlatedExposure??0,
    maxCorrelatedExposureFraction:a.maxCorrelatedExposureFraction??1,
    providerState:(found.session_state==='ACTIVE'&&found.freshness==='CURRENT_UNVERIFIED')?'READY':'NOT_READY',
    strategyGeneration:learning.active_generation,evidenceSha256:evidenceSha
   });
   analysis=capsule;
   frozen=await this.request('decision.capsule.freeze',{
    domain:found.domain,account_id:found.account_id,decision_id:decisionId,
    observation_id:latest.observation_id,instrument,
    market_id:capsule.marketId,selection_id:capsule.selectionId,
    odds_decimal:String(capsule.oddsDecimal),
    estimated_probability:String(capsule.estimatedProbability),
    implied_probability:String(capsule.impliedProbability),
    market_probability:capsule.marketProbability===null?null:String(capsule.marketProbability),
    expected_value:String(capsule.expectedValue),confidence:String(capsule.confidence),
    bankroll:String(capsule.bankroll),open_exposure:String(capsule.openExposure),
    proposed_amount:String(capsule.proposedAmount),unknowns:capsule.unknowns,
    falsifiers:capsule.falsifiers,reason_codes:capsule.reasonCodes,
    recommendation:capsule.recommendation,strategy_generation:capsule.strategyGeneration,
    evidence_sha256:capsule.evidenceSha256,cognition_tier:capsule.cognitionTier,
    model_required:capsule.modelRequired
   });
   if(capsule.recommendation!=='ACT'){
    return {status:'ABSTAINED',decision_id:decisionId,capsule:frozen,analysis,
      browser_action_executed:false,reason:capsule.reasonCodes};
   }
  }else if(kind==='PLACE_TRADE'){
   const a=p.analysis||{};
   const required=['estimatedProbability','targetMoveFraction','stopMoveFraction',
    'feeFraction','fundingCostFraction','slippageFraction','leverage','maxLeverage',
    'marginMode','marginVerified','liquidationDistanceFraction',
    'minLiquidationDistanceFraction','marginAmount','capitalSource'];
   const missing=required.filter(k=>a[k]===undefined||a[k]===null||a[k]==='');
   if(missing.length){
    return {status:'NEED_TRADE_ANALYSIS',next_step:'DERIVATIVES_RISK_PACKET_REQUIRED',
      decision_id:decisionId,candidate:p.candidate,required:missing};
   }
   const learning=await this.request('learning.snapshot',{});
   const walletBalance=Number(found.latest_financial?.fields?.cash_balance??0);
   const openExposure=Number(found.latest_financial?.fields?.open_exposure??0);
   const evidenceSha=latest.evidence_sha256;
   const capsule=sovereign.buildTradingDecisionCapsule({
    decisionId,observationId:latest.observation_id,instrument,
    marketId:String(p.candidate?.market||instrument),
    side:String(p.candidate?.side||'').toUpperCase(),
    entryPrice:Number(p.candidate?.quote),estimatedProbability:Number(a.estimatedProbability),
    targetMoveFraction:Number(a.targetMoveFraction),stopMoveFraction:Number(a.stopMoveFraction),
    feeFraction:Number(a.feeFraction),fundingCostFraction:Number(a.fundingCostFraction),
    slippageFraction:Number(a.slippageFraction),
    leverage:Number(a.leverage),maxLeverage:Number(a.maxLeverage),
    marginMode:String(a.marginMode),marginVerified:a.marginVerified===true,
    liquidationDistanceFraction:Number(a.liquidationDistanceFraction),
    minLiquidationDistanceFraction:Number(a.minLiquidationDistanceFraction),
    walletBalance,openExposure,proposedAmount:Number(amount),marginAmount:Number(a.marginAmount),
    capitalSource:String(a.capitalSource),confidence:Number(a.confidence??a.estimatedProbability),
    unknowns:a.unknowns||[],conflicts:a.conflicts||[],falsifiers:a.falsifiers||[],
    resources:a.resources||{},
    providerState:(found.session_state==='ACTIVE'&&found.freshness==='CURRENT_UNVERIFIED')?'READY':'NOT_READY',
    strategyGeneration:learning.active_generation,evidenceSha256:evidenceSha
   });
   analysis=capsule;
   frozen=await this.request('decision.trade_capsule.freeze',{
    domain:found.domain,account_id:found.account_id,decision_id:decisionId,
    observation_id:latest.observation_id,instrument,market_id:capsule.marketId,
    side:capsule.side,entry_price:String(capsule.entryPrice),
    estimated_probability:String(capsule.estimatedProbability),
    target_move_fraction:String(capsule.targetMoveFraction),
    stop_move_fraction:String(capsule.stopMoveFraction),
    fee_fraction:String(capsule.feeFraction),
    funding_cost_fraction:String(capsule.fundingCostFraction),
    slippage_fraction:String(capsule.slippageFraction),
    expected_value:String(capsule.expectedValue),confidence:String(capsule.confidence),
    leverage:String(capsule.leverage),max_leverage:String(capsule.maxLeverage),
    margin_mode:capsule.marginMode,margin_verified:capsule.marginVerified,
    liquidation_distance_fraction:String(capsule.liquidationDistanceFraction),
    min_liquidation_distance_fraction:String(capsule.minLiquidationDistanceFraction),
    wallet_balance:String(capsule.walletBalance),open_exposure:String(capsule.openExposure),
    proposed_amount:String(capsule.proposedAmount),margin_amount:String(capsule.marginAmount),
    capital_source:capsule.capitalSource,unknowns:capsule.unknowns,conflicts:capsule.conflicts,
    falsifiers:capsule.falsifiers,reason_codes:capsule.reasonCodes,
    recommendation:capsule.recommendation,strategy_generation:capsule.strategyGeneration,
    evidence_sha256:capsule.evidenceSha256,cognition_tier:capsule.cognitionTier,
    model_required:capsule.modelRequired
   });
   if(capsule.recommendation!=='ACT'){
    return {status:'ABSTAINED',decision_id:decisionId,capsule:frozen,analysis,
      browser_action_executed:false,reason:capsule.reasonCodes};
   }
  }
  const payload={
    domain:found.domain,account_id:found.account_id,
    decision_id:decisionId,observation_id:latest.observation_id,
    instrument,action_kind:kind,proposed_amount:String(amount),
    ...(closeIntent?{target_id:String(p.target_id||p.candidate?.positionId||p.candidate?.targetId||instrument)}:{}),
    ...(p.money_budget!==undefined?{money_budget:String(p.money_budget)}:{}),
    ...(p.browser_capabilities?{browser_capabilities:p.browser_capabilities}:{}),
    ...(p.platform_permissions?{platform_permissions:p.platform_permissions}:{})
  };
  const result=(executionMode==='SHADOW'
   ?await this.request('shadow.propose',{
      domain:found.domain,account_id:found.account_id,decision_id:decisionId,
      observation_id:latest.observation_id,instrument,action_kind:kind,
      proposed_amount:String(amount)
    })
   :await this.request('decision.propose',payload));
  return {...result,capsule:frozen,analysis,execution_mode:executionMode};
 }
 async shadowOutcome(p){
  if(!p?.accountId)throw Error('accountId required');
  const available=await this.request('accounts.list',{});
  const found=available.accounts.find(x=>x.account_id===p.accountId);
  if(!found)throw Error('Account not registered in backend');
  return this.request('shadow.outcome.record',{
   domain:found.domain,account_id:found.account_id,
   decision_id:String(p.decision_id||''),
   event_ref:String(p.event_ref||''),
   outcome:String(p.outcome||'').toUpperCase(),
   observed_at:p.observed_at||new Date().toISOString(),
   evidence_sha256:String(p.evidence_sha256||''),
   detail:p.detail||{}
  });
 }


}
module.exports={WolfAppIntegration,scope,normalizedFields,normalizedTransactionCandidate,platform};
