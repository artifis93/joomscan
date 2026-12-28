// Navigateur et page hôte en mode sombre : tous les champs de la galerie restent clairs.
// node ecran/mode-sombre.js ../index.html
const {ok,ouvrir}=require('../outils');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2]||'../index.html');
await p.emulateMedia({colorScheme:'dark'});
/* feuille d'un hôte en thème sombre, ajoutée avant celles de la galerie */
await p.evaluate(()=>{const s=document.createElement('style');s.textContent=':root{color-scheme:dark}input,select,textarea{background:#3b3b3b;color:#999}';document.head.prepend(s);document.documentElement.dataset.theme='dark'});
const r=await p.evaluate(()=>{const L=[...document.querySelectorAll('input,select,textarea')].filter(e=>!['color','file','checkbox','radio','range','hidden'].includes(e.type));
  const sombre=e=>{const m=getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number);return (m[3]??1)>.5&&(m[0]+m[1]+m[2])/3<180};
  return {n:L.length,sombres:L.filter(sombre).map(e=>e.id||e.name||e.type).slice(0,12),
    clairs:[...document.querySelectorAll('input,select,textarea,div')].filter(e=>!getComputedStyle(e).colorScheme.includes('light')).length}});
ok('aucun champ à fond sombre',r.n>20&&!r.sombres.length,r);
ok('curseurs, listes et ascenseurs dessinés en clair',r.clairs===0,r.clairs);
ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
