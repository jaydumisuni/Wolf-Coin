'use strict';
const assert=require('node:assert/strict');
const cog=require('../wolf_chat_cog.cjs');

const ctx={pendingCount:1,pendingDomain:'sports',hasBettingAccounts:true,hasTradingAccounts:true};
assert.equal(cog.route('check bets',ctx).intent,'bet_scan');
assert.equal(cog.route('what bets can we work with?',ctx).domain,'sports');
assert.equal(cog.route('anything decent tonight?',ctx).intent,'bet_scan');
assert.equal(cog.route('worth a punt?',ctx).intent,'bet_scan');
assert.equal(cog.route('check trades',ctx).intent,'trade_scan');
assert.equal(cog.route('show me crypto trades',ctx).domain,'trading');
assert.equal(cog.route('balance',ctx).tier,'HOT');
assert.equal(cog.route('proceed',ctx).intent,'proceed');
assert.equal(cog.route('proceed',ctx).domain,'sports');
assert.equal(cog.route('proceed',{...ctx,pendingDomain:'trading'}).domain,'trading');
assert.equal(cog.route('cancel',{...ctx,pendingDomain:'trading'}).domain,'trading');
assert.equal(cog.route('sign it',ctx).intent,'proceed');
assert.equal(cog.route('cancel',ctx).intent,'cancel');
assert.equal(cog.route('why?',ctx).intent,'explain_bet');
assert.equal(cog.route('what did wolf pick?',ctx).intent,'pending_bet');
assert.equal(cog.route('proceed',{...ctx,pendingCount:2}).confidence<1,true);
assert.equal(cog.route('random unrelated request',ctx).intent,'unknown');

const ranked=cog.rankQuotes([
 {kind:'bet',accountId:'a',market:'M',selection:'Home',quote:2.01},
 {kind:'bet',accountId:'b',market:'M',selection:'Home',quote:2.08},
 {kind:'bet',accountId:'a',market:'N',selection:'Away',quote:1.91},
 {kind:'trade',accountId:'c',market:'X',selection:'Buy',quote:100},
]);
assert.equal(ranked.length,2);
assert.equal(ranked.find(x=>x.market==='M').accountId,'b');
console.log('WOLF_CHAT_COG_ROUTER_PASS');
