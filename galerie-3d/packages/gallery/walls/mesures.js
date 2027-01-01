/* ===== Mesures de la salle construite : murs, bords, hauteurs, formes du plan. Calculs seulement (gallery/walls et gallery/layout, TypeScript) ===== */
/* murs courbes et bords des murs (gallery/walls/suites.ts), pour la salle construite */
const suiteMur=i=>MODULES.suiteDe(SALLE.geo.E,i),surSuite=(i,j,a)=>MODULES.surSuite(SALLE.geo.E,i,j,a),calerSuite=(i,x)=>MODULES.calerSuite(SALLE.geo.E,i,x);
const bordMur=(i,w,marge,E=SALLE.geo.E)=>MODULES.bordMur(E,i,w,marge),tropEtroit=(i,w)=>MODULES.tropEtroit(SALLE.geo.E,i,w),creuxMur=(i,a,w)=>MODULES.creuxMur(SALLE.geo.E,i,a,w);
/* formes du plan (gallery/layout/formes.ts) */
const {contour:shapePoly,poserContour:setPts,enFormeLibre:toPoly,formeLibre:newPoly,enPilier,areteDuMur:baseK,murDeLArete:baseE}=MODULES;
/* hauteur du centre pour qu'un objet de demi-hauteur H tienne entre le sol et le haut du mur */
const bornerY=(y,H)=>2*H>=SALLE.hauteur?SALLE.hauteur/2:Math.max(H,Math.min(SALLE.hauteur-H,y));
/* les murs d'après le plan (gallery/walls/murs.ts) ; une colonne ronde posée dans une salle est aussi un vrai cylindre lisse */
function aretes(){const pts=PL(),LP=S.solid&&S.plan?HL():[pts,...HL()],circ=S.rm&&S.rects&&(S.solid||(S.rects[0]&&S.rects[0].base))?S.rects.map(q=>q.t==='circle'&&!q.base):[];
  return {pts,LP,circ,...MODULES.construireMurs(LP,circ,S.solid?null:S.door)}}
