// Usage : node enregistrement/visiteur-pannes.js ../index.html
// Galerie publiée : si l'exposition ou le moteur 3D ne se charge pas, l'écran de chargement l'explique et permet de réessayer ; exposition lente = on attend
const {ok,ouvrir,sansMoteur}=require('../outils');const fs=require('fs'),path=require('path');
(async()=>{const f=path.resolve(process.argv[2]);let page=fs.readFileSync(f,'utf8').replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">');
const {b,p,errs}=await ouvrir(f,{viewport:{width:700,height:480},charger:false});let rep=null,appels=0;
const bon=JSON.stringify({S:{title:'Été'},works:[],chairs:[],blocks:[],texts:[]});
await p.route('http://galerie.test/**',async q=>{const u=q.request().url();if(/expo\.json/.test(u)){appels++;return rep(q)}q.fulfill(/index/.test(u)?{body:page,contentType:'text/html; charset=utf-8'}:{status:404,body:''})});
const panne=()=>p.evaluate(()=>{const l=document.getElementById('ldr'),x=l&&l.getBoundingClientRect(),h=document.elementFromPoint(350,240);return {vu:!!l&&l.classList.contains('panne')&&+getComputedStyle(l).opacity===1&&!!h&&l.contains(h),titre:l&&l.querySelector('h1').textContent,texte:l&&l.querySelector('#ldrt').textContent,bouton:!!l&&!!l.querySelector('button')}});
const attendre=()=>p.waitForFunction(()=>document.querySelector('#ldr.panne'),null,{timeout:40000}).then(()=>1,()=>0);
for(const [n,r] of [['fichier absent',q=>q.fulfill({status:404,body:''})],['fichier coupé',q=>q.fulfill({body:'{"S":{},"works":[{"id":'})],['fichier sans œuvres',q=>q.fulfill({body:'{"S":{}}'})]]){rep=r;await p.goto('http://galerie.test/index.html');await attendre();await p.mouse.move(200,200);await p.mouse.move(300,260);const s=await panne();ok('exposition illisible ('+n+') : expliqué à l’écran, avec un bouton',s.vu&&/expo\.json/.test(s.texte)&&s.bouton,s)}
rep=q=>q.fulfill({body:bon});const n0=appels;await p.click('#ldr button');await p.waitForFunction(()=>typeof S!=='undefined'&&S.title==='Été'&&!document.getElementById('ldr'),null,{timeout:60000}).then(()=>1,()=>0);
ok('« Réessayer » : l’exposition s’ouvre',await p.evaluate(()=>S.title==='Été'&&!document.getElementById('ldr'))&&appels===n0+1);
/* exposition lente : pas de salle vide montrée en attendant */
let lacher;rep=async q=>{await new Promise(z=>lacher=z);q.fulfill({body:bon})};await p.goto('http://galerie.test/index.html');await p.waitForFunction(()=>window.__ldrDone&&window.__ldrDone.voulu,null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(1500);
const lent=await p.evaluate(()=>{const l=document.getElementById('ldr');return !!l&&!l.classList.contains('out')});lacher&&lacher();const fin=await p.waitForFunction(()=>S.title==='Été'&&!document.getElementById('ldr'),null,{timeout:30000}).then(()=>true,()=>false);ok('exposition lente : l’écran de chargement attend, puis s’ouvre',lent&&fin,{lent,fin});
/* pas de 3D dans ce navigateur */
{const {b:b2,p:p2}=await ouvrir(f,{viewport:{width:700,height:480},charger:false,init:()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:g.call(this,t,...a)}}});
 await p2.goto('file://'+f);await p2.waitForFunction(()=>document.querySelector('#ldr.panne'),null,{timeout:40000}).catch(()=>{});await p2.waitForTimeout(1500);const s=await p2.evaluate(()=>{const l=document.getElementById('ldr');return {vu:!!l&&l.classList.contains('panne')&&+getComputedStyle(l).opacity===1,texte:l&&l.innerText}});ok('navigateur sans 3D : expliqué à l’écran, au lieu d’une page vide',s.vu&&/WebGL/.test(s.texte),s);await b2.close()}
/* moteur 3D absent du dossier publié, et sites de secours bloqués */
page=sansMoteur(page);await p.route('**/babylon.js',q=>q.abort());await p.goto('http://galerie.test/index.html');await attendre();const m=await panne();ok('moteur 3D bloqué : expliqué à l’écran tout de suite',m.vu&&/Babylon/.test(m.texte)&&m.bouton,m);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
