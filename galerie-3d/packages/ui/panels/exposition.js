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
document.querySelectorAll('#tb [data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;T[k]=T[k]?0:1;b.setAttribute('aria-pressed',!!T[k]);if(k==='hide')buildCrosses();if(k==='rulers')$('rul').hidden=!T[k]});
/* nom, auteur, textes : S.title, S.artist, S.year, S.intro, S.about, S.contact */
{const vue=MODULES.monter(document.querySelector('#sf [data-t=expo]'),MODULES.ReglagesExposition),
  texte=(id,nom,cle,plus)=>({id,nom,type:'texte',valeur:String(S[cle]??''),onFrappe:v=>{S[cle]=v;updTitle()},...plus});
 let champs,email,vu;
 const montrer=()=>vue.afficher({champs,email,presentation:(S.aboutH||S.about||'').trim()?aboutHTML():'',onPresentation:()=>INTRO.editerPresentation(),onIntroduction:()=>window.rtOpenIntro(),onApercuIntroduction:()=>INTRO.apercu()}),
  /* un autre projet : tous les champs sont remplis de nouveau */
  remplir=()=>{champs=[texte('pt','Nom de l’exposition','title'),texte('pn','Peintre','artist'),texte('py','Année','year')];
   email=texte('pe','E-mail pour les demandes','contact',{email:true,valeur:contact(),invite:'contact@…',aide:'Reçoit les demandes d’information des visiteurs, avec le nom du tableau',onFrappe:v=>{S.contact=v.trim();etatModifie()}});montrer()};
 remplir();APRES.reglages.push(remplir);
 /* l'aperçu de la présentation suit ce qui est écrit */APRES.etat.push(()=>{const k=(S.aboutH||'')+'|'+(S.about||'');if(k!==vu){vu=k;montrer()}})}
/* le catalogue suit les œuvres accrochées */
APRES.oeuvres.push(fillCat);fillCat();
