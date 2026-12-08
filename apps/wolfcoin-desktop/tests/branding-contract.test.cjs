'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');

const root=path.resolve(__dirname,'../../..');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const master=path.join(root,'assets','branding','wolf-coin.png');
const uiBrand=path.join(root,'assets','branding','wolf-coin-ui-512.png');
const android=path.join(root,'apps','wolfcoin-android','app','src','main','res','drawable','wolf_brand.png');
const masterSha=sha(master);
const uiSha=sha(uiBrand);
assert.equal(masterSha,'9a102d6c6f25ef5e4ec536dda4cc47817dd4932fc550385267c784dbe4d6f611','master logo identity changed');
assert.equal(sha(android),uiSha,'Android brand must use the same compact UI derivative');

const template=fs.readFileSync(path.join(root,'apps','wolfcoin-ui','ui-template.html'),'utf8');
const m=template.match(/"brand":"data:image\/png;base64,([^"]+)"/);
assert(m,'embedded UI brand image missing');
assert.equal(
 crypto.createHash('sha256').update(Buffer.from(m[1],'base64')).digest('hex'),
 uiSha,
 'sidebar/chat/avatar brand must use the same compact UI derivative'
);

const main=fs.readFileSync(path.join(root,'apps','wolfcoin-desktop','main.cjs'),'utf8');
assert.match(main,/const APP_ICON_PATH=path\.join\(__dirname,'assets','wolf-coin-256\.png'\);/);
assert.match(main,/const APP_ICON=nativeImage\.createFromPath\(APP_ICON_PATH\);/);
assert.match(main,/mainWindow\.setIcon\(APP_ICON\);/);
assert.match(main,/app\.setName\('Wolf-Coin'\);/);
assert.match(main,/setAppUserModelId\('com\.thetechguy\.wolfcoin'\)/);
assert.match(main,/new BrowserWindow\(\{[^}]*icon:APP_ICON,/s);

const pkg=JSON.parse(fs.readFileSync(path.join(root,'apps','wolfcoin-desktop','package.json'),'utf8'));
assert(pkg.build.files.includes('assets/**/*'),'desktop package must include icon asset');
assert.equal(pkg.build.linux.icon,'assets/wolf-coin-256.png');
assert(fs.statSync(path.join(root,'apps','wolfcoin-desktop','assets','wolf-coin-256.png')).size>0,'Linux runtime icon missing');
assert.equal(pkg.build.linux.desktop.entry.StartupWMClass,'Wolf-Coin');
assert.equal(pkg.build.win.icon,'assets/wolf-coin.ico');
assert(fs.statSync(path.join(root,'apps','wolfcoin-desktop','assets','wolf-coin.ico')).size>0,'Windows icon asset missing');

console.log('WOLF_MASTER_BRANDING_CONTRACT_PASS',JSON.stringify({masterSha,uiSha}));
