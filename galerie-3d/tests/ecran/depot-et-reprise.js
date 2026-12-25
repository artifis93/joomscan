// Usage : node ecran/depot-et-reprise.js ../index.html
// Fichiers glissés depuis l'ordinateur ; question « Exposition non enregistrée retrouvée » : aucun travail sans protection
const {ok,ouvrir,pret}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,dialogues:true,viewport:{width:1200,height:760}});let r;const ev=(f,a)=>p.evaluate(f,a),T=n=>p.waitForTimeout(n),arrive=n=>p.waitForFunction(n=>works.length-__n>=n&&!$('occ'),n,{timeout:15000}).then(()=>T(300),()=>{});
await ev(()=>{if(mode!=='edit')$('mode').click();window.__depot=async(cible,noms)=>{const c=document.createElement('canvas');c.width=60;c.height=40;c.getContext('2d').fillRect(0,0,60,40);const B=await new Promise(z=>c.toBlob(z)),d=new DataTransfer();noms.forEach(n=>d.items.add(new File([B],n,{type:/png$/.test(n)?'image/png':'text/plain'})));
 const s=['dragover','drop'].map(t=>{const e=new DragEvent(t,{dataTransfer:d,bubbles:true,cancelable:true});cible.dispatchEvent(e);return e.defaultPrevented});return s};window.__n=works.length});
r=await ev(()=>__depot($('ed')||document.body,['a.png','b.png']));await arrive(2);ok('image déposée sur le panneau : la page reste ouverte',r[0]&&r[1],r);
r=await ev(()=>[works.length-__n,works.slice(-2).map(k=>k.title).join()]);ok('les images déposées sont ajoutées',r[0]===2&&r[1]==='a,b',r);
r=await ev(()=>__depot($('c'),['c.png']));await arrive(3);ok('dépôt sur la vue 3D : ajoutée une seule fois',r[1]&&await ev(()=>works.length-__n)===3);
r=await ev(()=>__depot(document.body,['notes.txt']));await T(300);r.push(await ev(()=>[works.length-__n,(document.getElementById('g3dnote')||{}).textContent||'']));ok('autre fichier : rien d’ajouté, un message l’explique',r[1]&&r[2][0]===3&&/images et les vidéos/.test(r[2][1]),r);
r=await ev(()=>{$('mode').click();return __depot(document.body,['d.png'])});await T(800);r.push(await ev(()=>works.length-__n));ok('en visite : rien n’est ajouté, la page reste',r[1]&&r[2]===3,r);
/* question de reprise */
await ev(()=>{$('mode').click()});await p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:30000});await ev(async()=>{S.title='À reprendre';await _autoSave.tick(true)});
await p.reload();await pret(p);await p.waitForSelector('#g3drec',{timeout:60000});
r=await ev(()=>{const q=document.elementFromPoint(20,600);if(mode!=='edit')$('mode').click();const n=works.length;sel=works[0]&&works[0].id;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true}));return [q.id,n===works.length,document.activeElement.id]});
ok('question de reprise : on ne peut pas travailler sans protection derrière elle',r[0]==='g3drv'&&r[1],r);ok('le bouton « Reprendre » est prêt au clavier',r[2]==='g3dry',r[2]);
await p.keyboard.press('Enter');await p.waitForFunction(()=>_autoSave.state().ready,null,{timeout:20000}).catch(()=>{});r=await ev(()=>[S.title,!!$('g3drv'),works.length,_autoSave.state().ready]);ok('après « Reprendre » : exposition revenue, tout répond, sauvegarde active',r[0]==='À reprendre'&&!r[1]&&r[2]>=3&&r[3],r);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
