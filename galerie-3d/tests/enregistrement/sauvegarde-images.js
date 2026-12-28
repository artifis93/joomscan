// Usage : node enregistrement/sauvegarde-images.js ../index.html
// Sauvegarde automatique : les images sont rangées à part, une seule fois.
//  1. la première sauvegarde écrit les images, les suivantes seulement le texte ;
//  2. ce qui est relu est exactement l'exposition ;
//  3. une image retirée est effacée de la base ;
//  4. écriture interrompue : l'ancienne sauvegarde reste entière ;
//  5. deux onglets ouverts : aucun ne prive l'autre de ses images ;
//  6. une sauvegarde de l'ancien format est proposée, relue, puis convertie ;
//  7. stockage principal bloqué : repli dans localStorage, relu aussi ;
//  8. navigateur tué pendant une sauvegarde : exposition entière à la réouverture.
const {ok,ouvrir,pret,facade,servirBabylon}=require('../outils');const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const HTML=process.argv[2];
const outils=()=>{window.__T={
  image:(n,c=300)=>{const k=document.createElement('canvas');k.width=k.height=c;const x=k.getContext('2d'),d=x.createImageData(c,c);let g=n*7919+1;for(let i=0;i<d.data.length;i++)d.data[i]=i%4===3?255:(g=(g*16807)%2147483647)&255;x.putImageData(d,0,0);return k.toDataURL('image/png')},
  oeuvres:(n,c)=>{works=Array.from({length:n},(_,i)=>({id:'s'+i,title:'O'+i,w:40,h:40,f:0,m:0,fc:'#000000',mc:'#ffffff',a:(i-n/2)*.5,y:1.5,wall:0,img:__T.image(i+1,c)}));buildWorks()},
  cles:async()=>{const d=await new Promise(r=>{const q=indexedDB.open('g3d',1);q.onsuccess=()=>r(q.result)});const k=await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').getAllKeys();q.onsuccess=()=>r(q.result)});d.close();return k},
  images:async()=>(await __T.cles()).filter(k=>/^g3dAuto:/.test(k)).length,
  egal:async()=>{const r=await _autoSave.get();return !!r&&JSON.stringify(r.j)===projectText()&&!r.perdues}};
  /* compte des écritures */window.__ECR=[];const P=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){__ECR.push([String(k),typeof v==='string'?v.length:JSON.stringify(v).length]);if(window.__PANNE&&__ECR.length>=__PANNE){window.__PANNE=0;throw new Error('coupure simulée')}return P.call(this,v,k)}};
const pretAuto=p=>p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:60000});
(async()=>{const {b,ctx,p,errs}=await ouvrir(HTML,{viewport:{width:700,height:460},console:'avert',dialogues:true,init:outils});await pretAuto(p);
const sauver=(q=p)=>q.evaluate(async()=>{__ECR.length=0;await _autoSave.tick(true);return __ECR.slice()});
await p.evaluate(()=>__T.oeuvres(4));const e1=await sauver();ok('première sauvegarde : les 4 images et le texte',e1.filter(e=>/^g3dAuto:/.test(e[0])).length===4,e1);
await p.evaluate(()=>{S.title='Deux'});const e2=await sauver();ok('sauvegarde suivante : le texte seul, sans les images',e2.length===1&&e2[0][0]==='g3dAuto2'&&e2[0][1]<60000,e2);
ok('ce qui est relu est exactement l’exposition',await p.evaluate(()=>__T.egal()));
await p.evaluate(()=>{works.pop();buildWorks()});await sauver();ok('image retirée : effacée de la base',await p.evaluate(async()=>await __T.images()===3&&await __T.egal()),await p.evaluate(()=>__T.cles()));
const f=await p.evaluate(async()=>{const x=JSON.stringify(JSON.parse(projectText()));etapes('enregistre',x,'Galerie 3D');await new Promise(z=>setTimeout(z,600));const a=_autoSave.state().dirty;S.title='Trois';const c=_autoSave.state().dirty;S.title='Deux';return [a,c,_autoSave.state().dirty]});
ok('pastille : éteinte après enregistrement, allumée si on modifie, éteinte si on revient',!f[0]&&f[1]&&!f[2],f);
// 4. coupure au milieu
// la sauvegarde périodique (30 s) est suspendue ici : tombée au même instant, elle prenait la coupure, et l'essai voulu réussissait
await p.evaluate(()=>Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true}));
const c4=await p.evaluate(async()=>{S.title='Avant coupure';await _autoSave.tick(true);const avant=projectText();__T.oeuvres(5);S.title='Pendant';__ECR.length=0;window.__PANNE=3;await _autoSave.tick(true);const d=await __T.cles();const r=await _autoSave.get();return {ecritures:__ECR.length,cles:d.length,relu:r&&r.title,perdues:r&&r.perdues,identique:!!r&&JSON.stringify(r.j)===avant,local:!!localStorage.getItem('g3dAuto')}});
ok('écriture interrompue : rien n’est perdu',c4.ecritures===3&&c4.perdues===0&&(c4.identique||(c4.local&&c4.relu==='Pendant')),c4);
await p.evaluate(()=>localStorage.removeItem('g3dAuto'));ok('… et l’ancienne sauvegarde de la base est entière',await p.evaluate(async()=>{const r=await _autoSave.get();return !!r&&r.title==='Avant coupure'&&r.perdues===0&&r.j.works.every(k=>/^data:image/.test(k.img))}));
await p.evaluate(()=>{delete document.visibilityState});await sauver();ok('sauvegarde suivante normale',await p.evaluate(()=>__T.egal()));
{const r=await p.evaluate(async()=>{S.title='Première';const a=_autoSave.tick(true);await new Promise(z=>setTimeout(z,0));S.title='Seconde';await _autoSave.tick();const r=await _autoSave.get();return r.title});ok('demande faite pendant une écriture : prise en compte',r==='Seconde',r)}
// 5. deux onglets
const q=await ctx.newPage();await require('../outils').passerIntro(q);q.setDefaultTimeout(90000);await servirBabylon(q);await q.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
await q.goto('file://'+path.resolve(HTML));await pret(q);await pretAuto(q);
ok('second onglet : l’exposition ouverte dans le premier n’est pas proposée',await q.evaluate(()=>!document.getElementById('g3drec')));
await q.evaluate(()=>{__T.oeuvres(2,310);S.title='Onglet B'});await sauver(q);
await p.evaluate(()=>{S.title='Onglet A'});await sauver();await q.evaluate(()=>{S.title='Onglet B2'});await sauver(q);
const deux=[await p.evaluate(()=>__T.egal()),await q.evaluate(()=>__T.egal())];ok('deux onglets : chacun garde sa sauvegarde, images comprises',deux[0]&&deux[1]&&await p.evaluate(async()=>await __T.images()===works.length+2),[deux,await p.evaluate(()=>__T.cles())]);await q.close();await p.evaluate(()=>_autoSave.del([1]))/* la sauvegarde du second onglet, fermé, ne doit pas être proposée dans la suite de l'essai */;
// 6. ancien format
await p.evaluate(async()=>{S.title='Ancien format';const t=projectText();await _autoSave.del();const d=await new Promise(r=>{const q=indexedDB.open('g3d',1);q.onsuccess=()=>r(q.result)});await new Promise(r=>{const x=d.transaction('kv','readwrite');x.objectStore('kv').put({t,at:Date.now(),dirty:true,title:S.title,n:works.length},'g3dAuto');x.oncomplete=r});d.close();sessionStorage.setItem('anc',String(t.length))});
const im6=await p.evaluate(()=>works.map(k=>k.img.length));
// l'onglet est rechargé sans que l'ancienne page ne resauvegarde
await p.evaluate(()=>{IDBDatabase.prototype.transaction=()=>{throw new Error('fermeture')};localStorage.setItem=()=>{throw new Error('fermeture')}});
errs.length=0;await p.reload();await pret(p);await p.waitForSelector('#g3drec');const t6=await p.textContent('#g3drec');await p.click('#g3dry');await pretAuto(p);await p.waitForTimeout(1500);
const r6=await p.evaluate(async()=>({titre:S.title,im:works.map(k=>k.img.length),cles:await __T.cles(),egal:await __T.egal()}));
ok('ancien format : proposé, repris avec ses images, puis converti',/Ancien format/.test(t6)&&r6.titre==='Ancien format'&&JSON.stringify(r6.im)===JSON.stringify(im6)&&r6.im.length===5&&!r6.cles.includes('g3dAuto')&&r6.cles.includes('g3dAuto2')&&r6.egal,r6);
ok('aucune erreur JavaScript',errs.length===0,errs);
// 7. base bloquée
await p.evaluate(async()=>{await _autoSave.del();__T.oeuvres(2,120);S.title='Repli';IDBDatabase.prototype.transaction=()=>{throw new Error('bloqué')};await _autoSave.tick(true)});
ok('stockage principal bloqué : repli complet dans localStorage',await p.evaluate(async()=>!!localStorage.getItem('g3dAuto')&&await __T.egal()));await b.close();
// 8. navigateur tué pendant une sauvegarde
const dos=fs.mkdtempSync(path.join(os.tmpdir(),'g3d-'));
const lancer=async()=>{const c=await chromium.launchPersistentContext(dos,{viewport:{width:700,height:460},args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=0']});await c.addInitScript(outils);await require('../outils').passerIntro(c);const g=c.pages()[0];g.setDefaultTimeout(90000);g.on('dialog',d=>d.accept());await servirBabylon(g);await g.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());await g.goto('file://'+path.resolve(HTML));await pret(g);return {c,g}};
const tuer=()=>{for(const d of fs.readdirSync('/proc').filter(x=>/^\d+$/.test(x))){try{if(fs.readFileSync('/proc/'+d+'/cmdline','utf8').includes(dos))process.kill(+d,'SIGKILL')}catch(_){}}};
if(!fs.existsSync('/proc/self/cmdline'))require('../outils').nonVerifie('navigateur tué pendant une sauvegarde','essai écrit pour Linux');
else{let {c,g}=await lancer();await pretAuto(g);await g.evaluate(async()=>{__T.oeuvres(3,400);S.title='Sûre';await _autoSave.tick(true)});await g.waitForTimeout(3000);
 await g.evaluate(()=>{const w=works;__T.oeuvres(12,700);S.title='Coupée';_autoSave.tick(true)});tuer();await c.close().catch(()=>{});
 ({c,g}=await lancer());const r8=await g.evaluate(async()=>{const r=await _autoSave.get();return r&&{titre:r.title,oeuvres:r.j.works.length,entieres:r.j.works.filter(k=>/^data:image\/png/.test(k.img)).length,perdues:r.perdues}});
 ok('navigateur tué pendant une sauvegarde : une exposition entière est retrouvée',!!r8&&r8.perdues===0&&r8.entieres===r8.oeuvres&&(r8.titre==='Sûre'&&r8.oeuvres===3||r8.titre==='Coupée'&&r8.oeuvres===12),r8);await c.close()}
fs.rmSync(dos,{recursive:true,force:true})})();
