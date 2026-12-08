'use strict';
/* Pure DOM-evidence regression for public quote, sign-in and authenticated wallet. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','wolf_snapshot.js'),'utf8');
function element({text='',label='',dataset={},href='',parent=null}={}){
 return {
  innerText:text,
  textContent:text,
  dataset,parentElement:parent,
  getClientRects:()=>[{}],
  getAttribute:n=>n==='aria-label'?label:n==='href'?href:null,
  closest:()=>null
 };
}
function inspect({url,title,body,buttons=[],inputs=[],headings=[],opportunities=[],accountHeadings=[],transactionBlocks=[]}){
 const nodes={
  'input[type=password]':inputs,
  'a,button':buttons,
  'h1,h2,h3':headings.map(text=>element({text})),
  'h1,h2,h3,h4,[role=heading]':accountHeadings,
  'a[href]':buttons.filter(x=>x.href),
  'input:not([type=hidden]),textarea,select':inputs,
  'button,[role=button]':buttons,
  '[data-wolf-opportunity]':opportunities,
  '[data-wolf-transaction],[data-bet-id],[data-betslip-id],[data-ticket-id],[data-transaction-id],article,[role=listitem],li':transactionBlocks,
  '[data-odds],[data-price],[data-quote],button,[role=button],.odds':buttons,
  '*':buttons.concat(inputs)
 };
 const document={
  title,
  body:{innerText:body},
  querySelectorAll:selector=>nodes[selector]||[]
 };
 const u=new URL(url);
 const location={href:u.href,hostname:u.hostname,pathname:u.pathname};
 return vm.runInNewContext(source,{document,location},{timeout:500});
}
const finance=inspect({
 url:'https://www.google.com/finance/quote/GOOGL:NASDAQ',
 title:'GOOGL $264.91 (▼ 5.07%) Alphabet Inc Class A | Google Finance',
 body:'Finance\nStocks\nSign in\nCreate a portfolio\nGOOGL:NASDAQ\nAlphabet Inc Class A\n$264.91\n-5.07% Today\nNov 25, 11:44 AM · USD',
 buttons:[element({text:'Sign in'}),element({text:'Create a portfolio'})],
 headings:['Alphabet Inc Class A']
});
assert.equal(finance.auth,'unverified');
assert.equal(finance.authEvidence.signInControlVisible,true);
assert.equal(finance.platformDiscovery.category,'market_data');
assert.equal(finance.platformDiscovery.classificationBasis,'public_price_evidence');
assert.equal(finance.opportunities.length,0,'Public quote is not a broker action');
assert.equal(finance.marketQuotes.length,1);
assert.equal(finance.marketQuotes[0].instrument,'GOOGL:NASDAQ');
assert.equal(finance.marketQuotes[0].quote,264.91);
assert.equal(finance.marketQuotes[0].currency,'USD');
const betting=inspect({
 url:'https://www.betpawa.co.zm/',
 title:'Bet Small, Win BIG | Online Sports Betting | betPawa Zambia',
 body:'LOGIN\nJOIN NOW\nSPORTS\nLIVE\nCASINO\nJoin Africa Betting Giant',
 buttons:[element({text:'LOGIN'}),element({text:'JOIN NOW'})],
 headings:['Online Sports Betting']
});
assert.equal(betting.auth,'unverified');
assert.equal(betting.platformDiscovery.category,'betting');
assert.equal(betting.marketQuotes.length,0);
const wallet=inspect({
 url:'http://127.0.0.1:44567/dashboard',
 title:'Fixture Sports Wallet',
 body:'My Account\nLog Out\nBalance\nK750.00\nPending Bets\nK100.00\nNet Profit/Loss\nK60.00\nAccount Holder\nAlex Example',
 buttons:[element({text:'Log Out'})],
 headings:['My Account']
});
assert.equal(wallet.auth,'probable_authenticated');
assert.equal(wallet.candidates.balance.value,750);
assert.equal(wallet.candidates.pending.value,100);
assert.equal(wallet.candidates.pnl.value,60);
assert.equal(wallet.identity.displayName,'Alex Example');
console.log('WOLF_PUBLIC_MARKET_DOM_EVIDENCE_REGRESSION_PASS',JSON.stringify({
 financeAuth:finance.auth,financeQuote:finance.marketQuotes[0].quote,
 bettingCategory:betting.platformDiscovery.category,walletAuth:wallet.auth,
 balance:wallet.candidates.balance.value
}));

const compact=inspect({
 url:'https://wallet.example.invalid/account',title:'Account',
 body:'Sports\nMy Account\nSample Account\nK 3.50\nDeposit\nWithdraw\nMy activity\nStatement\nHelp',
 buttons:[element({text:'Deposit'}),element({text:'Withdraw'}),element({text:'Statement'})]
});
assert.equal(compact.auth,'probable_authenticated');
assert.equal(compact.authEvidence.accountPanelAuthenticated,true);
assert.equal(compact.candidates.balance.value,3.5);
assert.equal(compact.candidates.balance.currency,'ZMW');
const headerWallet=inspect({
 url:'https://wallet.example.invalid/bets',title:'My Bets',
 body:'K 3.50\nSports\nOpen\n0\nThere are currently no open betslips.\nDeposit\nWithdraw\nLog out',
 buttons:[element({text:'K 3.50',label:'Account'}),element({text:'Log out'})]
});
assert.equal(headerWallet.auth,'probable_authenticated');
assert.equal(headerWallet.authEvidence.compactWalletAuthenticated,true);
assert.equal(headerWallet.candidates.balance.value,3.5);
assert.equal(headerWallet.candidates.balance.currency,'ZMW');
assert.equal(headerWallet.candidates.pending.value,0);
assert.equal(headerWallet.candidates.pending.currency,'ZMW');
const balanceHeader=inspect({
 url:'https://sports.example.invalid/',title:'Sports account',
 body:'Balance\nK 0.25\nDeposit\nSport\nCasino',
 buttons:[element({text:'Deposit',label:'Deposit'})]
});
assert.equal(balanceHeader.auth,'probable_authenticated');
assert.equal(balanceHeader.authEvidence.balanceHeaderAuthenticated,true);
assert.equal(balanceHeader.candidates.balance.value,0.25);
assert.equal(balanceHeader.candidates.balance.currency,'ZMW');
const emptyOpenBets=inspect({
 url:'https://sports.example.invalid/?account=my-bets',title:'My Bets',
 body:'Balance\nK 0.25\nDeposit\nMy Bets\nOpen Bets\nSettled Bets\nSports\nThere are no available bets for this account\nBet Now',
 buttons:[element({text:'Deposit',label:'Deposit'})]
});
assert.equal(emptyOpenBets.auth,'probable_authenticated');
assert.equal(emptyOpenBets.candidates.pending.value,0);
assert.equal(emptyOpenBets.candidates.pending.currency,'ZMW');
const emptySettledBets=inspect({
 url:'https://sports.example.invalid/?account=my-bets&state=Settled',title:'My Bets',
 body:'Balance\nK 0.25\nDeposit\nMy Bets\nOpen Bets\nSettled Bets\nSports\nThere are no available bets for this account\nBet Now',
 buttons:[element({text:'Deposit',label:'Deposit'})]
});
assert.equal(emptySettledBets.auth,'probable_authenticated');
assert.equal(emptySettledBets.candidates.pending,null,'empty settled history must not be treated as zero open exposure');
const ambiguous=inspect({url:'https://wallet.example.invalid/account',title:'Account',
 body:'My Account\nK3.50\nK7.00\nDeposit\nWithdraw\nStatement'});
assert.equal(ambiguous.candidates.balance,null);
const unauth=inspect({url:'https://wallet.example.invalid/',title:'Public',
 body:'My Account\nK3.50\nDeposit\nWithdraw\nStatement',
 buttons:[element({text:'Sign in'})]});
assert.equal(unauth.auth,'unverified');
assert.equal(unauth.candidates.balance,null);
const arbitrary=inspect({url:'https://wallet.example.invalid/',title:'Public',
 body:'K3.50\nDeposit\nWithdraw\nStatement'});
assert.equal(arbitrary.candidates.balance,null);
const android=fs.readFileSync(path.join(__dirname,'..','..','wolfcoin-android','app','src','main','assets','wolf_snapshot.js'),'utf8');
assert.equal(android,source,'Android and desktop observer source diverged');

const cryptoOpportunity=element({dataset:{
 wolfMarket:'1000PEPEUSDT',wolfSelection:'Sell',wolfQuote:'0.00365',
 wolfKind:'trade',wolfSide:'sell',wolfCurrency:'USDT'
}});
const cryptoWallet=inspect({
 url:'https://www.binance.bh/en/futures/1000PEPEUSDT',title:'Binance Futures',
 body:'My Account\nUSDT 0.105\nDeposit\nWithdraw\nStatement',
 buttons:[element({text:'Deposit'}),element({text:'Withdraw'}),element({text:'Statement'})],
 opportunities:[cryptoOpportunity]
});
assert.equal(cryptoWallet.auth,'probable_authenticated');
assert.equal(cryptoWallet.candidates.balance.value,0.105);
assert.equal(cryptoWallet.candidates.balance.currency,'USDT');
assert.equal(cryptoWallet.opportunities.length,1);
assert.equal(cryptoWallet.opportunities[0].kind,'trade');
assert.equal(cryptoWallet.opportunities[0].side,'sell');
assert.equal(cryptoWallet.opportunities[0].currency,'USDT');
assert.equal(cryptoWallet.opportunities[0].quote,0.00365);
console.log('WOLF_USDT_WALLET_AND_TRADE_CANDIDATE_PASS');

console.log('WOLF_COMPACT_WALLET_AND_ANDROID_PARITY_PASS');

const latePanel=element({text:'My Account\nSample Account\nK3.50\nDeposit\nWithdraw\nStatement'});
const late=inspect({url:'https://wallet.example.invalid/',title:'Account',
 body:'Other page text\n'.repeat(5000),
 accountHeadings:[element({text:'My Account',parent:latePanel})]});
assert.equal(late.authEvidence.accountPanelAuthenticated,true);
assert.equal(late.candidates.balance.value,3.5);
console.log('WOLF_LATE_VISIBLE_ACCOUNT_PANEL_PASS');


const openTx=inspect({
 url:'https://sports.example.invalid/?account=my-bets',title:'My Bets',
 body:'Balance\nK 3.50\nDeposit\nMy Bets\nOpen Bets',
 buttons:[element({text:'Deposit',label:'Deposit'})],
 transactionBlocks:[element({text:'Bet ID BP-12345\nStake K 1.00\nStatus Open\nMarket Match Winner\nSelection Home\nOdds 2.10'})]
});
assert.equal(openTx.transactions.length,1);
assert.equal(openTx.transactions[0].transaction_id,'BET:BP-12345');
assert.equal(openTx.transactions[0].kind,'BET');
assert.equal(openTx.transactions[0].amount,1);
assert.equal(openTx.transactions[0].currency,'ZMW');
assert.equal(openTx.transactions[0].status,'PENDING');
assert.equal(openTx.transactions[0].details.provider_ref,'BP-12345');
assert.equal(openTx.transactions[0].details.market,'Match Winner');
assert.equal(openTx.transactions[0].details.selection,'Home');
assert.equal(openTx.transactions[0].details.odds,2.1);

const settledTx=inspect({
 url:'https://sports.example.invalid/?account=my-bets&state=Settled',title:'My Bets',
 body:'Balance\nK 4.60\nDeposit\nMy Bets\nSettled Bets',
 buttons:[element({text:'Deposit',label:'Deposit'})],
 transactionBlocks:[element({text:'Bet ID BP-12345\nStake K 1.00\nStatus Won\nReturn K 2.10\nNet Win K 1.10\nMarket Match Winner\nSelection Home\nOdds 2.10'})]
});
assert.equal(settledTx.transactions.length,1);
assert.equal(settledTx.transactions[0].transaction_id,'BET:BP-12345');
assert.equal(settledTx.transactions[0].status,'SETTLED');
assert.equal(settledTx.transactions[0].details.payout,2.1);
assert.equal(settledTx.transactions[0].details.net_result,1.1);
assert.equal(settledTx.transactions[0].details.outcome,'WON');

const noRefTx=inspect({
 url:'https://sports.example.invalid/?account=my-bets',title:'My Bets',
 body:'Balance\nK 3.50\nDeposit\nMy Bets\nOpen Bets',
 buttons:[element({text:'Deposit',label:'Deposit'})],
 transactionBlocks:[element({text:'Stake K 1.00\nStatus Open\nMarket Match Winner\nSelection Home\nOdds 2.10'})]
});
assert.equal(noRefTx.transactions.length,0,'transaction without a stable provider reference must not be invented');
console.log('WOLF_TRANSACTION_DOM_EVIDENCE_PASS');
