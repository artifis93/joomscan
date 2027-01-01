/* Plan 2D : emplacements des tableaux, numéros et espacement (suite de plan.js) */
/* ---- Emplacements des tableaux (croix de la 3D) : toujours numérotés ---- */
const slotsNow=()=>{try{return SL()}catch(_){return []}},skm=(s,z)=>z.wall===s.wall&&Math.abs(z.a-s.a)<1e-6&&Math.abs(z.y-s.y)<1e-6,
  /* l'œuvre d'un repère est celle dont il est le repère le plus proche (avant : à moins de 90 cm, un petit tableau comptait aussi pour le repère voisin, et glisser l'un emportait l'autre) */
  loinDe=(z,w)=>Math.abs(z.a-w.a)+Math.abs((z.y||1.5)-(w.y||1.5)),
  slotMatches=s=>({w:blocs().filter(w=>w.wall>=0&&slotMatch(s,w)&&!(S.crosses||slotsNow()).some(z=>z.wall===w.wall&&loinDe(z,w)<loinDe(s,w)-1e-6)).sort((p,q)=>loinDe(s,p)-loinDe(s,q)),t:EXPO.textes.filter(t=>t.wall===s.wall&&Math.abs(t.a-s.a)<.9)});
function slotPts(s,wd){const e=SALLE.geo.E[s.wall];if(!e)return null;const h=(wd||100)/200,o=4/PX.v.ps,f=t=>{t=Math.max(-e.len/2,Math.min(e.len/2,t));return [e.m[0]+e.d[0]*t+e.n[0]*o,e.m[1]+e.d[1]*t+e.n[1]*o]};return {e,p0:f(s.a-h),p1:f(s.a+h),c:f(s.a)}}
/* numéro écrit sur le plan : « 3 », ou « 3–5 » pour une pile */
const numeros=w=>{if(!(w instanceof Bloc))return ON(w);const n=w.m.map(ON),t=Math.min(...n)+'–'+Math.max(...n);return t.length<4?t:Math.min(...n)+'+'};
function pxSlots(c){if(!SALLE.geo||!SALLE.geo.E)return;const all=slotsNow(),used=new Set(),ln=(g,col,lw,dash)=>{c.lineCap='butt';c.setLineDash(dash||[]);c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(sx(g.p0[0]),sz(g.p0[1]));c.lineTo(sx(g.p1[0]),sz(g.p1[1]));c.stroke();c.setLineDash([])};
  all.forEach(s=>{const m=slotMatches(s),w=m.w[0],t=m.t[0];m.w.forEach(x=>used.add(x));const g=slotPts(s,w?w.w:t?t.w:100);if(!g)return;const sel=PX.ss.some(z=>skm(s,z)),col=w?'#ff6a00':t?'#12a37f':'#7b8499';
    if(sel){ln(g,'#e03131',22);/* v80 : emplacement repéré : contour rouge épais + flèche rouge venant de la salle */
      const cx=sx(g.c[0]),cy=sz(g.c[1]),nx=g.e.n[0],ny=-g.e.n[1],px=-ny,py=nx,t0=34,t1=76,hx=cx+nx*t0,hy=cy+ny*t0;c.save();c.setLineDash([]);c.lineCap='round';
      c.strokeStyle='#fff';c.lineWidth=11;c.beginPath();c.moveTo(cx+nx*t1,cy+ny*t1);c.lineTo(cx+nx*(t0+18),cy+ny*(t0+18));c.stroke();
      c.strokeStyle='#e03131';c.lineWidth=7;c.beginPath();c.moveTo(cx+nx*t1,cy+ny*t1);c.lineTo(cx+nx*(t0+18),cy+ny*(t0+18));c.stroke();
      c.beginPath();c.moveTo(hx,hy);c.lineTo(hx+nx*26+px*15,hy+ny*26+py*15);c.lineTo(hx+nx*26-px*15,hy+ny*26-py*15);c.closePath();c.fillStyle='#e03131';c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();c.restore()}ln(g,'#fff',w||t?9:7);ln(g,col,w||t?6:4,w||t?null:[7,5]);
    const X=sx(g.c[0])+g.e.n[0]*17,Y=sz(g.c[1])-g.e.n[1]*17,st=s.n===1;c.beginPath();c.arc(X,Y,10.5,0,7);c.fillStyle=col;c.fill();c.lineWidth=st?3.2:2;c.strokeStyle=st?'#16a34a':'#fff';c.stroke();
    c.fillStyle='#fff';c.font='bold 11.5px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(w?numeros(w):'',X,Y+.5);c.textBaseline='alphabetic';
    if(st){c.fillStyle='#15803d';c.font='bold 10px system-ui';c.lineWidth=3;c.strokeStyle='#fff';const ly=Y-17;c.strokeText('DÉBUT',X,ly);c.fillText('DÉBUT',X,ly)}});
  EXPO.tableaux.forEach(w=>{if(w.wall<0||used.has(bloc(w)))return;const g=slotPts({wall:w.wall,a:w.a},w.w);if(g)ln(g,'#ff6a00',6)});
  EXPO.textes.forEach(t=>{if(t.wall<0||all.some(s=>slotMatches(s).t.includes(t)))return;const g=slotPts({wall:t.wall,a:t.a},t.w);if(g)ln(g,'#12a37f',6)})}
function slotHit(X,Y){let best=null,bd=14;slotsNow().forEach(s=>{const w=slotMatches(s).w[0],g=slotPts(s,w?w.w:100);if(!g)return;const a=[sx(g.p0[0]),sz(g.p0[1])],b=[sx(g.p1[0]),sz(g.p1[1])],d=segDist(X,Y,a,b).d,
      pc=[sx(g.c[0])+g.e.n[0]*17,sz(g.c[1])-g.e.n[1]*17],dd=Math.min(d,Math.hypot(X-pc[0],Y-pc[1])-5);if(dd<bd){bd=dd;best=s}});return best}
function wallAt(X,Y,maxPx){if(!SALLE.geo||!SALLE.geo.E)return null;const gx=wx(X),gz=wz(Y);let best=null;SALLE.geo.E.forEach((e,i)=>{const t=(gx-e.m[0])*e.d[0]+(gz-e.m[1])*e.d[1],tc=Math.max(-e.len/2,Math.min(e.len/2,t)),d=Math.hypot(gx-e.m[0]-e.d[0]*tc,gz-e.m[1]-e.d[1]*tc);if(d*PX.v.ps<(maxPx||26)&&(!best||d<best.d))best={wall:i,a:t,d}});return best}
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
function slotCommit(){S.crossN=SALLE.geo.E.length;gardeDepart(slotSpread);if(aRanger()){const d=[SPR.moved,SPR.over,SPR.ote];winRelocate();slotAdopt();[SPR.moved,SPR.over,SPR.ote]=d}if(SPR.moved)pxMsg(SPR.moved+' tableau'+(SPR.moved>1?'x':'')+' déplacé'+(SPR.moved>1?'s':'')+' : pas assez de place sur ce mur.');else if(SPR.over)pxMsg('Mur trop court : certains tableaux se touchent. Agrandissez le mur ou déplacez-en un sur un autre mur.',true);else if(SPR.ote)pxMsg(SPR.ote+' emplacement'+(SPR.ote>1?'s':'')+' vide'+(SPR.ote>1?'s':'')+' retiré'+(SPR.ote>1?'s':'')+' : pas assez de place à côté des tableaux.');buildWorks();pxFill();pxDraw()}
function slotAdd(wall,a,y){xmat();const e=SALLE.geo.E[wall];if(!e)return null;const lim=Math.max(0,e.len/2-.4),c={wall,a:rd2(Math.max(-lim,Math.min(lim,a))),y:y||1.5};S.crosses.push(c);PX.ss=[{...c}];PX.sw=wall;slotCommit();return c}
function slotDel(list){if(!list.length)return;pxSnap();xmat();S.crosses=S.crosses.filter(c=>!list.some(s=>skm(s,c)));PX.ss=[];slotCommit();pxMsg('Emplacement supprimé : les autres sont renumérotés.')}
/* le repère donné (issu de slotsNow) devient le n° 1 */
function slotDepart(z){const N=slotsNow().length;if(!z||!N)return;const off=(((S.off||SL.ao)%N)+N)%N,ir=(z.n-1+off)%N;S.off=ir===0?N:ir}
/* fait un changement sans déplacer le départ de la visite : même repère, ou le plus proche du même mur s'il a disparu */
function gardeDepart(f){const z=S.off&&S.crosses?slotsNow().find(s=>s.n===1):null,c0=z&&S.crosses.find(c=>skm(z,c));f();if(!c0||!S.crosses)return;
  const d=S.crosses.includes(c0)?c0:S.crosses.filter(c=>c.wall===c0.wall).sort((p,q)=>Math.abs(p.a-c0.a)-Math.abs(q.a-c0.a))[0];if(d)slotDepart(slotsNow().find(s=>skm(s,d)))}
function slotStart(s){const all=slotsNow(),N=all.length;if(!N)return;const cur=all.find(z=>skm(s,z));if(!cur){PX.ss=[];pxFill();pxDraw();pxMsg('Cet emplacement n’existe plus : cliquez-en un autre.',true);return}
  pxSnap();slotDepart(cur);PX.ss=[{wall:cur.wall,a:cur.a,y:cur.y}];slotCommit();pxMsg('Le carré de début est maintenant l’emplacement n° 1.')}
const slotG=()=>Math.max(.3,Math.min(10,+(S.slotGap||4)||4));
function slotRows(wl,G){const e=SALLE.geo.E[wl];if(!e)return [];let c=Math.max(1,Math.min(80,Math.floor(e.len/G)));while(c>1&&(c-1)*G/2+.5>e.len/2)c--;return [...Array(c).keys()].map(k=>rd2((k-(c-1)/2)*G))}
function slotApplyWall(wl,G){const old=slotsNow(),os=old.filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n),ws=os.map(s=>slotMatches(s).w[0]||null),y0=os.length?os[0].y:1.5;xmat();
  S.crosses=S.crosses.filter(c=>c.wall!==wl);slotRows(wl,G).forEach(a=>S.crosses.push({wall:wl,a,y:y0}));S.crossN=SALLE.geo.E.length;
  const nw=slotsNow().filter(s=>s.wall===wl).sort((p,q)=>p.n-q.n);ws.forEach((w,i)=>{if(w&&nw[i]){w.wall=wl;w.a=nw[i].a;w.y=nw[i].y}})}
function slotApply(all){const G=slotG();pxSnap();S.slotGap=G;if(all)slotReorg();else{if(PX.sw===undefined||PX.sw<0){pxMsg('Cliquez d’abord un emplacement (ou un mur avec l’outil Emplacement).',true);return}slotApplyWall(PX.sw,G);PX.ss=[];slotCommit();pxMsg('Mur '+(PX.sw+1)+' : '+slotsNow().filter(s=>s.wall===PX.sw).length+' emplacements, espacés de '+fmN(G)+' m.')}}
function slotReorg(){const old=slotsNow(),T=blocs().filter(w=>w.wall>=0),loin=(q,w)=>Math.abs(q.a-w.a)+Math.abs(q.y-(w.y||1.5)),pris=new Set(),num=new Map();
  /* un repère par tableau : le plus proche (avant : deux tableaux voisins du même repère se retrouvaient l'un sur l'autre) */
  T.flatMap(w=>old.filter(q=>slotMatch(q,w)).map(q=>[w,q])).sort((p,q)=>loin(p[1],p[0])-loin(q[1],q[0])).forEach(([w,q])=>{if(!num.has(w)&&!pris.has(q.n)){num.set(w,q.n);pris.add(q.n)}});
  S.crosses=null;S.crossN=undefined;const nw=slotsNow(),reste=[];
  T.forEach(w=>{const s=nw.find(q=>q.n===num.get(w)&&!tropEtroit(q.wall,hx(w).w));if(s){w.wall=s.wall;w.a=s.a;w.y=s.y}else{reste.push([w,w.wall,w.a,w.y||1.5]);w.wall=-1}});
  /* tableaux sans repère : un repère libre du même mur, sinon la place libre la plus proche */
  reste.forEach(([w,wall,a,y])=>{const lim=bordMur(wall,hx(w).w),s=nw.filter(q=>q.wall===wall&&!hits(w,wall,q.a,q.y)).sort((p,q)=>Math.abs(p.a-a)-Math.abs(q.a-a))[0],x=s?s.a:lim<0?null:freeA(w,wall,Math.max(-lim,Math.min(lim,a)),y,lim);
    if(x===null)placeFree(w);else{w.a=x;w.y=s?s.y:y;w.wall=wall}});PX.ss=[];
  /* tableau trop grand pour l'espacement ou accroché hors d'un repère : les repères deviennent fixes et s'ajustent aux tableaux */
  if(aRanger())xmat();
  slotCommit();pxMsg('Emplacements réorganisés automatiquement ('+slotsNow().length+', espacement '+fmN(slotG())+' m) ; les tableaux gardent leur numéro.')}
function slotSpaceSel(){const L=PX.ss.slice();if(L.length<2){pxMsg('Sélectionnez au moins 2 emplacements du même mur (Maj + clic).',true);return}const wl=L[0].wall;if(L.some(s=>s.wall!==wl)){pxMsg('Les emplacements doivent être sur le même mur.',true);return}
  const G=slotG();pxSnap();xmat();const cs=L.map(s=>({s,c:S.crosses.find(c=>skm(s,c)),m:slotMatches(s)})).filter(o=>o.c).sort((p,q)=>p.c.a-q.c.a),mean=cs.reduce((t,o)=>t+o.c.a,0)/cs.length,e=SALLE.geo.E[wl],lim=e.len/2-.4;
  cs.forEach((o,i)=>{const a=Math.max(-lim,Math.min(lim,rd2(mean+(i-(cs.length-1)/2)*G)));o.m.w.forEach(w=>w.a=a);o.m.t.forEach(t=>t.a=a);o.c.a=a});
  PX.ss=cs.map(o=>({wall:o.c.wall,a:o.c.a,y:o.c.y}));slotCommit();pxMsg('Emplacements espacés de '+fmN(G)+' m.')}
const WALLT=.2,lumOf=h=>{if(!h)return 1;const m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return 1;const v=parseInt(m[1],16);return (.299*(v>>16&255)+.587*(v>>8&255)+.114*(v&255))/255};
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
function slotEntre(){const wl=PX.ss[0]&&PX.ss[0].wall;if(wl===undefined){pxMsg('Cliquez d’abord un tableau.',true);return}
  const L=PX.ss.map(s=>{const m=slotMatches(s),o=m.w[0]||null;return {s,o,t:m.t,x:surSuite(wl,s.wall,s.a),y:o?o.y||1.5:s.y,A:demi(o)}}).sort((p,q)=>p.x-q.x);
  if(L.some(q=>q.x===null)){pxMsg('Les tableaux doivent être sur le même mur.',true);return}
  const r=entreVoisins(wl,L);if(typeof r==='string'){pxMsg(r,true);return}
  const P=r.X.map(x=>calerSuite(wl,x));if(P.some(p=>!p)){pxMsg('Pas assez de place entre les voisins.',true);return}
  if(P.every((p,i)=>p.wall===L[i].s.wall&&Math.abs(p.a-L[i].s.a)<1e-4)){pxMsg('Déjà fait : '+fmN(r.e)+' m '+(L.length>1?'entre chaque':'de chaque côté')+'.');return}
  pxSnap();xmat();const C=L.map(q=>S.crosses.find(c=>skm(q.s,c)));L.forEach((q,i)=>[C[i],q.o,...q.t].forEach(o=>{if(o){o.wall=P[i].wall;o.a=P[i].a}}));
  PX.ss=C.filter(Boolean).map(c=>({wall:c.wall,a:c.a,y:c.y}));slotCommit();if(!SPR.moved&&!SPR.over)pxMsg((L.length>1?'Tableaux espacés':'Tableau espacé')+' : '+fmN(r.e)+' m '+(L.length>1?'entre chaque':'de chaque côté')+(r.bout?', bout du mur compris':'')+'.'+(SPR.ote?' Emplacements vides retirés : '+SPR.ote+'.':''))}
