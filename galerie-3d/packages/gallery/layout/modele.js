/* Modèle du plan 2D, sans son dessin : la salle d'après les formes, et les numéros des murs, que suivent œuvres, textes, repères et couleurs */
/* les fenêtres restent à leur place quand le contour change : rempli par l'outil Fenêtres du plan (ui/plan2d/fenetres.js) */
const PLAN={fenetresSuivent(){}};
/* nombre de murs d'une forme ; tout ce qui porte un numéro de mur */
const PT={rect:4,circle:24,L:6,T:8,Lr:22},pxN=q=>q.base?(q.t==='poly'?q.P.length+(SALLE.geo&&SALLE.geo.gapI>=0?1:0):PT[q.t||'rect']):(NUMEROS.get(q)||contourForme(q)).P.length;
const wallHolders=()=>[...blocs(),...EXPO.textes,...(S.crosses||[])];
function colors3D(){let o=0;(S.rects||[]).forEach(q=>{const n=pxN(q);if(q.c3&&q.fill)for(let k=0;k<n;k++){const e=sf(o+k);e.c=q.fill;e.t='none';e.img=null}o+=n})}
/* contours de la salle d'après les formes du plan (sans rien construire) */
function pxPlan(){const R=S.rects||[],bi=R.findIndex(q=>q.base);if(bi>0)R.unshift(R.splice(bi,1)[0]);
  if(R.length&&R[0].base){const bp=shapePoly(R[0]),xs=bp.map(p=>p[0]);S.plan=bp;S.planW=Math.max(.5,Math.max(...xs)-Math.min(...xs));S.holes=R.slice(1).map(q=>window.pxRoundPoly?window.pxRoundPoly(q):shapePoly(q));S.solid=false;S.door=S.door||{e:0,a:0,w:3.5,c:'#d2d5da'};S.door.e=Math.min(S.door.e|0,bp.length-1)}
  else if(!R.length){S.plan=null;S.holes=null;S.solid=false}
  else{const H=R.map(q=>window.pxRoundPoly?window.pxRoundPoly(q):shapePoly(q)),{x0,x1,z0,z1}=bboxOf(H.flat()),mg=6;
    S.plan=[[x0-mg,z0-mg],[x1+mg,z0-mg],[x1+mg,z1+mg],[x0-mg,z1+mg]];S.holes=H;S.solid=true;S.planW=x1-x0+2*mg}}
/* fige : l'historique remet lui-même meubles et cubes à leur place */
function pxApply(fige){const suivre=fige===true?null:meublesEtSalle();PLAN.fenetresSuivent();S.rects.forEach(q=>{if(!q.base)numeroterForme(q)});pxPlan();
  S.rm=true;colors3D();
  buildRoom();if(suivre)suivre();if(S.crosses)S.crossN=SALLE.geo.E.length;tenirSurMurs();slotAdopt();
  buildChairs();CHOIX.oublier('meuble','cube');buildBlocks();buildTexts();buildWorks();fillUI();VISITE.changer({place:null,but:null})}
/* Plan ouvert depuis un fichier : la salle doit tourner dans un sens et les piliers dans l'autre, sinon leurs murs regardent du mauvais côté.
   Le contour est retourné ; œuvres, textes, repères, ouverture, fenêtres et couleurs restent exactement à leur place. Rend vrai si quelque chose a changé */
function redresserPlan(){const av=aretes().E,R=S.rm&&S.rects||[],o=!S.solid&&R[0]&&R[0].base?1:0;let n=0;
  const tour=q=>{if(!q)return;toPoly(q);q.P=q.P.slice().reverse();coinsRetournes(q);NUMEROS.delete(q)};
  if(!S.solid&&S.plan&&S.plan.length>2&&aireP(S.plan)<0){const c=S.plan.length,vers=p=>{if(!p)return;p.e=((c-2-(p.e|0))%c+c)%c;p.a=-(+p.a||0)};S.plan=S.plan.slice().reverse();if(o)tour(R[0]);vers(S.door);(Array.isArray(S.win)?S.win:[]).forEach(vers);n++}
  if(S.plan&&S.holes)S.holes=S.holes.map((H,k)=>{if(aireP(H)<=0)return H;tour(R[k+o]);n++;return H.slice().reverse()});
  if(!n)return false;
  const ap=aretes().E,ou=av.map(e=>ap.findIndex(q=>Math.hypot(q.m[0]-e.m[0],q.m[1]-e.m[1])<1e-4&&Math.abs(q.len-e.len)<1e-4));
  wallHolders().forEach(p=>{const e=av[p.wall],i=e?ou[p.wall]:-1;if(i<0)return;if(ap[i].d[0]*e.d[0]+ap[i].d[1]*e.d[1]<0)p.a=-p.a;p.wall=i});
  [SF,S.wn,S.weW].forEach(t=>{if(!t)return;const v={...t};ou.forEach((i,j)=>{if(i<0)return;if(v[j]===undefined)delete t[i];else t[i]=v[j]})});return true}
/* Toute œuvre accrochée hors d'un repère reçoit le sien (sinon elle n'aurait pas de numéro) : le repère libre le plus proche vient à elle, ou un nouveau est créé.
   L'œuvre ne bouge pas (avant : ouvrir le plan la déplaçait jusqu'à 90 cm, sur le repère). Le départ de la visite reste au même endroit. */
const lieu=o=>({wall:o.wall,a:o.a,y:o.y||1.5});
/* chaque œuvre et son propre repère : orph = sans repère à elle, ecart = [repère, œuvre] quand il n'est pas exactement derrière elle */
function reperesAFaire(){const sl=slotsNow(),all=blocs().filter(k=>k.wall>=0),taken=new Set(),ecart=[],
    orph=all.filter(o=>{if(!SALLE.geo.E[o.wall])return false;const cand=sl.filter(z=>slotMatch(z,o)&&!taken.has(z)).sort((p,q)=>(Math.abs(p.a-o.a)+Math.abs((p.y||1.5)-(o.y||1.5)))-(Math.abs(q.a-o.a)+Math.abs((q.y||1.5)-(o.y||1.5))));if(!cand.length)return true;taken.add(cand[0]);if(!skm(cand[0],lieu(o)))ecart.push([cand[0],o]);return false});return {all,orph,ecart}}
function slotAdopt(){try{/* v85 : les textes et affiches n'ont plus de croix ; on retire celles qui ne servaient qu'à eux */if(S.crosses)S.crosses=S.crosses.filter(c=>EXPO.tableaux.some(w=>w.wall>=0&&slotMatch(c,w))||!EXPO.textes.some(t=>t.wall>=0&&slotMatch(c,t)));
  const {all,orph,ecart}=reperesAFaire();
  if(orph.length||ecart.length)xmat();
  gardeDepart(()=>{if(orph.length||ecart.length){ecart.map(([z,o])=>[S.crosses.find(c=>skm(z,c)),o]).forEach(([c,o])=>Object.assign(c,lieu(o)));orph.forEach(o=>S.crosses.push(lieu(o)))}
    /* un seul emplacement par pile */if(S.crosses)all.forEach(b=>{if(b instanceof Bloc)oterReperes(b,S.crosses.find(c=>skm(c,lieu(b))))});
    slotSpread()});if(SPR.moved)etapes('reperes')}catch(_){signale('plan 2D',_)}}
function pxRemove(list){[...list].filter(q=>!q.base).sort((a,b)=>S.rects.indexOf(b)-S.rects.indexOf(a)).forEach(q=>{const k=S.rects.indexOf(q);if(k<0)return;const o=S.rects.slice(0,k).reduce((t,p)=>t+pxN(p),0),n=pxN(q);S.rects.splice(k,1);
    const rm=p=>{if(p.wall>=o&&p.wall<o+n)p.wall=-1;else if(p.wall>=o+n)p.wall-=n};remapMurs(rm)});if(S.crosses)S.crosses=S.crosses.filter(c=>c.wall>=0)}
/* Les murs changent de numéro (point ou forme ajouté, retiré, retourné) : rm(p) donne le nouveau numéro à p.wall. Œuvres, textes et repères suivent, et aussi
   couleurs, matières, noms et tranches des murs (avant, elles restaient sur l'ancien numéro et passaient au mur voisin). Un mur nouveau de la forme (n murs à partir de o) reprend l'aspect du mur précédent */
function remapMurs(rm,o=0,n=0){wallHolders().forEach(rm);const va=SALLE.geo.E.map((e,i)=>{const p={wall:i,a:0};rm(p);return p.wall});
  [SF,S.wn,S.weW].forEach(t=>{if(!t)return;const v={...t};Object.keys(t).forEach(k=>{if(+k>=0)delete t[k]});va.forEach((w,i)=>{if(w>=0&&v[i]!==undefined&&t[w]===undefined)t[w]=v[i]});
    if(t!==S.wn)for(let i=o+1;i<o+n;i++)if(!va.includes(i)&&t[i-1]!==undefined)t[i]=typeof t[i-1]==='object'?{...t[i-1]}:t[i-1]})}
/* Coins arrondis : une forme a plus de murs que de côtés, et leur nombre change avec l'arrondi ou la taille. NUMEROS garde, pour chaque forme, le contour
   sur lequel les murs sont numérotés en ce moment : P ses points, cote = [côté, est-ce le côté lui-même ?] par mur, R les points de la forme sans arrondi */
const NUMEROS=new WeakMap();
function contourForme(q){const cote=[],P=window.pxRoundPoly?window.pxRoundPoly(q,cote):shapePoly(q);if(!cote.length)P.forEach((_,i)=>cote.push([i,true]));return {P,cote,R:shapePoly(q)}}
/* passe la forme à un nouveau contour : œuvres, textes, repères et aspects suivent, sur cette forme et sur les suivantes (avant : arrondir un pilier envoyait les tableaux et les couleurs des autres piliers sur ses arrondis) */
function numeroterForme(q,B=contourForme(q)){const A=NUMEROS.get(q)||B;if(A===B){NUMEROS.set(q,B);return}
  const n=A.P.length,m=B.P.length,rond=C=>C.P.length!==C.R.length||C.cote.some(c=>!c[1]);if(!rond(A)&&!rond(B)){NUMEROS.set(q,B);return}
  const o=S.rects.slice(0,S.rects.indexOf(q)).reduce((t,p)=>t+pxN(p),0),seg=(P,i)=>{const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6;return {m:[(a[0]+b[0])/2,(a[1]+b[1])/2],d:[(b[0]-a[0])/l,(b[1]-a[1])/l],l}},
    droit=(C,s)=>C.cote.findIndex(c=>c[0]===s&&c[1]),/* décalage entre le milieu du mur et celui du côté entier */dec=(C,j)=>{const s=seg(C.R,C.cote[j][0]),e=seg(C.P,j);return (e.m[0]-s.m[0])*s.d[0]+(e.m[1]-s.m[1])*s.d[1]},
    proche=(x,z)=>{let b=null;B.P.forEach((_,j)=>{const e=seg(B.P,j),t=Math.max(-e.l/2,Math.min(e.l/2,(x-e.m[0])*e.d[0]+(z-e.m[1])*e.d[1])),r=Math.hypot(e.m[0]+e.d[0]*t-x,e.m[1]+e.d[1]*t-z);if(!b||r<b.r-1e-9)b={j,t,r}});return b},
    pareil=n===m&&A.cote.every((c,j)=>c[0]===B.cote[j][0]&&c[1]===B.cote[j][1]);
  wallHolders().forEach(p=>{if(p.wall<o)return;if(p.wall>=o+n){p.wall+=m-n;return}const j=p.wall-o,[s,d]=A.cote[j];
    if(d){const u=(p.a||0)+dec(A,j),k=droit(B,s);if(k>=0){const a=u-dec(B,k);p.wall=o+k;if(Math.abs(a-p.a)>1e-6)p.a=a;return}const e=seg(B.R,s),b=proche(e.m[0]+e.d[0]*u,e.m[1]+e.d[1]*u);p.wall=o+b.j;p.a=b.t;return}
    if(pareil)return;const e=seg(A.P,j),b=proche(e.m[0]+e.d[0]*(p.a||0),e.m[1]+e.d[1]*(p.a||0));p.wall=o+b.j;p.a=b.t});
  /* aspects : un côté garde le sien ; un pan d'arrondi garde celui du pan de même rang, sinon prend celui de son côté (sauf le nom) */
  if(!pareil){const pans=(C,s)=>C.cote.map((c,j)=>c[0]===s&&!c[1]?j:-1).filter(j=>j>=0),de=B.cote.map(([s,d],j)=>{const k=droit(A,s),L=pans(A,s);if(d)return [k>=0?k:L[0],d];return L.length?[L[Math.min(L.length-1,pans(B,s).indexOf(j))],true]:[k,false]});
    [SF,S.wn,S.weW].forEach(t=>{if(!t)return;const v={...t};Object.keys(t).forEach(k=>{if(+k>=o)delete t[k]});Object.keys(v).forEach(k=>{if(+k>=o+n)t[+k+m-n]=v[k]});de.forEach(([i,sien],j)=>{const x=v[o+i];if(x!==undefined&&(sien||t!==S.wn))t[o+j]=x&&typeof x==='object'?{...x}:x})})}
  NUMEROS.set(q,B)}
/* avant d'ajouter ou de retirer un point : murs numérotés comme les côtés, sans arrondi */
const sansArrondi=q=>{const R=shapePoly(q);return {P:R,cote:R.map((_,i)=>[i,true]),R}};
/* arrondis des coins : un coin ajouté (droit) ou retiré en k */
const coinAjoute=(q,k)=>{['cr','ck'].forEach((c,i)=>{if(Array.isArray(q[c]))q[c].splice(k,0,[0,'a'][i])})},coinRetire=(q,k)=>{['cr','ck'].forEach(c=>{if(Array.isArray(q[c]))q[c].splice(k,1)})};
function remapEdges(q,fn,newCount){const o=S.rects.slice(0,S.rects.indexOf(q)).reduce((t,p)=>t+pxN(p),0),c=pxN(q),dl=newCount-c;
  const rm=p=>{if(p.wall<o)return;if(p.wall<o+c)p.wall=o+fn(p.wall-o);else p.wall+=dl};remapMurs(rm,o,newCount)}
function baseRemap(fnK,newN){const b=S.rects[0],n=b.P.length,gp=SALLE.geo.gapI>=0,di=gp?SALLE.geo.gapI-1:-1,cnt=n+(gp?1:0),newCnt=newN+(gp?1:0),nd=gp?fnK(di):-1;
  remapMurs(p=>{if(p.wall<0)return;if(p.wall<cnt){const {k,pt}=baseK(p.wall,di,gp);p.wall=baseE(fnK(k),pt,nd,gp)}else p.wall+=newCnt-cnt},0,newCnt);
  if(S.door)S.door.e=fnK(Math.min(S.door.e|0,n-1))}
/* points d'une forme pris à l'envers : ses arrondis aussi */
const coinsRetournes=q=>['cr','ck'].forEach(c=>{if(Array.isArray(q[c]))q[c]=q[c].slice().reverse()});
/* Point ajouté ou retiré : œuvres, textes, repères et ouverture gardent leur place dans la salle, même sur le mur coupé en deux ou recollé. À appeler avant ; la fonction rendue, après */
function surPlace(){const L=wallHolders().filter(p=>p.wall>=0&&SALLE.geo.E[p.wall]).map(p=>[p,pos(p.wall,p.a||0,0)]),g=SALLE.geo.gap,po=g&&[g.e.m[0]+g.e.d[0]*g.a,g.e.m[1]+g.e.d[1]*g.a];
  return ()=>{pxPlan();if(po&&S.plan&&S.door){let b=null;S.plan.forEach((a,i)=>{const c=S.plan[(i+1)%S.plan.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1e-6,d=[(c[0]-a[0])/l,(c[1]-a[1])/l],t=(po[0]-a[0])*d[0]+(po[1]-a[1])*d[1],k=Math.max(0,Math.min(l,t)),r=Math.hypot(po[0]-a[0]-d[0]*k,po[1]-a[1]-d[1]*k);if(!b||r<b.r-1e-6)b={i,r,a:t-l/2,l}});
      if(b&&b.r<.05&&b.l>=1.2){S.door.e=b.i;S.door.a=rd2(b.a)}}
    const E=aretes().E;L.forEach(([p,q])=>{const e=E[p.wall];if(!e)return;let i=p.wall,t=surMur(e,q[0],q[2]);
      if(Math.abs(t)>e.len/2+1e-6||Math.abs((q[0]-e.m[0])*e.n[0]+(q[2]-e.m[1])*e.n[1])>.02){let m=null;E.forEach((x,j)=>{const s=surMur(x,q[0],q[2]);if(Math.abs((q[0]-x.m[0])*x.n[0]+(q[2]-x.m[1])*x.n[1])<=.02&&Math.abs(s)<=x.len/2+1e-6&&(!m||Math.abs(s)<Math.abs(m.s)))m={j,s}});if(m){i=m.j;t=m.s}}
      p.wall=i;p.a=t})}}
