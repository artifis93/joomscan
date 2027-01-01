/* Plan 2D : emplacements des tableaux, dessin et outils (les calculs sont dans gallery/layout/emplacements.js) */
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
/* repères refaits après un changement de salle ou de plan, avec des tableaux déplacés */
APRES.reperes.push(()=>pxMsg(SPR.moved+' tableau'+(SPR.moved>1?'x':'')+' déplacé'+(SPR.moved>1?'s':'')+' : pas assez de place sur ce mur.'));
function slotCommit(){S.crossN=SALLE.geo.E.length;gardeDepart(slotSpread);if(aRanger()){const d=[SPR.moved,SPR.over,SPR.ote];winRelocate();slotAdopt();[SPR.moved,SPR.over,SPR.ote]=d}if(SPR.moved)pxMsg(SPR.moved+' tableau'+(SPR.moved>1?'x':'')+' déplacé'+(SPR.moved>1?'s':'')+' : pas assez de place sur ce mur.');else if(SPR.over)pxMsg('Mur trop court : certains tableaux se touchent. Agrandissez le mur ou déplacez-en un sur un autre mur.',true);else if(SPR.ote)pxMsg(SPR.ote+' emplacement'+(SPR.ote>1?'s':'')+' vide'+(SPR.ote>1?'s':'')+' retiré'+(SPR.ote>1?'s':'')+' : pas assez de place à côté des tableaux.');buildWorks();pxFill();pxDraw()}
function slotAdd(wall,a,y){xmat();const e=SALLE.geo.E[wall];if(!e)return null;const lim=Math.max(0,e.len/2-.4),c={wall,a:rd2(Math.max(-lim,Math.min(lim,a))),y:y||1.5};S.crosses.push(c);PX.ss=[{...c}];PX.sw=wall;slotCommit();return c}
function slotDel(list){if(!list.length)return;xmat();S.crosses=S.crosses.filter(c=>!list.some(s=>skm(s,c)));PX.ss=[];slotCommit();pxMsg('Emplacement supprimé : les autres sont renumérotés.')}
function slotStart(s){const all=slotsNow(),N=all.length;if(!N)return;const cur=all.find(z=>skm(s,z));if(!cur){PX.ss=[];pxFill();pxDraw();pxMsg('Cet emplacement n’existe plus : cliquez-en un autre.',true);return}
  slotDepart(cur);PX.ss=[{wall:cur.wall,a:cur.a,y:cur.y}];slotCommit();pxMsg('Le carré de début est maintenant l’emplacement n° 1.')}
const slotG=()=>Math.max(.3,Math.min(10,+(S.slotGap||4)||4));
function slotApply(all){const G=slotG();S.slotGap=G;if(all)slotReorg();else{if(PX.sw===undefined||PX.sw<0){pxMsg('Cliquez d’abord un emplacement (ou un mur avec l’outil Emplacement).',true);return}slotApplyWall(PX.sw,G);PX.ss=[];slotCommit();pxMsg('Mur '+(PX.sw+1)+' : '+slotsNow().filter(s=>s.wall===PX.sw).length+' emplacements, espacés de '+fmN(G)+' m.')}}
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
  const G=slotG();xmat();const cs=L.map(s=>({s,c:S.crosses.find(c=>skm(s,c)),m:slotMatches(s)})).filter(o=>o.c).sort((p,q)=>p.c.a-q.c.a),mean=cs.reduce((t,o)=>t+o.c.a,0)/cs.length,e=SALLE.geo.E[wl],lim=e.len/2-.4;
  cs.forEach((o,i)=>{const a=Math.max(-lim,Math.min(lim,rd2(mean+(i-(cs.length-1)/2)*G)));o.m.w.forEach(w=>w.a=a);o.m.t.forEach(t=>t.a=a);o.c.a=a});
  PX.ss=cs.map(o=>({wall:o.c.wall,a:o.c.a,y:o.c.y}));slotCommit();pxMsg('Emplacements espacés de '+fmN(G)+' m.')}
const WALLT=.2,lumOf=h=>{if(!h)return 1;const m=/^#?([0-9a-f]{6})$/i.exec(h);if(!m)return 1;const v=parseInt(m[1],16);return (.299*(v>>16&255)+.587*(v>>8&255)+.114*(v&255))/255};
/* le même vide à gauche et à droite des œuvres L, entre leurs voisins du mur wl */
const entreVoisins=(wl,L)=>MODULES.repartir(L,[...occupants(null,wl).filter(v=>!L.some(q=>q.o===v.o)),...vitres(wl)],finMur(wl,-1),finMur(wl,1));
function slotEntre(){const wl=PX.ss[0]&&PX.ss[0].wall;if(wl===undefined){pxMsg('Cliquez d’abord un tableau.',true);return}
  const L=PX.ss.map(s=>{const m=slotMatches(s),o=m.w[0]||null;return {s,o,t:m.t,x:surSuite(wl,s.wall,s.a),y:o?o.y||1.5:s.y,...(o?hx(o):{w:.3,h:0})}}).sort((p,q)=>p.x-q.x);
  if(L.some(q=>q.x===null)){pxMsg('Les tableaux doivent être sur le même mur.',true);return}
  const r=entreVoisins(wl,L);if(typeof r==='string'){pxMsg(r,true);return}
  const P=r.X.map(x=>calerSuite(wl,x));if(P.some(p=>!p)){pxMsg('Pas assez de place entre les voisins.',true);return}
  if(P.every((p,i)=>p.wall===L[i].s.wall&&Math.abs(p.a-L[i].s.a)<1e-4)){pxMsg('Déjà fait : '+fmN(r.e)+' m '+(L.length>1?'entre chaque':'de chaque côté')+'.');return}
  xmat();const C=L.map(q=>S.crosses.find(c=>skm(q.s,c)));L.forEach((q,i)=>[C[i],q.o,...q.t].forEach(o=>{if(o){o.wall=P[i].wall;o.a=P[i].a}}));
  PX.ss=C.filter(Boolean).map(c=>({wall:c.wall,a:c.a,y:c.y}));slotCommit();if(!SPR.moved&&!SPR.over)pxMsg((L.length>1?'Tableaux espacés':'Tableau espacé')+' : '+fmN(r.e)+' m '+(L.length>1?'entre chaque':'de chaque côté')+(r.bout?', bout du mur compris':'')+'.'+(SPR.ote?' Emplacements vides retirés : '+SPR.ote+'.':''))}
