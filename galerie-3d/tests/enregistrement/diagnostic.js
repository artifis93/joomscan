// Usage : node enregistrement/diagnostic.js ../index.html
// Journal des erreurs : rattrapées ou non, une ligne par problème avec son nombre ; diagnostic copié depuis le menu Fichier, sans contenu de l'exposition ; rien de technique devant un visiteur
const {ok,ouvrir,pret}=require('../outils');const fs=require('fs'),path=require('path');
(async()=>{const f=path.resolve(process.argv[2]);const {b,p}=await ouvrir(f,{viewport:{width:1100,height:700}});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});
ok('démarrage : journal vide',await p.evaluate(()=>(eng.stopRenderLoop(),signale.journal.length===0)),await p.evaluate(()=>signale.journal.map(j=>j[1]+' '+j[2])));
const r=await p.evaluate(async()=>{S.title='Titre secret';works=[{id:'z',title:'Toile secrete',img:'data:image/png;base64,SECRET',w:60,h:60,wall:-1,a:0,y:1.5,f:0,m:0}];
 for(let i=0;i<5;i++)signale('reflets',new Error('panne data:image/png;base64,SECRET fin'));setTimeout(()=>{throw new Error('essai non rattrapé')},0);Promise.reject(new Error('promesse perdue'));
 await ouvrirFichier(new File(['{"S":{"title":"Titre secret"},'],'x.json'));await new Promise(z=>setTimeout(z,300));let lu='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{lu=t}},configurable:true});
 document.querySelector('#mh .mt0').click();const v=$('cdg').getBoundingClientRect().height>20;$('cdg').click();await new Promise(z=>setTimeout(z,100));return {lu,v,note:document.getElementById('g3dnote').textContent,banniere:(document.getElementById('errb')||{}).textContent}});
ok('menu Fichier : « Copier le diagnostic » visible, copie confirmée',r.v&&/Diagnostic copié/.test(r.note),r.note);
ok('journal : problème répété compté, erreurs non rattrapées notées',/reflets \(×5\)/.test(r.lu)&&/essai non rattrapé/.test(r.lu)&&/promesse perdue/.test(r.lu)&&/fichier illisible/.test(r.lu),r.lu.split('\n').slice(-5));
ok('appareil et scène décrits',/Babylon|moteur 6\.49/.test(r.lu)&&/Carte graphique : .+/.test(r.lu)&&/1 œuvres/.test(r.lu),r.lu.split('\n').slice(0,7));
ok('aucun contenu de l’exposition dans le diagnostic',!/secret/i.test(r.lu));ok('éditeur : l’erreur est annoncée avec la marche à suivre',/Copier le diagnostic/.test(r.banniere||''),r.banniere);
await p.screenshot({path:process.env.IMG||'/dev/null',type:'png'}).catch(()=>{});
const v=path.join(require('os').tmpdir(),'g3d-diag-'+process.pid+'.html');fs.writeFileSync(v,fs.readFileSync(f,'utf8').replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">'));
await p.goto('file://'+v);await p.waitForFunction(()=>typeof signale==='function'&&typeof signale.journal==='object',null,{timeout:60000});const q=await p.evaluate(async()=>{setTimeout(()=>{throw new Error('essai visiteur')},0);await new Promise(z=>setTimeout(z,300));return [!!document.getElementById('errb'),signale.journal.some(j=>/essai visiteur/.test(j[2]&&j[2].message))]});fs.unlinkSync(v);
ok('visiteur : pas de bandeau technique, l’erreur est au journal',!q[0]&&q[1],q);await b.close()})();
