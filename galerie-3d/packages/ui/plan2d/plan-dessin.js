/* Plan 2D : dessin du plan et étapes ajoutées par les outils (suite de plan.js) */
function doorSeg(q){const P=shapePoly(q),n=P.length,d=S.door;if(!d||n<3)return null;const di=Math.min(d.e|0,n-1),a=P[di],b=P[(di+1)%n],len=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,u=[(b[0]-a[0])/len,(b[1]-a[1])/len],W0=Math.min(d.w||3.5,len-.6);
  if(W0<=.5)return {closed:true,di,len,u,a,b};const lim=len/2-W0/2-.2,ag=Math.max(-lim,Math.min(lim,d.a||0)),m=[(a[0]+b[0])/2+u[0]*ag,(a[1]+b[1])/2+u[1]*ag];
  return {di,len,u,W:W0,ag,lim,m,p0:[m[0]-u[0]*W0/2,m[1]-u[1]*W0/2],p1:[m[0]+u[0]*W0/2,m[1]+u[1]*W0/2],a,b}}
/* efface le mur (dessiné à l'extérieur du tracé P) entre les points A et B de l'écran. Rien n'est effacé dans la salle : la grille et les meubles y restent visibles */
function pxPercer(c,A,B,P){const l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;let nx=-(B[1]-A[1])/l,ny=(B[0]-A[0])/l;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2;if(ptIn(wx(mx+nx*3),wz(my+ny*3),P)){nx=-nx;ny=-ny}
  const o=Math.max(4,WALLT*PX.v.ps+1.5),i=2;c.fillStyle='#fff';c.beginPath();c.moveTo(A[0]-nx*i,A[1]-ny*i);c.lineTo(B[0]-nx*i,B[1]-ny*i);c.lineTo(B[0]+nx*o,B[1]+ny*o);c.lineTo(A[0]+nx*o,A[1]+ny*o);c.closePath();c.fill()}
function pxDoorDraw(c,q){const g=doorSeg(q);if(!g||g.closed)return;const A=[sx(g.p0[0]),sz(g.p0[1])],B=[sx(g.p1[0]),sz(g.p1[1])];c.save();c.lineCap='butt';pxPercer(c,A,B,shapePoly(q));
  c.strokeStyle='#16a34a';c.lineWidth=4;c.setLineDash([9,5]);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.setLineDash([]);
  c.font='bold 11px system-ui';c.fillStyle='#15803d';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#fff';const lx=(A[0]+B[0])/2,ly=(A[1]+B[1])/2-14;c.strokeText('Ouverture '+fmN(g.W)+' m',lx,ly);c.fillText('Ouverture '+fmN(g.W)+' m',lx,ly);
  if(PX.tool==='door'){[A,B].forEach(p=>{c.fillStyle='#fff';c.strokeStyle='#16a34a';c.lineWidth=2;c.fillRect(p[0]-5,p[1]-5,10,10);c.strokeRect(p[0]-5,p[1]-5,10,10)})}c.restore()}
function pxOrigDraw(c){const O=S.orig;if(!O)return;c.save();
  if(!O.solid&&O.plan&&O.plan.length>2){pathP(c,O.plan);c.fillStyle='rgba(58,109,240,.07)';c.fill();c.lineWidth=2.5;c.strokeStyle='#3a6df0';c.stroke()}
  (O.holes||[]).forEach(h=>{pathP(c,h);c.fillStyle=O.solid?'rgba(58,109,240,.16)':'rgba(120,120,120,.2)';c.fill();c.lineWidth=2;c.strokeStyle='#3a6df0';c.stroke()});
  if(O.gap){const [a,b]=O.gap,A=[sx(a[0]),sz(a[1])],B=[sx(b[0]),sz(b[1])];c.lineCap='butt';c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
    c.strokeStyle='#16a34a';c.lineWidth=5;c.setLineDash([9,5]);c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();c.setLineDash([]);
    c.font='bold 11px system-ui';c.fillStyle='#15803d';c.textAlign='center';c.fillText('Ouverture',(A[0]+B[0])/2,(A[1]+B[1])/2-9)}c.restore()}
/* Plan 2D : chaque fonction centrale fait son travail, puis lance les étapes ajoutées par les outils, dans l'ordre du code.
   avant : remet les fenêtres sur leur mur quand le plan a changé. murs : juste après les murs, sous le mobilier. dessin : par-dessus le plan. fiche : panneau de droite. outil : après un changement d'outil.
   Pour ajouter un outil : PXC.dessin.push(()=>{…}), sans remplacer pxDraw. */
var PXC={avant:[],murs:[],dessin:[],fiche:[],outil:[],cadre:[]};
function pxEtapes(n,...a){PXC[n].forEach(f=>{try{f(...a)}catch(e){signale('plan 2D, étape « '+n+' »',e)}})}
function pxDraw(){pxEtapes('avant');pxDessin();pxEtapes('dessin')}
function pxDessin(){const c=pxx,W=W_(),H=H_(),ps=PX.v.ps,d=pxc.width/(W||1);if(!W||!H)return;c.setTransform(d,0,0,d,0,0);c.fillStyle='#a6a6a6';c.fillRect(0,0,W,H);
  /* plan de travail blanc (étend la zone de dessin autour de la pièce) */
  {let b={x0:-16,x1:16,z0:-11,z1:11};(S.rects||[]).forEach(q=>{b.x0=Math.min(b.x0,q.x-2);b.x1=Math.max(b.x1,q.x+q.w+2);b.z0=Math.min(b.z0,q.z-2);b.z1=Math.max(b.z1,q.z+q.d+2)});
    c.save();c.shadowColor='#0006';c.shadowBlur=14;c.fillStyle='#fff';c.fillRect(sx(b.x0),sz(b.z1),(b.x1-b.x0)*ps,(b.z1-b.z0)*ps);c.restore();
    if(PX.grid){const st=ps>=14?1:5,sub=ps>=70?.25:0;c.lineWidth=1;
      /* seules les lignes visibles à l'écran sont tracées : leur nombre ne dépend plus de la taille du plan */
      const X0=Math.max(b.x0,wx(0)),X1=Math.min(b.x1,wx(W)),Z0=Math.max(b.z0,wz(H)),Z1=Math.min(b.z1,wz(0)),gl=(step,col)=>{c.strokeStyle=col;c.beginPath();for(let x=Math.ceil(X0/step);x*step<=X1;x++){const X=Math.round(sx(x*step))+.5;c.moveTo(X,sz(b.z1));c.lineTo(X,sz(b.z0))}
        for(let z=Math.ceil(Z0/step);z*step<=Z1;z++){const Y=Math.round(sz(z*step))+.5;c.moveTo(sx(b.x0),Y);c.lineTo(sx(b.x1),Y)}c.stroke()};
      if(sub)gl(sub,'#f0f0ee');gl(st,'#e1e1dd');c.strokeStyle='#b0b0aa';c.beginPath();c.moveTo(Math.round(sx(0))+.5,sz(b.z1));c.lineTo(Math.round(sx(0))+.5,sz(b.z0));c.moveTo(sx(b.x0),Math.round(sz(0))+.5);c.lineTo(sx(b.x1),Math.round(sz(0))+.5);c.stroke()}}
  if(PX.lv.or)pxOrigDraw(c);
  {const L=S.layer,im=lyImg();if(im&&L.vis!==false){const w=L.w,h=w*im.height/im.width;c.save();c.globalAlpha=Math.max(.05,Math.min(1,L.op==null?.45:L.op));c.translate(sx(L.x),sz(L.z));c.rotate(-(L.rot||0)*Math.PI/180);c.drawImage(im,-w*ps/2,-h*ps/2,w*ps,h*ps);c.restore()}}
  if(PX.lv.sh)(S.rects||[]).forEach(q=>{const on=PX.ms.includes(q),p=!q.base&&window.pxRoundPoly?window.pxRoundPoly(q):shapePoly(q);
    if(q.base){c.save();pathP(c,p);c.fillStyle='rgba(255,255,255,.55)';c.fill();c.restore();
      c.save();c.beginPath();c.rect(0,0,W,H);p.forEach(([x,z],i)=>i?c.lineTo(sx(x),sz(z)):c.moveTo(sx(x),sz(z)));c.closePath();c.clip('evenodd');pathP(c,p);c.lineJoin='miter';c.miterLimit=8;c.lineWidth=Math.max(3,2*WALLT*ps);c.strokeStyle=q.fill||'#3b3f46';c.stroke();c.restore();
      pathP(c,p);c.lineWidth=on?2.4:1.2;c.strokeStyle=on?'#2f4fd8':'#111';c.stroke();if(on&&pxDehorsVu(q)){pathP(c,pxDehors(p));c.lineWidth=1.6;c.stroke()}pxDoorDraw(c,q);return}
    pathP(c,p);c.fillStyle=q.fill||(on?'#dfe6ff':'#d6d6d6');c.fill();if(q.fill&&on){c.fillStyle='rgba(47,79,216,.12)';c.fill()}c.lineWidth=on?2.4:1.6;c.strokeStyle=on?'#2f4fd8':'#1d1d1d';c.lineJoin='miter';c.stroke();
    if(ps>=22&&(PX.ms.length<2||on)){c.fillStyle=lumOf(q.fill)<.5?'#fff':'#444';c.font='11px system-ui';c.textAlign='center';c.fillText(fmN(q.w)+' × '+fmN(q.d)+' m',sx(q.x+q.w/2),sz(q.z+q.d/2)+4)}});
  pxEtapes('murs',c);
  /* v179 : mobilier en gris (dessiné par pxFurn, sous les emplacements) */try{window.pxFurn&&window.pxFurn(c)}catch(e){signale('mobilier 2D',e)}
  if(PX.lv.sl&&!(PX.mode&&/^(move|size|vtx|seg|draw)$/.test(PX.mode)))pxSlots(c);
  /* repères */
  if(PX.lv.gd){c.strokeStyle='#19b8f0';c.lineWidth=1;c.beginPath();(S.guides||[]).forEach(g=>{if(g.o==='v'){const X=Math.round(sx(g.v))+.5;c.moveTo(X,0);c.lineTo(X,H)}else{const Y=Math.round(sz(g.v))+.5;c.moveTo(0,Y);c.lineTo(W,Y)}});c.stroke()}
  /* sélection : poignées (flèche noire) ou points d'ancrage (flèche blanche / plume) */
  if(PX.tool==='sel'||PX.tool==='zoom'||PX.tool==='hand'){if(PX.sel&&PX.ms.length===1)pxHandles(PX.sel).forEach(q=>{c.fillStyle='#fff';c.strokeStyle='#2f4fd8';c.lineWidth=1;c.fillRect(q.X-4,q.Y-4,8,8);c.strokeRect(q.X-4,q.Y-4,8,8)})}
  else if(PX.tool==='dsel'||PX.tool==='pen')PX.ms.forEach(q=>{const V=shapePoly(q),n=V.length;(pxDehorsVu(q)?[...V,...pxDehors(V)]:V).forEach(([x,z],k)=>{const i=k%n,ext=k>=n,hv=PX.hv&&PX.hv.q===q&&PX.hv.i===i&&!!PX.hv.ext===ext,vs=PX.st&&PX.st.q===q&&PX.st.i===i&&!!PX.st.ext===ext;c.fillStyle=hv||vs?'#2f4fd8':'#fff';c.strokeStyle='#2f4fd8';c.lineWidth=1.3;c.fillRect(sx(x)-3.5,sz(z)-3.5,7,7);c.strokeRect(sx(x)-3.5,sz(z)-3.5,7,7)})});
  /* pendant qu’on tire un point : les côtés d’aplomb ou de niveau passent en vert, et l’angle droit est marqué d’un petit carré */
  if(PX.mode==='vtx'&&PX.st.q){const P=shapePoly(PX.st.q),n=P.length,i=PX.st.i,O=[sx(P[i][0]),sz(P[i][1])],V=[P[(i+n-1)%n],P[(i+1)%n]].map(p=>[sx(p[0]),sz(p[1])]);
    c.save();c.strokeStyle='#14a44d';c.lineWidth=2.4;V.forEach(v=>{if(Math.abs(v[0]-O[0])<.5||Math.abs(v[1]-O[1])<.5){c.beginPath();c.moveTo(O[0],O[1]);c.lineTo(v[0],v[1]);c.stroke()}});
    const [a,b]=V.map(v=>{const l=Math.hypot(v[0]-O[0],v[1]-O[1])||1;return [(v[0]-O[0])/l,(v[1]-O[1])/l]});
    if(Math.abs(a[0]*b[0]+a[1]*b[1])<.002){const k=13;c.lineWidth=1.6;c.beginPath();c.moveTo(O[0]+a[0]*k,O[1]+a[1]*k);c.lineTo(O[0]+(a[0]+b[0])*k,O[1]+(a[1]+b[1])*k);c.lineTo(O[0]+b[0]*k,O[1]+b[1]*k);c.stroke()}c.restore()}
  if(PX.mode==='box'){const s=PX.st;c.save();c.setLineDash([4,3]);c.strokeStyle='#2f4fd8';c.fillStyle='rgba(47,79,216,.08)';c.lineWidth=1;c.fillRect(s.X0,s.Y0,s.X1-s.X0,s.Y1-s.Y0);c.strokeRect(s.X0+.5,s.Y0+.5,s.X1-s.X0,s.Y1-s.Y0);c.restore()}
  if(PX.rul)pxRulers(c,W,H)}
let pxRaf=0;const pxRedraw=()=>{if(pxRaf)return;pxRaf=requestAnimationFrame(()=>{pxRaf=0;pxDraw()})};
