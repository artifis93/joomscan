// Usage : node enregistrement/reprise-auto.js ../index.html
// Étape 0.5 : sauvegarde automatique dans le navigateur et reprise à la
// réouverture (fenêtre « Exposition non enregistrée retrouvée »).
// 1. une modification non enregistrée allume la pastille et est sauvegardée ;
// 2. à la réouverture, la fenêtre propose de la reprendre : « Reprendre »
//    remet l'exposition modifiée ;
// 3. une autre fois, « Ignorer » garde l'exposition de départ et efface la
//    sauvegarde : la fenêtre ne revient plus à l'ouverture suivante.
// Les boîtes « quitter la page ? » sont acceptées, comme un utilisateur qui
// ferme l'onglet.
const {ok,ouvrir,pret}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,console:'avert',dialogues:true});
const pretAuto=()=>p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:30000}).then(()=>true,()=>false);
const fenetre=()=>p.waitForSelector('#g3drec',{timeout:60000}).then(()=>true,()=>false);
const rouvrir=async()=>{await p.reload();await pret(p);await p.waitForTimeout(1000)};
const t0=await p.evaluate(()=>S.title||'');
ok('sauvegarde automatique prête à l’ouverture, sans fenêtre de reprise',await pretAuto()&&!(await p.$('#g3drec')));
// 1. une modification non enregistrée
const modifier=titre=>p.evaluate(async t=>{S.title=t;blocks.push({id:'b'+Date.now(),x:1,z:1,w:80,h:80,d:80,ry:0,c:'#aa3333'});rebuildAll();await _autoSave.tick(true)},titre);
await modifier('Essai de reprise');
const s1=await p.evaluate(async()=>{const r=await _autoSave.get();return {dirty:_autoSave.state().dirty,pastille:$('sv').classList.contains('dirty'),sauve:!!r,titre:r&&r.title,marque:r&&r.dirty}});
ok('modification : pastille « non enregistré » allumée',s1.dirty&&s1.pastille,s1);
ok('modification sauvegardée dans le navigateur',s1.sauve&&s1.titre==='Essai de reprise'&&s1.marque===true,s1);
// 2. réouverture : « Reprendre »
await rouvrir();
ok('réouverture : fenêtre « Exposition non enregistrée retrouvée »',await fenetre());
const txt=await p.evaluate(()=>{const x=$('g3drec');return x?x.textContent:''});
ok('la fenêtre donne le titre de l’exposition retrouvée',/« Essai de reprise »/.test(txt),txt.slice(0,160));
const avant=await p.evaluate(()=>({titre:S.title||'',blocs:blocks.length}));
await p.click('#g3dry');await pretAuto();await p.waitForTimeout(800);
const s2=await p.evaluate(()=>({titre:S.title,blocs:blocks.length,fenetre:!!$('g3drec'),pastille:$('sv').classList.contains('dirty')}));
ok('« Reprendre » remet l’exposition modifiée (titre, volume ajouté)',s2.titre==='Essai de reprise'&&s2.blocs===avant.blocs+1&&!s2.fenetre,{avant,apres:s2});
ok('après reprise : toujours signalée comme non enregistrée dans un fichier',s2.pastille,s2);
// 3. réouverture : « Ignorer »
await rouvrir();
ok('réouverture suivante : la fenêtre revient (toujours pas de fichier)',await fenetre());
const d0=await p.evaluate(()=>({titre:S.title||'',blocs:blocks.length}));
await p.click('#g3drn');await pretAuto();await p.waitForTimeout(600);
const s3=await p.evaluate(async()=>({titre:S.title||'',blocs:blocks.length,fenetre:!!$('g3drec'),sauve:((await _autoSave.get())||{dirty:false}).dirty}));/* une sauvegarde périodique a pu suivre : elle doit être marquée « rien à reprendre » */
ok('« Ignorer » garde l’exposition de départ et efface la sauvegarde',s3.titre===d0.titre&&s3.titre===t0&&s3.blocs===d0.blocs&&!s3.fenetre&&!s3.sauve,{d0,s3});
await rouvrir();await pretAuto();
ok('ouverture suivante : plus de fenêtre de reprise',!(await p.$('#g3drec')));
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
