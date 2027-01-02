/* ===== 25. v169 : outil « Renfoncement » (alcôve) dans la barre d'outils du plan — clic sur un mur = renfoncement ; glisser = le déplacer ; largeur / profondeur / sens dans le panneau de droite ; fenêtres et œuvres ne bougent pas ===== */
{const cv=typeof pxc!=='undefined'?pxc:null;if(cv&&!document.getElementById('pxnich')){
  const OR='#e8590c',base=()=>(!S.solid&&S.rects&&S.rects[0]&&S.rects[0].base)?S.rects[0]:null,n2=fmN;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],ad=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k];
  let RD={w:2,d:.6,s:1};try{Object.assign(RD,JSON.parse(localStorage.getItem('g3dNich')||'{}'))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}
  let RS=-1,DR=null,HM=null;const isN=()=>PX.tool==='nich';
  const doorE=()=>S.door?(S.door.e|0):-1;
  /* calculs : gallery/layout/renfoncements.ts */
  const rec=k=>{const q=base();return q?MODULES.renfoncementEn(shapePoly(q),k):null},recOfEdge=j=>{const q=base();return q?MODULES.renfoncementDuCote(shapePoly(q),j):null};
  const nearE=(x,z)=>{const q=base();return q?MODULES.coteProche(shapePoly(q),x,z):null};
  /* tableaux, textes, emplacements : position mémorisée, replacés sur le morceau de mur qui les contient */
  const capH=()=>{try{return wallHolders().filter(h=>h&&h.wall>=0&&SALLE.geo.E[h.wall]).map(h=>{const E=SALLE.geo.E[h.wall];return {h,p:ad(E.m,E.d,+h.a||0),d:E.d}})}catch(_){return []}};
  const fixH=L=>{let ch=0;try{L.forEach(o=>{let best=null;SALLE.geo.E.forEach((E,i)=>{if(Math.abs(dot(E.d,o.d))<.999)return;const t=dot([o.p[0]-E.m[0],o.p[1]-E.m[1]],E.d),off=Math.abs((o.p[0]-E.m[0])*E.d[1]-(o.p[1]-E.m[1])*E.d[0]);if(off>.02||Math.abs(t)>E.len/2+.01)return;if(!best||Math.abs(t)<Math.abs(best.t))best={i,t}});
      if(best&&(o.h.wall!==best.i||Math.abs((+o.h.a||0)-best.t)>1e-3)){o.h.wall=best.i;o.h.a=rd3(best.t);ch=1}});if(ch)pxApply()}catch(e){signale('renfoncement œuvres',e)}};
  const done=()=>{try{pxFill()}catch(e){signale('fiche du plan',e)}pxDraw();fill()};
  const refus={court:'Ce mur est trop court pour un renfoncement.',serre:'Pas assez de place à cet endroit pour un renfoncement.'};
  function create(e,t){const q=base();if(!q)return -1;if(e.k===doorE()){pxMsg('Ce mur porte l’ouverture de la pièce : choisissez un autre mur.',true);return -1}
    const k=e.k,P=MODULES.creerRenfoncement(shapePoly(q),e,RD,t);if(refus[P]){pxMsg(refus[P],true);return -1}
    const H=capH();toPoly(q);baseRemap(j=>j>k?j+4:j,P.length);setPts(q,P);pxApply();fixH(H);return k+1}
  function update(k0,o,H,lite){const q=base(),R=rec(k0);if(!q||!R)return false;const v=MODULES.changerRenfoncement(shapePoly(q),R,o);
    if(!v){if(!lite)pxMsg('Pas assez de place à cet endroit : le renfoncement ne change pas.',true);return false}if(v.limite&&!lite)pxMsg('Profondeur ramenée à '+n2(v.limite)+' m : un autre mur est juste derrière.',true);
    H=H||capH();setPts(q,v.P);if(!lite){pxApply();fixH(H)}return true}
  function remove(k0){const q=base(),R=rec(k0);if(!q||!R)return;const H=capH(),{P,nouveau}=MODULES.oterRenfoncement(shapePoly(q),R);baseRemap(nouveau,P.length);setPts(q,P);RS=-1;pxApply();fixH(H)}
  /* dessin : renfoncement choisi en orange, aperçu en pointillés */
  PXC.dessin.push(()=>{try{if(!PX.lv.sh)return;const c=pxx,ps=PX.v.ps,R=RS>=0?rec(RS):null;if(RS>=0&&!R){RS=-1;fill()}
    const line=(pts,col,w,dash)=>{c.save();c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(sx(p[0]),sz(p[1])):c.moveTo(sx(p[0]),sz(p[1])));c.stroke();c.restore()};
    if(R){const P=shapePoly(base()),U=i=>((i%R.n)+R.n)%R.n,pts=[0,1,2,3].map(i=>P[U(R.k0+i)]);line(pts,OR,3);pts.forEach(p=>{c.fillStyle='#fff';c.strokeStyle=OR;c.lineWidth=1.5;c.fillRect(sx(p[0])-3.5,sz(p[1])-3.5,7,7);c.strokeRect(sx(p[0])-3.5,sz(p[1])-3.5,7,7)});
      const m=ad(ad(pts[1],R.d,R.W/2),R.nr,.35),t=n2(R.W)+' × '+n2(R.D)+' m';c.save();c.font='600 11px system-ui';const tw=c.measureText(t).width+10;c.fillStyle=OR;c.fillRect(sx(m[0])-tw/2,sz(m[1])-8,tw,16);c.fillStyle='#fff';c.textAlign='center';c.fillText(t,sx(m[0]),sz(m[1])+4);c.restore()}
    if(isN()&&HM&&!DR){const e=nearE(wx(HM[0]),wz(HM[1]));if(e&&e.dd*ps<40&&!recOfEdge(e.k)&&e.k!==doorE()){const v=MODULES.apercuRenfoncement(shapePoly(base()),e,RD,e.t);if(v)line(v.points,OR,2,[5,4])}}}catch(e){signale('renfoncement dessin',e)}});
  /* outil dans la barre, sous « L arrondi » */
  const lb=document.querySelector('#pxtools [data-tool=Lr]');if(lb){const tb=document.createElement('button');tb.dataset.tool='nich';tb.title='Renfoncement — cliquez sur un mur pour créer une alcôve ; glissez-la pour la déplacer ; largeur, profondeur et sens dans le panneau de droite (R)';
    tb.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M2 9h6.5v8h7V9H22" fill="none" stroke="#000" stroke-width="2.2" stroke-linejoin="miter"/><path d="M8.5 9h7" stroke="'+OR+'" stroke-width="1.4" stroke-dasharray="1.6 1.4"/></svg>';tb.onclick=()=>setTool('nich');lb.after(tb)}
  try{TOOLN.nich='Renfoncement';HINT.nich='cliquez sur un mur pour créer un renfoncement (alcôve) ; glissez un renfoncement pour le déplacer ; réglez largeur, profondeur et sens à droite ; Suppr pour le retirer';TK.r='nich'}catch(e){signale('raccourcis',e)}
  /* section du panneau de droite */
  const pn=document.createElement('div');pn.id='pxnich';pn.innerHTML='<div class="lbl"><b></b><span id="pxnt">Renfoncement</span></div><div class="lbl small" id="pxni"></div><div class="wg"><label class="r">Largeur (m)<input id="pxnw" type="text" inputmode="decimal"></label><label class="r">Profondeur (m)<input id="pxnd" type="text" inputmode="decimal"></label><label class="r" id="pxncr">Décalage sur le mur (m)<input id="pxnc" type="text" inputmode="decimal"></label><label class="r">Sens<select id="pxns"><option value="1">Vers l’extérieur (alcôve)</option><option value="-1">Vers l’intérieur (avancée)</option></select></label>'+
    '<div class="bt"><button type="button" id="pxnadd" title="Outil Renfoncement : cliquez ensuite sur un mur du plan">＋ Renfoncement</button><button type="button" class="dl" id="pxndel" title="Supprimer le renfoncement : le mur redevient droit (Suppr)" hidden>Supprimer</button></div></div>';
  const ref=document.getElementById('pxwin')||document.getElementById('pxdoor');if(ref)ref.after(pn);else (document.getElementById('pxside')||cv.parentNode).appendChild(pn);
  const $n=$;
  function fill(){const ok=!!base(),R=RS>=0?rec(RS):null;pn.classList.toggle('off',!ok);$n('pxndel').hidden=!R;$n('pxncr').hidden=!R;$n('pxnadd').classList.toggle('on',isN());
    $n('pxnt').textContent=R?'Renfoncement choisi':'Renfoncement';$n('pxni').textContent=!ok?'Disponible sur une pièce de forme de base.':R?'Glissez-le dans le plan pour le déplacer le long du mur. Les fenêtres et les tableaux restent en place.':'Réglages du prochain renfoncement. Outil Renfoncement (R), puis clic sur un mur. Cliquez un renfoncement existant pour le modifier.';
    const v=R?{w:R.W,d:R.D,c:(R.t0+R.t3)/2-R.L/2}:RD;[['pxnw',v.w],['pxnd',v.d],['pxnc',v.c||0]].forEach(([id,x])=>{if(document.activeElement!==$n(id))$n(id).value=n2(+x)});if(document.activeElement!==$n('pxns'))$n('pxns').value=String(R?sideOf(R):RD.s)}
  const sideOf=R=>dot(MODULES.versDehors(shapePoly(base()),R.A,R.d,R.t0),R.nr)>0?1:-1;
  const save=()=>{try{localStorage.setItem('g3dNich',JSON.stringify(RD))}catch(_){/* normal : stockage refusé ou illisible : réglage par défaut */}};
  const act=pxAct;
  [['pxnw','w',.3,30],['pxnd','d',.1,6]].forEach(([id,k,lo,hi])=>$n(id).addEventListener('change',()=>{const v=num($n(id).value);if(!isFinite(v))return fill();const R=RS>=0?rec(RS):null;if(R){update(RS,{[k]:v})}else{RD[k]=Math.max(lo,Math.min(hi,v));save()}done()}));
  $n('pxnc').addEventListener('change',()=>{const v=num($n('pxnc').value),R=RS>=0?rec(RS):null;if(!R||!isFinite(v))return fill();update(RS,{c:R.L/2+v});done()});
  $n('pxns').addEventListener('change',()=>{const s=+$n('pxns').value,R=RS>=0?rec(RS):null;if(R){if(sideOf(R)!==s)update(RS,{flip:1})}else{RD.s=s;save()}done()});
  $n('pxnadd').onclick=()=>setTool(isN()?'sel':'nich');$n('pxndel').onclick=()=>{if(RS<0)return;act('Supprimer le renfoncement');remove(RS);done();setTimeout(()=>dispatchEvent(new Event('pointerup')),0)};
  PXC.outil.push(()=>{fill()});
  /* souris */
  const XY=pxPt;
  const along=(R,x,z)=>dot([x-R.A[0],z-R.A[1]],R.d);
  cv.parentNode.addEventListener('pointerdown',e=>{if(e.target!==cv||e.button>0||PX.space||!isN())return;e.stopPropagation();e.preventDefault();if(!base()){pxMsg('Le renfoncement se fait sur une pièce de forme de base.',true);return}if(PX.lk.sh){pxMsg('Calque « Formes du plan » verrouillé : ouvrez son cadenas (Calques) pour créer ou déplacer un renfoncement.',true);try{PX._orT=Date.now()}catch(e){signale('plan 2D',e)}return}
    const [X,Y]=XY(e),x=wx(X),z=wz(Y),ne=nearE(x,z);if(!ne||ne.dd*PX.v.ps>40){RS=-1;done();return}
    let R=recOfEdge(ne.k);if(!R){const k0=create(ne,ne.t);if(k0<0){done();return}act('Renfoncement');R=rec(k0);if(!R){RS=-1;done();return}}else act('Déplacer le renfoncement');
    RS=R.k0;DR={k0:R.k0,s:along(R,x,z),c0:(R.t0+R.t3)/2,d:R.D,H:capH(),n:0};try{cv.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}done()},true);
  cv.parentNode.addEventListener('pointermove',e=>{if(e.target!==cv&&!DR)return;const [X,Y]=XY(e);HM=[X,Y];if(DR){e.stopPropagation();const R=rec(DR.k0);if(!R)return;const t=along(R,wx(X),wz(Y)),c=DR.c0+(PX.mag===false?t-DR.s:Math.round((t-DR.s)*20)/20);if(Math.abs(c-(R.t0+R.t3)/2)>1e-3){update(DR.k0,{c,d:DR.d},DR.H,1);DR.n++;pxRedraw();fill()}return}if(isN())pxRedraw()},true);
  cv.addEventListener('pointerleave',()=>{HM=null;if(isN())pxDraw()});
  const up=e=>{if(!DR)return;const D=DR;DR=null;if(D.n){pxApply();fixH(D.H)}try{cv.releasePointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}done()};cv.parentNode.addEventListener('pointerup',up,true);cv.parentNode.addEventListener('pointercancel',up,true);
  addEventListener('keydown',e=>{if(RS<0||!isN()||inField(e))return;const pl=document.getElementById('plx');if(!pl||pl.hidden)return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();$n('pxndel').click()}else if(e.key==='Escape'){RS=-1;done()}},true);
  APRES.etat.push(()=>{if(!$n('plx').hidden)fill()});fill()}}
