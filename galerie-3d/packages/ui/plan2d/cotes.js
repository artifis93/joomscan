/* ===== 30. v178-v181 : plan 2D — pendant le déplacement d'un repère d'emplacement OU d'une fenêtre, cotes jusqu'aux éléments voisins
   du même mur (emplacements, fenêtres) ou jusqu'au bout du mur, mesurées de cadre à cadre ; en vert quand elles sont égales ===== */
{
  const CO='#0b7285',CW='#1a6fe0',GR='#868e96';
  /* une cote : de A à B (coordonnées écran), décalée de off pixels selon la normale écran (nx,ny) */
  const cote=(c,A,B,nx,ny,off,t,col)=>{const A2=[A[0]+nx*off,A[1]+ny*off],B2=[B[0]+nx*off,B[1]+ny*off];
    c.save();c.setLineDash([3,3]);c.lineWidth=1;c.strokeStyle=col;c.beginPath();c.moveTo(A[0]+nx*8,A[1]+ny*8);c.lineTo(A2[0]+nx*6,A2[1]+ny*6);c.moveTo(B[0]+nx*8,B[1]+ny*8);c.lineTo(B2[0]+nx*6,B2[1]+ny*6);c.stroke();c.setLineDash([]);
    const dx=B2[0]-A2[0],dy=B2[1]-A2[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,ah=Math.min(7,l/3);
    c.lineWidth=1.6;c.strokeStyle=col;c.fillStyle=col;c.beginPath();c.moveTo(...A2);c.lineTo(...B2);c.stroke();
    [[A2,1],[B2,-1]].forEach(([Q,s])=>{c.beginPath();c.moveTo(Q[0],Q[1]);c.lineTo(Q[0]+s*ux*ah-uy*ah*.45,Q[1]+s*uy*ah+ux*ah*.45);c.lineTo(Q[0]+s*ux*ah+uy*ah*.45,Q[1]+s*uy*ah-ux*ah*.45);c.closePath();c.fill()});
    const mx=(A2[0]+B2[0])/2,my=(A2[1]+B2[1])/2;c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';
    const tw=c.measureText(t).width+10;c.fillStyle='#fff';c.strokeStyle=col;c.lineWidth=1.2;c.beginPath();c.roundRect(mx-tw/2,my-9,tw,18,4);c.fill();c.stroke();
    c.fillStyle=col;c.fillText(t,mx,my+.5);c.restore()};
  /* éléments posés sur la même ligne de mur : [t0,t1,type] (t = abscisse le long du mur, 0 au milieu) */
  const feats=(ln,skipS,skipW)=>{const out=[],on=p=>{const vx=p[0]-ln.m[0],vz=p[1]-ln.m[1],t=vx*ln.d[0]+vz*ln.d[1],o=Math.abs(vx*ln.d[1]-vz*ln.d[0]);return o<.35&&t>=-ln.L/2-.05&&t<=ln.L/2+.05?t:null};
    if(PX.lv.sl)try{slotsNow().forEach(s=>{if(skipS(s))return;const E=SALLE.geo.E[s.wall];if(!E)return;const t=on([E.m[0]+E.d[0]*s.a,E.m[1]+E.d[1]*s.a]);const o=slotMatches(s).w[0],q=o?hx(o).w:0;if(t!==null)out.push([t-q,t+q,'s'])})}catch(e){signale('emplacements',e)}
    const A=window._winAPI;if(A&&PX.lv.sh)A.wins().forEach(w=>{if(skipW(w))return;const g=A.seg(w);if(!g)return;const t0=on(g.p0),t1=on(g.p1);if(t0!==null&&t1!==null)out.push([Math.min(t0,t1),Math.max(t0,t1),'w'])});
    return out};
  /* cotes à gauche et à droite de l'intervalle [lo,hi] */
  const both=(c,ln,lo,hi,F,nx,ny,off)=>{const P=t=>[sx(ln.m[0]+ln.d[0]*t),sz(ln.m[1]+ln.d[1]*t)];
    const L=F.filter(f=>f[1]<=lo+1e-3),Rr=F.filter(f=>f[0]>=hi-1e-3);
    const l=L.length?L.reduce((a,b)=>b[1]>a[1]?b:a):null,rr=Rr.length?Rr.reduce((a,b)=>b[0]<a[0]?b:a):null;
    const D=[[lo,l?l[1]:-ln.L/2,l],[hi,rr?rr[0]:ln.L/2,rr]],pareil=Math.abs((lo-D[0][1])-(D[1][1]-hi))<.006;
    D.forEach(([a,b,f])=>{const d=Math.abs(b-a);if(d<.01)return;
      cote(c,P(a),P(b),nx,ny,off,(pareil?'= ':'')+fmN(d)+' m'+(f?(f[2]==='w'?' (fenêtre)':''):' (bout du mur)'),pareil?'#2b8a3e':f?(f[2]==='w'?CW:CO):GR)})};
  PXC.dessin.push(()=>{try{const c=pxx;if(!SALLE.geo||!SALLE.geo.E)return;
    /* emplacements de tableaux */
    if(PX.mode==='sdrag'&&PX.st&&PX.st.cs&&PX.st.cs.length&&PX.lv.sl){const drag=PX.st.cs.map(o=>o.c).filter(Boolean);
      drag.forEach(d=>{const E=SALLE.geo.E[d.wall];if(!E)return;const ln={m:E.m,d:E.d,L:E.len};
        const o=slotMatches(d).w[0],q=o?hx(o).w:0;
        both(c,ln,d.a-q,d.a+q,feats(ln,s=>drag.some(z=>skm(s,z)),()=>false),E.n[0],-E.n[1],92)})}
    /* fenêtre en cours de déplacement ou d'élargissement */
    const A=window._winAPI;if(A&&A.DR&&A.DR.w){const w=A.DR.w,g=A.seg(w),P=A.poly();if(g&&P){const ln={m:g.m,d:g.d,L:g.L};
      const C=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);let n=[-g.d[1],g.d[0]];if((C[0]-g.m[0])*n[0]+(C[1]-g.m[1])*n[1]<0)n=[-n[0],-n[1]];
      both(c,ln,g.ac-g.ww/2,g.ac+g.ww/2,feats(ln,()=>false,z=>z===w),n[0],-n[1],70)}}
  }catch(e){signale('cotes',e)}});
}

