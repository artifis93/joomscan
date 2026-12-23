/* ===== 18. v164 : canapés design — 6 styles (box cuir, lounge bas, scandinave, modulaire, angle avec méridienne, cube & tube) ===== */
{const SFS={box:'Box — accoudoirs carrés',lounge:'Lounge bas',scandi:'Scandinave',modu:'Modulaire',angle:'Angle + méridienne',cube:'Cube & tube chromé'};
  const SFD={box:[.88,.82],lounge:[1.02,.66],scandi:[.86,.82],modu:[1.04,.72],angle:[1.62,.8],cube:[.78,.7]};
  window.SFS=SFS;
  const TY=(x,y,z,ry,rx,rz)=>BABYLON.Matrix.RotationYawPitchRoll(ry||0,rx||0,rz||0).multiply(BABYLON.Matrix.Translation(x,y,z));
  const sL=c=>Math.max(1.3,Math.min(3.6,c.L||RZC.sf.L));
  const fMat=f=>f==='chene'?rzMat('sfoak',()=>{const q=rzP('#b08a5a',.55,0);const t=PC.wood||(PC.wood=PRE.wood());q.albedoTexture=TT(t[0],.3,1);return q}):rzFrame(f==='laiton'?'laiton':f==='noir'?'noir':'chrome');
  const fin=(r,c,A,mt)=>{const m=pgMesh(A,r,c,mt);if(m)m.receiveShadows=true;return m};
  const nSeat=w=>w>2.2?3:w>1.25?2:1;
  /* coussin d'assise + coussin de dossier passepoilés, répétés */
  const cushions=(A,W,x0,x1,n,sy,SH,sz,sd,by,bh,bt,bz,ra,cr,bul)=>{const wi=(x1-x0)/n,wl=(a,b)=>pgTube(W,[a,b],()=>.005,5);
    for(let i=0;i<n;i++){const x=x0+wi*(i+.5),cw=wi-.01;rbox(A,TY(x,sy,sz),cw,SH,sd,cr,bul);const hx=cw/2-cr*.8,zf=sz-sd/2+.005;wl(V(x-hx,sy+SH/2-cr*.3,zf),V(x+hx,sy+SH/2-cr*.3,zf));
      if(bh)rbox(A,TY(x,by,bz,0,ra),cw,bh,bt,cr*1.2,bul*1.5)}};
  /* Lounge bas : assise profonde et basse, accoudoirs fins, socle en retrait, deux coussins déco */
  const lounge=(r,c)=>{const L=sL(c),D=1.02,AW=.11,PH=.07,mt=sfMat(c),A=pgAcc(),W=pgAcc(),F=pgAcc();
    rbox(F,TY(0,PH/2,0),L-.16,PH,D-.16,.01,0);
    rbox(A,TY(0,PH+.11,0),L-2*AW+.01,.22,D-.01,.02,0);rbox(A,TY(0,PH+.29,D/2-.08),L-2*AW+.01,.58-PH,.16,.03,.003);
    [-1,1].forEach(s=>rbox(A,TY(s*(L/2-AW/2),PH+.21,0),AW,.42,D,.035,.002));
    const n=L>2.5?2:1;cushions(A,W,-L/2+AW,L/2-AW,n,PH+.22+.07,.15,-.07,D-.16,PH+.22+.14+.17,.36,.2,D/2-.16-.1,-.2,.05,.012);
    const PL=pgAcc();[-1,1].forEach(s=>rbox(PL,TY(s*(L/2-AW-.26),PH+.22+.15+.19,D/2-.4,s*.18,-.22,s*.06),.4,.38,.11,.05,.03));
    {const b=BABYLON.Color3.FromHexString((c.cc||(RZC.sf.vs[c.v||'beige']||RZC.sf.vs.beige)[0])),lum=b.r*.3+b.g*.59+b.b*.11,k=lum>.45?.62:1.7,h='#'+[b.r,b.g,b.b].map(v=>Math.round(Math.min(1,v*k)*255).toString(16).padStart(2,'0')).join('');fin(r,c,PL,sfMat({v:'gris',cc:h}))}
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,F,fMat(c.f||'noir'))};
  /* Scandinave : bras arrondis, coussins séparés, pieds fuselés en chêne inclinés */
  const scandi=(r,c)=>{const L=sL(c),D=.86,AW=.1,leg=.2,mt=sfMat(c),A=pgAcc(),W=pgAcc(),LG=pgAcc();
    rbox(A,TY(0,leg+.07,0),L-.01,.14,D-.01,.035,0);rbox(A,TY(0,leg+.29,D/2-.06),L-2*AW+.02,.44,.12,.04,.003);
    [-1,1].forEach(s=>rbox(A,TY(s*(L/2-AW/2),leg+.24,0),AW,.34,D,.05,.004));
    const n=nSeat(L-2*AW);cushions(A,W,-L/2+AW,L/2-AW,n,leg+.14+.065,.13,-.05,D-.13,leg+.14+.13+.2,.4,.15,D/2-.12-.08,-.1,.045,.01);
    const lx=L/2-.09,lz=D/2-.1;[[-lx,-lz],[lx,-lz],[-lx,lz],[lx,lz]].forEach(([x,z])=>pgTube(LG,[V(x,leg+.002,z),V(x+Math.sign(x)*.035,.003,z+Math.sign(z)*.03)],t=>.022*(1-.45*t),12));
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,LG,fMat(c.f||'chene'))};
  /* Modulaire : modules sans accoudoirs posés au sol, gros coussins */
  const modu=(r,c)=>{const L=sL(c),D=1.04,mt=sfMat(c),A=pgAcc(),W=pgAcc(),F=pgAcc(),n=Math.max(2,Math.round(L/.92)),wi=L/n;
    for(let i=0;i<n;i++){const x=-L/2+wi*(i+.5),cw=wi-.012;rbox(F,TY(x,.012,0),cw-.04,.024,D-.06,.006,0);rbox(A,TY(x,.024+.1,0),cw,.2,D,.04,.004);
      rbox(A,TY(x,.224+.1,-.08),cw-.01,.2,D-.17,.085,.022);rbox(A,TY(x,.224+.3,D/2-.15,0,-.16),cw-.01,.42,.28,.11,.03)}
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,F,fMat('noir'))};
  /* Angle : canapé + méridienne à droite (vu de face) */
  const angle=(r,c)=>{const L=Math.max(2,sL(c)),DC=1.62,D=.9,AW=.14,leg=.1,WC=.92,mt=sfMat(c),A=pgAcc(),W=pgAcc(),LG=pgAcc(),zb=DC/2,zm=zb-D/2;
    rbox(A,TY(-WC/2,leg+.08,zm),L-WC+.01,.16,D-.01,.02,0);rbox(A,TY(L/2-WC/2,leg+.08,0),WC,.16,DC,.02,0);
    rbox(A,TY(0,leg+.36,zb-.075),L,.56,.15,.03,.003);rbox(A,TY(-L/2+AW/2,leg+.27,zm),AW,.54,D,.03,.003);
    const n=nSeat(L-WC-AW);cushions(A,W,-L/2+AW,L/2-WC,n,leg+.16+.07,.14,zm-.07,D-.15,leg+.16+.14+.17,.38,.19,zb-.15-.11,-.14,.045,.01);
    rbox(A,TY(L/2-WC/2,leg+.16+.07,-.07),WC-.01,.14,DC-.15,.045,.01);rbox(A,TY(L/2-WC/2,leg+.16+.14+.17,zb-.15-.11,0,-.14),WC-.01,.38,.19,.055,.015);
    [[-L/2+.06,-zb+DC-D+.06],[-L/2+.06,zb-.06],[L/2-.06,-zb+.06],[L/2-.06,zb-.06],[L/2-WC+.06,-zb+.06]].forEach(([x,z])=>rbox(LG,TY(x,leg/2,z),.05,leg,.05,.008,0));
    fin(r,c,A,mt);fin(r,c,W,mt);fin(r,c,LG,fMat(c.f||'noir'))};
  /* Cube & tube : coussins cubiques maintenus par un cadre tubulaire chromé */
  const cube=(r,c)=>{const L=sL(c),D=.78,AW=.22,y0=.2,H=.68,mt=sfMat(c),A=pgAcc(),TB=pgAcc(),R=.012,tube=(a,b)=>pgTube(TB,[a,b],()=>R,10);
    rbox(A,TY(0,y0+.09,0),L-2*AW,.18,D-.04,.03,.002);const n=nSeat(L-2*AW);
    for(let i=0;i<n;i++){const wi=(L-2*AW)/n,x=-L/2+AW+wi*(i+.5);rbox(A,TY(x,y0+.18+.075,-.09),wi-.012,.15,D-.24,.035,.006);rbox(A,TY(x,y0+.18+.24,D/2-.12),wi-.012,.48,.2,.035,.004)}
    [-1,1].forEach(s=>rbox(A,TY(s*(L/2-AW/2),y0+.22,0),AW-.012,.44,D-.03,.035,.004));
    const X=L/2+R,Z=D/2+R,ya=y0-.005,yt=H-.03;[-1,1].forEach(s=>{tube(V(s*X,ya,-Z),V(s*X,ya,Z));tube(V(s*X,yt-.04,-Z),V(s*X,yt-.04,Z))});
    tube(V(-X,ya,-Z),V(X,ya,-Z));tube(V(-X,ya,Z),V(X,ya,Z));tube(V(-X,yt,Z),V(X,yt,Z));
    [[-X,-Z],[X,-Z],[-X,Z],[X,Z]].forEach(([x,z])=>tube(V(x,.012,z),V(x,(z>0?yt:yt-.04)+R,z)));
    fin(r,c,A,mt);fin(r,c,TB,fMat(c.f||'chrome'))};
  const ST={lounge,scandi,modu,angle,cube};const _box=RZK.sf;
  RZK.sf=function(r,c){const f=ST[c.st];if(f){try{return f(r,c)}catch(e){console.warn('[Galerie3D] canapé',c.st,e)}}return _box(r,c)};
  RZT.sf=c=>{const d=SFD[c.st]||SFD.box;return [c.st==='angle'?Math.max(2,sL(c)):sL(c),d[0],d[1]]};
  /* réglage « Style » dans la barre de l'objet */
  {const s=document.getElementById('rzop');if(s&&!document.getElementById('sfstl')){const w=document.createElement('label');w.id='sfstl';w.hidden=true;w.innerHTML='Style<select id="sfst">'+Object.entries(SFS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>';s.insertBefore(w,s.firstChild);
    document.getElementById('sfst').onchange=e=>{if(selC&&selC.k==='sf'){selC.st=e.target.value;buildChairs();try{selChair(selC)}catch(e){signale('fiche du meuble',e)}}}}}
  RZF.push(c=>{const g=$('sfstl'),t=c&&c.k==='sf';if(g){g.hidden=!t;if(t)$('sfst').value=c.st||'box'}});
  /* une tuile par style */
  window.SF_TILES=[['box','noir','chrome','<path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M3 11h3v4h12v-4h3v6H3zM5 17v2M19 17v2"/>'],['lounge','beige','noir','<path d="M3 15h18v3H3zM5 15v-4h14v4M3 18v-5h2M21 18v-5h-2M7 13l2-1"/>'],['scandi','gris','chene','<path d="M4 9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6H4zM6 12h12M6 15l-1 4M18 15l1 4"/>'],
    ['modu','beige','noir','<path d="M3 12h6v6H3zM9 12h6v6H9zM15 12h6v6h-6zM4 12V8h4v4M10 12V8h4v4M16 12V8h4v4"/>'],['angle','gris','noir','<path d="M3 7h18v5H3zM3 12h12v4H3zM15 12h6v8h-6zM3 16v2"/>'],['cube','noir','chrome','<path d="M5 10h14v6H5zM3 9h2v7H3zM19 9h2v7h-2zM3 18h18M4 18v2M20 18v2"/>']];
  window.addSofa=(st,v,f)=>{try{const VT=viewTarget(),e=VT.e,a=VT.a,dd=st==='angle'?2.8:2.4,c={id:'c'+Date.now(),k:'sf',st,v,f,L:st==='angle'?2.6:st==='modu'?2.8:2.2,x:e.m[0]+e.d[0]*a+e.n[0]*dd,z:e.m[1]+e.d[1]*a+e.n[1]*dd,ry:Math.atan2(-e.n[0],-e.n[1])};chairs.push(c);buildChairs();try{selChair(c)}catch(e){signale('fiche du meuble',e)}}catch(e){console.warn('[Galerie3D] canapé',e)}}}

