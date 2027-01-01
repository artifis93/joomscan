/* ---- Panneaux ---- */
const IC={target:'<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',eye:'<svg viewBox="0 0 24 24" width="17" height="17"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>',eyeX:'<svg viewBox="0 0 24 24" width="17" height="17"><path d="M3 10c2.4 4 5.4 5.6 9 5.6s6.6-1.6 9-5.6M6 14.4l-2 2.4M10 16.2l-.8 3M14 16.2l.8 3M18 14.4l2 2.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',lockO:'<svg viewBox="0 0 24 24" width="15" height="15"><rect x="5" y="11" width="14" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 7.5-1.8" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  lock:'<svg viewBox="0 0 24 24" width="13" height="13"><rect x="5" y="11" width="14" height="9" rx="1.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  open:'<svg viewBox="0 0 24 24" width="12" height="12"><path d="M8 5l8 7-8 7z" fill="currentColor"/></svg>'};
const thumb=q=>{const p=shapePoly(q),b=bboxOf(p),k=18/Math.max(b.x1-b.x0,b.z1-b.z0,.01);return '<svg viewBox="0 0 22 22" width="22" height="22"><path d="'+p.map(([x,z],i)=>(i?'L':'M')+(2+(x-b.x0)*k).toFixed(1)+' '+(20-(z-b.z0)*k).toFixed(1)).join('')+'Z" fill="'+(q.fill||'#fff')+'" stroke="#222" stroke-width="1.2"/></svg>'};
function pxLayers(){const row=(id,name,o={})=>'<div class="lr'+(PX.la===id?' on':'')+(o.sub?' sub':'')+'" data-l="'+id+'">'+(o.ey===undefined?'<i class="ey off"></i>':'<button class="ey'+(o.ey?'':' off')+'" data-ey="'+id+'" title="'+(o.ey?'Masquer':'Afficher')+'">'+(o.ey?IC.eye:IC.eyeX)+'</button>')+
    (o.lk===undefined?'<i class="ey off"></i>':'<button class="lkb'+(o.lk?' on':'')+'" data-lk="'+id+'" title="'+(o.lk?'Déverrouiller':'Verrouiller')+'">'+(o.lk?IC.lock:IC.lockO)+'</button>')+
    (o.tw?'<button class="tw'+(PX.open?' on':'')+'" data-tw="1">'+IC.open+'</button>':'<span class="tw0"></span>')+(o.th||'<span class="th"></span>')+'<b>'+name+'</b></div>';
  const L=S.layer,sh=[...S.rects].reverse().map(q=>'<div class="lr sub'+(PX.ms.includes(q)?' on':'')+'" data-s="'+S.rects.indexOf(q)+'"><i class="ey off"></i><i class="ey off"></i><span class="tw0"></span><span class="th">'+thumb(q)+'</span><b>'+shName(q)+'</b></div>').join('');
  $('pxlist').innerHTML=row('gd','Repères',{ey:PX.lv.gd,lk:PX.lk.gd})+row('sl','Emplacements des tableaux',{ey:PX.lv.sl})+row('mb','Mobilier ('+(EXPO.meubles.length+EXPO.cubes.length)+')',{ey:PX.lv.mb,lk:PX.lk.mb})+
    row('sh','Formes du plan ('+S.rects.length+')',{ey:PX.lv.sh,lk:PX.lk.sh,tw:1})+(PX.open?sh||'<div class="lr sub emp">Aucune forme : utilisez les outils à gauche</div>':'')+
    row('im',L&&L.src?'Image de fond':'Image de fond (aucune)',{ey:L&&L.src?L.vis!==false:undefined,lk:L&&L.src?PX.lk.im:undefined})+
    row('or',S.orig?'Plan 3D d’origine':'Plan 3D d’origine (aucun)',{ey:S.orig?PX.lv.or:undefined,lk:S.orig?PX.lk.or:undefined});
  $('pxlcnt').textContent='6 calques'}
function lyFill(){const L=S.layer,on=!!(L&&L.src);['lyo','lyw','lyx','lyz','lyr','lymv','lyc','lyd'].forEach(i=>$(i).disabled=!on);$('pxly').classList.toggle('off',!on);
  if(on){$('lyo').value=Math.round((L.op==null?.45:L.op)*100);$('lyw').value=rd2(L.w);$('lyx').value=rd2(L.x);$('lyz').value=rd2(L.z);$('lyr').value=rd2(L.rot||0)}else $('lymv').checked=false}
const polyArea=P=>Math.abs(aireP(P));
const PRIM=['#e03131','#f76707','#fcc419','#2f9e44','#1971c2','#7048e8','#e64980','#212529','#868e96','#d6d6d6','#ffffff'];
const hexOk=v=>{v=String(v||'').trim();const m=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);if(!m)return null;let h=m[1];if(h.length===3)h=h.split('').map(c=>c+c).join('');return '#'+h.toLowerCase()};
const toRGB=h=>{const v=parseInt(h.slice(1),16);return [v>>16&255,v>>8&255,v&255]},fromRGB=(r,g,b)=>'#'+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(+x||0))).toString(16).padStart(2,'0')).join('');
function pxSetColor(c){const L=PX.ms;if(!L.length){pxMsg('Sélectionnez d’abord une ou plusieurs formes.',true);return}L.forEach(q=>{if(c)q.fill=c;else{delete q.fill;if(q.c3){q.c3=false}}});if(L.some(q=>q.c3))pxApply();pxFill();pxDraw()}
function colFill(){const q=PX.sel,c=q&&q.fill||'';const on=PX.ms.length>0,h=hexOk(c)||'#d6d6d6',rgb=toRGB(h);
  $('pxhex').value=c?h:'';$('pxhex').disabled=!on;$('pxcol').value=h;$('pxcol').disabled=!on;['pxcr','pxcg2','pxcb'].forEach((id,i)=>{$(id).value=c?rgb[i]:'';$(id).disabled=!on});
  $('pxc3').checked=!!(q&&q.c3);$('pxc3').disabled=!on||!c;document.querySelectorAll('#pxsw i').forEach(i=>i.classList.toggle('on',(i.dataset.c||'')===c&&!!c))}
let ordSig='';const refaireOrdre=()=>{ordSig=''};
function ordFill(force){const L=$('pxord');if(!L)return;const sl=slotsNow(),hung=EXPO.tableaux.filter(k=>k.wall>=0),sig=hung.map(k=>k.id+':'+k.wall+':'+k.a).join('|')+'#'+PX.ss.map(s=>s.wall+':'+s.a).join('|');if(!force&&sig===ordSig)return;ordSig=sig;
  L.innerHTML=hung.map((k,i)=>{const q=sl.find(z=>slotMatch(z,k)),on=q&&PX.ss.some(s=>skm(s,q));return '<div class="or'+(on?' on':'')+'" draggable="true" data-id="'+esc(k.id)+'"><span class="rk">'+(i+1)+'</span><img src="'+esc(k.img)+'" alt=""><div class="ot"><b>'+esc(k.title||'Sans titre')+'</b><small>'+esc(k.h)+' × '+esc(k.w)+' cm · '+(q?'repère n° '+q.n:'hors repère')+'</small></div><button data-d="up" title="Monter dans la liste"'+(i?'':' disabled')+'>▲</button><button data-d="dn" title="Descendre dans la liste"'+(i<hung.length-1?'':' disabled')+'>▼</button><button data-d="go" class="gob" title="Repérer sur le plan">'+IC.target+'</button></div>'}).join('')||'<div class="lbl small">Aucune œuvre accrochée.</div>';
  $('pxordc').textContent=hung.length+' œuvre'+(hung.length>1?'s':'')+' · ordre = liste des visiteurs et visite guidée'}
function ordMove(id,toId,before){S.ordAuto=false;const a=EXPO.tableaux.findIndex(k=>k.id===id);if(a<0)return;const k=EXPO.tableaux.splice(a,1)[0];let b=toId?EXPO.tableaux.findIndex(z=>z.id===toId):EXPO.tableaux.length;if(b<0)b=EXPO.tableaux.length;EXPO.tableaux.splice(before===false?b+1:b,0,k);ordAfter()}
function ordAfter(){ordSig='';try{fillCat()}catch(_){signale('plan 2D',_)}try{if(!$('vl').hidden)fillVL()}catch(_){signale('plan 2D',_)}ordFill(true)}
/* la galerie a changé le plan, ou un objet qu'il montre */
APRES.plan.push(()=>{if(!$('plx').hidden){pxFill();pxDraw()}});
function pxFill(){pxFiche();pxEtapes('fiche');etatModifie()}
function pxFiche(){lyFill();colFill();doorFill();slFill();ordFill();const r=PX.sel,one=PX.ms.length===1&&r;
  [['pxx','x'],['pxz','z'],['pxw','w'],['pxd','d']].forEach(([id,k])=>{const el=$(id);el.disabled=!one;el.value=one?rd2(r[k]||0):''});
  const tt=$('pxt');tt.disabled=!(one&&/^(L|T|Lr)$/.test(r.t));tt.value=one&&!tt.disabled?rd2(r.th||.3):'';$('pxtw').classList.toggle('off',tt.disabled);
  ['pxdel','pxdup','pxrotr','pxrotl','pxfh','pxfv'].forEach(i=>$(i).disabled=!PX.ms.length);
  const pf=PX.ms.length>=2;document.querySelectorAll('#ptpf [data-pf]').forEach(b=>b.disabled=!pf);
  document.querySelectorAll('#ptal [data-al]').forEach(b=>b.disabled=!PX.ms.length);
  let s='Aucune sélection',m='';if(PX.ms.length===1){s=shName(r);const P=shapePoly(r);m=fmN(r.w)+' × '+fmN(r.d)+' m · '+fmN(polyArea(P))+' m² · '+P.length+' points'}
  else if(PX.ms.length>1){s=PX.ms.length+' formes (groupe)';m=fmN(PX.ms.reduce((t,q)=>t+polyArea(shapePoly(q)),0))+' m² au total'}
  $('pxsel').textContent=s;$('pxinfo').textContent=m;
  document.querySelectorAll('#pxtools [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===PX.tool));
  ['grid','mag','rul'].forEach(k=>$('tg_'+k).setAttribute('aria-pressed',PX[k]));
  $('pxzm').value='';pxLayers();pxStatus()}
function doorFill(){const b=S.rects&&S.rects[0],has=!!(b&&b.base),g=has?doorSeg(b):null;$('pxdoor').classList.toggle('off',!has);
  ['pxdw','pxda','pxdc','pxdx'].forEach(i=>$(i).disabled=!has);$('pxdw').value=has&&g&&!g.closed?rd2(g.W):'';$('pxda').value=has&&g&&!g.closed?rd2(g.ag):'';
  $('pxdi').textContent=!has?'Pas de forme de base : l’ouverture n’est pas disponible pour cette pièce.':g&&g.closed?'Ouverture fermée.':'Mur n° '+((g?g.di:0)+1)+' · largeur '+fmN(g.W)+' m · décalage '+fmN(g.ag)+' m du centre';$('pxdx').textContent=g&&g.closed?'Rouvrir':'Fermer'}
function slFill(){const all=slotsNow(),occ=all.filter(s=>slotMatches(s).w.length).length;$('pxsli').textContent=all.length+' emplacement'+(all.length>1?'s':'')+' · '+occ+' occupé'+(occ>1?'s':'')+' · espacement auto '+fmN(slotG())+' m'+(S.crosses?' · mode manuel':' · mode automatique');
  $('pxsg').value=rd2(slotG());const one=PX.ss.length===1?all.find(z=>skm(PX.ss[0],z)):null;
  ['pxsa','pxsy'].forEach(i=>{$(i).disabled=!one;$(i).value=''});if(one){$('pxsa').value=rd2(one.a);$('pxsy').value=rd2(one.y)}
  $('pxsn').textContent=PX.ss.length===0?'Aucun emplacement sélectionné':PX.ss.length===1&&one?'Emplacement n° '+one.n+' · mur '+(one.wall+1):PX.ss.length+' emplacements sélectionnés';
  ['pxsst','pxsdel','pxssp','pxsev'].forEach(i=>$(i).disabled=!PX.ss.length);$('pxsap').disabled=false}
const HINT={door:'Ouverture : cliquez sur un mur pour ajouter une ouverture ; glissez une ouverture pour la déplacer, ses poignées vertes pour la largeur ; Suppr retire une ouverture ajoutée',slot:'Emplacements : cliquez sur un mur pour ajouter un emplacement, glissez un emplacement pour le déplacer (Maj : sélection multiple, Suppr : supprimer)',start:'Carré de début : cliquez l’emplacement qui doit porter le n° 1',zoomout:'Zoom arrière : cliquez pour dézoomer',sel:'Flèche noire : cliquez une forme, un emplacement de tableau ou un meuble, glissez pour le déplacer ou pour en sélectionner plusieurs, poignées pour étirer · meuble : rond bleu pour le tourner (Maj : par 15°) · Maj : ajouter · flèches : déplacer',
  dsel:'Flèche blanche : déplacez un point ou un côté d’une forme (elle devient une forme libre)',pen:'Plume : cliquez sur un côté pour ajouter un point, sur un point pour le supprimer',
  hand:'Main : glissez pour déplacer la vue (ou barre d’espace)',zoom:'Zoom : cliquez (Alt = dézoom) ou glissez un cadre',
  shape:'Glissez pour dessiner (Maj : proportions égales) · un simple clic crée une forme standard · V pour revenir à la sélection'};
const TOOLN={door:'Ouverture',slot:'Emplacements',start:'Carré de début',zoomout:'Zoom arrière',sel:'Sélection',dsel:'Sélection directe',pen:'Plume',hand:'Main',zoom:'Zoom',rect:'Rectangle',wall:'Mur droit',circle:'Rond / ellipse',L:'Angle L',T:'Té',Lr:'L arrondi'};
let pxMsgT=0;function pxMsg(t,bad){const e=$('pxht');e.textContent=t;e.classList.toggle('bad',!!bad);clearTimeout(pxMsgT);pxMsgT=setTimeout(()=>pxStatus(),bad?7000:3500)}
function pxStatus(){const e=Date.now()-(PX._orT||0)<5000?document.createElement('i'):$('pxht');e.classList.remove('bad');e.textContent=TOOLN[PX.tool]+' — '+(HINT[PX.tool]||HINT.shape);$('pxco').textContent=PX.mi?'X '+fmN(PX.mx)+' m   Z '+fmN(PX.mz)+' m':'';$('pxzt').textContent=Math.round(PX.v.ps/40*100)+' %'}
const pxCursor=c=>{pxc.style.cursor=c||(PX.space||PX.tool==='hand'?'grab':PX.tool==='zoom'?'zoom-in':PX.tool==='zoomout'?'zoom-out':PX.tool==='sel'||PX.tool==='dsel'?'default':PX.tool==='slot'||PX.tool==='start'?'pointer':'crosshair')};
function setTool(t){PX.tool=t;PX.hv=null;pxCursor();pxFill();pxDraw();pxEtapes('outil')}
/* v81 : outil « + Ajouter un tableau » : clic sur un mur = nouveau tableau à cet endroit (décalé si un voisin est trop proche) */
/* v84 : le menu visiteur (☰, plein écran, aide…) n'apparaît pas dans le plan 2D */
$('plb').addEventListener('click',()=>{$('vm').hidden=true});
/* v82 : choisir la flèche noire ou blanche efface le repérage (flèche rouge + contour) */
document.querySelectorAll('#pxtools [data-tool=sel],#pxtools [data-tool=dsel]').forEach(b=>b.addEventListener('click',()=>{if(!PX.ss.length)return;PX.ss=[];pxFill();pxDraw()}));
TOOLN.addw='Ajouter un tableau';HINT.addw='cliquez sur un mur à l’endroit où accrocher le tableau, puis choisissez une ou plusieurs images';
['pointerdown','mousedown'].forEach(t=>window.addEventListener(t,e=>{if(e.target!==pxc||PX.tool!=='addw'||$('plx').hidden)return;e.stopPropagation();e.preventDefault();if(t!=='pointerdown')return;
  const r=pxc.getBoundingClientRect(),wa=wallAt(e.clientX-r.left,e.clientY-r.top,30);if(!wa||!SALLE.geo.E[wa.wall]){pxMsg('Cliquez sur un mur pour y ajouter un tableau.',true);return}
  const E=SALLE.geo.E[wa.wall],lim=Math.max(0,E.len/2-.5);EDITION.changer({emplacement:{wall:wa.wall,a:rd2(Math.max(-lim,Math.min(lim,wa.a))),y:1.5}});$('f').click()},true));
/* v119 : Plume : cliquer dans le vide trace une nouvelle forme avec des segments droits (Maj = angles de 45°) ; on la ferme sur le premier point, par double-clic ou Entrée ; Échap annule */
{const PD={P:null,m:null};/* v120 : bloc isolé (PD existe déjà pour les boutons de déplacement) */
const pdPt=(X,Y,sh)=>{let x=snapV(wx(X),'x'),z=snapV(wz(Y),'z');const P=PD.P;if(sh&&P&&P.length){const a=P[P.length-1],dx=wx(X)-a[0],dz=wz(Y)-a[1],L=Math.hypot(dx,dz),an=Math.round(Math.atan2(dz,dx)/(Math.PI/4))*(Math.PI/4);x=rd2(a[0]+Math.cos(an)*L);z=rd2(a[1]+Math.sin(an)*L)}return [x,z]};
function pdFinish(){const P=PD.P;PD.P=null;PD.m=null;if(!P||P.length<3){if(P)pxMsg('Il faut au moins 3 points pour faire une forme.',true);pxDraw();return}
  let Q=P.filter((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])>.01);if(Q.length>3&&Math.hypot(Q[0][0]-Q[Q.length-1][0],Q[0][1]-Q[Q.length-1][1])<.01)Q.pop();
  if(Q.length<3||Math.abs(aireP(Q))<.01){pxMsg('Forme trop petite : elle n’a pas été créée.',true);pxDraw();return}
  Q=enPilier(Q);S.rects=S.rects||[];const q=newPoly(Q);S.rects.push(q);PX.sel=q;PX.ms=[q];pxApply();pxFill();pxDraw();pxMsg('Forme créée ('+Q.length+' côtés, '+fmN(polyArea(Q))+' m²).')}
['pointerdown','mousedown'].forEach(t=>window.addEventListener(t,e=>{if(e.target!==pxc||PX.tool!=='pen'||$('plx').hidden||e.button>0||PX.space)return;
  const r=pxc.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;
  if(!PD.P){if(X<RUL||Y<RUL)return;if(vtxHit(X,Y)||edgeHit(X,Y,6))return;const h=pxHit(X,Y);if(h&&!h.base)return}
  e.stopPropagation();e.preventDefault();if(t!=='pointerdown')return;
  if(!PD.P){PD.P=[pdPt(X,Y,false)];PD.m=PD.P[0].slice();PX.ms=[];PX.sel=null;pxFill();pxDraw();pxMsg('Cliquez pour ajouter des points · cliquez le premier point (ou double-clic, Entrée) pour fermer · Maj : angles de 45° · Échap : annuler');return}
  const P=PD.P,f=P[0],l=P[P.length-1];
  if(P.length>=3&&Math.hypot(sx(f[0])-X,sz(f[1])-Y)<10){pdFinish();return}
  if(P.length>=3&&Math.hypot(sx(l[0])-X,sz(l[1])-Y)<6){pdFinish();return}
  const p=pdPt(X,Y,e.shiftKey);if(Math.hypot(p[0]-l[0],p[1]-l[1])<.01)return;P.push(p);pxDraw()},true));
pxc.addEventListener('pointermove',e=>{if(!PD.P)return;const r=pxc.getBoundingClientRect();PD.m=pdPt(e.clientX-r.left,e.clientY-r.top,e.shiftKey);pxRedraw()});
window.addEventListener('keydown',e=>{if(!PD.P||$('plx').hidden)return;if(e.key==='Escape'){PD.P=null;PD.m=null;pxDraw();pxMsg('Tracé annulé.')}else if(e.key==='Enter'){e.preventDefault();pdFinish()}},true);
{PXC.dessin.push(()=>{if(!PD.P)return;if(PX.tool!=='pen'||$('plx').hidden){PD.P=null;PD.m=null;return}const c=pxx,P=PD.P,m=PD.m,f=P[0];c.save();c.lineJoin='round';c.lineCap='round';
  if(P.length>=2){c.beginPath();P.forEach(([x,z],i)=>i?c.lineTo(sx(x),sz(z)):c.moveTo(sx(x),sz(z)));c.strokeStyle='#2f4fd8';c.lineWidth=2.2;c.stroke()}
  const cl=m&&P.length>=3&&Math.hypot(sx(f[0])-sx(m[0]),sz(f[1])-sz(m[1]))<10;
  if(m){const l=P[P.length-1];c.setLineDash([6,4]);c.beginPath();c.moveTo(sx(l[0]),sz(l[1]));c.lineTo(sx(cl?f[0]:m[0]),sz(cl?f[1]:m[1]));c.strokeStyle='#2f4fd8';c.lineWidth=1.6;c.stroke();c.setLineDash([]);
    const L=Math.hypot(m[0]-l[0],m[1]-l[1]);if(L>.05&&!cl){const X=(sx(l[0])+sx(m[0]))/2,Y=(sz(l[1])+sz(m[1]))/2-10;c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff';c.strokeText(fmN(L)+' m',X,Y);c.fillStyle='#2f4fd8';c.fillText(fmN(L)+' m',X,Y)}}
  P.forEach(([x,z],i)=>{c.strokeStyle='#2f4fd8';c.lineWidth=1.5;if(i===0){c.fillStyle=cl?'#2f4fd8':'#fff';c.beginPath();c.arc(sx(x),sz(z),cl?7:5,0,7);c.fill();c.stroke()}else{c.fillStyle='#fff';c.fillRect(sx(x)-3.5,sz(z)-3.5,7,7);c.strokeRect(sx(x)-3.5,sz(z)-3.5,7,7)}});c.restore()});}
HINT.pen='Plume : cliquez dans le vide pour tracer une nouvelle forme point par point (Maj : angles de 45°), refermez sur le premier point, par double-clic ou Entrée · sur un côté : ajouter un point · sur un point : le supprimer';}
/* v124 : outil « Mise à l'échelle » : cliquer une forme puis glisser l'agrandit / la réduit depuis son centre (Maj : proportions gardées, Alt : depuis le coin opposé) */
{TOOLN.scale='Mise à l’échelle';HINT.scale='cliquez une forme puis glissez pour l’agrandir ou la réduire depuis son centre · Maj : garder les proportions · Alt : depuis le coin opposé · les champs L / P du panneau donnent une taille exacte';
  setTimeout(()=>{try{if(typeof TK==='object'&&TK&&!TK.s)TK.s='scale'}catch(e){signale('raccourcis',e)}},0);
  const SC={on:0};
  const selBB=()=>{const pts=PX.ms.flatMap(q=>shapePoly(q));return pts.length?bboxOf(pts):null};
  ['pointerdown','mousedown'].forEach(t=>window.addEventListener(t,e=>{if(e.target!==pxc||PX.tool!=='scale'||$('plx').hidden||e.button>0||PX.space)return;e.stopPropagation();e.preventDefault();if(t!=='pointerdown')return;
    const r=pxc.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top,hq=pxHit(X,Y);if(hq&&!PX.ms.includes(hq)){PX.ms=[hq];PX.sel=hq;pxFill()}
    if(!PX.ms.length){pxMsg('Cliquez sur une forme pour la redimensionner.',true);return}if(orLk(PX.ms)){orMsg();return}const b=selBB();if(!b)return;const gx=wx(X),gz=wz(Y);
    const ax=e.altKey?(gx>(b.x0+b.x1)/2?b.x0:b.x1):(b.x0+b.x1)/2,az=e.altKey?(gz>(b.z0+b.z1)/2?b.z0:b.z1):(b.z0+b.z1)/2;
    Object.assign(SC,{on:1,mv:0,ax,az,p0:[gx,gz],b,sx:1,sz:1,L:PX.ms.map(q=>({q,x:q.x,z:q.z,w:q.w,d:q.d}))});try{pxc.setPointerCapture(e.pointerId)}catch(_){/* normal : pointeur déjà relâché */}pxDraw()},true));
  window.addEventListener('pointermove',e=>{if(!SC.on)return;const r=pxc.getBoundingClientRect(),gx=wx(e.clientX-r.left),gz=wz(e.clientY-r.top),dx0=SC.p0[0]-SC.ax,dz0=SC.p0[1]-SC.az;
    let sx=Math.abs(dx0)<.05?1:(gx-SC.ax)/dx0,sz=Math.abs(dz0)<.05?1:(gz-SC.az)/dz0;
    if(e.shiftKey){const d0=Math.hypot(dx0,dz0);sx=sz=d0<.05?1:Math.hypot(gx-SC.ax,gz-SC.az)/d0}
    sx=Math.max(.02,sx);sz=Math.max(.02,sz);const W0=SC.b.x1-SC.b.x0,D0=SC.b.z1-SC.b.z0;
    if(PX.mag){if(W0>.01)sx=Math.max(.05,Math.round(W0*sx/.05)*.05)/W0;if(D0>.01)sz=e.shiftKey?sx:Math.max(.05,Math.round(D0*sz/.05)*.05)/D0}
    if(!SC.mv){if(Math.abs(sx-1)<1e-3&&Math.abs(sz-1)<1e-3)return;SC.mv=1}SC.sx=sx;SC.sz=sz;
    SC.L.forEach(o=>{const q=o.q,odd=(q.r|0)%2;q.x=rd2(SC.ax+(o.x-SC.ax)*sx);q.z=rd2(SC.az+(o.z-SC.az)*sz);if(odd){q.d=Math.max(.05,rd2(o.d*sx));q.w=Math.max(.05,rd2(o.w*sz))}else{q.w=Math.max(.05,rd2(o.w*sx));q.d=Math.max(.05,rd2(o.d*sz))}});
    e.stopPropagation();pxRedraw()},true);
  const end=()=>{if(!SC.on)return;SC.on=0;if(SC.mv){pxApply();pxFill();const b=selBB();pxDraw();if(b)pxMsg('Nouvelle taille : '+fmN(b.x1-b.x0)+' × '+fmN(b.z1-b.z0)+' m ('+Math.round(SC.sx*100)+' % × '+Math.round(SC.sz*100)+' %)')}else pxDraw()};
  window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
  PXC.dessin.push(()=>{if(PX.tool!=='scale'||$('plx').hidden||!PX.ms.length)return;const b=selBB();if(!b)return;const c=pxx,X0=sx(b.x0),X1=sx(b.x1),Y0=sz(b.z1),Y1=sz(b.z0);c.save();
    c.setLineDash([5,4]);c.strokeStyle='#2f4fd8';c.lineWidth=1.3;c.strokeRect(X0,Y0,X1-X0,Y1-Y0);c.setLineDash([]);
    [[X0,Y0],[X1,Y0],[X0,Y1],[X1,Y1]].forEach(([x,y])=>{c.fillStyle='#fff';c.strokeStyle='#2f4fd8';c.lineWidth=1.5;c.fillRect(x-4.5,y-4.5,9,9);c.strokeRect(x-4.5,y-4.5,9,9)});
    if(SC.on){const ax=sx(SC.ax),ay=sz(SC.az);c.strokeStyle='#2f4fd8';c.lineWidth=1.5;c.beginPath();c.moveTo(ax-6,ay);c.lineTo(ax+6,ay);c.moveTo(ax,ay-6);c.lineTo(ax,ay+6);c.stroke()}
    const lb=fmN(b.x1-b.x0)+' × '+fmN(b.z1-b.z0)+' m'+(SC.on&&SC.mv?'  ('+Math.round(SC.sx*100)+' % × '+Math.round(SC.sz*100)+' %)':'');c.font='bold 11.5px system-ui';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='#fff';c.strokeText(lb,(X0+X1)/2,Y0-10);c.fillStyle='#2f4fd8';c.fillText(lb,(X0+X1)/2,Y0-10);c.restore()});}
