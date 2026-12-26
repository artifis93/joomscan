// Usage : node enregistrement/enregistrer-fichier.js ../index.html
// « Enregistrer » (Ctrl+S) réécrit le fichier choisi, y compris depuis la vue 3D ; s'il n'est plus accessible, l'exposition est téléchargée et le message le dit
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:1500,height:950},telechargements:true,init:()=>{window._W=[];window._bad=false;window.showSaveFilePicker=async o=>({name:'expo.json',createWritable:async()=>{if(window._bad)throw new DOMException('non','NotAllowedError');return {write:async t=>{_W.push(t.length)},close:async()=>{}}}})},pause:1000});
await p.evaluate(()=>$('plb').click());await p.waitForTimeout(1500);
const note=()=>p.evaluate(()=>{const n=$('g3dnote');return n?n.textContent:''});
await p.evaluate(()=>_PXM.saveNew());await p.waitForTimeout(1000);
/* on attend le message (20 s au plus) : un délai fixe était trop court sur une machine chargée */
const dit=t=>p.waitForFunction(t=>($('g3dnote')||{textContent:''}).textContent.includes(t),t,{timeout:20000}).catch(()=>{});
await p.keyboard.press('Control+s');await dit('Enregistré dans');ok('Ctrl+S réécrit le même fichier',await p.evaluate(()=>_W.length)===2&&/Enregistré dans « expo\.json »/.test(await note()),[await p.evaluate(()=>_W),await note()]);
await p.evaluate(()=>{_bad=true});const dl=p.waitForEvent('download',{timeout:20000}).catch(()=>null);await p.keyboard.press('Control+s');const d=await dl;await dit('plus accessible');
ok('fichier inaccessible : téléchargé et dit',!!d&&/plus accessible/.test(await note()),[!!d,await note()]);
ok('ensuite, plus de fichier mémorisé',await p.evaluate(()=>_PXM.fh()===null));
await p.evaluate(()=>{_bad=false;$('pxok').click()});await p.waitForTimeout(1500);const w0=await p.evaluate(()=>_W.length);await p.keyboard.press('Control+s');await p.waitForTimeout(1500);
ok('Ctrl+S dans la vue 3D enregistre l’exposition',await p.evaluate(()=>$('plx').hidden&&_W.length)===w0+1,await p.evaluate(()=>_W.length));
ok('aucune erreur',errs.length===0,errs);await b.close()})();
