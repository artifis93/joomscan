/* ---- Modèle : application à la 3D, suppression, ajout, alignement ---- */
function colors3D(){let o=0;(S.rects||[]).forEach(q=>{const n=pxN(q);if(q.c3&&q.fill)for(let k=0;k<n;k++){const e=sf(o+k);e.c=q.fill;e.t='none';e.img=null}o+=n})}
/* contours de la salle d'après les formes du plan (sans rien construire) */
function pxPlan(){const R=S.rects||[],bi=R.findIndex(q=>q.base);if(bi>0)R.unshift(R.splice(bi,1)[0]);
  if(R.length&&R[0].base){const bp=shapePoly(R[0]),xs=bp.map(p=>p[0]);S.plan=bp;S.planW=Math.max(.5,Math.max(...xs)-Math.min(...xs));S.holes=R.slice(1).map(q=>window.pxRoundPoly?window.pxRoundPoly(q):shapePoly(q));S.solid=false;S.door=S.door||{e:0,a:0,w:3.5,c:'#d2d5da'};S.door.e=Math.min(S.door.e|0,bp.length-1)}
  else if(!R.length){S.plan=null;S.holes=null;S.solid=false}
  else{const H=R.map(q=>window.pxRoundPoly?window.pxRoundPoly(q):shapePoly(q)),xs=H.flat().map(p=>p[0]),zs=H.flat().map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),mg=6;
    S.plan=[[x0-mg,z0-mg],[x1+mg,z0-mg],[x1+mg,z1+mg],[x0-mg,z1+mg]];S.holes=H;S.solid=true;S.planW=x1-x0+2*mg}}
/* fige : l'historique remet lui-même meubles et cubes à leur place */
function pxApply(fige){const suivre=fige===true?null:meublesEtSalle();pxEtapes('avant');S.rects.forEach(q=>{if(!q.base)numeroterForme(q)});pxPlan();
  S.rm=true;colors3D();
  buildRoom();if(suivre)suivre();if(S.crosses)S.crossN=GE.E.length;tenirSurMurs();slotAdopt();
  buildChairs();selC=null;selB=null;buildBlocks();buildTexts();buildWorks();fillUI();lastOK=null;goal=null}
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
    orph=all.filter(o=>{if(!GE.E[o.wall])return false;const cand=sl.filter(z=>slotMatch(z,o)&&!taken.has(z)).sort((p,q)=>(Math.abs(p.a-o.a)+Math.abs((p.y||1.5)-(o.y||1.5)))-(Math.abs(q.a-o.a)+Math.abs((q.y||1.5)-(o.y||1.5))));if(!cand.length)return true;taken.add(cand[0]);if(!skm(cand[0],lieu(o)))ecart.push([cand[0],o]);return false});return {all,orph,ecart}}
function slotAdopt(){try{/* v85 : les textes et affiches n'ont plus de croix ; on retire celles qui ne servaient qu'à eux */if(S.crosses)S.crosses=S.crosses.filter(c=>works.some(w=>w.wall>=0&&slotMatch(c,w))||!texts.some(t=>t.wall>=0&&slotMatch(c,t)));
  const {all,orph,ecart}=reperesAFaire();
  if(orph.length||ecart.length)xmat();
  gardeDepart(()=>{if(orph.length||ecart.length){ecart.map(([z,o])=>[S.crosses.find(c=>skm(z,c)),o]).forEach(([c,o])=>Object.assign(c,lieu(o)));orph.forEach(o=>S.crosses.push(lieu(o)))}
    /* un seul emplacement par pile */if(S.crosses)all.forEach(b=>{if(b instanceof Bloc)oterReperes(b,S.crosses.find(c=>skm(c,lieu(b))))});
    slotSpread()});if(SPR.moved)pxMsg(SPR.moved+' tableau'+(SPR.moved>1?'x':'')+' déplacé'+(SPR.moved>1?'s':'')+' : pas assez de place sur ce mur.')}catch(_){signale('plan 2D',_)}}
function pxRemove(list){[...list].filter(q=>!q.base).sort((a,b)=>S.rects.indexOf(b)-S.rects.indexOf(a)).forEach(q=>{const k=S.rects.indexOf(q);if(k<0)return;const o=S.rects.slice(0,k).reduce((t,p)=>t+pxN(p),0),n=pxN(q);S.rects.splice(k,1);
    const rm=p=>{if(p.wall>=o&&p.wall<o+n)p.wall=-1;else if(p.wall>=o+n)p.wall-=n};remapMurs(rm)});if(S.crosses)S.crosses=S.crosses.filter(c=>c.wall>=0)}
/* v180 : cadenas « Plan 3D d’origine » fermé = la pièce de base ne bouge pas par erreur */
function orLk(L){L=(L||[]).filter(Boolean);if(!L.length||!PX.lk)return false;if(PX.lk.sh){PX._lkw='sh';return true}if(PX.lk.or&&L.some(q=>q.base)){PX._lkw='or';return true}return false}
function shLk(){if(PX.lk&&PX.lk.sh&&PX.ms.length){PX._lkw='sh';orMsg();return true}return false}
function orMsg(){PX._orT=0;pxMsg(PX._lkw==='sh'?'Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour déplacer ou modifier les formes.':'Pièce d’origine verrouillée : ouvrez le cadenas « Plan 3D d’origine » (Calques) pour la déplacer ou la modifier.',true);PX._orT=Date.now()}
function pxDelete(){if(shLk())return;if(PX.ms.some(q=>q.base))pxMsg('La forme de base ne peut pas être supprimée (vous pouvez la modifier).',true);if(!PX.ms.filter(q=>!q.base).length)return;pxSnap();pxRemove(PX.ms);PX.sel=null;PX.ms=[];pxApply();pxFill();pxDraw()}
function pxCreate(t,x,z,w,d){const q={x,z,w,d,t,th:.3,r:0};if(t==='circle'){q.t='circle'}S.rects.push(q);PX.sel=q;PX.ms=[q];return q}
const DEFD={rect:[3,2],wall:[3,.2],circle:[2,2],L:[4,4],T:[4,3],Lr:[4,4]};
/* Indices d'arêtes : on déplace les tableaux avec les murs quand un point est ajouté ou supprimé */
/* Les murs changent de numéro (point ou forme ajouté, retiré, retourné) : rm(p) donne le nouveau numéro à p.wall. Œuvres, textes et repères suivent, et aussi
   couleurs, matières, noms et tranches des murs (avant, elles restaient sur l'ancien numéro et passaient au mur voisin). Un mur nouveau de la forme (n murs à partir de o) reprend l'aspect du mur précédent */
function remapMurs(rm,o=0,n=0){wallHolders().forEach(rm);const va=GE.E.map((e,i)=>{const p={wall:i,a:0};rm(p);return p.wall});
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
function baseRemap(fnK,newN){const b=S.rects[0],n=b.P.length,gp=GE.gapI>=0,di=gp?GE.gapI-1:-1,cnt=n+(gp?1:0),newCnt=newN+(gp?1:0),nd=gp?fnK(di):-1;
  remapMurs(p=>{if(p.wall<0)return;if(p.wall<cnt){const {k,pt}=baseK(p.wall,di,gp);p.wall=baseE(fnK(k),pt,nd,gp)}else p.wall+=newCnt-cnt},0,newCnt);
  if(S.door)S.door.e=fnK(Math.min(S.door.e|0,n-1))}
/* points d'une forme pris à l'envers : ses arrondis aussi */
const coinsRetournes=q=>['cr','ck'].forEach(c=>{if(Array.isArray(q[c]))q[c]=q[c].slice().reverse()});
/* Point ajouté ou retiré : œuvres, textes, repères et ouverture gardent leur place dans la salle, même sur le mur coupé en deux ou recollé. À appeler avant ; la fonction rendue, après */
function surPlace(){const L=wallHolders().filter(p=>p.wall>=0&&GE.E[p.wall]).map(p=>[p,pos(p.wall,p.a||0,0)]),g=GE.gap,po=g&&[g.e.m[0]+g.e.d[0]*g.a,g.e.m[1]+g.e.d[1]*g.a];
  return ()=>{pxPlan();if(po&&S.plan&&S.door){let b=null;S.plan.forEach((a,i)=>{const c=S.plan[(i+1)%S.plan.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1e-6,d=[(c[0]-a[0])/l,(c[1]-a[1])/l],t=(po[0]-a[0])*d[0]+(po[1]-a[1])*d[1],k=Math.max(0,Math.min(l,t)),r=Math.hypot(po[0]-a[0]-d[0]*k,po[1]-a[1]-d[1]*k);if(!b||r<b.r-1e-6)b={i,r,a:t-l/2,l}});
      if(b&&b.r<.05&&b.l>=1.2){S.door.e=b.i;S.door.a=rd2(b.a)}}
    const E=aretes().E;L.forEach(([p,q])=>{const e=E[p.wall];if(!e)return;let i=p.wall,t=surMur(e,q[0],q[2]);
      if(Math.abs(t)>e.len/2+1e-6||Math.abs((q[0]-e.m[0])*e.n[0]+(q[2]-e.m[1])*e.n[1])>.02){let m=null;E.forEach((x,j)=>{const s=surMur(x,q[0],q[2]);if(Math.abs((q[0]-x.m[0])*x.n[0]+(q[2]-x.m[1])*x.n[1])<=.02&&Math.abs(s)<=x.len/2+1e-6&&(!m||Math.abs(s)<Math.abs(m.s)))m={j,s}});if(m){i=m.j;t=m.s}}
      p.wall=i;p.a=t})}}
function addVertex(h){pxSnap();const q=h.q;toPoly(q);const P=shapePoly(q),fk=j=>j>h.i?j+1:j,garder=surPlace();if(q.base)baseRemap(fk,P.length+1);else{numeroterForme(q,sansArrondi(q));remapEdges(q,fk,P.length+1)}P.splice(h.i+1,0,h.pt);setPts(q,P);if(!q.base){coinAjoute(q,h.i+1);NUMEROS.set(q,sansArrondi(q));numeroterForme(q)}garder();PX.sel=q;PX.ms=[q];return h.i+1}
function delVertex(q,k){const P=shapePoly(q),c=P.length;if(c<=3){pxMsg('Une forme doit garder au moins 3 points.',true);return false}pxSnap();toPoly(q);
  const fk=j=>{if(j===k)j=(k-1+c)%c;return j>k?j-1:j},garder=surPlace();if(q.base)baseRemap(fk,c-1);else{numeroterForme(q,sansArrondi(q));remapEdges(q,fk,c-1)}P.splice(k,1);setPts(q,P);if(!q.base){coinRetire(q,k);NUMEROS.set(q,sansArrondi(q));numeroterForme(q)}garder();return true}
/* Pathfinder */
function pxPath(op){if(shLk())return;if(PX.ms.some(q=>q.base))pxMsg('La forme de base est ignorée par le Pathfinder.');const L=PX.ms.filter(q=>!q.base).sort((a,b)=>S.rects.indexOf(a)-S.rects.indexOf(b));if(L.length<2){pxMsg('Pathfinder : sélectionnez au moins 2 formes (Maj + clic).',true);return}
  let res;try{res=PF.run(op,L.map(shapePoly))}catch(e){pxMsg(e.message==='trou'?'Impossible : le résultat contiendrait un trou fermé (anneau). Gardez des formes séparées, ou faites déborder la forme.':'Pathfinder : opération impossible sur ces formes.',true);return}
  res=res.filter(P=>P&&P.length>=3);if(!res.length){pxMsg('Le résultat est vide : aucune modification.',true);return}
  pxSnap();pxRemove(L);const nw=res.map(P=>newPoly(enPilier(P)));S.rects.push(...nw);PX.ms=nw;PX.sel=nw[nw.length-1];pxApply();pxFill();pxDraw();
  pxMsg('Pathfinder : '+({u:'union',d:'soustraction',i:'intersection',x:'exclusion'}[op])+' effectuée ('+nw.length+' forme'+(nw.length>1?'s':'')+'). Les tableaux des formes fusionnées sont à replacer.')}
/* Alignement : sur la sélection (≥ 2 formes), sur l'ensemble du plan ou sur l'origine ; répartition régulière (≥ 3 formes) */
function pxAlign(m){if(shLk())return;const L=PX.ms.filter(q=>!q.base),A=S.rects.filter(q=>!q.base);if(!L.length)return;pxSnap();let ref=$('pxref').value;if(ref==='sel'&&L.length<2)ref='all';const bs=ref==='sel'?L:A,o=ref==='org',
  x0=o?0:Math.min(...bs.map(q=>q.x)),x1=o?0:Math.max(...bs.map(q=>q.x+q.w)),z0=o?0:Math.min(...bs.map(q=>q.z)),z1=o?0:Math.max(...bs.map(q=>q.z+q.d));
  if(/^d/.test(m)){if(L.length<3){pxMsg('Répartition : sélectionnez au moins 3 formes.',true);return}const hz=m[1]==='h',cn=m[2]==='c',K=[...L].sort((a,b)=>cn?(hz?a.x+a.w/2-b.x-b.w/2:a.z+a.d/2-b.z-b.d/2):(hz?a.x-b.x:a.z-b.z)),la=K[K.length-1];
    if(cn){const c0=hz?K[0].x+K[0].w/2:K[0].z+K[0].d/2,c1=hz?la.x+la.w/2:la.z+la.d/2;K.forEach((q,i)=>{const c=c0+(c1-c0)*i/(K.length-1);if(hz)q.x=c-q.w/2;else q.z=c-q.d/2})}
    else{const a0=hz?K[0].x:K[0].z,a1=hz?la.x+la.w:la.z+la.d,tot=K.reduce((t,q)=>t+(hz?q.w:q.d),0),gap=(a1-a0-tot)/(K.length-1);let p=a0;K.forEach(q=>{if(hz){q.x=p;p+=q.w+gap}else{q.z=p;p+=q.d+gap}})}}
  else L.forEach(q=>{if(m==='l')q.x=x0;else if(m==='r')q.x=x1-q.w;else if(m==='c')q.x=(x0+x1)/2-q.w/2;else if(m==='t')q.z=z1-q.d;else if(m==='b')q.z=z0;else if(m==='m')q.z=(z0+z1)/2-q.d/2});
  L.forEach(q=>{q.x=rd2(q.x);q.z=rd2(q.z)});pxApply();pxFill();pxDraw()}
/* orientation d'une forme : degrés dans le sens des aiguilles d'une montre sur le plan (comme les meubles) ; un quart de tour q.r+1 = −90° */
const pxOri=q=>q.ang!=null?q.ang:(((4-((q.r|0)%4))%4)*90),pxNorm=a=>{a=Math.round(a*10)/10%360;return a<0?a+360:a};
function pxRot(n){if(!PX.ms.length)return;if(orLk(PX.ms)){orMsg();return}pxSnap();PX.ms.forEach(q=>{const a=pxOri(q);for(let k=0;k<n;k++){const cx=q.x+q.w/2,cz=q.z+q.d/2;q.r=((q.r|0)+1)%4;[q.w,q.d]=[q.d,q.w];q.x=rd2(cx-q.w/2);q.z=rd2(cz-q.d/2)}if(n%4)q.ang=pxNorm(a-90*n)});pxApply();pxFill();pxDraw()}
function pxFlip(ax){if(shLk())return;const L=PX.ms.filter(q=>!q.base);if(!L.length){pxMsg('Le miroir ne s’applique pas à la forme de base.',true);return}pxSnap();L.forEach(q=>{if(q.t==='circle')return;
    /* rectangle : seuls ses coins arrondis changent de place */
    if(q.t==='rect'){const P=shapePoly(q),cx=2*q.x+q.w,cz=2*q.z+q.d,de=P.map(([x,z])=>P.findIndex(p=>Math.hypot(p[0]-(ax==='h'?cx-x:x),p[1]-(ax==='h'?z:cz-z))<1e-6));['cr','ck'].forEach(c=>{if(Array.isArray(q[c])&&q[c].length===4&&!de.includes(-1))q[c]=de.map(j=>q[c][j])});return}
    const c=pxN(q);toPoly(q);q.P=q.P.map(([u,v])=>ax==='h'?[1-u,v]:[u,1-v]).reverse();coinsRetournes(q);
    const rm=p=>{const o=S.rects.slice(0,S.rects.indexOf(q)).reduce((t,s)=>t+pxN(s),0);if(p.wall>=o&&p.wall<o+c){p.wall=o+((c-2-(p.wall-o))%c+c)%c;p.a=-p.a}};remapMurs(rm);NUMEROS.set(q,contourForme(q))});pxApply();pxFill();pxDraw()}
function pxRep(n,dx,dz){const L=PX.ms.filter(q=>!q.base);if(!L.length){pxMsg('La forme de base ne peut pas être dupliquée.',true);return}n=Math.max(1,Math.min(50,n|0||1));pxSnap();let last=[];
  for(let k=1;k<=n;k++){last=L.map(q=>{const c=JSON.parse(JSON.stringify(q));c.x=rd2(q.x+dx*k);c.z=rd2(q.z+dz*k);return c});S.rects.push(...last)}
  PX.ms=last;PX.sel=last[last.length-1];pxApply();pxFill();pxDraw();pxMsg(n*L.length+' forme'+(n*L.length>1?'s':'')+' créée'+(n*L.length>1?'s':'')+'.')}
function pxDup(){pxRep(1,.5,-.5)}
function pxFit(){const pts=[];(S.rects||[]).forEach(q=>shapePoly(q).forEach(p=>pts.push(p)));if(S.orig){(S.orig.holes||[]).forEach(h=>h.forEach(p=>pts.push(p)));if(!S.orig.solid)(S.orig.plan||[]).forEach(p=>pts.push(p))}
  if(!pts.length)pts.push([-8,-6],[8,6]);const b=bboxOf(pts),w=Math.max(2,b.x1-b.x0),h=Math.max(2,b.z1-b.z0);
  PX.v={x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,ps:Math.max(3,Math.min(400,Math.min((W_()-RUL-60)/w,(H_()-RUL-60)/h)))};pxStatus();pxDraw()}
function zoomAt(f,X,Y){const gx=wx(X),gz=wz(Y);PX.v.ps=Math.max(3,Math.min(400,PX.v.ps*f));PX.v.x=gx-(X-W_()/2)/PX.v.ps;PX.v.z=gz+(Y-H_()/2)/PX.v.ps;pxStatus();pxRedraw()}
