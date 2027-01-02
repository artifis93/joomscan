// Usage : node integration/sauvegarde-illisible.js ../index.html
// L'exposition ne peut pas être lue : la sauvegarde précédente reste entière, l'auteur est prévenu une fois, et tout reprend dès que possible
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p}=await ouvrir(process.argv[2],{viewport:{width:700,height:460},dialogues:true});
await p.waitForFunction(()=>window._autoSave&&_autoSave.state().ready,null,{timeout:60000});
const r=await p.evaluate(async()=>{const dits=[],titre=async()=>(await _autoSave.get()).j.S.title,vus=()=>dits.filter(m=>/^Sauvegarde automatique interrompue/.test(m)).length;
  new MutationObserver(()=>dits.push($('g3dnote').textContent)).observe(document.body,{childList:true,subtree:true,characterData:true});S.title='Avant';await _autoSave.tick(true);const a=await titre();
  S.title='Pendant';S.boucle=S;await _autoSave.tick(true);await new Promise(r=>setTimeout(r,50));const v1=vus(),c=await titre();await _autoSave.tick(true);await new Promise(r=>setTimeout(r,50));const v2=vus();
  delete S.boucle;S.title='Après';await _autoSave.tick(true);return {a,c,v1,v2,d:await titre()}});
ok('la sauvegarde précédente reste entière',r.a==='Avant'&&r.c==='Avant',r);
ok('l’auteur est prévenu, une seule fois',r.v1===1&&r.v2===1,r);
ok('la sauvegarde reprend ensuite',r.d==='Après',r);
const m=await p.evaluate(()=>{S.boucle=S;const t=texteAEnregistrer();const dit=$('g3dnote').textContent;delete S.boucle;return {t,dit}});
ok('« Enregistrer » : la vraie cause est dite, les images ne sont pas accusées',m.t===null&&/n’a pas pu être enregistrée/.test(m.dit)&&!/trop lourde/.test(m.dit),m);
await b.close()})();
