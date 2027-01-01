/* ---- Souris ---- */
let doorBegin0=null;
function doorFromPoint2(X,Y){const b=S.rects[0],P=shapePoly(b),n=P.length,gx=wx(X),gz=wz(Y);let best=null;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],s=segDist(gx,gz,a,c);if(!best||s.d<best.d)best={i,t:s.t,d:s.d,len:Math.hypot(c[0]-a[0],c[1]-a[1])}}if(!best||best.d*PX.v.ps>60)return false;S.door.e=best.i;S.door.a=rd2((best.t-.5)*best.len);doorClamp();return true}
function doorClamp(){const b=S.rects[0],g=doorSeg(b);if(!g||g.closed)return;S.door.a=rd2(Math.max(-(g.lim-.03),Math.min(g.lim-.03,S.door.a)))}
function doorFromPoint(X,Y){const b=S.rects[0],P=shapePoly(b),n=P.length,gx=wx(X),gz=wz(Y);let best=null;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],s=segDist(gx,gz,a,c);if(!best||s.d<best.d)best={i,t:s.t,d:s.d,len:Math.hypot(c[0]-a[0],c[1]-a[1])}}
  if(!best||best.d*PX.v.ps>30)return false;doorBegin0=doorBegin();S.door=S.door||{e:0,a:0,w:3.5,c:'#d2d5da'};if((S.door.w||3.5)<=.5)S.door.w=3.5;S.door.e=best.i;S.door.a=rd2((best.t-.5)*best.len);doorClamp();return true}
function pxMarquee(add,zoomIt){const s=PX.st,X0=Math.min(s.X0,s.X1),X1=Math.max(s.X0,s.X1),Y0=Math.min(s.Y0,s.Y1),Y1=Math.max(s.Y0,s.Y1);
  if(zoomIt){if(X1-X0<6||Y1-Y0<6){zoomAt(1.6,s.X0,s.Y0);return}const w=(X1-X0)/PX.v.ps,h=(Y1-Y0)/PX.v.ps,cx=wx((X0+X1)/2),cz=wz((Y0+Y1)/2);PX.v.ps=Math.max(3,Math.min(400,Math.min(W_()/w,H_()/h)));PX.v.x=cx;PX.v.z=cz;return}
  const a=wx(X0),b=wx(X1),c=wz(Y1),d=wz(Y0),hit=(S.rects||[]).filter(q=>{if(!(q.x<=b&&q.x+q.w>=a&&q.z<=d&&q.z+q.d>=c))return false;if(!q.base)return true;const P=shapePoly(q);return P.some((p,i)=>{const o=P[(i+1)%P.length];for(let k=0;k<=20;k++){const x=p[0]+(o[0]-p[0])*k/20,z=p[1]+(o[1]-p[1])*k/20;if(x>=a&&x<=b&&z>=c&&z<=d)return true}return false})});
  PX.ms=add?[...new Set([...PX.ms,...hit])]:hit;PX.sel=PX.ms[PX.ms.length-1]||null;pxEtapes('cadre',add,(x,z)=>x>=a&&x<=b&&z>=c&&z<=d)}
pxc.onpointerdown=e=>{pxc.setPointerCapture(e.pointerId);const X=e.offsetX,Y=e.offsetY;PX.dirty=0;
  if(e.button===1||e.button===2||PX.tool==='hand'||PX.space){PX.mode='pan';PX.st={X,Y,vx:PX.v.x,vz:PX.v.z};pxc.style.cursor='grabbing';return}
  if(e.button!==0)return;
  if(PX.rul&&(X<RUL||Y<RUL)){if(X<RUL&&Y<RUL)return;if(!PX.lv.gd||PX.lk.gd){pxMsg('Le calque Repères est masqué ou verrouillé.',true);return}S.guides=S.guides||[];const g=Y<RUL?{o:'h',v:wz(Y)}:{o:'v',v:wx(X)};S.guides.push(g);PX.mode='guide';PX.st={g};return}
  if(PX.cal){PX.cal.push([wx(X),wz(Y)]);if(PX.cal.length===2){const [p,q]=PX.cal,d=Math.hypot(q[0]-p[0],q[1]-p[1]);PX.cal=null;$('lyc').textContent='Calibrer l’échelle (2 clics)';
      const v=parseFloat(String(prompt('Distance réelle entre ces 2 points (en mètres) ?','')||'').replace(',','.')),L=S.layer;
      if(d>.01&&v>0&&L){const f=v/d;L.x=p[0]+(L.x-p[0])*f;L.z=p[1]+(L.z-p[1])*f;L.w*=f;lyFill()}}else $('lyc').textContent='Cliquez le 2e point…';pxDraw();return}
  if($('lymv').checked&&S.layer&&!PX.lk.im){PX.mode='ly';PX.st={gx:wx(X),gz:wz(Y),x:S.layer.x,z:S.layer.z};return}
  if(PX.tool==='zoom'){if(e.altKey){zoomAt(1/1.6,X,Y);return}PX.mode='box';PX.st={X0:X,Y0:Y,X1:X,Y1:Y,zoom:1};return}
  if(PX.tool==='zoomout'){zoomAt(1/1.6,X,Y);return}
  if(PX.tool==='door'){const b=S.rects[0];if(!b||!b.base){pxMsg('Cette pièce n’a pas de forme de base : l’ouverture se règle en déplaçant ou étirant les murs.',true);return}
    const g=doorSeg(b);if(g&&!g.closed){const A=[sx(g.p0[0]),sz(g.p0[1])],B=[sx(g.p1[0]),sz(g.p1[1])];if(Math.hypot(X-A[0],Y-A[1])<11||Math.hypot(X-B[0],Y-B[1])<11){PX.mode='dw';PX.st={sn:doorBegin(),g};return}}
    if(doorFromPoint(X,Y)){PX.mode='dmove';PX.st={sn:doorBegin0}}else pxMsg('Cliquez sur un mur de la pièce de base.',true);return}
  if(PX.tool==='slot'||PX.tool==='start'){if(!PX.lv.sl||PX.lk.sl){pxMsg('Le calque « Emplacements des tableaux » est masqué ou verrouillé.',true);return}
    const hs=slotHit(X,Y);
    if(PX.tool==='start'){if(hs)slotStart(hs);else pxMsg('Cliquez sur un emplacement numéroté.',true);return}
    if(hs){PX.sw=hs.wall;const was=PX.ss.some(z=>skm(hs,z));if(e.shiftKey){PX.ss=was?PX.ss.filter(z=>!skm(hs,z)):[...PX.ss,{wall:hs.wall,a:hs.a,y:hs.y}]}else if(!was)PX.ss=[{wall:hs.wall,a:hs.a,y:hs.y}];
      if(PX.ss.some(z=>skm(hs,z))){xmat();const cs=PX.ss.map(z=>S.crosses.find(c=>skm(z,c))).filter(Boolean);PX.mode='sdrag';PX.st={gx:wx(X),gz:wz(Y),cs:cs.map(c=>({c,a:c.a,wall:c.wall,m:slotMatches(c),y:c.y})),solo:cs.length===1}}pxFill();pxDraw();return}
    const wa=wallAt(X,Y,30);if(wa){const c=slotAdd(wa.wall,wa.a);if(c){PX.mode='sdrag';PX.st={gx:wx(X),gz:wz(Y),cs:[{c,a:c.a,wall:c.wall,m:slotMatches(c),y:c.y}],solo:true,fresh:1}}pxFill();pxDraw()}
    else{if(!e.shiftKey)PX.ss=[];pxFill();pxDraw()}return}
  const onH=PX.tool==='sel'&&PX.sel&&PX.ms.length===1&&poigneeSous(PX.sel,X,Y),onV=PX.tool==='dsel'&&vtxHit(X,Y);
  /* v177 : flèche noire — clic sur un emplacement de tableau = le choisir, glisser = le déplacer (Maj : sélection multiple, Suppr : retirer) */
  if(PX.tool==='sel'&&!onH&&PX.lv.sl&&!PX.lk.sl){const hs=slotHit(X,Y);if(hs){PX.ms=[];PX.sel=null;PX.sw=hs.wall;const was=PX.ss.some(z=>skm(hs,z));if(e.shiftKey){PX.ss=was?PX.ss.filter(z=>!skm(hs,z)):[...PX.ss,{wall:hs.wall,a:hs.a,y:hs.y}]}else if(!was)PX.ss=[{wall:hs.wall,a:hs.a,y:hs.y}];
      if(PX.ss.some(z=>skm(hs,z))){xmat();const cs=PX.ss.map(z=>S.crosses.find(c=>skm(z,c))).filter(Boolean);PX.mode='sdrag';PX.st={gx:wx(X),gz:wz(Y),cs:cs.map(c=>({c,a:c.a,wall:c.wall,m:slotMatches(c),y:c.y})),solo:cs.length===1}}pxFill();pxDraw();return}
    if(!e.shiftKey)PX.ss=[]}
  const g=(PX.tool==='sel'||PX.tool==='dsel')&&!onH&&!onV&&guideHit(X,Y);if(g){PX.mode='gmove';PX.st={g};return}
  if(PX.tool==='pen'){const vh=vtxHit(X,Y),eh0=!vh&&edgeHit(X,Y,9);if((vh&&orLk([vh.q]))||(eh0&&orLk([eh0.q]))){orMsg();return}if(vh){if(delVertex(vh.q,vh.i)){PX.sel=vh.q;PX.ms=[vh.q];pxApply();pxFill();pxDraw()}return}
    const eh=edgeHit(X,Y,9);if(eh){const i=addVertex(eh);PX.mode='vtx';PX.st={q:eh.q,i,P:shapePoly(eh.q)};PX.dirty=1;pxFill();pxDraw();return}
    pxMsg('Plume : cliquez sur le contour d’une forme.');return}
  if(PX.tool==='dsel'){const vh=vtxHit(X,Y);if(vh&&orLk([vh.q])){orMsg();return}if(vh){toPoly(vh.q);PX.mode='vtx';PX.st={q:vh.q,i:vh.i,ext:vh.ext,P:shapePoly(vh.q)};pxFill();pxDraw();return}
    const eh=PX.ms.length&&edgeHit(X,Y,7);if(eh&&PX.ms.includes(eh.q)&&orLk([eh.q])){orMsg();return}if(eh&&PX.ms.includes(eh.q)){toPoly(eh.q);const P=shapePoly(eh.q);PX.mode='seg';PX.st={q:eh.q,i:eh.i,P,gx:wx(X),gz:wz(Y)};return}}
  if(PX.tool==='sel'||PX.tool==='dsel'){
    const h=PX.tool==='sel'&&PX.sel&&PX.ms.length===1&&poigneeSous(PX.sel,X,Y);
    if(h){if(orLk([PX.sel])){orMsg();return}PX.mode='size';PX.st={h:h.id,ext:h.ext,o:{...PX.sel}};return}
    const hit=pxHit(X,Y);
    if(hit){if(e.shiftKey){PX.ms=PX.ms.includes(hit)?PX.ms.filter(q=>q!==hit):[...PX.ms,hit];PX.sel=PX.ms.includes(hit)?hit:PX.ms[PX.ms.length-1]||null}else{if(!PX.ms.includes(hit))PX.ms=[hit];PX.sel=hit}
      if(PX.sel){if(orLk(PX.ms))orMsg();else{PX.mode='move';PX.st={gx:wx(X),gz:wz(Y),b:selBox(),o:PX.ms.map(q=>({q,x:q.x,z:q.z}))}}}}
    else{if(!e.shiftKey){PX.sel=null;PX.ms=[]}PX.mode='box';PX.st={X0:X,Y0:Y,X1:X,Y1:Y,add:e.shiftKey}}
    pxFill();pxDraw();return}
  if(PX.lk.sh||!PX.lv.sh){pxMsg('Le calque « Formes du plan » est masqué ou verrouillé.',true);return}
  /* outils de forme */
  const gx=snapV(wx(X),'x'),gz=snapV(wz(Y),'z');PX.mode='draw';PX.st={gx,gz,q:null,shift:0}};
pxc.onpointermove=e=>{const X=e.offsetX,Y=e.offsetY;PX.mx=wx(X);PX.mz=wz(Y);PX.mi=true;const st=PX.st,gx=snapV(PX.mx,'x'),gz=snapV(PX.mz,'z');
  if(!PX.mode){let cur=null;if(PX.tool==='sel'||PX.tool==='dsel'){const g=guideHit(X,Y);if(g)cur=g.o==='v'?'ew-resize':'ns-resize'}
    if(PX.tool==='dsel'||PX.tool==='pen'){const vh=vtxHit(X,Y),o=PX.hv;PX.hv=vh;if((vh&&vh.q)!==(o&&o.q)||(vh&&vh.i)!==(o&&o.i)||(vh&&vh.ext)!==(o&&o.ext))pxRedraw();if(vh)cur='pointer'}
    pxc.style.cursor=cur||(PX.space||PX.tool==='hand'?'grab':PX.tool==='zoom'?'zoom-in':PX.tool==='zoomout'?'zoom-out':PX.tool==='sel'||PX.tool==='dsel'?'default':PX.tool==='slot'||PX.tool==='start'?'pointer':'crosshair');$('pxco').textContent='X '+fmN(PX.mx)+' m   Z '+fmN(PX.mz)+' m';pxRedraw();return}
  const r=PX.sel;
  if(PX.mode==='pan'){PX.v.x=st.vx-(X-st.X)/PX.v.ps;PX.v.z=st.vz+(Y-st.Y)/PX.v.ps}
  else if(PX.mode==='guide'||PX.mode==='gmove'){const g=st.g;g.v=rd2(g.o==='v'?PX.mx:PX.mz)}
  else if(PX.mode==='dmove'){if(doorFromPoint2(X,Y)){}}
  else if(PX.mode==='dw'){const g=PX.st.g,p=[wx(X),wz(Y)],hw=Math.abs((p[0]-g.m[0])*g.u[0]+(p[1]-g.m[1])*g.u[1]);S.door.w=rd2(Math.max(.8,Math.min(g.len-.6,2*hw)));doorClamp()}
  else if(PX.mode==='sdrag'){const wa=st.solo?wallAt(X,Y,40):null,dx=wx(X)-st.gx,dz=wz(Y)-st.gz;
    st.cs.forEach(o=>{let wl=o.wall,a;if(st.solo&&wa){wl=wa.wall;a=wa.a}else{const e=SALLE.geo.E[wl];a=o.a+dx*e.d[0]+dz*e.d[1]}const e=SALLE.geo.E[wl],lim=Math.max(0,e.len/2-.4);a=rd2(Math.max(-lim,Math.min(lim,a)));
      /* aimant : même vide à gauche et à droite */if(PX.mag&&st.solo&&o.m.w[0]){const w=o.m.w[0],r=entreVoisins(wl,[{o:w,x:a,y:w.y||1.5,A:hx(w)}]);if(r.X&&Math.abs(r.X[0]-a)<7/PX.v.ps&&Math.abs(r.X[0])<=e.len/2)a=r.X[0]}
      o.c.wall=wl;o.c.a=a;o.m.w.forEach(w=>{w.wall=wl;w.a=a});o.m.t.forEach(t=>{t.wall=wl;t.a=a})});
    PX.ss=st.cs.map(o=>({wall:o.c.wall,a:o.c.a,y:o.c.y}));PX.sw=st.cs[0].c.wall;PX.dirty=0}
  else if(PX.mode==='ly'){S.layer.x=PX.st.x+wx(X)-PX.st.gx;S.layer.z=PX.st.z+wz(Y)-PX.st.gz;lyFill()}
  else if(PX.mode==='box'){st.X1=X;st.Y1=Y}
  else if(PX.mode==='move'){const [dx,dz]=snapMove(st.b,wx(X)-st.gx,wz(Y)-st.gz);st.o.forEach(({q,x,z})=>{q.x=rd2(x+dx);q.z=rd2(z+dz)});PX.dirty=1}
  else if(PX.mode==='vtx'){const P=shapePoly(st.q);const [mx,mz]=st.ext?coinDedans(P,st.i,PX.mx,PX.mz):[PX.mx,PX.mz];P[st.i]=snapDroit(P,st.i,mx,mz,snapV(mx,'x'),snapV(mz,'z'));setPts(st.q,P);PX.dirty=1}
  else if(PX.mode==='seg'){const P=st.P.map(p=>p.slice()),c=P.length,a=st.i,b=(st.i+1)%c;
    P[a]=[st.P[a][0]+wx(X)-st.gx,st.P[a][1]+wz(Y)-st.gz];P[b]=[st.P[b][0]+wx(X)-st.gx,st.P[b][1]+wz(Y)-st.gz];[a,b].forEach(k=>{P[k]=[PX.mag?Math.round(P[k][0]/.25)*.25:rd2(P[k][0]),PX.mag?Math.round(P[k][1]/.25)*.25:rd2(P[k][1])]});setPts(st.q,P);PX.dirty=1}
  else if(PX.mode==='size'){const o=st.o,h=st.h;let x0=o.x,x1=o.x+o.w,z0=o.z,z1=o.z+o.d;
    /* poignée du bord extérieur : on retire l'épaisseur du mur pour trouver le bord intérieur */const ex=st.ext||0;
    if(h.includes('l'))x0=Math.min(snapV(PX.mx+ex,'x'),x1-.1);if(h.includes('r'))x1=Math.max(snapV(PX.mx-ex,'x'),x0+.1);if(h.includes('b'))z0=Math.min(snapV(PX.mz+ex,'z'),z1-.1);if(h.includes('t'))z1=Math.max(snapV(PX.mz-ex,'z'),z0+.1);
    if(r.t==='circle'&&$('pxlk').checked&&!e.altKey){const w=x1-x0,d=z1-z0,s=h.length===1&&'lr'.includes(h)?w:h.length===1?d:Math.max(w,d);
      if(h.includes('l'))x0=x1-s;else if(h.includes('r'))x1=x0+s;else{const cx=o.x+o.w/2;x0=cx-s/2;x1=cx+s/2}
      if(h.includes('b'))z0=z1-s;else if(h.includes('t'))z1=z0+s;else{const cz=o.z+o.d/2;z0=cz-s/2;z1=cz+s/2}}
    r.x=x0;r.z=z0;r.w=x1-x0;r.d=z1-z0;PX.dirty=1}
  else if(PX.mode==='draw'){let dx=gx-st.gx,dz=gz-st.gz;const t=PX.tool;
    if(e.shiftKey&&t!=='wall'){const s=Math.max(Math.abs(dx),Math.abs(dz));dx=Math.sign(dx||1)*s;dz=Math.sign(dz||1)*s}
    let x=Math.min(st.gx,st.gx+dx),z=Math.min(st.gz,st.gz+dz),w=Math.abs(dx),d=Math.abs(dz);
    if(t==='wall'){if(Math.abs(dx)>=Math.abs(dz)){x=Math.min(st.gx,gx);w=Math.abs(gx-st.gx);z=st.gz-.1;d=.2}else{z=Math.min(st.gz,gz);d=Math.abs(gz-st.gz);x=st.gx-.1;w=.2}}
    if(!st.q&&(Math.max(w,d)>=.1)){st.q=pxCreate(t==='wall'?'rect':t,x,z,Math.max(.1,w),Math.max(.1,d))}
    else if(st.q){st.q.x=x;st.q.z=z;st.q.w=Math.max(.1,w);st.q.d=Math.max(.1,d)}PX.dirty=1}
  pxFill();pxDraw()};
pxc.onpointerup=e=>{const m=PX.mode,st=PX.st;PX.mode=null;
  if(m==='guide'||m==='gmove'){const g=st.g,X=e.offsetX,Y=e.offsetY;if((g.o==='h'&&Y<RUL)||(g.o==='v'&&X<RUL)||!isFinite(g.v)){S.guides=S.guides.filter(q=>q!==g)}pxCursor();pxFill();pxDraw();return}
  if(m==='pan'){pxCursor();pxStatus();pxDraw();return}
  if(m==='dmove'||m==='dw'){const sn=m==='dmove'?doorBegin0:st.sn;doorEnd(sn);pxFill();pxDraw();return}
  if(m==='sdrag'){slotCommit();return}
  if(m==='box'){pxMarquee(st.add,st.zoom);pxCursor();pxFill();pxDraw();return}
  if(m==='draw'&&!st.q){const D=DEFD[PX.tool],t=PX.tool==='wall'?'rect':PX.tool;pxSnap();pxCreate(t,rd2(st.gx-D[0]/2),rd2(st.gz-D[1]/2),D[0],D[1]);PX.dirty=1}
  PX.ms.forEach(q=>{q.w=Math.max(.01,q.w);q.d=Math.max(.01,q.d)});
  /* point ou mur tiré par-dessus un autre : la salle serait retournée ou coupée en deux (œuvres accrochées dehors) ; la forme reprend son contour d'avant */
  if(PX.dirty&&(m==='vtx'||m==='seg')&&!MODULES.seCroise(st.P)){const P=shapePoly(st.q);if(MODULES.seCroise(P)||aireP(P)*aireP(st.P)<=0){setPts(st.q,st.P);pxMsg('Les murs se croiseraient : la forme reprend son contour d’avant.',true)}}
  if(PX.dirty){PX.dirty=0;pxApply()}pxFill();pxDraw()};
pxc.oncontextmenu=e=>e.preventDefault();
pxc.onpointerleave=()=>{if(!PX.mode){PX.mi=false;pxRedraw()}};
pxc.ondblclick=e=>{if(PX.tool==='hand')pxFit()};
pxc.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey||!e.shiftKey&&Math.abs(e.deltaX)<1){zoomAt(e.deltaY<0?1.15:1/1.15,e.offsetX,e.offsetY)}else{PX.v.x+=(e.shiftKey?e.deltaY:e.deltaX)/PX.v.ps;pxRedraw()}},{passive:false});
