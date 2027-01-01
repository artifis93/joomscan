/* ===== 23. v166–v167 : fenêtres dans le plan 2D — trait bleu fin sur le mur, outil « Fenêtre » sous l'outil Ouverture, réglages dans le panneau de droite ===== */
{const cv=typeof pxc!=='undefined'?pxc:null;if(cv&&!document.getElementById('pxwin')){
  /* Ouvertures ajoutées (outil Ouverture) : mêmes objets que les fenêtres, marqués o:1 — sur toute la hauteur, sans cadre ni vitre.
     L'ouverture principale (S.door) reste à part. */
  const WB='#1a6fe0',OB='#16a34a',WS2='#0b4fb8',base=()=>(!S.solid&&S.rects&&S.rects.find(q=>q.base))||null,poly=()=>{const b=base();return b?shapePoly(b):null},n2=fmN,sigOf=P=>P.map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).join(';');
  const dI=()=>{const P=poly();return P&&S.door?Math.min(S.door.e|0,P.length-1):-1};
  let WS=-1,DR=null,HM=null;const wins=()=>Array.isArray(S.win)?S.win:(S.win=[]),isW=()=>PX.tool==='win';
  const seg=w=>{const P=poly();if(!P)return null;const k=w.e|0;if(k<0||k>=P.length||k===dI()&&!w.o)return null;const a=P[k],b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],ww=Math.max(.3,Math.min(+w.w||1.2,w.o?L-.3:L)),lim=Math.max(0,L/2-ww/2),ac=Math.max(-lim,Math.min(lim,+w.a||0));
    return {k,L,d,m,ww,ac,p0:[m[0]+d[0]*(ac-ww/2),m[1]+d[1]*(ac-ww/2)],p1:[m[0]+d[0]*(ac+ww/2),m[1]+d[1]*(ac+ww/2)]}};
  const nearWall=(x,z,o)=>{const P=poly();if(!P)return null;let best=null;P.forEach((a,k)=>{if(k===dI()&&!o)return;const b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.8)return;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],t=(x-m[0])*d[0]+(z-m[1])*d[1],tc=Math.max(-L/2,Math.min(L/2,t)),px=m[0]+d[0]*tc,pz=m[1]+d[1]*tc,dd=Math.hypot(x-px,z-pz);if(!best||dd<best.dd)best={k,L,d,m,t,dd}});return best};
  /* modèle pour une nouvelle fenêtre : la fenêtre choisie, sinon la dernière posée → mêmes dimensions */
  const model=()=>{const s=wins()[WS];return s&&!s.o?s:wins().filter(q=>!q.o).pop()||null};
  /* une ouverture ajoutée ne recouvre ni l'ouverture principale, ni une autre ouverture, ni une fenêtre */
  const libre=w=>{const g=seg(w);if(!g)return false;const a0=g.ac-g.ww/2-.1,a1=g.ac+g.ww/2+.1;if(g.k===dI()){const d=doorSeg(base());if(d&&!d.closed&&a0<d.ag+d.W/2&&a1>d.ag-d.W/2)return false}
    return !wins().some(q=>{if(q===w||(q.e|0)!==(w.e|0))return false;const s=seg(q);return !!s&&a0<s.ac+s.ww/2&&a1>s.ac-s.ww/2})};
  const newO=nw=>{const ww=Math.min(1.5,nw.L-.3),lim=Math.max(0,nw.L/2-ww/2);return {e:nw.k,a:Math.round(Math.max(-lim,Math.min(lim,nw.t))*20)/20,w:Math.round(ww*100)/100,o:1}};
  const newW=nw=>{const s=model(),ww=Math.min(s?+s.w||1.2:1.2,Math.max(.3,nw.L-.3)),lim=Math.max(0,nw.L/2-ww/2),t=Math.max(-lim,Math.min(lim,nw.t));
    const o={e:nw.k,a:Math.round(t*20)/20,w:ww,hh:1.4,y:.9,c:'#2a2c30',f:5,li:60,tr:90};if(s)['hh','y','c','f','li','tr','fr','gl'].forEach(k=>{if(s[k]!==undefined)o[k]=s[k]});return o};
  const lwOf=ps=>Math.max(2.5,Math.min(5,WALLT*ps*.6));
  /* une ouverture coupe le mur avant le dessin du mobilier : un meuble posé dedans reste visible */
  PXC.murs.push(c=>{if(!PX.lv.sh)return;wins().forEach(w=>{const g=w.o&&seg(w);if(g)pxPercer(c,[sx(g.p0[0]),sz(g.p0[1])],[sx(g.p1[0]),sz(g.p1[1])],shapePoly(base()))})});
  PXC.dessin.push(()=>{try{if(!PX.lv.sh)return;const c=pxx,ps=PX.v.ps,lw=lwOf(ps);wins().forEach((w,i)=>{const g=seg(w);if(!g)return;const A=[sx(g.p0[0]),sz(g.p0[1])],B=[sx(g.p1[0]),sz(g.p1[1])],on=i===WS,col=w.o?OB:on?WS2:WB;
      c.save();c.lineCap='butt';if(!w.o){c.strokeStyle='#fff';c.lineWidth=lw+2;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke()}c.strokeStyle=col;c.lineWidth=w.o?4:lw;if(w.o)c.setLineDash([9,5]);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.setLineDash([]);
      const nx=-(B[1]-A[1]),ny=B[0]-A[0],nl=Math.hypot(nx,ny)||1,o=Math.max(lw/2+2,WALLT*ps);c.lineWidth=1.5;[A,B].forEach(P=>{c.beginPath();c.moveTo(P[0]+nx/nl*o,P[1]+ny/nl*o);c.lineTo(P[0]-nx/nl*o,P[1]-ny/nl*o);c.stroke()});
      if(on||w.o&&PX.tool==='door'){[A,B].forEach(P=>{c.fillStyle='#fff';c.strokeStyle=w.o?OB:WS2;c.lineWidth=1.5;c.beginPath();c.arc(P[0],P[1],4.5,0,7);c.fill();c.stroke()})}
      if(ps>=14||on){const clair=w.o?'#15803d':WS2;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,t=(w.o?'Ouverture ':'')+n2(g.ww)+' m';c.font=(on?'600 ':'')+'11px system-ui';const tw=c.measureText(t).width+8,ox=nx/nl*(o+10),oy=ny/nl*(o+10);c.textAlign='center';/* ouverture non choisie : pas de fond, il cacherait un meuble posé dessous ; un contour blanc garde le texte lisible */if(w.o&&!on){c.lineWidth=3;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(t,mx+ox,my+oy+4)}else{c.fillStyle=on?clair:'rgba(255,255,255,.9)';c.fillRect(mx+ox-tw/2,my+oy-8,tw,16)}c.fillStyle=on?'#fff':clair;c.fillText(t,mx+ox,my+oy+4)}
      c.restore()});
    const isO=PX.tool==='door';
    if((isW()||isO&&!surPrincipale(HM))&&HM&&!DR&&!hit(HM[0],HM[1])){const nw=nearWall(wx(HM[0]),wz(HM[1]),isO);if(nw&&nw.dd*ps<(isO?30:40)){const o=isO?newO(nw):newW(nw),g=seg(o);if(g&&(!isO||libre(o))){c.save();c.globalAlpha=.5;c.strokeStyle=isO?OB:WB;c.lineWidth=lw;c.beginPath();c.moveTo(sx(g.p0[0]),sz(g.p0[1]));c.lineTo(sx(g.p1[0]),sz(g.p1[1]));c.stroke();c.restore()}}}}catch(e){signale('fenêtres 2D',e)}});
  /* outil « Fenêtre » sous l'outil Ouverture */
  const db=document.querySelector('#pxtools [data-tool=door]');if(db){const tb=document.createElement('button');tb.dataset.tool='win';tb.title='Fenêtre — cliquez sur un mur pour ajouter une fenêtre (mêmes dimensions que la précédente), glissez une fenêtre pour la déplacer, ses extrémités pour sa largeur (F)';
    tb.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><rect x="4" y="4" width="16" height="16" rx="1" fill="#e8f0fd" stroke="'+WB+'" stroke-width="1.9"/><path d="M12 4v16M4 12h16" stroke="'+WB+'" stroke-width="1.6"/></svg>';tb.onclick=()=>setTool('win');db.after(tb)}
  try{TOOLN.win='Fenêtre';HINT.win='cliquez sur un mur pour ajouter une fenêtre (mêmes dimensions que la fenêtre choisie ou la dernière) ; glissez un trait bleu pour la déplacer, ses extrémités pour la largeur ; Suppr pour la retirer';TK.f='win'}catch(e){signale('raccourcis',e)}
  PXC.outil.push(()=>{fill()});
  /* section du panneau de droite, sous « Ouverture de la pièce » */
  const pn=document.createElement('div');pn.id='pxwin';pn.innerHTML='<div class="lbl"><b></b><span id="pxwt">Fenêtres</span></div><div class="lbl small" id="pxwi"></div><div class="wg"><div class="ed" id="pxwed" hidden style="display:grid;gap:5px"><label class="r">Largeur (m)<input id="pxww" type="text" inputmode="decimal"></label><label class="r">Position sur le mur (m)<input id="pxwa" type="text" inputmode="decimal"></label><label class="r">Hauteur (m)<input id="pxwh" type="text" inputmode="decimal"></label><label class="r">Allège (m)<input id="pxwy" type="text" inputmode="decimal"></label></div>'+
    '<div class="bt"><button type="button" id="pxwadd" title="Outil Fenêtre : cliquez ensuite sur un mur du plan">＋ Ajouter une fenêtre</button><button type="button" class="dl" id="pxwdel" title="Supprimer la fenêtre choisie (Suppr)" hidden>Supprimer</button></div></div>';
  const dr=document.getElementById('pxdoor');if(dr)dr.after(pn);else (document.getElementById('pxside')||cv.parentNode).appendChild(pn);
  const $w=$;
  function fill(){const w=wins()[WS],ok=!!base();pn.classList.toggle('off',!ok);$w('pxwed').hidden=!w;$w('pxwdel').hidden=!w;$w('pxwt').textContent=w?(w.o?'Ouverture ':'Fenêtre ')+(WS+1)+' / '+wins().length+' · mur '+((w.e|0)+1):'Fenêtres et ouvertures ('+wins().length+')';
    pn.querySelectorAll('#pxwed > *').forEach(l=>{l.style.display=w&&w.o&&!l.querySelector('#pxww,#pxwa')?'none':''});
    $w('pxwi').textContent=!ok?'Disponible sur une pièce de forme de base.':w?'Glissez le trait '+(w.o?'vert':'bleu')+' pour la déplacer, ses extrémités pour la largeur.':isW()?'Cliquez sur un mur du plan pour poser la fenêtre'+(model()?' (mêmes dimensions que la '+(wins()[WS]?'fenêtre choisie':'dernière')+').':'.'):'Cliquez sur une fenêtre (trait bleu) pour la régler.';
    $w('pxwadd').classList.toggle('on',isW());
    if(w){const g=seg(w);[['pxww',g?g.ww:w.w],['pxwa',g?g.ac:w.a],['pxwh',w.hh||1.4],['pxwy',w.y||.9]].forEach(([id,v])=>{if(document.activeElement!==$w(id))$w(id).value=n2(+v)})}}
  const show=()=>{try{const sd=document.getElementById('pxside');if(sd&&!sd.classList.contains('hid')){const r=pn.getBoundingClientRect(),R=sd.getBoundingClientRect();if(r.bottom>R.bottom||r.top<R.top)sd.scrollTop+=r.bottom-R.bottom+8}}catch(e){signale('défilement du panneau',e)}};
  const commit=()=>{show();try{buildRoom()}catch(e){signale('salle',e)}try{winUI.fill&&winUI.fill()}catch(e){signale('fenêtres',e)}};
  [['pxww',v=>({w:Math.max(.3,v)})],['pxwa',v=>({a:v})],['pxwh',v=>({hh:Math.max(.3,Math.min(SALLE.hauteur-.2,v))})],['pxwy',v=>({y:Math.max(.1,v)})]].forEach(([id,f])=>$w(id).addEventListener('change',()=>{const w=wins()[WS],v=num($w(id).value);if(!w||!isFinite(v))return;const av={...w};Object.assign(w,f(v));const g=seg(w);if(g)tenirFenetre(w,w.o?g.L-.3:g.L);if(w.o&&!libre(w)){Object.assign(w,av);pxMsg('Cela recouvrirait une autre ouverture ou une fenêtre.',true)}pxRedraw();fill();commit()}));
  $w('pxwadd').onclick=()=>setTool(isW()?'sel':'win');$w('pxwdel').onclick=()=>{if(WS<0)return;wins().splice(WS,1);WS=-1;fill();pxRedraw();commit()};
  function hit(X,Y){const ps=PX.v.ps,x=wx(X),z=wz(Y);let r=null;wins().forEach((w,i)=>{const g=seg(w);if(!g)return;const t=(x-g.m[0])*g.d[0]+(z-g.m[1])*g.d[1],px=g.m[0]+g.d[0]*t,pz=g.m[1]+g.d[1]*t,dn=Math.hypot(x-px,z-pz)*ps,tol=Math.max(7,WALLT*ps+4);if(dn>tol)return;
      const e0=Math.abs(t-(g.ac-g.ww/2))*ps,e1=Math.abs(t-(g.ac+g.ww/2))*ps;if(e0<8){r={i,k:'e0'};return}if(e1<8){r={i,k:'e1'};return}if(t>g.ac-g.ww/2&&t<g.ac+g.ww/2&&!r)r={i,k:'mv'}});return r}
  const XY=pxPt;
  /* le pointeur est sur l'ouverture principale (ou une de ses poignées) : elle garde ses gestes habituels */
  function surPrincipale(P){const b=base();if(!P||!b)return false;const d=doorSeg(b);if(!d||d.closed)return false;const x=wx(P[0]),z=wz(P[1]),t=(x-d.m[0])*d.u[0]+(z-d.m[1])*d.u[1],dn=Math.hypot(x-d.m[0]-d.u[0]*t,z-d.m[1]-d.u[1]*t)*PX.v.ps;
    return dn<Math.max(11,WALLT*PX.v.ps+4)&&Math.abs(t)*PX.v.ps<d.W/2*PX.v.ps+11}
  cv.parentNode.addEventListener('pointerdown',e=>{if(e.target!==cv||e.button>0||PX.space||!base()||!PX.lv.sh)return;if(!['sel','dsel','win','door'].includes(PX.tool))return;const [X,Y]=XY(e),isO=PX.tool==='door';
    let r=hit(X,Y);if(isO&&r&&!wins()[r.i].o)r=null;
    /* outil Ouverture : un clic sur un mur AJOUTE une ouverture ; l'ouverture principale se déplace seulement si on la saisit */
    if(isO&&!r){if(surPrincipale([X,Y]))return;const d=doorSeg(base()),nw=nearWall(wx(X),wz(Y),true);if(!d||d.closed||!nw||nw.dd*PX.v.ps>=30)return;
      e.stopPropagation();e.preventDefault();if(PX.lk.sh){pxMsg('Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour ajouter une ouverture.',true);return}
      const o=newO(nw);if(!libre(o)){pxMsg('Pas de place ici : il y a déjà une ouverture ou une fenêtre.',true)}else{wins().push(o);WS=wins().length-1;fill();pxRedraw();commit()}try{PX._orT=Date.now()}catch(_){/* normal */}return}
    if(PX.lk.sh&&(r||isW())){e.stopPropagation();e.preventDefault();if(r){WS=r.i;fill();pxRedraw()}pxMsg('Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour déplacer ou ajouter une fenêtre.',true);try{PX._orT=Date.now()}catch(e){signale('plan 2D',e)}return}
    if(!r){if(isW()){e.stopPropagation();e.preventDefault();const nw=nearWall(wx(X),wz(Y));if(nw&&nw.dd*PX.v.ps<40){wins().push(newW(nw));WS=wins().length-1;fill();pxRedraw();commit()}else{WS=-1;fill();pxRedraw();try{pxMsg('Cliquez sur un mur de la pièce (pas sur l’ouverture).',true)}catch(e){signale('message du plan',e)}}return}
      if(WS>=0){WS=-1;fill();pxRedraw()}return}
    e.stopPropagation();e.preventDefault();WS=r.i;const w=wins()[r.i],g=seg(w);DR={k:r.k,w,fixed:r.k==='e0'?g.ac+g.ww/2:g.ac-g.ww/2,off:(wx(X)-g.m[0])*g.d[0]+(wz(Y)-g.m[1])*g.d[1]-g.ac,n:0};try{cv.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}fill();show();pxRedraw()},true);
  const mv=e=>{if(!DR)return;e.stopPropagation();const [X,Y]=XY(e),x=wx(X),z=wz(Y),w=DR.w,snap=v=>PX.mag===false?v:Math.round(v*20)/20;DR.n++;
    const av={e:w.e,a:w.a,w:w.w};if(DR.k==='mv'){const nw=nearWall(x,z,!!w.o);if(nw&&nw.k!==(w.e|0)&&nw.dd*PX.v.ps<30&&nw.L>(+w.w||1.2)+.3){w.e=nw.k;DR.off=0}const k=w.e|0,P=poly(),a=P[k],b=P[(k+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],lim=Math.max(0,L/2-(+w.w||1.2)/2);w.a=Math.max(-lim,Math.min(lim,snap((x-m[0])*d[0]+(z-m[1])*d[1]-DR.off)))}
    else{const g=seg(w);if(!g)return;const t=snap((x-g.m[0])*g.d[0]+(z-g.m[1])*g.d[1]),lo=-g.L/2+.05,hi=g.L/2-.05,tt=Math.max(lo,Math.min(hi,t)),a0=Math.min(tt,DR.fixed),a1=Math.max(tt,DR.fixed);if(a1-a0>=.3){w.w=Math.round((a1-a0)*100)/100;w.a=Math.round((a0+a1)/2*100)/100}}
    if(w.o&&!libre(w))Object.assign(w,av);
    fill();pxRedraw()};
  cv.parentNode.addEventListener('pointermove',e=>{if(DR){mv(e);return}if(e.target!==cv)return;HM=XY(e);if(base()&&PX.lv.sh&&['sel','dsel','win','door'].includes(PX.tool)){const r=hit(HM[0],HM[1]);if(r&&(PX.tool!=='door'||wins()[r.i].o))cv.style.cursor=r.k==='mv'?'move':'ew-resize';else if(cv.style.cursor==='move'||cv.style.cursor==='ew-resize')pxCursor();if(isW()||PX.tool==='door')pxRedraw()}},true);
  cv.addEventListener('pointerleave',()=>{HM=null;if(isW()||PX.tool==='door')pxRedraw()});
  const up=e=>{if(!DR)return;e.stopPropagation();const n=DR.n;DR=null;try{cv.releasePointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}fill();pxRedraw();if(n)commit()};cv.parentNode.addEventListener('pointerup',up,true);cv.parentNode.addEventListener('pointercancel',up,true);
  addEventListener('keydown',e=>{if(WS<0||inField(e))return;const pl=document.getElementById('plx');if(!pl||pl.hidden||getComputedStyle(pl).display==='none')return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();$w('pxwdel').click()}else if(e.key==='Escape'){WS=-1;fill();pxRedraw()}},true);
  /* v169 : les fenêtres restent à leur place quand le contour change (plume, renfoncement…) : position mémorisée en coordonnées du plan ;
     si le mur qui la porte est toujours sur la même ligne, la fenêtre est replacée sur le morceau de mur qui la contient ; sinon elle suit son mur */
  const WC=new WeakMap();let SIG='',NP=0;
  const sync=()=>{try{const P=poly();if(!P)return;const sig=sigOf(P);if(sig===SIG)return;const di=dI(),cnt=P.length;
    wins().forEach(w=>{const c=WC.get(w);if(!c)return;let best=null;P.forEach((a,k)=>{if(k===di&&!w.o)return;const b=P[(k+1)%cnt],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)return;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],par=Math.abs(d[0]*c.d[0]+d[1]*c.d[1]);if(par<.999)return;
        const t=(c.c[0]-a[0])*d[0]+(c.c[1]-a[1])*d[1],off=Math.abs((c.c[0]-a[0])*d[1]-(c.c[1]-a[1])*d[0]);if(off>.02)return;const out=Math.max(0,-t,t-L);if(!best||out<best.out)best={k,t:t-L/2,out}});
      if(best&&best.out<.05){w.e=best.k;w.a=Math.round(best.t*1000)/1000}
      else if(cnt!==NP){let nb=null;P.forEach((a,k)=>{if(k===di&&!w.o)return;const b=P[(k+1)%cnt],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)return;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L];if(Math.abs(d[0]*c.d[0]+d[1]*c.d[1])<.95)return;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],t=(c.c[0]-m[0])*d[0]+(c.c[1]-m[1])*d[1],tc=Math.max(-L/2,Math.min(L/2,t)),dd=Math.hypot(c.c[0]-m[0]-d[0]*tc,c.c[1]-m[1]-d[1]*tc);if(!nb||dd<nb.dd)nb={k,t:tc,dd}});if(nb){w.e=nb.k;w.a=Math.round(nb.t*1000)/1000}}});
    SIG=sig;NP=cnt}catch(e){signale('fenêtres sync',e)}finally{memo()}};
  const memo=()=>{wins().forEach(w=>{const g=seg(w);if(g)WC.set(w,{c:[(g.p0[0]+g.p1[0])/2,(g.p0[1]+g.p1[1])/2],d:g.d})})};
  const memoriser=()=>{const P=poly();if(P){SIG=sigOf(P);NP=P.length}memo()};
  
  PLAN.fenetresSuivent=sync;
  memoriser();
  const choisirAucune=()=>{WS=-1;DR=null;fill()};
  window._winAPI={get WS(){return WS},get DR(){return DR},seg,wins,poly,memoriser,choisirAucune};
  APRES.etat.push(()=>{if(!$w('plx').hidden)fill()});fill()}}
