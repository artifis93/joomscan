/* ===== Piles : tableaux accrochés les uns au-dessus des autres =====
   Une pile est UN SEUL BLOC pour tout ce qui place, écarte, numérote ou déplace (murs, fenêtres, emplacements, plan 2D) : un seul
   emplacement, une seule largeur, une seule hauteur. Les tableaux ne peuvent donc ni se chevaucher ni se séparer par accident.
   Chaque tableau de la pile porte la même fiche k.pile = {id, g : espace en cm, al : 'g' | 'c' | 'd', a, y : centre du bloc}.
   Leur ordre est celui des hauteurs. k.wall, k.a et k.y restent justes : une ancienne version du logiciel les affiche au bon endroit. */
class Bloc{
  constructor(id){this.id=id;this.m=[]}
  get P(){return this.m[0].pile}
  /* se présente comme un tableau sans cadre, en cm */
  get cont(){return 1}
  get sc(){return 1}
  get w(){return 200*Math.max(...this.m.map(k=>hx(k).w))}
  get h(){return this.m.reduce((t,k)=>t+200*hx(k).h,0)+this.P.g*(this.m.length-1)}
  get wall(){return this.m[0].wall}
  set wall(v){this.m.forEach(k=>k.wall=v)}
  get a(){return this.P.a}
  set a(v){this.P.a=v;this.ranger()}
  get y(){return this.P.y}
  set y(v){this.P.y=v;this.ranger()}
  /* place chaque tableau d'après le centre du bloc, de haut en bas */
  ranger(){const P=this.P,W=this.w/200,H=this.h/200;P.y=bornerY(P.y,H);let t=P.y+H;
    this.m.forEach(k=>{const A=hx(k),d=W-A.w;k.y=t-A.h;k.a=P.a+(P.al==='g'?d:P.al==='d'?-d:0);t-=2*A.h+P.g/100})}
  /* encombrement du bloc si le tableau q.id avait les dimensions de q */
  si(q){const o=this.m.map(k=>k.id===q.id?q:k),h=o.reduce((t,k)=>t+200*hx(k).h,0)+this.P.g*(o.length-1);return {a:this.P.a,y:bornerY(this.P.y,h/200),w:200*Math.max(...o.map(k=>hx(k).w)),h,cont:1}}}
const BLOCS=new Map();
/* ce qui occupe les murs : les tableaux seuls et les piles (toujours le même objet pour une même pile) */
function blocs(){if(!EXPO.tableaux.some(k=>k.pile))return EXPO.tableaux;const R=[],vus=new Set();
  EXPO.tableaux.forEach(k=>{if(!k.pile){R.push(k);return}const id=k.pile.id;let b=BLOCS.get(id);if(!b)BLOCS.set(id,b=new Bloc(id));if(!vus.has(b)){vus.add(b);b.m=[];R.push(b)}b.m.push(k)});
  vus.forEach(b=>{b.m.sort((p,q)=>q.y-p.y);const P=b.P;b.m.forEach(k=>k.pile=P)});return R}
/* le bloc d'un tableau : lui-même s'il est seul */
/* les tableaux de sa pile, ou lui seul. Attention : sur un tableau seul, « m » est la largeur du passe-partout, pas une liste */
const membres=k=>{const b=bloc(k);return b instanceof Bloc?b.m:[b]};
function bloc(k){if(!k||!k.pile)return k;let b=BLOCS.get(k.pile.id);if(!b||!b.m.includes(k)||b.P!==k.pile){blocs();b=BLOCS.get(k.pile.id)}return b}
/* fichier ouvert : une fiche de pile abîmée est retirée, le tableau reste où il est */
function verifierPiles(){EXPO.tableaux.forEach(k=>{const P=k.pile;if(P===undefined)return;
  if(!P||typeof P.id!=='string'||k.wall<0||![P.a,P.y,k.a,k.y].every(Number.isFinite)){delete k.pile;return}
  P.g=Math.max(5,Math.min(100,+P.g||10));if(!['g','c','d'].includes(P.al))P.al='c'})}
/* avant chaque construction : un tableau décroché quitte sa pile, les autres se resserrent ; si le mur est devenu trop bas, ceux du bas
   en sortent ; une pile d'un seul tableau n'en est plus une */
function tenirPiles(){EXPO.tableaux.forEach(k=>{if(k.pile&&k.wall<0)delete k.pile});const sortis=[];
  blocs().forEach(b=>{if(!(b instanceof Bloc))return;const saisie=EDITION.saisie&&b.m.includes(EDITION.saisie.k);/* taille en cours de frappe : on attend la valeur finale (ajusterTaille) */
    while(!saisie&&b.h/100>SALLE.hauteur+1e-6&&b.m.length>1){const k=b.m.pop();delete k.pile;k.wall=-1;sortis.push(k)}
    b.wall=b.wall;b.ranger();if(b.m.length<2)b.m.forEach(k=>delete k.pile)});
  if(sortis.length){sortis.forEach(placeFree);notify('Mur trop bas pour toute la pile : '+(sortis.length>1?sortis.length+' tableaux en sont sortis.':'un tableau en est sorti.'))}}
/* emplacements vides cachés par une pile */
const oterReperes=(b,c)=>{if(b instanceof Bloc&&S.crosses){const A=hx(b);S.crosses=S.crosses.filter(z=>z===c||z.wall!==b.wall||Math.abs(z.a-b.a)>=A.w+.25||Math.abs((z.y||1.5)-b.y)>=A.h+.35||blocs().some(k=>k!==b&&k.wall>=0&&slotMatch(z,k)))}};
const metres=v=>(Math.round(v*100)/100).toFixed(2).replace('.',',')+' m';
/* fait un changement f sur la pile de k ; les voisins s'écartent. S'il n'y a pas la place : tout est remis comme avant, avec la raison. Rend true si c'est fait */
function changerPile(k,f){const av=EXPO.tableaux.map(w=>[w,w.wall,w.a,w.y,w.pile&&{...w.pile}]),cr=JSON.stringify(S.crosses||null),cn=S.crossN;
  dxBind(bloc(k));const c=DX.c;f();blocs();const B=bloc(k);let msg='';
  if(B.h/200*2>SALLE.hauteur+1e-6)msg='Pile trop haute : '+metres(B.h/100)+' pour un mur de '+metres(SALLE.hauteur)+'. Retirez un tableau, réduisez-en un ou montez les murs.';
  else{B.wall=B.wall;if(B instanceof Bloc)B.ranger();const e=SALLE.geo.E[B.wall],lim=bordMur(B.wall,hx(B).w);
    if(!e.circ&&lim<0)msg='Ce mur est trop court pour cette pile.';
    else{if(!e.circ&&Math.abs(B.a)>lim)B.a=Math.max(-lim,Math.min(lim,B.a));
      const R=voisinsEcartes(B,{a:B.a,y:B.y,w:B.w,h:B.h,cont:1});
      if(R)R.forEach(([o,a,wall])=>{dxBind(o);o.wall=wall;o.a=a;dxDrop()});
      else{const a=freeA(B,B.wall,B.a,B.y,lim);if(a===null)msg='Pas assez de place sur ce mur : écartez un tableau ou une fenêtre, puis recommencez.';else B.a=a}}}
  if(msg){av.forEach(([w,wall,a,y,p])=>{w.wall=wall;w.a=a;w.y=y;if(p)w.pile=p;else delete w.pile});blocs();S.crosses=JSON.parse(cr);S.crossN=cn;DX.w=DX.c=null;notify(msg)}
  else{DX.w=B;DX.c=c;dxDrop();oterReperes(B,c)}
  buildWorks();syncPanel();return !msg}
/* pose le tableau o sous la pile de k (la pile naît avec le deuxième tableau) */
function empiler(k,o){if(!k||k.wall<0||k===o||(k.pile&&o.pile&&k.pile.id===o.pile.id))return false;
  return changerPile(k,()=>{const P=k.pile||(k.pile={id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),g:10,al:'c',a:k.a,y:k.y||1.5}),B=bloc(k);
    o.wall=B.wall;o.y=Math.min(...B.m.map(w=>w.y))-1;o.pile=P;blocs();
    /* juste un peu trop haut : l'espace est réduit, sans descendre sous 5 cm */
    const n=B.m.length-1,trop=B.h-SALLE.hauteur*100;if(trop>0&&P.g-trop/n>=5)P.g=Math.floor((P.g-trop/n)*10)/10})}
/* échange un tableau avec celui du dessus (s = -1) ou du dessous (s = 1) */
function echanger(k,s){const m=bloc(k).m,i=m?m.indexOf(k):-1,o=i<0?null:m[i+s];if(!o)return;changerPile(k,()=>{const y=k.y;k.y=o.y;o.y=y})}
/* pose un tableau à cet endroit du mur ou, si la place est prise, juste à côté ; sinon sur un autre mur. Rend true s'il est exactement là où on l'a demandé */
function poserPres(k,wall,a,y){const e=SALLE.geo.E[wall],A=hx(k),lim=bordMur(wall,A.w),yk=bornerY(y,A.h),fa=e.circ?(hits(k,wall,a,yk)?null:a):lim<0?null:freeA(k,wall,Math.max(-lim,Math.min(lim,a)),yk,lim);
  if(fa===null){placeFree(k);return false}k.wall=wall;k.a=fa;k.y=yk;return Math.abs(fa-a)<.01}
/* des tableaux quittent leur pile et vont à côté, sur le même mur si possible */
function sortirDePile(L){const B=bloc(L[0]);if(!(B instanceof Bloc))return;const {wall,a,y}=B;L.forEach(k=>{delete k.pile;k.wall=-1});tenirPiles();
  L.forEach(k=>poserPres(k,wall,a,y));
  buildWorks();syncPanel()}
