/* Onglet Expo en édition : catalogue des œuvres, outils de la vue 3D, titre et auteur de l’exposition */
function fillCat(){const L=$('clist');if(!L)return;L.innerHTML='';const sl=SL();
  EXPO.tableaux.forEach(k=>{const r=document.createElement('div');r.className='ci'+(k.id===CHOIX.tableau?' on':'');r.draggable=true;r.ondragstart=e=>e.dataTransfer.setData('text/plain',k.id);
    r.innerHTML=`<img src="${esc(k.img)}" alt=""><div><b>${esc(k.title||'Sans titre')}</b><br><small>${esc(k.h)} x ${esc(k.w)} x ${esc(k.t||2)} cm (h x l x p)</small><br><small>${k.wall<0?'Dans le catalogue':'N° d’ordre '+ON(k)}</small></div>`+'<span>'+(k.wall<0?'<button>Accrocher</button>':'')+'<button class="del" title="Supprimer du catalogue">✕</button></span>';
    r.onclick=e=>{if(e.target.classList.contains('del')){oterOeuvre(k);return}if(e.target.tagName==='BUTTON'){const f=sl.find(z=>!EXPO.tableaux.some(w=>slotMatch(z,w)));if(f){k.wall=f.wall;k.a=f.a;k.y=f.y}if(!f||hits(k,k.wall,k.a,k.y))placeFree(k);buildWorks();return}select(k)};L.append(r)})}
$('cadd').onclick=()=>{EDITION.changer({emplacement:null});$('f').click()};
$('c').ondragover=e=>e.preventDefault();
$('c').ondrop=e=>{e.preventDefault();const k=EXPO.tableaux.find(w=>w.id===e.dataTransfer.getData('text/plain'));if(!k)return;
  const r=$('c').getBoundingClientRect(),p=scene.pick(e.clientX-r.left,e.clientY-r.top),q=p.hit&&p.pickedMesh.metadata&&p.pickedMesh.metadata.slot;if(q){delete k.pile;k.wall=-1;if(!poserPres(k,q.wall,q.a,q.y)&&k.wall>=0)notify('Pas assez de place à cet endroit : le tableau est posé '+(k.wall===q.wall?'juste à côté.':'sur un autre mur.'));buildWorks();syncPanel()}};
$('e_u').onclick=()=>{const k=EXPO.tableaux.find(w=>w.id===CHOIX.tableau);if(!k)return;k.wall=-1;CHOIX.oublier('tableau');buildWorks();syncPanel()};
document.querySelectorAll('#tb [data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;T[k]=T[k]?0:1;b.setAttribute('aria-pressed',!!T[k]);if(k==='hide')buildCrosses();if(k==='rulers')$('rul').hidden=!T[k]});
$('pt').oninput=e=>{S.title=e.target.value;updTitle()};$('pa').oninput=e=>{S.about=e.target.value;etatModifie()};$('pn').oninput=e=>{S.artist=e.target.value;updTitle()};$('py').oninput=e=>{S.year=e.target.value;updTitle()};$('pe').oninput=e=>{S.contact=e.target.value.trim();etatModifie()};
/* le catalogue suit les œuvres accrochées */
APRES.oeuvres.push(fillCat);fillCat();
