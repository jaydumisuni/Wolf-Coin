'use strict';

function normalize(text){
 return String(text||'').trim().toLowerCase()
  .replace(/[’']/g,"'").replace(/\s+/g,' ')
  .replace(/^[,.;:!?\s]+|[,.;:!?\s]+$/g,'');
}
function hasAny(q,parts){return parts.some(x=>q.includes(x))}
function route(message,context={}){
 const q=normalize(message);
 const pendingCount=Math.max(0,Number(context.pendingCount)||0);
 const pendingDomain=['sports','trading'].includes(context.pendingDomain)?context.pendingDomain:'general';
 const betting=!!context.hasBettingAccounts,trading=!!context.hasTradingAccounts;
 if(!q)return {intent:'empty',domain:'general',tier:'HOT',confidence:1,reason:'EMPTY'};
 if(/^(?:hi|hello|hey|yo|sup)$/.test(q))
  return {intent:'greeting',domain:'general',tier:'HOT',confidence:1,reason:'GREETING'};
 if(/^(?:help|what can you do|capabilities|what can wolf do)$/.test(q))
  return {intent:'help',domain:'general',tier:'HOT',confidence:1,reason:'HELP'};
 if(/^(?:proceed|go ahead|do it|continue|authorize|authorise|approve|approve it|sign|sign it)$/.test(q))
  return {intent:'proceed',domain:pendingDomain,tier:'HOT',confidence:pendingCount===1&&pendingDomain!=='general'?1:.72,reason:'PENDING_ACTION'};
 if(/^(?:cancel|cancel it|stop|stop it|dont|don't|do not proceed|leave it)$/.test(q))
  return {intent:'cancel',domain:pendingDomain,tier:'HOT',confidence:pendingCount===1&&pendingDomain!=='general'?1:.72,reason:'PENDING_ACTION'};
 if(/^(?:why|why that|why this|explain|explain that|why this bet|why that bet|why this trade|why that trade)$/.test(q))
  return {intent:'explain_bet',domain:pendingDomain,tier:'HOT',confidence:pendingCount?1:.7,reason:'CONVERSATION_REFERENT'};
 if(/\b(?:what did wolf pick|current bet|pending bet|current trade|pending trade|pending decision|show (?:the )?(?:bet|trade)|what are we betting|what are we trading)\b/.test(q))
  return {intent:'pending_bet',domain:pendingDomain,tier:'HOT',confidence:1,reason:'PENDING_DECISION'};
 if(/\b(?:both accounts|compare accounts|compare books|compare sportsbooks|which account|which book|betpawa.*betway|betway.*betpawa|other account|other book)\b/.test(q))
  return {intent:'account_compare',domain:'sports',tier:'HOT',confidence:.99,reason:'ACCOUNT_COMPARE'};
 if(context.lastIntent==='bet_scan'&&/^(?:and|what about)\s+(?:betway|betpawa|the other one|the other account|the other book)\??$/.test(q))
  return {intent:'account_compare',domain:'sports',tier:'HOT',confidence:.96,reason:'CONVERSATION_REFERENT'};
 if(/\b(?:balance|funds|wallet|bankroll|profit|loss|p\/l|pending exposure)\b/.test(q))
  return {intent:'balance',domain:'general',tier:'HOT',confidence:1,reason:'LOCAL_RECORD'};
 if(/\b(?:status|accounts?|connected|session|health|sync)\b/.test(q)&&!hasAny(q,['bet','trade']))
  return {intent:'status',domain:'general',tier:'HOT',confidence:.98,reason:'LOCAL_RECORD'};
 if(/\b(?:history|transactions?|statement|settlement)\b/.test(q))
  return {intent:'history',domain:'general',tier:'HOT',confidence:.98,reason:'LOCAL_RECORD'};

 const tradeExplicit=/\b(?:trades?|trading|forex|crypto|stock|stocks|shares|market order|buy|sell)\b/.test(q);
 const betExplicit=/\b(?:bet|bets|betting|wager|wagers|sportsbook|football|soccer|match|odds)\b/.test(q);
 const discovery=/(?:check|scan|find|show|look|work|worth|decent|good|best|anything|opportunit)/.test(q);
 if(tradeExplicit&&!betExplicit)
  return {intent:discovery?'trade_scan':'trade_scan',domain:'trading',tier:'WARM',confidence:.98,reason:'EXPLICIT_TRADING'};
 if(betExplicit)
  return {intent:discovery?'bet_scan':'bet_scan',domain:'sports',tier:'WARM',confidence:.98,reason:'EXPLICIT_SPORTS'};

 // Small residual language bridge: interpretation only, never action authority.
 const sportsConcepts=['punt','fixture','game','score','team','tonight','weekend','kickoff','pick'];
 const tradingConcepts=['ticker','chart','coin','pair','position','entry','exit','candles'];
 const workConcepts=['anything','something','work with','touch','worth','decent','good one','best one'];
 const sportsHits=sportsConcepts.filter(x=>q.includes(x)).length;
 const tradingHits=tradingConcepts.filter(x=>q.includes(x)).length;
 const workHits=workConcepts.filter(x=>q.includes(x)).length;
 if(workHits&&sportsHits>tradingHits)
  return {intent:'bet_scan',domain:'sports',tier:'COLD',confidence:.80,reason:'RESIDUAL_LANGUAGE_BRIDGE'};
 if(workHits&&tradingHits>sportsHits)
  return {intent:'trade_scan',domain:'trading',tier:'COLD',confidence:.80,reason:'RESIDUAL_LANGUAGE_BRIDGE'};
 if(workHits&&betting&&!trading)
  return {intent:'bet_scan',domain:'sports',tier:'COLD',confidence:.72,reason:'CONTEXTUAL_RESIDUAL'};
 if(workHits&&trading&&!betting)
  return {intent:'trade_scan',domain:'trading',tier:'COLD',confidence:.72,reason:'CONTEXTUAL_RESIDUAL'};
 return {intent:'unknown',domain:'general',tier:'COLD',confidence:.35,reason:'LOW_CONFIDENCE_DEFER'};
}
function rankQuotes(rows){
 if(!Array.isArray(rows))return [];
 const groups=new Map();
 for(const row of rows){
  if(!row||row.kind!=='bet'||!row.market||!row.selection||!Number.isFinite(Number(row.quote)))continue;
  const key=(String(row.market).trim().toLowerCase()+'|'+String(row.selection).trim().toLowerCase());
  const prev=groups.get(key);
  if(!prev||Number(row.quote)>Number(prev.quote))groups.set(key,row);
 }
 return [...groups.values()].sort((a,b)=>Number(b.quote)-Number(a.quote));
}
const classify=route;
module.exports={normalize,route,classify,rankQuotes};
