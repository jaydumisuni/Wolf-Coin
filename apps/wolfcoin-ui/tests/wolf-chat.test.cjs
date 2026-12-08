'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(new URL('../ui-template.html','file://'+__filename),'utf8');
const code=html.split('// WOLF_CHAT_BEGIN')[1].split('// WOLF_CHAT_END')[0];
const ctx=vm.createContext({setTimeout,clearTimeout});
vm.runInContext(code,ctx);
const answer=ctx.wolfChatAnswer;
(async()=>{
 const calls=[];
 const backend={request:async(op,payload)=>{
  calls.push({op,payload});
  if(op==='accounts.list')return {accounts:[{domain:'sports',account_id:'fixture',display_name:'Fixture',session_state:'ACTIVE',freshness:'CURRENT_UNVERIFIED',observation_count:7,currency:'ZMW',latest_financial:{fields:{cash_balance:'3.5'}}}]};
  assert.equal(op,'financial.history');
  assert.equal(payload.account_id,'fixture');
  return {entries:[]};
 }};
 const text=async(message,b=backend,plan=null)=>(await answer(message,b,plan)).text;
 assert.match(await text('What is my balance?'),/K3\.50/);
 assert.match(await text('Account status?',backend,{intent:'status'}),/ACTIVE.*CURRENT_UNVERIFIED/);
 assert.match(await text('Transaction history?',backend,{intent:'history'}),/No transaction records available/);
 assert.match(await text('What can you do?',backend,{intent:'capabilities'}),/COG is active in chat/);
 assert.match(await text('Hello there',backend,{intent:'greeting'}),/Hi\. What do you need\?/);
 assert.match(await text('Balance?',null),/Native backend unavailable/);
 assert.equal(calls.length,4);
 assert(calls.every(x=>['accounts.list','financial.history'].includes(x.op)));
 assert.match(html,/<button class="brand" data-action="wolf-chat"/);
 assert.match(html,/id="wolf-chat-form"/);
 assert.match(html,/case 'wolf-chat':openWolfChat\(\)/);
 assert.match(html,/querySelector\('#wolf-chat-form'\)\|\|state.tab/);
 const parse=ctx.wolfChatCommand,run=ctx.wolfChatRunCommand;
 const seen=[],prefs={notifications:true,persist:true,theme:'dark',searchEngine:'google'};
 let collapsed=false;
 const ui={go:async page=>seen.push(['page',page]),action:async(action,dataset)=>{
  seen.push(['action',action]);
  if(action==='toggle-sidebar')collapsed=!collapsed;
  if(action==='toggle-setting')prefs[dataset.key]=!prefs[dataset.key];
 },sidebar:()=>collapsed,preference:key=>prefs[key],select:async(key,value)=>{prefs[key]=value;seen.push(['select',key,value]);}};
 const pages=['overview','browser','accounts','sessions','platforms','financial data','activity','settings','security'];
 for(const page of pages){
  const command=parse('Please open the '+page+' screen.');
  assert.equal(command.kind,'navigate');
  await run(command,ui);
 }
 assert.equal(seen.filter(x=>x[0]==='page').length,9);
 for(const label of ['financial report','notifications','device status','integration status','bookmarks','add account','a new tab']){
  const command=parse('open '+label);assert.equal(command.kind,'dialog');await run(command,ui);
 }
 await run(parse('collapse sidebar'),ui);await run(parse('collapse sidebar'),ui);
 assert(collapsed);assert.equal(seen.filter(x=>x[1]==='toggle-sidebar').length,1);
 await run(parse('expand sidebar'),ui);assert(!collapsed);
 await run(parse('turn off notifications'),ui);await run(parse('turn off notifications'),ui);
 assert.equal(prefs.notifications,false);assert.equal(seen.filter(x=>x[1]==='toggle-setting').length,1);
 await run(parse('set tab restoration off'),ui);assert.equal(prefs.persist,false);
 await run(parse('use high contrast theme'),ui);assert.equal(prefs.theme,'high-contrast');
 await run(parse('set search engine to bing'),ui);assert.equal(prefs.searchEngine,'bing');
 for(const command of ['open __proto__','open constructor','execute javascript','remove all accounts','open financial report and delete accounts','submit a wager','turn on automation','set search engine to arbitrary'])assert.equal(parse(command),null);
 await assert.rejects(()=>run(parse('turn on notifications'),{...ui,action:async()=>{}}),/not applied/);

 const slowRefresh=await ctx.wolfChatBoundedSync({
  syncAll:()=>new Promise(()=>{}),
  snapshot:async()=>({accounts:[{account_id:'slow_trade',session_state:'ACTIVE',latest_financial:{fields:{cash_balance:'0.105'}}}]})
 },[{id:'slow_trade'}],{timeoutMs:10});
 assert.equal(slowRefresh.timedOut,true);
 assert.equal(slowRefresh.results[0].status,'REFRESH_TIMEOUT');
 assert.equal(slowRefresh.results[0].backend.account_id,'slow_trade',
  'timeout must retain last-known backend state for responsive chat');

 const fastRefresh=await ctx.wolfChatBoundedSync({
  syncAll:async accounts=>({results:[{id:accounts[0].id,status:'OBSERVED',opportunities:[]}]}),
  snapshot:async()=>({accounts:[]})
 },[{id:'fast_trade'}],{timeoutMs:50});
 assert.equal(fastRefresh.timedOut,false);
 assert.equal(fastRefresh.results[0].status,'OBSERVED');
 console.log('WOLF_CHAT_BOUNDED_REFRESH_PASS');

 const handoff=[];
 ctx.state={accounts:[
  {id:'bet_fixture',name:'Sports Fixture',url:'https://sports.invalid/',type:'Betting'},
  {id:'trade_fixture',name:'Binance',url:'https://www.binance.bh/',type:'Trading'}
 ]};
 ctx.closeModal=()=>handoff.push(['close']);
 ctx.createTab=(url,id)=>handoff.push(['tab',url,id]);
 ctx.navigate=page=>handoff.push(['page',page]);
 ctx.logEvent=(title,detail,type)=>handoff.push(['event',title,detail,type]);
 ctx.toast=message=>handoff.push(['toast',message]);
 const tradeCard={domain:'trading',kind:'trade',accountId:'trade_fixture',selection:'SELL',market:'1000PEPEUSDT',entryPrice:.00365,leverage:20,stake:45,currency:'USDT'};
 assert.equal(ctx.wolfAuthorizedProviderAccount(tradeCard).type,'Trading');
 assert.equal(ctx.wolfAuthorizedProviderAccount({...tradeCard,accountId:'bet_fixture'}),null,
  'trading handoff must not fall back to a betting account');
 const opened=await ctx.wolfOpenAuthorizedProvider(tradeCard);
 assert.equal(opened.domain,'trading');
 assert.equal(opened.accountId,'trade_fixture');
 assert.equal(opened.url,'https://www.binance.bh/');
 assert(handoff.some(x=>x[0]==='tab'&&x[1]==='https://www.binance.bh/'&&x[2]==='trade_fixture'));
 assert(handoff.some(x=>x[0]==='event'&&x[1]==='Authorized placement handoff'&&x[3]==='Trades'));
 assert(handoff.some(x=>x[0]==='toast'&&/Verify the provider order before its final submit/.test(x[1])));
 console.log('WOLF_TRADING_PROVIDER_HANDOFF_PASS');

 console.log('WOLF_CHAT_WORKSPACE_COMMANDS_PASS');
 console.log('WOLF_CHAT_READ_ONLY_CONVERSATION_PASS');
})().catch(e=>{console.error(e);process.exitCode=1});

