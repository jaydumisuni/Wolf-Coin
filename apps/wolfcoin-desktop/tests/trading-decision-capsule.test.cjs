'use strict';
const assert=require('node:assert/strict');
const core=require('../sovereign_core.cjs');

const base={
 entryPrice:0.00365,side:'SELL',estimatedProbability:0.58,
 targetMoveFraction:0.04,stopMoveFraction:0.02,
 feeFraction:0.0005,fundingCostFraction:0.0004,slippageFraction:0.0005,
 leverage:20,maxLeverage:20,marginMode:'ISOLATED',marginVerified:true,
 liquidationDistanceFraction:0.05,minLiquidationDistanceFraction:0.03,
 walletBalance:0.105,openExposure:0,proposedAmount:45,marginAmount:2.25,
 capitalSource:'PROMO_VOUCHER',unknowns:[],conflicts:[],
 providerState:'READY',resources:{modelAvailable:false}
};
const a=core.analyzeTrade(base);
assert.equal(a.recommendation,'ACT');
assert.equal(a.side,'SELL');
assert.equal(a.leverage,20);
assert.equal(a.marginMode,'ISOLATED');
assert.equal(a.capitalSource,'PROMO_VOUCHER');
assert.ok(a.expectedValue>0);
assert.equal(Object.hasOwn(a,'impliedProbability'),false,'trade price must not become sportsbook implied probability');

const capsule=core.buildTradingDecisionCapsule({
 ...base,decisionId:'trade_d1',observationId:'obs_trade_1',
 instrument:'instrument_1000pepe',marketId:'1000PEPEUSDT',
 strategyGeneration:0,evidenceSha256:'a'.repeat(64),
 confidence:.62,falsifiers:['price_move','funding_flip']
});
assert.equal(capsule.schema,'wolf.trade.capsule.v1');
assert.equal(capsule.recommendation,'ACT');
assert.equal(capsule.entryPrice,0.00365);
assert.equal(capsule.proposedAmount,45);
assert.equal(capsule.walletBalance,0.105,'wallet truth remains separate from promo notional');
assert.match(capsule.capsuleSha256,/^[0-9a-f]{64}$/);

for(const [patch,reason] of [
 [{marginVerified:false},'MARGIN_MODE_UNVERIFIED'],
 [{leverage:21},'LEVERAGE_POLICY_EXCEEDED'],
 [{liquidationDistanceFraction:.02},'LIQUIDATION_DISTANCE_BELOW_MINIMUM'],
 [{estimatedProbability:.25},'NO_POSITIVE_EXPECTED_VALUE'],
 [{unknowns:['max_wallet_loss_unknown']},'UNRESOLVED_UNKNOWNS'],
]){
 const row=core.analyzeTrade({...base,...patch});
 assert.equal(row.recommendation,'ABSTAIN');
 assert.ok(row.reasonCodes.includes(reason),reason);
}
console.log('WOLF_TRADING_DECISION_CAPSULE_PASS');
