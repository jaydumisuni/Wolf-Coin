'use strict';
const assert=require('node:assert/strict');
const {route,classify,rankQuotes}=require('../wolf_chat_cog.cjs');
const cases=[
 ['check bets','bet_scan','WARM'],
 ['what bets can we work with','bet_scan','WARM'],
 ['find me a good wager tonight','bet_scan','WARM'],
 ['anything decent tonight','bet_scan','COLD'],
 ['worth a punt','bet_scan','COLD'],
 ['anything we can touch tonight','bet_scan','COLD'],
 ['check both accounts','account_compare','HOT'],
 ['what did wolf pick','pending_bet','HOT'],
 ['why that bet','explain_bet','HOT'],
 ['proceed','proceed','HOT'],
 ['sign it','proceed','HOT'],
 ['cancel it','cancel','HOT'],
 ['show balance','balance','HOT'],
 ['binance trade','trade_scan','WARM']
];
for(const [text,intent,tier] of cases){
 const got=route(text,{lastIntent:'bet_scan',hasBettingAccounts:true,hasTradingAccounts:true,pendingCount:1});
 assert.equal(got.intent,intent,text);
 assert.equal(got.tier,tier,text);
 assert.equal(classify(text,{lastIntent:'bet_scan',hasBettingAccounts:true,hasTradingAccounts:true,pendingCount:1}).intent,intent,text);
}
assert.equal(route('and betway?',{lastIntent:'bet_scan'}).intent,'account_compare');
assert.equal(route('change the wallpaper').intent,'unknown');
const ranked=rankQuotes([
 {kind:'bet',market:'M',selection:'A',quote:1.9,account:'x'},
 {kind:'bet',market:'M',selection:'A',quote:2.05,account:'y'},
 {kind:'bet',market:'M',selection:'B',quote:3.1,account:'x'}
]);
assert.equal(ranked[0].quote,3.1);
assert(ranked.some(x=>x.selection==='A'&&x.quote===2.05));
console.log('WOLF_CHAT_COG_PASS');
