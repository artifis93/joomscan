/* ===== Ce qui est accroché suit les murs : numéros changés, mur raccourci, abaissé ou disparu (calculs : tenir.ts) ===== */
/* Déplacer l'ouverture change les numéros des murs (av, ap : murs avant et après). Ce qui est attaché à un mur le suit d'après sa vraie position.
   Couleurs, matières, noms et tranches : chaque mur reprend ceux de l'ancien mur qu'il recouvre le plus ; avant (annuler) : celles d'un mur qui n'existait plus */
function suivreCouleurs(av,ap,avant){const de=MODULES.ancienMur(av,ap,!!avant);
  if(de.length===av.length&&de.every((j,i)=>i===j))return;
  [SF,S.wn,S.weW].forEach((o,n)=>{if(o)MODULES.renumeroter(o,de,avant&&avant[n]||{})})}
/* œuvres, textes et croix : même endroit dans la salle ; s'ils sont pris par l'ouverture, juste à côté */
function suivreMurs(av,ap){suivreCouleurs(av,ap);
  [[blocs(),o=>hx(o).w],[EXPO.textes,o=>o.w/200],[S.crosses||[],()=>0]].forEach(([L,large])=>L.forEach(o=>{const q=av[o.wall],w=large(o),b=q&&MODULES.memeEndroit(q,o.a,ap,(i,marge)=>bordMur(i,w,marge,ap));
    if(b){o.wall=b.wall;if(b.a!==o.a)o.a=b.a}}));
  if(S.crosses)S.crossN=ap.length}
/* mur raccourci, abaissé ou disparu : œuvres et textes ramenés dans le mur ; ce qui tient ne bouge pas */
function tenirObjet(o,L,H){if(o.wall<0)return;if(!SALLE.geo.E[o.wall]){o.wall=-1;return}
    o.a=MODULES.tenirEnLargeur(o.a,bordMur(o.wall,L,0),bordMur(o.wall,L));const y=o.y||1.5;if(MODULES.depasse(y,H,SALLE.hauteur))o.y=bornerY(y,H)}
const tenirTexte=t=>tenirObjet(t,t.w/200,(t.h||0)/200);
/* taille choisie (fiche, éditeur ou poignées) : un texte ou une affiche ne dépasse pas son mur, comme un tableau ; les proportions de l'affiche sont gardées.
   lettres : les lettres suivent (poignées). La hauteur d'un texte seul vient de ses lignes : elle n'est pas forcée. Rend true si quelque chose a changé */
function ajusterTexte(t,lettres){if(t.wall<0||!SALLE.geo.E[t.wall])return false;const av=[t.w,t.a,t.y]+'',P=t.kind==='poster'||!!t.img,k=MODULES.reductionAuMur(t.w,P?t.h:null,2*(bordMur(t.wall,99,0)+99),SALLE.hauteur);
  if(k<1){MODULES.reduireTexte(t,k,P,!!lettres);notify((P?'Affiche réduite':'Texte réduit')+' à la taille du mur.')}
  tenirTexte(t);return av!==[t.w,t.a,t.y]+''}
/* hauteur la plus basse possible pour les murs : 2,4 m, et jamais moins que l'objet le plus haut, qui traverserait le plafond.
   Un tableau ou un texte compte pour sa taille, pas pour sa place : accroché trop haut, il descend avec le mur (tenirSurMurs). m : hauteur, quoi : l'objet qui l'impose */
function hauteurMini(){const L=[],ajouter=(m,quoi)=>L.push({m,quoi});blocs().forEach(w=>{if(w.wall>=0)ajouter(2*hx(w).h,w instanceof Bloc?'une pile de tableaux':'un tableau')});EXPO.textes.forEach(t=>{if(t.wall>=0)ajouter((t.h||0)/100,t.kind==='poster'?'une affiche':'un texte')});EXPO.cubes.forEach(b=>ajouter(b.h/100,'un cube'));
  EXPO.meubles.forEach(c=>{if(c._n&&!c._n.isDisposed())ajouter(c._n.getHierarchyBoundingVectors().max.y,'un meuble')});
  return MODULES.hauteurMinimale(L)}
/* mur devenu trop étroit pour un tableau : il va sur un autre mur */
function tenirSurMurs(){const sortis=blocs().filter(w=>w.wall>=0&&tropEtroit(w.wall,hx(w).w));sortis.forEach(w=>w.wall=-1);
  const orphelins=EXPO.textes.filter(t=>t.wall>=0&&!SALLE.geo.E[t.wall]);blocs().forEach(w=>{const A=hx(w);tenirObjet(w,A.w,A.h)});EXPO.textes.forEach(t=>{if(!orphelins.includes(t))tenirTexte(t)});
  if(sortis.length){sortis.forEach(placeFree);notify(sortis.length>1?'Mur trop étroit : '+sortis.length+' tableaux changent de mur.':'Mur trop étroit : un tableau change de mur.')}orphelins.forEach(reposerTexte)}
/* texte ou affiche dont le mur n'existe plus : place libre sur un autre mur, sinon le plus long. Un texte n'a pas de catalogue : décroché, il était invisible et perdu */
function reposerTexte(t){t.wall=-1;const T={w:t.w,h:t.h||40},A=hx(T),q=freeSpot(T,(wi,a,y)=>EXPO.textes.some(o=>o!==t&&o.wall===wi&&Math.abs(o.a-a)<A.w+o.w/200+GAP&&Math.abs(o.y-y)<A.h+(o.h||40)/200+GAP));
  if(q){t.wall=q.wall;t.a=q.a;t.y=q.y}else{t.wall=SALLE.geo.E.reduce((b,e,i,E)=>e.len>E[b].len?i:b,0);t.a=0;tenirTexte(t)}}
