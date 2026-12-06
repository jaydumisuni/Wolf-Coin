'use strict';

const crypto=require('node:crypto');

const SECRET_KEYS=new Set([
 'password','cookie','cookies','authorization','auth','bearer','token','access_token',
 'refresh_token','session_cookie','secret','private_key','api_key','otp','pin',
 'credential','credentials','localstorage','sessionstorage','set-cookie'
]);

function canonical(value){
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value!==null&&typeof value==='object'){
  return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';
 }
 return JSON.stringify(value);
}
function sha256(value){return crypto.createHash('sha256').update(typeof value==='string'?value:canonical(value),'utf8').digest('hex')}
function finite(value,name){
 const n=Number(value);
 if(!Number.isFinite(n))throw Error(name+' must be finite');
 return n;
}
function probability(value,name='probability'){
 const n=finite(value,name);
 if(!(n>0&&n<1))throw Error(name+' must be between 0 and 1');
 return n;
}
function positive(value,name){
 const n=finite(value,name);
 if(!(n>0))throw Error(name+' must be positive');
 return n;
}
function nonnegative(value,name){
 const n=finite(value,name);
 if(n<0)throw Error(name+' must be nonnegative');
 return n;
}
function noSecrets(value,path='root'){
 if(Array.isArray(value)){value.forEach((v,i)=>noSecrets(v,path+'['+i+']'));return}
 if(value&&typeof value==='object'){
  for(const [k,v] of Object.entries(value)){
   if(SECRET_KEYS.has(String(k).toLowerCase().replaceAll('-','_')))throw Error('secret-bearing field forbidden: '+path+'.'+k);
   noSecrets(v,path+'.'+k);
  }
 }
}
function impliedProbability(odds){return 1/positive(odds,'decimal odds')}
function marketNormalize(outcomes){
 if(!Array.isArray(outcomes)||outcomes.length<2)return {complete:false,overround:null,probabilities:[]};
 const rows=[];
 for(const row of outcomes){
  if(!row||!String(row.selection||'').trim())return {complete:false,overround:null,probabilities:[]};
  const odds=positive(row.odds,'market outcome odds');
  rows.push({selection:String(row.selection).trim(),odds,implied:1/odds});
 }
 const names=new Set(rows.map(x=>x.selection.toLowerCase()));
 if(names.size!==rows.length)return {complete:false,overround:null,probabilities:[]};
 const overround=rows.reduce((a,x)=>a+x.implied,0);
 if(!(overround>0))return {complete:false,overround:null,probabilities:[]};
 return {complete:true,overround,probabilities:rows.map(x=>({...x,marketProbability:x.implied/overround}))};
}
function round(n,d=12){return Number(Number(n).toFixed(d))}
function routeCognition({unknowns=[],conflicts=[],resources={}}={}){
 const cpu=Number(resources?.cpuPressure??0),mem=Number(resources?.memoryPressure??0);
 if(conflicts.length||unknowns.length>1)return {tier:'COLD',reason:'CONFLICT_OR_MATERIAL_UNKNOWNS'};
 if(cpu>=0.85||mem>=0.85)return {tier:'HOT',reason:'RESOURCE_PRESSURE_REDUCE_DEPTH'};
 if(unknowns.length===1)return {tier:'COLD',reason:'DISCRIMINATING_PROBE_REQUIRED'};
 return {tier:'WARM',reason:'NORMAL_CALIBRATED_ANALYSIS'};
}
function analyzeMarket(input){
 noSecrets(input);
 const odds=positive(input.odds,'odds');
 const estimatedProbability=probability(input.estimatedProbability,'estimated probability');
 const bankroll=nonnegative(input.bankroll??0,'bankroll');
 const openExposure=nonnegative(input.openExposure??0,'open exposure');
 const proposedAmount=nonnegative(input.proposedAmount??0,'proposed amount');
 const unknowns=Array.isArray(input.unknowns)?input.unknowns.map(String):[];
 const conflicts=Array.isArray(input.conflicts)?input.conflicts.map(String):[];
 const normalized=marketNormalize(input.outcomes||[]);
 const implied=1/odds;
 let marketProbability=null;
 if(normalized.complete){
  const exact=normalized.probabilities.find(x=>Math.abs(x.odds-odds)<1e-12);
  if(exact)marketProbability=exact.marketProbability;
 }
 const expectedValue=estimatedProbability*odds-1;
 const edgeVsImplied=estimatedProbability-implied;
 const edgeVsMarket=marketProbability===null?null:estimatedProbability-marketProbability;
 const reasonCodes=[];
 if(!normalized.complete||marketProbability===null||unknowns.includes('market_outcomes_missing'))reasonCodes.push('MARKET_SCHEMA_INCOMPLETE');
 if(conflicts.length)reasonCodes.push('EVIDENCE_CONFLICT');
 if(proposedAmount<=0)reasonCodes.push('STAKE_NOT_POSITIVE');
 if(openExposure+proposedAmount>bankroll+1e-12)reasonCodes.push('BANKROLL_EXPOSURE_EXCEEDED');
 const maxStakeFraction=Number(input.maxStakeFraction??1);
 if(bankroll>0&&maxStakeFraction>0&&proposedAmount>bankroll*maxStakeFraction+1e-12)reasonCodes.push('STAKE_FRACTION_EXCEEDED');
 const correlatedExposure=nonnegative(input.correlatedExposure??0,'correlated exposure');
 const maxCorrelatedExposureFraction=Number(input.maxCorrelatedExposureFraction??1);
 if(bankroll>0&&maxCorrelatedExposureFraction>0&&
    correlatedExposure+proposedAmount>bankroll*maxCorrelatedExposureFraction+1e-12)
   reasonCodes.push('CORRELATED_EXPOSURE_EXCEEDED');
 if(!(expectedValue>0))reasonCodes.push('NO_POSITIVE_EXPECTED_VALUE');
 if(input.providerState&&String(input.providerState)!=='READY')reasonCodes.push('PROVIDER_NOT_READY');
 const cognition=routeCognition({unknowns,conflicts,resources:input.resources||{}});
 const recommendation=reasonCodes.length?'ABSTAIN':'ACT';
 return {
  odds:round(odds),estimatedProbability:round(estimatedProbability),
  impliedProbability:round(implied),
  overround:normalized.overround===null?null:round(normalized.overround),
  marketProbability:marketProbability===null?null:round(marketProbability),
  expectedValue:round(expectedValue),edgeVsImplied:round(edgeVsImplied),
  edgeVsMarket:edgeVsMarket===null?null:round(edgeVsMarket),
  recommendation,reasonCodes,cognitionTier:cognition.tier,cognitionReason:cognition.reason,
  modelRequired:false,modelAvailable:!!input.resources?.modelAvailable,
  unknowns,conflicts,
  exposure:{bankroll:round(bankroll),openExposure:round(openExposure),proposedAmount:round(proposedAmount),
    postDecisionExposure:round(openExposure+proposedAmount),correlatedExposure:round(correlatedExposure),
    postDecisionCorrelatedExposure:round(correlatedExposure+proposedAmount)}
 };
}
function brierScore(p,y){
 p=probability(p);if(y!==0&&y!==1)throw Error('observed outcome must be 0 or 1');
 return round((p-y)**2,15);
}
function logLoss(p,y){
 p=probability(p);if(y!==0&&y!==1)throw Error('observed outcome must be 0 or 1');
 const bounded=Math.min(1-1e-15,Math.max(1e-15,p));
 return round(-(y*Math.log(bounded)+(1-y)*Math.log(1-bounded)),15);
}
function scoreForecast({probability:p,outcome}){
 const y=String(outcome).toUpperCase()==='WON'?1:String(outcome).toUpperCase()==='LOST'?0:null;
 if(y===null)return {observed:null,brier:null,logLoss:null,scorable:false};
 return {observed:y,brier:brierScore(p,y),logLoss:logLoss(p,y),scorable:true};
}
function counterfactual({stake,odds,outcome}){
 const s=nonnegative(stake,'stake'),o=positive(odds,'odds'),status=String(outcome).toUpperCase();
 let net=null;
 if(status==='WON')net=s*(o-1);
 else if(status==='LOST')net=-s;
 else if(status==='VOID'||status==='CANCELLED')net=0;
 return {realizedNet:net===null?null:round(net),abstainNet:0,
  deltaVsAbstain:net===null?null:round(net)};
}
function buildDecisionCapsule(input){
 noSecrets(input);
 const required=['decisionId','observationId','instrument','marketId','selectionId','odds',
  'estimatedProbability','bankroll','openExposure','proposedAmount','strategyGeneration','evidenceSha256'];
 for(const key of required)if(input[key]===undefined||input[key]===null||input[key]==='')throw Error('missing '+key);
 if(!/^[0-9a-f]{64}$/.test(String(input.evidenceSha256)))throw Error('evidence SHA-256 required');
 const analysis=analyzeMarket({
  odds:input.odds,estimatedProbability:input.estimatedProbability,outcomes:input.outcomes||[],
  bankroll:input.bankroll,openExposure:input.openExposure,proposedAmount:input.proposedAmount,
  correlatedExposure:input.correlatedExposure??0,
  maxCorrelatedExposureFraction:input.maxCorrelatedExposureFraction??1,
  unknowns:input.unknowns||[],conflicts:input.conflicts||[],resources:input.resources||{},
  maxStakeFraction:input.maxStakeFraction??1,providerState:input.providerState||'READY'
 });
 const capsule={
  schema:'wolf.decision.capsule.v1',decisionId:String(input.decisionId),observationId:String(input.observationId),
  instrument:String(input.instrument),marketId:String(input.marketId),selectionId:String(input.selectionId),
  oddsDecimal:analysis.odds,estimatedProbability:analysis.estimatedProbability,
  impliedProbability:analysis.impliedProbability,marketProbability:analysis.marketProbability,
  overround:analysis.overround,expectedValue:analysis.expectedValue,edgeVsImplied:analysis.edgeVsImplied,
  edgeVsMarket:analysis.edgeVsMarket,confidence:round(probability(input.confidence??input.estimatedProbability,'confidence')),
  bankroll:analysis.exposure.bankroll,openExposure:analysis.exposure.openExposure,
  correlatedExposure:analysis.exposure.correlatedExposure,
  proposedAmount:analysis.exposure.proposedAmount,unknowns:analysis.unknowns,
  falsifiers:Array.isArray(input.falsifiers)?input.falsifiers.map(String):[],
  reasonCodes:analysis.reasonCodes,recommendation:analysis.recommendation,
  cognitionTier:analysis.cognitionTier,cognitionReason:analysis.cognitionReason,
  modelRequired:false,strategyGeneration:Number(input.strategyGeneration),
  evidenceSha256:String(input.evidenceSha256)
 };
 if(!Number.isInteger(capsule.strategyGeneration)||capsule.strategyGeneration<0)throw Error('invalid strategy generation');
 return {...capsule,capsuleSha256:sha256(capsule)};
}
function diagnoseEvidence({mismatches=[],unknowns=[]}={}){
 const items=[];
 for(const raw of mismatches){
  const kind=typeof raw==='string'?raw:String(raw?.kind||'UNCLASSIFIED_MISMATCH');
  if(kind==='SESSION_ACTIVE_EVIDENCE_NOT_CURRENT')items.push({
   failureType:'EVIDENCE_STALENESS',hypothesis:'SESSION_RESTORED_BEFORE_CURRENT_EVIDENCE',
   discriminatingProbe:'REFRESH_CURRENT_SESSION_OBSERVATION'});
  else if(kind==='PENDING_EXPOSURE_LEDGER_MISMATCH')items.push({
   failureType:'LEDGER_RECONCILIATION',hypothesis:'PARTIAL_PROVIDER_VIEW_OR_UNJOINED_TRANSACTION',
   discriminatingProbe:'OPEN_PROVIDER_BETS_AND_RECONCILE'});
  else items.push({failureType:'OBSERVED_EXPECTED_MISMATCH',hypothesis:kind,
   discriminatingProbe:'COLLECT_DISCRIMINATING_EVIDENCE'});
 }
 for(const u of unknowns)items.push({failureType:'GROUNDED_UNKNOWN',hypothesis:String(u),
   discriminatingProbe:'RESOLVE_OR_ABSTAIN'});
 return {diagnoses:items,requiresColdReasoning:items.length>0};
}
function reduceCandidateSpace(candidates){
 if(!Array.isArray(candidates))throw Error('candidates must be array');
 const kept=[],eliminated=[];
 for(const row of candidates){
  const analysis=row?.analysis||row;
  if(analysis?.recommendation==='ACT'&&Number(analysis?.expectedValue)>0)kept.push(row);
  else eliminated.push({candidate:row,reasonCodes:analysis?.reasonCodes||['NOT_ACTIONABLE']});
 }
 kept.sort((a,b)=>Number((b.analysis||b).expectedValue)-Number((a.analysis||a).expectedValue));
 return {kept,eliminated};
}
function detectDrift(scores,{window=20,threshold=0.05}={}){
 if(!Array.isArray(scores))throw Error('scores must be array');
 const vals=scores.filter(x=>Number.isFinite(Number(x?.brier))).map(x=>Number(x.brier));
 if(vals.length<4)return {detected:false,reason:'INSUFFICIENT_SAMPLES',sampleCount:vals.length};
 const n=Math.min(window,Math.floor(vals.length/2));
 const prior=vals.slice(-(2*n),-n),recent=vals.slice(-n);
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const priorMean=mean(prior),recentMean=mean(recent),delta=recentMean-priorMean;
 return {detected:delta>threshold,priorMean:round(priorMean),recentMean:round(recentMean),
   delta:round(delta),sampleCount:vals.length,threshold};
}
function validChallenge(v){return !!(v&&typeof v==='object'&&typeof v.passed==='boolean'&&/^[0-9a-f]{64}$/.test(String(v.evidenceSha256||'')))}
function qualifyLesson({holdout,counterfactual,regime,secondUse}){
 if([holdout,counterfactual,regime,secondUse].some(x=>x&&x.passed===false))return {status:'REJECTED'};
 if(!validChallenge(holdout))return {status:'HOLDOUT_REQUIRED'};
 if(!validChallenge(counterfactual))return {status:'COUNTERFACTUAL_REQUIRED'};
 if(!validChallenge(regime))return {status:'REGIME_REQUIRED'};
 if(!validChallenge(secondUse))return {status:'SECOND_USE_REQUIRED'};
 return {status:'QUALIFIED'};
}

module.exports={
 canonical,sha256,impliedProbability,marketNormalize,routeCognition,analyzeMarket,
 brierScore,logLoss,scoreForecast,counterfactual,buildDecisionCapsule,qualifyLesson,
 diagnoseEvidence,reduceCandidateSpace,detectDrift
};
