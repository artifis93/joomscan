/* Onglet Expo en édition : catalogue des œuvres, outils de la vue 3D, titre et auteur de l’exposition */
const vueCatalogue=MODULES.monter($('clist'),MODULES.ListeCatalogue);
function fillCat(){const avec=f=>cle=>{const k=EXPO.tableaux.find(k=>k.id===cle);if(k)f(k)};
  vueCatalogue.afficher({oeuvres:EXPO.tableaux.map(k=>({cle:k.id,image:k.img,titre:k.title||'',taille:k.h+' x '+k.w+' x '+(k.t||2),ordre:k.wall<0?null:String(ON(k)),choisie:k.id===CHOIX.tableau})),onChoisir:avec(select),onSupprimer:avec(oterOeuvre),
    /* première croix libre, sinon la place libre la plus proche */
    onAccrocher:avec(k=>{const f=SL().find(z=>!EXPO.tableaux.some(w=>slotMatch(z,w)));if(f){k.wall=f.wall;k.a=f.a;k.y=f.y}if(!f||hits(k,k.wall,k.a,k.y))placeFree(k);buildWorks()})})}
$('cadd').onclick=()=>{EDITION.changer({emplacement:null});$('f').click()};
$('c').ondragover=e=>e.preventDefault();
$('c').ondrop=e=>{e.preventDefault();const k=EXPO.tableaux.find(w=>w.id===e.dataTransfer.getData('text/plain'));if(!k)return;
  const r=$('c').getBoundingClientRect(),q=etiquetteSous('slot',e.clientX-r.left,e.clientY-r.top);if(q){delete k.pile;k.wall=-1;if(!poserPres(k,q.wall,q.a,q.y)&&k.wall>=0)notify('Pas assez de place à cet endroit : le tableau est posé '+(k.wall===q.wall?'juste à côté.':'sur un autre mur.'));buildWorks();syncPanel()}};
$('e_u').onclick=()=>{const k=EXPO.tableaux.find(w=>w.id===CHOIX.tableau);if(!k)return;k.wall=-1;CHOIX.oublier('tableau');buildWorks();syncPanel()};
document.querySelectorAll('#tb [data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;T[k]=T[k]?0:1;b.setAttribute('aria-pressed',!!T[k]);if(k==='hide')buildCrosses();if(k==='rulers')$('rul').hidden=!T[k]});
$('pt').oninput=e=>{S.title=e.target.value;updTitle()};$('pa').oninput=e=>{S.about=e.target.value;etatModifie()};$('pn').oninput=e=>{S.artist=e.target.value;updTitle()};$('py').oninput=e=>{S.year=e.target.value;updTitle()};$('pe').oninput=e=>{S.contact=e.target.value.trim();etatModifie()};
/* le catalogue suit les œuvres accrochées */
APRES.oeuvres.push(fillCat);fillCat();
