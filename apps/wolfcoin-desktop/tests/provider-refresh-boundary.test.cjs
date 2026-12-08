'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

const main=fs.readFileSync(new URL('../main.cjs','file://'+__filename),'utf8');
const tail=main.split('function deadline',2)[1];
assert(tail,'deadline helper missing');
const body=tail.split('function receipt',1)[0];
const ctx=vm.createContext({setTimeout,clearTimeout,Promise,Error});
vm.runInContext('function deadline'+body,ctx);

(async()=>{
 assert.equal(await ctx.deadline(Promise.resolve('ok'),50,'fast'), 'ok');

 let timedOut=false;
 await assert.rejects(
   ()=>ctx.deadline(new Promise(()=>{}),10,'slow',()=>{timedOut=true;}),
   /slow timed out after 10ms/
 );
 assert.equal(timedOut,true,'deadline timeout hook must run');

 assert.match(main,/deadline\(v\.webContents\.loadURL\(url\),4500,'Provider navigation',\(\)=>v\.webContents\.stop\(\)\)/);
 assert.match(main,/deadline\(backgroundSnapshot\(id\),5000,'Provider snapshot'\)/);

 console.log('WOLF_PROVIDER_REFRESH_DEADLINE_PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
