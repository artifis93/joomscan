// Usage : node enregistrer-fichier.js ../index.html
// « Enregistrer » (Ctrl+S) réécrit le fichier choisi, y compris depuis la vue 3D ; s'il n'est plus accessible, l'exposition est téléchargée et le message le dit
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width:1500,height:950},acceptDownloads:true});await ctx.addInitScript(()=>{window._W=[];window._bad=false;window.showSaveFilePicker=async o=>({name:'expo.json',createWritable:async()=>{if(window._bad)throw new DOMException('non','NotAllowedError');return {write:async t=>{_W.push(t.length)},close:async()=>{}}}})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript'}));await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>document.getElementById('ldr').classList.contains('out'),null,{timeout:90000});await p.waitForTimeout(1000);
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(1500);
const note=()=>p.evaluate(()=>{const n=$('g3dnote');return n?n.textContent:''});
await p.evaluate(()=>_PXM.saveNew());await p.waitForTimeout(1000);
await p.keyboard.press('Control+s');await p.waitForTimeout(1500);ok('Ctrl+S réécrit le même fichier',await p.evaluate(()=>_W.length)===2&&/Enregistré dans « expo\.json »/.test(await note()),[await p.evaluate(()=>_W),await note()]);
await p.evaluate(()=>{_bad=true});const dl=p.waitForEvent('download',{timeout:20000}).catch(()=>null);await p.keyboard.press('Control+s');const d=await dl;await p.waitForTimeout(800);
ok('fichier inaccessible : téléchargé et dit',!!d&&/plus accessible/.test(await note()),[!!d,await note()]);
ok('ensuite, plus de fichier mémorisé',await p.evaluate(()=>_PXM.fh()===null));
await p.evaluate(()=>{_bad=false;$('pxok').click()});await p.waitForTimeout(1500);const w0=await p.evaluate(()=>_W.length);await p.keyboard.press('Control+s');await p.waitForTimeout(1500);
ok('Ctrl+S dans la vue 3D enregistre l’exposition',await p.evaluate(()=>$('plx').hidden&&_W.length)===w0+1,await p.evaluate(()=>_W.length));
ok('aucune erreur',errs.length===0,errs);await b.close()})();
