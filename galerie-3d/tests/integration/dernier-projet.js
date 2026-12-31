/* Fichier › Dernier projet : rouvre, même après avoir fermé la page, le dernier projet enregistré ou ouvert. */
const {ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html',{viewport:{width:1200,height:760}});let ko=0;
const t=(n,ok,d)=>{if(!ok)ko++;console.log((ok?'OK  ':'ÉCHEC ')+n+(ok||d===undefined?'':' : '+JSON.stringify(d)))};
const pret=()=>p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready&&!document.querySelector('#g3drv'),null,{timeout:60000}),clic=async()=>{await p.evaluate(()=>$('mh').querySelector('.mt0').click());await p.evaluate(()=>$('opd').click());};
/* attend que la condition soit vraie dans la page (machine lente : jusqu'à 20 s) */
const des=(f)=>p.waitForFunction(f,null,{timeout:20000}).then(()=>true,()=>false);
await pret();
const ordre=await p.evaluate(()=>[...document.querySelectorAll('#mh_f .mi')].slice(0,2).map(e=>e.id));t('« Dernier projet » est juste sous « Ouvrir un projet… »',ordre.join()==='op,opd',ordre);
await clic();
let r=await des(()=>[...document.querySelectorAll('body *')].some(e=>!e.children.length&&/^Aucun projet récent/.test(e.textContent)));t('aucun projet récent : le bouton le dit',r);
/* enregistré, puis page rechargée */
await p.evaluate(async()=>{S.title='Expo du printemps';lastSaveName='Expo du printemps';sf('f').c='#c0ffee';applyAll();const x=projectText();APRES.enregistre.forEach(f=>f(x,'Galerie 3D'));await new Promise(z=>setTimeout(z,600))});
if(process.env.IMG){await p.evaluate(()=>$('mh').querySelector('.mt0').click());await p.waitForTimeout(500);await p.screenshot({path:process.env.IMG,clip:{x:0,y:0,width:560,height:330}});await p.evaluate(()=>$('mh').querySelector('.mt0').click())}
await p.reload();await pret();await p.waitForTimeout(500);r=await p.evaluate(()=>({nom:$('opdn').textContent,sol:sf('f').c}));t('page rouverte : le nom du dernier projet est dans le menu',r.nom==='Expo du printemps'&&r.sol!=='#c0ffee',r);
await clic();await des(()=>S.title==='Expo du printemps'&&lastSaveName);r=await p.evaluate(()=>({titre:S.title,sol:sf('f').c,nom:lastSaveName,sale:_autoSave.state().dirty}));t('il s’ouvre en un clic, tel qu’il a été enregistré',r.titre==='Expo du printemps'&&r.sol==='#c0ffee'&&r.nom==='Expo du printemps',r);
/* travail non enregistré : on demande avant */
await p.waitForTimeout(900);await p.evaluate(()=>{sf('f').c='#101010';applyAll();eng.stopRenderLoop()});await clic();await des(()=>document.querySelector('.nmd'));
r=await p.evaluate(()=>{const o=document.querySelector('.nmd'),d=!!o;if(o)o.querySelector('button').click();return {d,sol:sf('f').c}});t('modifications non enregistrées : question posée, rien n’est perdu',r.d&&r.sol==='#101010',r);
/* un fichier ouvert devient le dernier projet */
r=await p.evaluate(async()=>{const o=projet();o.S={...o.S,title:'Autre salle'};const q=ouvrirFichier(new File([JSON.stringify(o)],'autre-salle.json'));await new Promise(z=>setTimeout(z,300));const d=document.querySelector('.nmd .pri');if(d)d.click();await q;return $('opdn').textContent});t('un fichier ouvert devient le dernier projet',r==='autre-salle',r);
t('aucune erreur',!errs.length,errs);await b.close();process.exit(ko?1:0)})();
