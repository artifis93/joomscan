/* Emplacements des tableaux (croix de la 3D), toujours numérotés : à qui ils sont, leur espacement, le départ de la visite */
const slotsNow=()=>{try{return SL()}catch(_){return []}},skm=(s,z)=>z.wall===s.wall&&Math.abs(z.a-s.a)<1e-6&&Math.abs(z.y-s.y)<1e-6,
  /* l'œuvre d'un repère est celle dont il est le repère le plus proche (avant : à moins de 90 cm, un petit tableau comptait aussi pour le repère voisin, et glisser l'un emportait l'autre) */
  loinDe=(z,w)=>Math.abs(z.a-w.a)+Math.abs((z.y||1.5)-(w.y||1.5)),
  slotMatches=s=>({w:blocs().filter(w=>w.wall>=0&&slotMatch(s,w)&&!(S.crosses||slotsNow()).some(z=>z.wall===w.wall&&loinDe(z,w)<loinDe(s,w)-1e-6)).sort((p,q)=>loinDe(s,p)-loinDe(s,q)),t:EXPO.textes.filter(t=>t.wall===s.wall&&Math.abs(t.a-s.a)<.9)});
/* Anti-chevauchement : sur chaque mur, deux repères de même hauteur ne peuvent pas être plus proches que la largeur des tableaux + 15 cm.
   Les repères trop proches sont écartés (ou répartis également si le mur est trop court) et les tableaux / affiches suivent leur repère. */
const SPR={over:0};
function slotSpread(){SPR.over=SPR.moved=SPR.ote=0;if(!S.crosses||!S.crosses.length)return false;const cs=S.crosses,own=new Map();
  const used=new Set();[...blocs().filter(k=>k.wall>=0),...EXPO.textes.filter(t=>t.wall>=0)].forEach(o=>{let b=null,bd=9;cs.forEach(c=>{if(!used.has(c)&&slotMatch(c,o)){const d=Math.abs(c.a-o.a)+Math.abs((c.y||1.5)-(o.y||1.5));if(d<bd){bd=d;b=c}}});if(b){own.set(o,b);used.add(b)}});
  /* œuvre d'un repère, demi-largeur et demi-hauteur réelles (cadre, marge et échelle compris) */
  const occ=c=>{for(const [o,v] of own)if(v===c)return o;return null},dim=c=>{const o=occ(c);return !o?{w:.3,h:0}:EXPO.textes.includes(o)?{w:(+o.w||60)/200,h:(+o.h||20)/200}:hx(o)};let ch=false;
  /* deux tableaux : 5 cm entre les cadres, comme dans la salle, et rien s'ils sont l'un au-dessus de l'autre ; avec un repère vide : de quoi y accrocher un tableau de 60 cm */
  const dm=(a,b)=>{const A=dim(a),B=dim(b);return occ(a)&&occ(b)?(Math.abs(a.y-b.y)>=A.h+B.h?0:A.w+B.w+.05):Math.max(.5,Math.max(.3,A.w)+Math.max(.3,B.w)+.08)};
  const ailleurs=[],poser=(c,a)=>{if(Math.abs(a-c.a)>1e-6){c.a=occ(c)?a:rd2(a)/* arrondir un tableau l'approcherait de son voisin à moins de 5 cm */;ch=true}},oter=c=>{cs.splice(cs.indexOf(c),1);ch=true;SPR.ote++};
  const byW={};cs.forEach(c=>{(byW[c.wall]=byW[c.wall]||[]).push(c)});
  Object.keys(byW).forEach(wk=>{const e=SALLE.geo.E[wk];if(!e)return;const lim=Math.max(0,e.len/2-.4),lm=c=>occ(c)?Math.max(0,Math.floor(bordMur(+wk,dim(c).w,0)*100+1e-6)/100):lim,rows=[];
    byW[wk].slice().sort((p,q)=>(p.y||1.5)-(q.y||1.5)).forEach(c=>{const r=rows.find(r=>Math.abs(r[0].y-c.y)<.4);r?r.push(c):rows.push([c])});
    rows.forEach(R=>{R.sort((p,q)=>p.a-q.a);const O=R.filter(occ),V=R.filter(c=>!occ(c)),court=L=>L.length>1&&L.reduce((t,c,i)=>t+(i?dm(L[i-1],c):0),0)>lm(L[0])+lm(L[L.length-1])+1e-6,loin=L=>L.reduce((k,c,i)=>Math.abs(c.a)>=Math.abs(L[k].a)?i:k,0);
      /* mur trop court : les tableaux en trop vont sur un repère libre d'un autre mur, sinon là où il reste de la place (avant : tassés sans tenir compte de leur largeur, ils se chevauchaient et dépassaient du mur) */
      while(court(O)){const k=loin(O),oc=O[k],D=dim(oc),E=cs.find(c=>c.wall!=wk&&!occ(c)&&SALLE.geo.E[c.wall]&&Math.abs(c.a)<=bordMur(c.wall,D.w,0)&&!cs.some(v=>v!==c&&v.wall===c.wall&&occ(v)&&Math.abs(v.a-c.a)<dim(v).w+D.w+.05&&Math.abs(v.y-c.y)<dim(v).h+D.h));O.splice(k,1);if(E)own.set(occ(oc),E);else{const o=occ(oc);own.delete(o);ailleurs.push(o)}cs.splice(cs.indexOf(oc),1);ch=true;SPR.moved++}
      if(!O.length)while(court(V))oter(V.splice(loin(V),1)[0]);
      /* les tableaux d'abord (les repères vides seulement s'il n'y a pas de tableau) : ceux qui ont leur place ne bougent pas */
      const L=O.length?O:V,n=L.length,d=i=>dm(L[i-1],L[i]),A=L.map(c=>Math.max(-lm(c),Math.min(lm(c),c.a)));
      for(let i=1;i<n;i++)if(A[i]-A[i-1]<d(i)-1e-6)A[i]=A[i-1]+d(i);
      if(A[n-1]>lm(L[n-1])){A[n-1]=lm(L[n-1]);for(let i=n-2;i>=0;i--)A[i]=Math.min(A[i],lm(L[i]),A[i+1]-d(i+1))}
      if(n>1&&A[0]<-lm(L[0])-1e-6){for(let i=0;i<n;i++)A[i]=lm(L[i])*(2*i/(n-1)-1);SPR.over++}
      L.forEach((c,i)=>poser(c,A[i]));
      /* puis chaque repère vide dans la place qui reste entre eux ; sans place, il est retiré (avant : il poussait les tableaux) */
      if(O.length){let av=null;V.forEach(c=>{const g=O.filter(o=>o.a<=c.a).pop(),dr=O.find(o=>o.a>c.a);if(!av||(g&&g.a>av.a))av=g;const b0=av?av.a+dm(av,c):-lim,b1=dr?Math.min(lim,dr.a-dm(c,dr)):lim;
        if(b0>b1+1e-6)oter(c);else{poser(c,Math.max(b0,Math.min(b1,c.a)));av=c}})}})});
  own.forEach((c,o)=>{if(o.wall!==c.wall||Math.abs(o.a-c.a)>1e-6||(o.y||1.5)!==c.y){o.wall=c.wall;o.a=c.a;o.y=c.y;if(o instanceof Bloc)c.y=o.y/* une pile garde une hauteur qui tient sur le mur */;ch=true}});
  /* place cherchée une fois tous les autres à leur place finale */ailleurs.forEach(o=>o.wall=-1);ailleurs.forEach(o=>{if(EXPO.textes.includes(o))reposerTexte(o);else placeFree(o);if(o.wall>=0&&!cs.some(c=>slotMatch(c,o)))cs.push({wall:o.wall,a:o.a,y:o.y||1.5})});return ch}
/* un tableau en touche un autre ou une fenêtre, dépasse du mur ou n'a pas son propre repère ; une pile est toujours revérifiée */
const aRanger=()=>{const {all,orph,ecart}=reperesAFaire();return orph.length||ecart.length||all.some(w=>w instanceof Bloc||hits(w,w.wall,w.a,w.y||1.5)||Math.abs(w.a)>bordMur(w.wall,hx(w).w,0))};
/* le repère donné (issu de slotsNow) devient le n° 1 */
function slotDepart(z){const N=slotsNow().length;if(!z||!N)return;const off=(((S.off||SL.ao)%N)+N)%N,ir=(z.n-1+off)%N;S.off=ir===0?N:ir}
/* fait un changement sans déplacer le départ de la visite : même repère, ou le plus proche du même mur s'il a disparu */
function gardeDepart(f){const z=S.off&&S.crosses?slotsNow().find(s=>s.n===1):null,c0=z&&S.crosses.find(c=>skm(z,c));f();if(!c0||!S.crosses)return;
  const d=S.crosses.includes(c0)?c0:S.crosses.filter(c=>c.wall===c0.wall).sort((p,q)=>Math.abs(p.a-c0.a)-Math.abs(q.a-c0.a))[0];if(d)slotDepart(slotsNow().find(s=>skm(s,d)))}
function slotRows(wl,G){const e=SALLE.geo.E[wl];if(!e)return [];let c=Math.max(1,Math.min(80,Math.floor(e.len/G)));while(c>1&&(c-1)*G/2+.5>e.len/2)c--;return [...Array(c).keys()].map(k=>rd2((k-(c-1)/2)*G))}
function slotApplyWall(wl,G){const old=slotsNow(),os=old.filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n),ws=os.map(s=>slotMatches(s).w[0]||null),y0=os.length?os[0].y:1.5;xmat();
  S.crosses=S.crosses.filter(c=>c.wall!==wl);slotRows(wl,G).forEach(a=>S.crosses.push({wall:wl,a,y:y0}));S.crossN=SALLE.geo.E.length;
  const nw=slotsNow().filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n);ws.forEach((w,i)=>{if(w&&nw[i]){w.wall=wl;w.a=nw[i].a;w.y=nw[i].y}})}
/* Espacement automatique : le même vide à gauche et à droite, de cadre à cadre, jusqu'au voisin (tableau, pile ou fenêtre) ou, s'il n'y en a pas, jusqu'au bout du mur.
   L : [{o, x, y, A}] = œuvre ou null pour un repère vide, position le long du mur wl déroulé, hauteur, demi-dimensions ; rangé de gauche à droite.
   Rend {e : vide en mètres, X : nouvelles positions, bout : un côté va jusqu'au bout du mur}, ou un texte qui dit pourquoi c'est impossible */
const demi=o=>o?hx(o):{w:.3,h:0},
 finMur=(i,s)=>{const {pans:L,vif}=suiteMur(i);return vif[s>0?0:1]?s*Math.max(...L.map(p=>p.o*s+SALLE.geo.E[p.j].len/2)):null}/* null : mur rond, sans bout */;
function entreVoisins(wl,L){const lo=Math.min(...L.map(q=>q.x-q.A.w)),hi=Math.max(...L.map(q=>q.x+q.A.w)),x0=L[0].x,x1=L[L.length-1].x;
  const V=[...surMemeMur(null,wl).filter(([o])=>!L.some(q=>q.o===o)).map(([o,x])=>({x,y:o.y||1.5,A:hx(o)})),...winR(wl).map(o=>({x:o.a,y:o.y,A:{w:o.hw,h:o.hh},f:1}))]
    /* accroché au-dessus ou au-dessous : ce n'est pas un voisin de gauche ou de droite */.filter(v=>v.x+v.A.w<=lo+1e-3||v.x-v.A.w>=hi-1e-3||L.some(q=>Math.abs(q.y-v.y)<q.A.h+v.A.h));
  if(V.some(v=>v.x>x0&&v.x<x1))return V.some(v=>v.f&&v.x>x0&&v.x<x1)?'Une fenêtre sépare ces tableaux : espacez-les un par un.':'Sélectionnez aussi les tableaux placés entre eux.';
  const G=V.filter(v=>v.x<=x0),D=V.filter(v=>v.x>=x1&&!G.includes(v)),g=G.length?Math.max(...G.map(v=>v.x+v.A.w)):finMur(wl,-1),d=D.length?Math.min(...D.map(v=>v.x-v.A.w)):finMur(wl,1);
  if(g===null||d===null)return 'Il faut un tableau voisin de chaque côté.';
  const e=(d-g-L.reduce((t,q)=>t+2*q.A.w,0))/(L.length+1);if(e<GAP-1e-6)return 'Pas assez de place entre les voisins.';
  let x=g;return {e,bout:!G.length||!D.length,X:L.map(q=>{x+=e+q.A.w;const c=x;x+=q.A.w;return c})}}
