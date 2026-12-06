'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');

const core=require('../sovereign_core.cjs');

const market=core.analyzeMarket({
  odds:2.20,
  estimatedProbability:0.52,
  outcomes:[{selection:'Home',odds:2.20},{selection:'Draw',odds:3.40},{selection:'Away',odds:3.10}],
  bankroll:10,
  openExposure:0,
  proposedAmount:1,
  unknowns:[],
  conflicts:[],
  resources:{cpuPressure:0.2,memoryPressure:0.2,modelAvailable:false}
});
assert.ok(Math.abs(market.impliedProbability-(1/2.2))<1e-12);
assert.ok(market.overround>1);
assert.ok(market.marketProbability>0&&market.marketProbability<market.impliedProbability);
assert.ok(market.expectedValue>0);
assert.equal(market.recommendation,'ACT');
assert.equal(market.cognitionTier,'WARM');
assert.equal(market.modelRequired,false);

const noEdge=core.analyzeMarket({
 odds:1.50,estimatedProbability:0.60,
 outcomes:[{selection:'A',odds:1.50},{selection:'B',odds:2.80}],
 bankroll:10,openExposure:0,proposedAmount:1,unknowns:[],conflicts:[]
});
assert.equal(noEdge.recommendation,'ABSTAIN');
assert.ok(noEdge.reasonCodes.includes('NO_POSITIVE_EXPECTED_VALUE'));

const incomplete=core.analyzeMarket({
 odds:2.20,estimatedProbability:0.70,outcomes:[],
 bankroll:10,openExposure:0,proposedAmount:1,unknowns:['market_outcomes_missing'],conflicts:[]
});
assert.equal(incomplete.recommendation,'ABSTAIN');
assert.ok(incomplete.reasonCodes.includes('MARKET_SCHEMA_INCOMPLETE'));

const exposure=core.analyzeMarket({
 odds:2.20,estimatedProbability:0.70,
 outcomes:[{selection:'A',odds:2.20},{selection:'B',odds:1.90}],
 bankroll:10,openExposure:9.5,proposedAmount:1,unknowns:[],conflicts:[]
});
assert.equal(exposure.recommendation,'ABSTAIN');
assert.ok(exposure.reasonCodes.includes('BANKROLL_EXPOSURE_EXCEEDED'));

const conflict=core.analyzeMarket({
 odds:2.20,estimatedProbability:0.70,
 outcomes:[{selection:'A',odds:2.20},{selection:'B',odds:1.90}],
 bankroll:10,openExposure:0,proposedAmount:1,unknowns:[],conflicts:['provider_identity']
});
assert.equal(conflict.recommendation,'ABSTAIN');
assert.equal(conflict.cognitionTier,'COLD');

assert.equal(core.brierScore(0.8,1),0.04);
assert.ok(core.logLoss(0.8,1)>0&&core.logLoss(0.8,1)<1);
const cf=core.counterfactual({stake:1,odds:2.1,outcome:'WON'});
assert.equal(cf.realizedNet,1.1);
assert.equal(cf.abstainNet,0);

const capsule=core.buildDecisionCapsule({
 decisionId:'d1',observationId:'obs1',instrument:'instrument_x',
 marketId:'match_1',selectionId:'home',odds:2.2,estimatedProbability:0.52,
 outcomes:[{selection:'home',odds:2.2},{selection:'draw',odds:3.4},{selection:'away',odds:3.1}],
 bankroll:10,openExposure:0,proposedAmount:1,unknowns:[],falsifiers:['lineup_change'],
 strategyGeneration:0,evidenceSha256:'a'.repeat(64)
});
assert.equal(capsule.recommendation,'ACT');
assert.equal(capsule.strategyGeneration,0);
assert.equal(capsule.modelRequired,false);
assert.ok(capsule.capsuleSha256.match(/^[0-9a-f]{64}$/));

const luckyBad=core.scoreForecast({probability:0.30,outcome:'WON'});
assert.equal(luckyBad.observed,1);
assert.ok(luckyBad.brier>0.4);
const unluckyGood=core.scoreForecast({probability:0.80,outcome:'LOST'});
assert.equal(unluckyGood.observed,0);
assert.ok(unluckyGood.brier>0.6);

const lesson=core.qualifyLesson({
 holdout:{passed:true,evidenceSha256:'b'.repeat(64)},
 counterfactual:{passed:true,evidenceSha256:'c'.repeat(64)},
 regime:{passed:true,evidenceSha256:'e'.repeat(64)},
 secondUse:{passed:true,evidenceSha256:'d'.repeat(64)}
});
assert.equal(lesson.status,'QUALIFIED');
const weak=core.qualifyLesson({
 holdout:{passed:true,evidenceSha256:'b'.repeat(64)},
 counterfactual:{passed:true,evidenceSha256:'c'.repeat(64)},
 regime:{passed:true,evidenceSha256:'e'.repeat(64)},
 secondUse:null
});
assert.equal(weak.status,'SECOND_USE_REQUIRED');

const diag=core.diagnoseEvidence({mismatches:[{kind:'PENDING_EXPOSURE_LEDGER_MISMATCH'}],unknowns:['lineup_unknown']});
assert.equal(diag.requiresColdReasoning,true);
assert.ok(diag.diagnoses.some(x=>x.discriminatingProbe==='OPEN_PROVIDER_BETS_AND_RECONCILE'));
const reduced=core.reduceCandidateSpace([{id:'a',analysis:market},{id:'b',analysis:noEdge}]);
assert.deepEqual(reduced.kept.map(x=>x.id),['a']);
assert.deepEqual(reduced.eliminated.map(x=>x.candidate.id),['b']);
const drift=core.detectDrift([{brier:.1},{brier:.12},{brier:.3},{brier:.4}],{threshold:.1});
assert.equal(drift.detected,true);

const correlated=core.analyzeMarket({
 odds:2.20,estimatedProbability:0.70,
 outcomes:[{selection:'A',odds:2.20},{selection:'B',odds:1.90}],
 bankroll:10,openExposure:0,correlatedExposure:4.5,proposedAmount:1,
 maxCorrelatedExposureFraction:.5,unknowns:[],conflicts:[]
});
assert.equal(correlated.recommendation,'ABSTAIN');
assert.ok(correlated.reasonCodes.includes('CORRELATED_EXPOSURE_EXCEEDED'));

const src=fs.readFileSync(path.join(__dirname,'..','sovereign_core.cjs'),'utf8');
for(const donor of ['TTG-Simulation','SUP-Bit','/SUP/','/thinker/','/cookpit/']){
 assert.equal(src.includes(donor),false,'runtime core must not depend on donor repo '+donor);
}
console.log('WOLF_SOVEREIGN_CORE_PASS');
