// Usage : node enregistrement/ouvrir-sans-perdre.js ../index.html
// Ouvrir un projet : le travail non enregistré est protégé, et « Enregistrer » propose le bon nom de fichier
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,telechargements:true,viewport:{width:1200,height:760},init:()=>{window.__noms=[];window.showSaveFilePicker=async o=>{__noms.push(o.suggestedName);return {name:o.suggestedName,createWritable:async()=>({write:async()=>{},close:async()=>{}})}}}});let r;const ev=(f,a)=>p.evaluate(f,a),T=n=>p.waitForTimeout(n);
await p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:30000});
const fichier=t=>({name:t+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({v:2,S:{title:t},works:[],chairs:[],blocks:[],texts:[]}))}),ouvre=async t=>{await ev(()=>{notify('-');window.__fini=0;OUVRIR.apres.push(()=>{__fini=1})});await p.setInputFiles('#jf',t);await p.waitForFunction(()=>document.querySelector('.nmd')||__fini||document.getElementById('g3dnote').textContent!=='-',null,{timeout:15000}).catch(()=>{});await T(600)},question=()=>ev(()=>{const x=document.querySelector('.nmd');return x?x.textContent:''}),titre=()=>ev(()=>S.title);
await ouvre(fichier('Lyon'));r=[await question(),await titre()];ok('rien à perdre : le projet s’ouvre sans question',!r[0]&&r[1]==='Lyon',r);
await ev(()=>enregistrerProjet());await T(300);
await ouvre(fichier('Nice'));await ev(()=>enregistrerProjet());await T(300);r=await ev(()=>__noms);ok('« Enregistrer » propose le nom du projet ouvert, pas le précédent',r.join()==='Lyon.json,Nice.json',r);
await ev(()=>{S.about='travail en cours'});
await ouvre(fichier('Paris'));r=[await question(),await titre()];ok('travail non enregistré : on demande avant',/« Paris\.json »/.test(r[0])&&/perdues/.test(r[0])&&r[1]==='Nice',r);
const net=await ev(()=>{const q=document.querySelector('.nmd');return q?[...q.querySelectorAll('button')].map(x=>x.textContent):[]});ok('deux réponses claires, « Annuler » choisi d’avance',net.join()==='Annuler,Ouvrir sans enregistrer'&&await ev(()=>document.activeElement.textContent==='Annuler'),net);
await p.keyboard.press('Escape');await T(200);r=[await question(),await titre(),await ev(()=>S.about)];ok('Échap : on garde son travail',!r[0]&&r[1]==='Nice'&&r[2]==='travail en cours',r);
await ouvre({name:'cassé.json',mimeType:'application/json',buffer:Buffer.from('{"v":2,')});r=[await question(),await ev(()=>(document.getElementById('g3dnote')||{}).textContent||'')];ok('fichier abîmé : dit tout de suite, sans question',!r[0]&&/abîmé/.test(r[1]),r);
await ouvre(fichier('Paris'));if(await question()){await p.click('.nmd .pri');await T(1500)};r=[await question(),await titre()];ok('« Ouvrir sans enregistrer » ouvre le projet',!r[0]&&r[1]==='Paris',r);
r=await p.evaluate(async()=>{const W=ms=>new Promise(z=>setTimeout(z,ms)),o=[];for(const [plan,d] of [[0,0],[0,60],[1,60],[0,-1],[1,-1]]){if($('plx').hidden===!!plan)$(plan?'plb':'pxok').click();await W(500);
  loadProject(JSON.parse(projectText()));if(d>=0){await W(d);$('pt').value='Titre '+plan+d;$('pt').dispatchEvent(new Event('input',{bubbles:true}))}await W(900);o.push(_autoSave.state().dirty)}if(!$('plx').hidden)$('pxok').click();return o});
ok('modifié aussitôt après l’ouverture : compté comme non enregistré, plan ouvert ou fermé',r[0]&&r[1]&&r[2],r);ok('ouvert sans rien modifier : rien à enregistrer, plan ouvert ou fermé',!r[3]&&!r[4],r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
