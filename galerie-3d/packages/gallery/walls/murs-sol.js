function buildRoom(){salle();etapes('salle')}
/* v122 : fabrique un morceau de mur ou de plinthe : prisme coupé en onglet exact avec les murs voisins, texture à l'échelle sur toutes les faces */
function prismeMur({L0,L1,R,cum,e,kh,ne,pe}){return (mat,q0,q1,y0,y1,Z0=0,Z1=.2,met=false)=>{const kOf=nb=>{const den=e.d[0]*nb.n[0]+e.d[1]*nb.n[1];if(Math.abs(den)<.05)return 0;return Math.max(-8,Math.min(8,((e.n[0]*nb.n[0]+e.n[1]*nb.n[1])-1)/den))},kA=kOf(pe),kB=kOf(ne),T=Z1,
          X=(x,t)=>Math.abs(x-L0)<1e-6?-(e.len/2+t*kB):Math.abs(x-L1)<1e-6?(e.len/2-t*kA):x,a0=X(q0,Z0),a1=X(q1,Z0),bb=(()=>{let u=X(q0,T),v=X(q1,T);if((v-u)*(a1-a0)<=0)u=v=(u+v)/2;return [u,v]})(),b0=bb[0],b1=bb[1],
          pos=[],ind=[],nor=[],uv=[],U=met?x=>-x:x=>(cum+e.len/2-x)/e.wl,Hh=met?1:Math.max(.5,SALLE.hauteur-kh),Vv=met?y=>y:y=>(y-kh)/Hh,sU=met?1:1/e.wl,
          quad=(Pq,N,UV)=>{const o=pos.length/3;Pq.forEach(p=>pos.push(p[0],p[1],p[2]));UV.forEach(t=>uv.push(t[0],t[1]));for(let k=0;k<4;k++)nor.push(N[0],N[1],N[2]);
            const e1=[Pq[1][0]-Pq[0][0],Pq[1][1]-Pq[0][1],Pq[1][2]-Pq[0][2]],e2=[Pq[2][0]-Pq[0][0],Pq[2][1]-Pq[0][1],Pq[2][2]-Pq[0][2]],cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],dt=cr[0]*N[0]+cr[1]*N[1]+cr[2]*N[2];
            ind.push(...(dt<0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))},
          cx=(a0+a1+b0+b1)/4,side=(xa,xb)=>{let px=-(T-Z0),pz=xb-xa;const mx=(xa+xb)/2-cx;if(px*mx<0||(Math.abs(mx)<1e-9&&px<0)){px=-px;pz=-pz}const l=Math.hypot(px,pz)||1;return [px/l,0,pz/l]};
        quad([[a0,y0,Z0],[a1,y0,Z0],[a1,y1,Z0],[a0,y1,Z0]],[0,0,-1],[[U(a0),Vv(y0)],[U(a1),Vv(y0)],[U(a1),Vv(y1)],[U(a0),Vv(y1)]]);
        quad([[b0,y0,T],[b1,y0,T],[b1,y1,T],[b0,y1,T]],[0,0,1],[[U(b0),Vv(y0)],[U(b1),Vv(y0)],[U(b1),Vv(y1)],[U(b0),Vv(y1)]]);
        {const N=side(a0,b0),u0=U(a0),du=Math.hypot(b0-a0,T-Z0)*sU;quad([[a0,y0,Z0],[b0,y0,T],[b0,y1,T],[a0,y1,Z0]],N,[[u0,Vv(y0)],[u0+du,Vv(y0)],[u0+du,Vv(y1)],[u0,Vv(y1)]])}
        {const N=side(a1,b1),u0=U(a1),du=Math.hypot(b1-a1,T-Z0)*sU;quad([[a1,y0,Z0],[b1,y0,T],[b1,y1,T],[a1,y1,Z0]],N,[[u0,Vv(y0)],[u0+du,Vv(y0)],[u0+du,Vv(y1)],[u0,Vv(y1)]])}
        quad([[a0,y1,Z0],[a1,y1,Z0],[b1,y1,T],[b0,y1,T]],[0,1,0],[[U(a0),0],[U(a1),0],[U(b1),(T-Z0)/Hh],[U(b0),(T-Z0)/Hh]]);
        quad([[a0,y0,Z0],[a1,y0,Z0],[b1,y0,T],[b0,y0,T]],[0,-1,0],[[U(a0),0],[U(a1),0],[U(b1),(T-Z0)/Hh],[U(b0),(T-Z0)/Hh]]);
        const m=new BABYLON.Mesh('wp',scene),vd=new BABYLON.VertexData();vd.positions=pos;vd.indices=ind;vd.normals=nor;vd.uvs=uv;vd.applyToMesh(m,true);m.parent=R;m.material=mat;return m}}
/* éclairage continu entre deux murs presque alignés */
function lisserAngles({e,ne,pe,w}){const tA=Math.abs(e.d[0]*pe.n[0]+e.d[1]*pe.n[1]),tB=Math.abs(ne.d[0]*e.n[0]+ne.d[1]*e.n[1]);
       if(!e.circ&&(tA<.5||tB<.5)&&(tA>.001||tB>.001)){const nm=w.getVerticesData(BABYLON.VertexBuffer.NormalKind).slice(),ps=w.getVerticesData(BABYLON.VertexBuffer.PositionKind),
         loc=(nb)=>[-(nb.n[0]*e.d[0]+nb.n[1]*e.d[1]),-(nb.n[0]*e.n[0]+nb.n[1]*e.n[1])];
        for(let v=0;v<nm.length/3;v++){if(nm[v*3+2]>-.9)continue;const left=ps[v*3]<0,nb=left?ne:pe,ok=left?tB<.5:tA<.5;if(!ok)continue;const l=loc(nb);if(l[1]>=0)continue;
          let x=nm[v*3]*.0+l[0],z=-1+l[1];const k=Math.hypot(x,z)||1;nm[v*3]=x/k;nm[v*3+2]=z/k}
        w.setVerticesData(BABYLON.VertexBuffer.NormalKind,nm,false)}}
/* v99 : une fenêtre : allège, linteau, cadre, vitrage, lumière du jour et plinthe continue */
function poserFenetre({A,P,R,c,e,ha,i,kh,wd}){
  /* perçage en travers d'une cloison (Formes › Percer, sens X ou Z) : sous le trou, au-dessus, et la plinthe qui continue ; les parois sont posées par percerParois */
  /* mur sous et sur une ouverture : texture à la même échelle et au même endroit que sur le reste du mur, sinon on voit la découpe */
  let cum=0;for(let k=0;k<e.i;k++)cum+=SALLE.geo.E[e.o+k].len;/* même fabrication que les autres morceaux du mur, bouts droits : une boîte posait la texture à l'envers */const prisme=prismeMur({L0:NaN,L1:NaN,R,cum,e,kh,ne:e,pe:e}),
    bloc=(y0,y1)=>{const m=prisme(wmat(i),c-ha,c+ha,y0,y1);m.receiveShadows=true;return m};
  if(wd.t){const bas=wd.y,haut=wd.y+wd.hh;SALLE.geo.WIN.push({wall:i,a:wd.a,hw:ha,y:(bas+haut)/2,hh:wd.hh/2,t:1});
    if(bas>kh)bloc(kh,bas);if(SALLE.hauteur-haut>.005)bloc(haut,SALLE.hauteur);
    if(kh){const b=Box({width:wd.w,height:kh,depth:.15});b.parent=R;b.position.set(c,kh/2,.125);b.material=skirt;P(skD,wd.w,.005,.15,c,.0025,.12)}return}
  /* ouverture ajoutée : le mur est coupé du sol au plafond ; avec un toit, 10 cm de linteau, comme l'ouverture principale */
  if(wd.o){const top=SALLE.hauteur-(SALLE.geo.rOn?.1:0),EC=edgeCol(i);SALLE.geo.WIN.push({wall:i,a:wd.a,hw:ha,y:SALLE.hauteur/2,hh:SALLE.hauteur/2,o:1});if(SALLE.hauteur-top>.005)bloc(top,SALLE.hauteur);
    ombreOuverture(R,c+ha,-1,kh,top);ombreOuverture(R,c-ha,1,kh,top);if(EC)[c+ha+.003,c-ha-.003].forEach(x=>{P(edgeM(EC),.006,top,.2,x,top/2,.1).isPickable=false});
    const g=A(new BABYLON.TransformNode('gap'+wd.ix,scene));g.position.set(e.m[0]+e.d[0]*wd.a,0,e.m[1]+e.d[1]*wd.a);g.rotation.y=R.rotation.y;doorGlow(g,{a:0,w:wd.w});return}const sy=Math.max(kh,wd.y),top=Math.min(SALLE.hauteur-(SALLE.geo.rOn?.1:.05),sy+wd.hh),gh=top-sy,gy=(sy+top)/2,fw=Math.min(wd.f,wd.w/3,gh/3),fm=winFrameMat(wd.c),md={wall:i,win:wd.ix},T2=b=>{b.metadata=md;return b},V2=b=>{SALLE.geo.VIT.push(b);return b}/* ce que l'aperçu du plan 2D n'affiche pas */;if(gh<.1)return;
      SALLE.geo.WIN.push({wall:i,a:wd.a,hw:ha,y:gy,hh:gh/2});
      if(sy>kh)T2(bloc(kh,sy));if(SALLE.hauteur-top>.005)T2(bloc(top,SALLE.hauteur));
      V2(T2(P(fm,wd.w,fw,.12,c,sy+fw/2,.1)));V2(T2(P(fm,wd.w,fw,.12,c,top-fw/2,.1)));V2(T2(P(fm,fw,gh,.12,c-ha+fw/2,gy,.1)));V2(T2(P(fm,fw,gh,.12,c+ha-fw/2,gy,.1)));if(wd.w>1.4)V2(T2(P(fm,Math.max(.03,fw*.8),gh-2*fw,.07,c,gy,.1)));
      const lk=Math.max(0,Math.min(100,+wd.li))/100;const vitre=V2(T2(P(+wd.tr>0?(()=>{const x=e.m[0]+e.d[0]*wd.a,z=e.m[1]+e.d[1]*wd.a,s=typeof inRoom==='function'&&!inRoom(x+e.n[0]*.4,z+e.n[1]*.4)?-1:1,nx=e.n[0]*s,nz=e.n[1]*s;/* (nx,nz) : vers la salle ; la vitre est 10 cm en retrait */
        return VERRES.claire({clarte:lk,transparence:Math.min(100,+wd.tr)/100,point:V(x-nx*.005,gy,z-nz*.005)/* miroir au ras du mur : le cadre et l'épaisseur du mur n'y apparaissent pas */,dehors:V(-nx,0,-nz)},RZ.on?DEVQ():null)})():VERRES.voilee(lk),wd.w-2*fw,gh-2*fw,.01,c,gy,.1)));
      if(+wd.tr>0){vitre.alphaIndex=1;/* sans cet ordre, la vitre passait parfois devant son éclat */const n=wd.w>1.4?2:1,l=(wd.w-2*fw)/n;/* un éclat par vantail, juste devant la vitre */for(let j=0;j<n;j++)V2(T2(P(VERRES.bords(Math.min(100,+wd.tr)/100,l/(gh-2*fw)),l,gh-2*fw,.001,c-(wd.w-2*fw)/2+l*(j+.5),gy,.093))).alphaIndex=2}
      if(lk>0){const fx=winFX(),cx=e.m[0]+e.d[0]*wd.a,cz=e.m[1]+e.d[1]*wd.a;let nx=e.n[0],nz=e.n[1];if(typeof inRoom==='function'&&!inRoom(cx+nx*.4,cz+nz*.4)){nx=-nx;nz=-nz}const ry=Math.atan2(nx,nz),Lp=Math.min(4.5,1.2+gh*1.3);
        const fl=V2(A(BABYLON.MeshBuilder.CreatePlane('wpool',{width:wd.w*1.25,height:Lp},scene)));fl.rotation.set(Math.PI/2,ry,0);fl.position.set(cx+nx*(Lp/2+.02),.006,cz+nz*(Lp/2+.02));fl.material=winAdd(fx.pool,.6*lk,'p');fl.isPickable=false;
        const hl=V2(A(BABYLON.MeshBuilder.CreatePlane('whalo',{width:wd.w+1.1,height:gh+1.1},scene)));hl.rotation.y=ry;hl.position.set(cx+nx*.012,gy,cz+nz*.012);hl.material=winAdd(fx.halo,.28*lk,'h');hl.isPickable=false;
        if(SALLE.geo.WLc<4){const dl=new BABYLON.Color3(1,.98,.95),sp=new BABYLON.SpotLight('wl',V(cx+nx*.15,gy+gh*.3,cz+nz*.15),V(nx,-.6,nz).normalize(),Math.PI*.75,2,scene);sp.intensity=2.6*lk;sp.range=10;sp.diffuse=dl;sp.specular=dl.scale(.6);A(sp);SALLE.geo.WLc++}}
      /* v100 : la plinthe continue sous la fenêtre */
      if(!e.circ){const L=wd.w+.1,V4=(a,b)=>new BABYLON.Vector4(0,0,a,b),b=Box({width:L,height:kh,depth:.15,faceUV:[V4(L,kh),V4(L,kh),V4(.15,kh),V4(.15,kh),V4(L,.15),V4(L,.15)]});b.parent=R;b.position.set(c,kh/2,.125);b.material=skirt;P(skD,L,.005,.15,c,.0025,.12)}}
/* un morceau de mur plein, entre deux ouvertures, avec sa plinthe ; rend la face visible */
function morceauMur({E,L0,L1,P,R,e,ea,eb,gapI,i,kh,ne,pe,q}){/* v129 : rond = plus de morceaux de plinthe droits par facette (le cylindre lisse suffit) */const cum=(()=>{let c=0;for(let k=0;k<e.i;k++)c+=E[e.o+k].len;return c})(),smx=cum+e.len/2-q[0],smn=cum+e.len/2-q[1],
        fuv=[0,1,2,3,4,5].map(f=>f===1||f===0?new BABYLON.Vector4(smn/e.wl,0,smx/e.wl,1):(f===2||f===3)?new BABYLON.Vector4(smn/e.wl,0,smn/e.wl+.2/e.wl,1):(f===4||f===5)?new BABYLON.Vector4(smn/e.wl,0,smx/e.wl,.2/Math.max(.5,SALLE.hauteur-kh)):new BABYLON.Vector4(0,0,1,1));/* v121 : bouts et dessus du mur avec la texture à la même échelle que la face (plus de rayures ni d'effet de rebord) */
      /* v122 : mur = prisme coupé en onglet exact avec ses voisins (quel que soit l'angle) : plus de bout de dalle qui dépasse, arêtes franches ; texture à l'échelle sur toutes les faces */
      const prism=prismeMur({L0,L1,R,cum,e,kh,ne,pe});
      const w=e.circ?P(wmat(i),q[1]-q[0],SALLE.hauteur-kh,.2,(q[0]+q[1])/2,kh+(SALLE.hauteur-kh)/2,.1,fuv):prism(wmat(i),q[0],q[1],kh,SALLE.hauteur);
      /* v123 : plinthe coupée en onglet comme le mur (plus de bout qui dépasse ou qui manque dans les angles) */
      if(!e.circ){if(S.solid){/* v126 : plinthe des formes pleines construite d'un seul tenant plus bas */}else{prism(skirt,q[0],q[1],0,kh,.05,.2,true);prism(skD,q[0],q[1],0,.005,.045,.195,true)}}/* v125 : forme pleine = plinthe peu profonde (les petites formes pointues ne se croisent plus) */
      {lisserAngles({e,ne,pe,w})}const EC=edgeCol(i);if(EC&&!e.circ&&!e.ol&&e.len<=.45){const b=P(edgeM(EC),e.len,SALLE.hauteur-kh,.004,0,kh+(SALLE.hauteur-kh)/2,-.002);b.isPickable=false}
      if(EC&&!e.circ&&!S.solid){const cap=(...a)=>{const b=P(edgeM(EC),...a);b.isPickable=false;return b};cap(q[1]-q[0],.006,.2,(q[0]+q[1])/2,SALLE.hauteur+.003,.1);
        /* côtés peints de l'ouverture : marqués, car un linteau (avec un toit) les masque — voir raccord.js */
        if(gapI>=0&&i===gapI-1&&Math.abs(q[0]-L0)<1e-6)cap(.006,SALLE.hauteur-kh,.2,q[0]-.003,kh+(SALLE.hauteur-kh)/2,.1).metadata={chantOuv:1};if(gapI>=0&&i===gapI&&Math.abs(q[1]-L1)<1e-6)cap(.006,SALLE.hauteur-kh,.2,q[1]+.003,kh+(SALLE.hauteur-kh)/2,.1).metadata={chantOuv:1}}
      /* côtés de l'ouverture : ombre du tableau et arête, sinon le rebord paraît plat */
      /* en deux parts : jusqu'au linteau, puis les 10 cm du haut (sans toit, pas de linteau : ils restaient clairs) */
      if(!S.solid&&gapI>=0){const ombre=(x,s)=>{ombreOuverture(R,x,s,kh,SALLE.hauteur-.1);ombreOuverture(R,x,s,SALLE.hauteur-.1,SALLE.hauteur,{chantOuv:1})};if(i===gapI-1&&Math.abs(q[0]-L0)<1e-6)ombre(q[0],-1);if(i===gapI&&Math.abs(q[1]-L1)<1e-6)ombre(q[1],1)}
      w.metadata={wall:i};w.checkCollisions=true;w.receiveShadows=true;let vis=w;if(e.circ)w.isVisible=false;else if(S.solid){w.isVisible=false;const xa=Math.abs(q[0]-L0)<1e-6?-e.len/2:q[0],xb=Math.abs(q[1]-L1)<1e-6?e.len/2:q[1];/* v125 : face visible d'une forme pleine : exactement d'un sommet à l'autre (plus de dépassement de 20 cm dans les angles) */
        vis=BABYLON.MeshBuilder.CreatePlane('wq',{width:Math.max(.01,xb-xa),height:SALLE.hauteur,frontUVs:new BABYLON.Vector4((cum+e.len/2-xb)/e.wl,0,(cum+e.len/2-xa)/e.wl,1),sideOrientation:BABYLON.Mesh.DEFAULTSIDE},scene);vis.parent=R;vis.position.set((xa+xb)/2,SALLE.hauteur/2,0);vis.material=wmat(i);vis.metadata={wall:i};vis.receiveShadows=true}if(ea>0&&Math.abs(q[1]-L1)<1e-6&&Math.abs(e.d[0]*pe.n[0]+e.d[1]*pe.n[1])>.45)aoStrip(R,e.len/2,-1);if(eb>0&&Math.abs(q[0]-L0)<1e-6&&Math.abs(ne.d[0]*e.n[0]+ne.d[1]*e.n[1])>.45)aoStrip(R,-e.len/2,1);return vis}
/* un mur de la salle (une arête du plan) : dalle de 20 cm d'épaisseur, fenêtres, plinthe */
function murArete({A,E,e,gapI,i,kh,winsFor}){const R=A(new BABYLON.TransformNode('e'+i,scene));R.position.set(e.m[0],0,e.m[1]);R.rotation.y=Math.atan2(-e.n[0],-e.n[1]);
    const P=(m,w,hh,d,x,y,z,fuv)=>{const b=Box(fuv?{width:w,height:hh,depth:d,faceUV:fuv}:{width:w,height:hh,depth:d});b.parent=R;b.position.set(x,y,z);b.material=m;return b};
    const pe=E[e.o+(e.i+e.c-1)%e.c],ne=E[e.o+(e.i+1)%e.c],ea=(e.d[0]*pe.n[0]+e.d[1]*pe.n[1])>0?.2:0,eb=(ne.d[0]*e.n[0]+ne.d[1]*e.n[1])>0?.2:0;e.wl=e.len+ea+eb;
    const sx=(ea-eb)/2,L0=sx-e.wl/2,L1=sx+e.wl/2;let segs=[[L0,L1]];
    /* v99 : fenêtre = le mur est coupé de part et d'autre, avec une allège dessous, un linteau dessus, un cadre et un vitrage */
    winsFor(i,e).forEach(wd=>{const c=-wd.a,ha=wd.w/2;segs=segs.flatMap(([s0,s1])=>{if(c+ha<=s0||c-ha>=s1)return[[s0,s1]];const o=[];if(c-ha-s0>.01)o.push([s0,c-ha]);if(s1-(c+ha)>.01)o.push([c+ha,s1]);return o});
      poserFenetre({A,P,R,c,e,ha,i,kh,wd})});
    WALLP[i]=segs.filter(q=>q[1]-q[0]>.01).map(q=>{return morceauMur({E,L0,L1,P,R,e,ea,eb,gapI,i,kh,ne,pe,q})});WALLM[i]=WALLP[i][0];
    /* allèges et linteaux : éclairés comme le reste du mur (les projecteurs des tableaux n'éclairent que les morceaux de cette liste) */const mt=wmat(i);R.getChildMeshes(true).forEach(m=>{if(m.material===mt&&m.isVisible&&!WALLP[i].includes(m))WALLP[i].push(m)});
    }
/* ronds : cylindre lisse inscrit dans le polygone, plinthe en retrait de 5 cm et liseré sombre */
function murRond({A,E,circ,kh,li,loopStart,p}){if(!circ[li])return;const {x0,x1,z0,z1}=bboxOf(p),cx=(x0+x1)/2,cz=(z0+z1)/2,k=Math.cos(Math.PI/24),rx=(x1-x0)/2*k,rz=(z1-z0)/2*k;
    const cy=(ax,az,hh,y,m)=>{const c=BABYLON.MeshBuilder.CreateCylinder('cyl',{diameter:1,height:hh,tessellation:Math.max(96,Math.min(256,Math.round(Math.max(ax,az)*48)))},scene);c.scaling.set(2*ax,1,2*az);c.position.set(cx,y,cz);c.material=m;c.isPickable=false;A(c);return c};
    const body=cy(rx,rz,SALLE.hauteur-kh,kh+(SALLE.hauteur-kh)/2,wmat(loopStart[li]));body.receiveShadows=true;body.metadata={wallsel:loopStart[li]};body.isPickable=true;cy(rx-.05,rz-.05,kh,kh/2,skirt);cy(rx-.045,rz-.045,.005,.0025,skD);
    E.forEach((e,j)=>{if(e.o===loopStart[li]&&WALLP[j])WALLP[j].push(body)})}
/* perçages en travers (q.tr, sur une forme posée dans la pièce) : {ax: sens du trou, d: décalage depuis le milieu de la forme, y: bas, w, h: taille}.
   Les faces perpendiculaires au sens sont percées, à 20 cm au moins de leurs bouts (l'épaisseur des faces voisines). Trous rectangulaires seulement */
/* une face peut être faite de plusieurs pans alignés (formes réunies, point ajouté) : ils comptent pour une seule face.
   segs : [{p (position de la face sur l'axe percé), lo, hi (étendue en travers)}] */
function facesAlignees(segs){const F=[];segs.slice().sort((a,b)=>a.p-b.p||a.lo-b.lo).forEach(s=>{const f=F.find(f=>Math.abs(f.p-s.p)<.01&&s.lo<=f.hi+.01&&s.hi>=f.lo-.01);
  if(f){f.lo=Math.min(f.lo,s.lo);f.hi=Math.max(f.hi,s.hi);f.segs.push(s)}else F.push({p:s.p,lo:s.lo,hi:s.hi,segs:[s]})});return F}
/* ce qu'un trou traverse dans une forme : ses faces percées, rangées par position, et la hauteur vraiment percée (hh<.05 : aucune).
   pts : contour de la forme ; cotes : ses côtés [{i,m,n,d,len}]. La 3D et le plan passent par ici : ils montrent les mêmes trous */
function facesPercees(t,pts,cotes){const x=t.ax==='x',m=x?0:1,o=1-m,v=pts.map(p=>p[o]),pos=(Math.min(...v)+Math.max(...v))/2+t.d,g=pos-t.w/2,dr=pos+t.w/2,y=Math.max(SKH()+.02,Math.min(t.y,SALLE.hauteur-.2)),segs=[];
  cotes.forEach(e=>{if(Math.abs(e.n[m])<.95)return;const d=Math.abs(e.d[o])*e.len/2;segs.push({i:e.i,p:e.m[m],lo:e.m[o]-d,hi:e.m[o]+d})});
  return {x,o,pos,g,dr,y,hh:Math.min(t.h,SALLE.hauteur-.1-y),faces:facesAlignees(segs).filter(f=>!(g<f.lo+.2-1e-6||dr>f.hi-.2+1e-6))}}
function trousEnTravers(E,LP,loopStart){const faces={},tunnels=[];if(S.solid||!Array.isArray(S.rects))return {faces,tunnels};
  LP.forEach((pts,li)=>{const q=li&&S.rects[li];if(!q||!Array.isArray(q.tr)||q.t==='circle')return;const cotes=E.map((e,i)=>({...e,i})).filter(e=>!e.ol&&e.o===loopStart[li]);
    q.tr.forEach(t=>{const {x,o,pos,g,dr,y,hh,faces:F}=facesPercees(t,pts,cotes),L=[];if(hh<.05)return;
      F.forEach(f=>{f.segs.forEach(s=>{const u=Math.max(g,s.lo),v=Math.min(dr,s.hi);if(v-u<.005)return;const e=E[s.i];(faces[s.i]=faces[s.i]||[]).push({t:1,a:((u+v)/2-e.m[o])*e.d[o],w:v-u,y,hh})});L.push({i:f.segs[0].i,p:f.p})});
      /* déjà rangées par position */for(let k=0;k+1<L.length;k+=2)tunnels.push({x,pos,y,hh,w:t.w,p0:L[k].p,p1:L[k+1].p,i:L[k].i})})});
  return {faces,tunnels}}
/* les quatre parois du tunnel, d'une face à l'autre : on ne voit pas l'intérieur creux de la forme */
function percerParois({x,pos,y,hh,w,p0,p1,i},A){const long=p1-p0-.004,mid=(p0+p1)/2,ep=.006,
  paroi=(l,ht,dp,yy)=>{const b=A(Box(x?{width:long,height:ht,depth:l}:{width:l,height:ht,depth:long},'trou'));b.position.set(x?mid:pos+dp,yy,x?pos+dp:mid);b.material=wmat(i);b.isPickable=false;b.receiveShadows=true};
  paroi(w,ep,0,y+ep/2);paroi(w,ep,0,y+hh-ep/2);[-1,1].forEach(s=>paroi(ep,hh,s*(w/2-ep/2),y+hh/2))}
/* les murs, dans l'ordre de leurs numéros : les côtés du plan (celui de l'ouverture compte pour deux), puis les cloisons et volumes */
function aretes(){const pts=PL(),E=[];
  const LP=S.solid&&S.plan?HL():[pts,...HL()],circ=(S.rm&&S.rects&&(S.solid||(S.rects[0]&&S.rects[0].base)))?S.rects.map(q=>q.t==='circle'&&!q.base):[]/* v130 : une colonne ronde dans une salle est aussi un vrai cylindre lisse */,loopStart=[];LP.forEach((p,li)=>{loopStart[li]=E.length;const o=E.length,c=p.length;p.forEach((a,i)=>{const q=p[(i+1)%c],dx=q[0]-a[0],dz=q[1]-a[1],len=Math.hypot(dx,dz)||1e-6,d=[dx/len,dz/len];
    E.push({m:[(a[0]+q[0])/2,(a[1]+q[1])/2],d,n:[-d[1],d[0]],len,o,c,i,circ:circ[li],ol:li===0&&!S.solid})})});
  let gap=null,gapI=-1;
  if(!S.solid){const di=Math.min(S.door.e,pts.length-1),e0=E[di],W0=Math.min(S.door.w||3.5,e0.len-.6);
    if(W0>.5){const lim=e0.len/2-W0/2-.2,ag=Math.max(-lim,Math.min(lim,S.door.a)),mk=(t0,t1)=>{const mid=(t0+t1)/2;return {m:[e0.m[0]+e0.d[0]*mid,e0.m[1]+e0.d[1]*mid],d:e0.d,n:e0.n,len:t1-t0,circ:false,ol:true}},A1=mk(-e0.len/2,ag-W0/2),A2=mk(ag+W0/2,e0.len/2);
      if(A1.len>.2&&A2.len>.2){E.splice(di,1,A1,A2);gap={e:e0,a:ag,W:W0};gapI=di+1;const cnt=pts.length+1;for(let k=0;k<cnt;k++){E[k].o=0;E[k].c=cnt;E[k].i=k}for(let k=cnt;k<E.length;k++)E[k].o+=1;for(let li=1;li<loopStart.length;li++)loopStart[li]+=1}}}
  return {pts,LP,E,circ,loopStart,gap,gapI}}
/* Déplacer l'ouverture change les numéros des murs (av, ap : murs avant et après). Ce qui est attaché à un mur le suit d'après sa vraie position */
const memeLigne=(e,q)=>e.n[0]*q.n[0]+e.n[1]*q.n[1]>.999&&Math.abs((q.m[0]-e.m[0])*e.n[0]+(q.m[1]-e.m[1])*e.n[1])<.02;
/* couleurs, matières, noms et tranches : chaque mur reprend ceux de l'ancien mur qu'il recouvre le plus ; avant (annuler) : celles d'un mur qui n'existait plus */
function suivreCouleurs(av,ap,avant){const de=ap.map(e=>{let b=-1,m=-1e9;av.forEach((q,j)=>{if(!memeLigne(e,q))return;const t=surMur(e,q.m[0],q.m[1]),c=Math.min(e.len/2,t+q.len/2)-Math.max(-e.len/2,t-q.len/2);if(c>m){m=c;b=j}});return avant&&m<=1e-6?-1:b});
  if(de.length===av.length&&de.every((j,i)=>i===j))return;
  [SF,S.wn,S.weW].forEach((o,n)=>{if(!o)return;const v={...o},a=avant&&avant[n]||{};Object.keys(o).forEach(k=>{if(+k>=0)delete o[k]});de.forEach((j,i)=>{const x=j<0?a[i]:v[j];if(x!==undefined)o[i]=x&&typeof x==='object'?{...x}:x})})}
/* œuvres, textes et croix : même endroit dans la salle ; s'ils sont pris par l'ouverture, juste à côté */
function suivreMurs(av,ap){suivreCouleurs(av,ap);
  [[blocs(),o=>hx(o).w],[EXPO.textes,o=>o.w/200],[S.crosses||[],()=>0]].forEach(([L,demi])=>L.forEach(o=>{const q=av[o.wall];if(!q)return;const x=q.m[0]+q.d[0]*o.a,z=q.m[1]+q.d[1]*o.a,w=demi(o);let b=null;
    ap.forEach((e,i)=>{if(!memeLigne(e,q))return;const t=surMur(e,x,z),c=Math.max(0,Math.abs(t)-bordMur(i,w,0,ap));if(!b||c<b.c-1e-6||(c<b.c+1e-6&&Math.abs(t)<Math.abs(b.t)))b={i,t,c}});
    if(!b)return;o.wall=b.i;if(b.c>1e-6){const l=Math.max(0,bordMur(b.i,w,.2,ap));o.a=Math.max(-l,Math.min(l,b.t))}else if(Math.abs(b.t-o.a)>1e-6)o.a=b.t}));
  if(S.crosses)S.crossN=ap.length}
/* hauteur du centre pour qu'un objet de demi-hauteur H tienne entre le sol et le haut du mur */
const bornerY=(y,H)=>2*H>=SALLE.hauteur?SALLE.hauteur/2:Math.max(H,Math.min(SALLE.hauteur-H,y));
/* mur raccourci, abaissé ou disparu : œuvres et textes ramenés dans le mur ; ce qui tient ne bouge pas */
function tenirObjet(o,L,H){if(o.wall<0)return;if(!SALLE.geo.E[o.wall]){o.wall=-1;return}
    if(Math.abs(o.a)>bordMur(o.wall,L,0)+1e-6){const l=Math.max(0,bordMur(o.wall,L));o.a=Math.max(-l,Math.min(l,o.a))}
    const y=o.y||1.5;if(y-H<-1e-6||y+H>SALLE.hauteur+1e-6)o.y=bornerY(y,H)}
const tenirTexte=t=>tenirObjet(t,t.w/200,(t.h||0)/200);
/* taille choisie (fiche, éditeur ou poignées) : un texte ou une affiche ne dépasse pas son mur, comme un tableau ; les proportions de l'affiche sont gardées.
   lettres : les lettres suivent (poignées). La hauteur d'un texte seul vient de ses lignes : elle n'est pas forcée. Rend true si quelque chose a changé */
function ajusterTexte(t,lettres){if(t.wall<0||!SALLE.geo.E[t.wall])return false;const av=[t.w,t.a,t.y]+'',P=t.kind==='poster'||!!t.img,k=Math.min(1,200*(bordMur(t.wall,99,0)+99)/t.w,P&&t.h?100*SALLE.hauteur/t.h:1);
  if(k<1){const r=v=>Math.round(v*k*100)/100;t.w=r(t.w);if(P)t.h=r(t.h);if(lettres){t.size=r(t.size);(t.lines||[]).forEach(l=>{if(l.size)l.size=r(l.size)})}notify((P?'Affiche réduite':'Texte réduit')+' à la taille du mur.')}
  tenirTexte(t);return av!==[t.w,t.a,t.y]+''}
/* texte construit plus haut que le mur (lettres énormes, ou trop de lignes) : ses lettres rétrécissent jusqu'à ce qu'il tienne ; avant, il traversait le sol et le plafond */
function tenirLettres(t){if(t.wall<0||t.kind==='poster'||t.img)return;let n=0;while(t.h>100*SALLE.hauteur+.1&&n<40){const k=Math.min(.95,Math.max(.1,100*SALLE.hauteur/t.h)),r=v=>Math.max(.5,Math.floor(v*k*10)/10);t.size=r(t.size);(t.lines||[]).forEach(l=>{if(l.size)l.size=r(l.size)});n++;buildTexts()}
  if(n){tenirTexte(t);buildTexts();notify('Lettres réduites : le texte était plus haut que le mur.')}}
/* hauteur la plus basse possible pour les murs : 2,4 m, et jamais moins que l'objet le plus haut, qui traverserait le plafond.
   Un tableau ou un texte compte pour sa taille, pas pour sa place : accroché trop haut, il descend avec le mur (tenirSurMurs). m : hauteur, quoi : l'objet qui l'impose */
function hauteurMini(){const L=[[2.4,'']];blocs().forEach(w=>{if(w.wall>=0)L.push([2*hx(w).h,w instanceof Bloc?'une pile de tableaux':'un tableau'])});EXPO.textes.forEach(t=>{if(t.wall>=0)L.push([(t.h||0)/100,t.kind==='poster'?'une affiche':'un texte'])});EXPO.cubes.forEach(b=>L.push([b.h/100,'un cube']));
  EXPO.meubles.forEach(c=>{if(c._n&&!c._n.isDisposed())L.push([c._n.getHierarchyBoundingVectors().max.y,'un meuble'])});
  const [v,quoi]=L.reduce((a,b)=>b[0]>a[0]+1e-6?b:a);return {m:Math.ceil(v*100-1e-6)/100,quoi}}
/* mur devenu trop étroit pour un tableau : il va sur un autre mur */
function tenirSurMurs(){const sortis=blocs().filter(w=>w.wall>=0&&tropEtroit(w.wall,hx(w).w));sortis.forEach(w=>w.wall=-1);
  const orphelins=EXPO.textes.filter(t=>t.wall>=0&&!SALLE.geo.E[t.wall]);blocs().forEach(w=>{const A=hx(w);tenirObjet(w,A.w,A.h)});EXPO.textes.forEach(t=>{if(!orphelins.includes(t))tenirTexte(t)});
  if(sortis.length){sortis.forEach(placeFree);notify(sortis.length>1?'Mur trop étroit : '+sortis.length+' tableaux changent de mur.':'Mur trop étroit : un tableau change de mur.')}orphelins.forEach(reposerTexte)}
/* texte ou affiche dont le mur n'existe plus : place libre sur un autre mur, sinon le plus long. Un texte n'a pas de catalogue : décroché, il était invisible et perdu */
function reposerTexte(t){t.wall=-1;const T={w:t.w,h:t.h||40},A=hx(T),q=freeSpot(T,(wi,a,y)=>EXPO.textes.some(o=>o!==t&&o.wall===wi&&Math.abs(o.a-a)<A.w+o.w/200+GAP&&Math.abs(o.y-y)<A.h+(o.h||40)/200+GAP));
  if(q){t.wall=q.wall;t.a=q.a;t.y=q.y}else{t.wall=SALLE.geo.E.reduce((b,e,i,E)=>e.len>E[b].len?i:b,0);t.a=0;tenirTexte(t)}}
function salle(){const kh=SKH();/* hauteur des plinthes : le mur commence au-dessus */
  {SALLE.changer({hauteur:MODULES.hauteurDesMurs(S.wh)});const ph=document.getElementById('pwh');if(ph&&document.activeElement!==ph)ph.value=String(SALLE.hauteur).replace('.',',')}
  viderSalle();if(winUI.fill)try{winUI.fill()}catch(e){signale('fenêtres',e)}setTimeout(()=>{try{winRelocate()}catch(e){signale('salle',e)}},0);setTimeout(()=>{try{buildRoof()}catch(e){signale('toit',e)}},0);
  const {pts,LP,E,circ,loopStart,gap,gapI}=aretes();
  const {x0,x1,z0,z1}=bboxOf(pts);
  SALLE.changer({geo:{pts,E,bw:x1-x0,bh:z1-z0,H:S.solid?LP:null,gapI,gap}});const A=m=>{room.push(m);return m};
  VERRES.liberer();SALLE.geo.WIN=[];SALLE.geo.VIT=[];SALLE.geo.WLc=0;SALLE.geo.rOn=!!(S.roof&&S.roof.t&&S.roof.t!=='none');/* salle construite avec ou sans toit : règle le haut des fenêtres */const winsFor=(i,e)=>{if(S.solid||!e.ol||!Array.isArray(S.win))return[];const o=[];S.win.forEach((w,ix)=>{let k=w.e|0,dec=0;if(gapI>=0){const di=gapI-1;if(k===di){/* mur de l'ouverture principale, coupé en deux : seules les ouvertures ajoutées s'y reportent */if(!w.o||i!==di&&i!==di+1)return;dec=(e.m[0]-gap.e.m[0])*e.d[0]+(e.m[1]-gap.e.m[1])*e.d[1];k=i}else if(k>di)k+=1}if(k!==i)return;
    if(w.o){const l=Math.max(.3,+w.w||1.5),a0=Math.max(-e.len/2,(+w.a||0)-dec-l/2),a1=Math.min(e.len/2,(+w.a||0)-dec+l/2);if(a1-a0>=.2)o.push({ix,o:1,a:(a0+a1)/2,w:a1-a0,y:0,hh:SALLE.hauteur});return}const ww=Math.max(.3,Math.min(+w.w||1.2,e.len)),lim=Math.max(0,e.len/2-ww/2);o.push({ix,a:Math.max(-lim,Math.min(lim,+w.a||0)),w:ww,hh:Math.max(.3,+w.hh||1.4),y:Math.max(.1,+w.y||.9),c:w.c||'#2a2c30',f:Math.max(1,Math.min(30,+w.f||5))/100,li:w.li??60,tr:+w.tr||0})});return o};
  /* Chaque arête = dalle de 3 m d'épaisseur 20 cm, onglets droits ; plinthe grise de 10 cm en léger relief */
  const percages=trousEnTravers(E,LP,loopStart);
  E.forEach((e,i)=>{murArete({A,E,e,gapI,i,kh,winsFor:(i,e)=>[...winsFor(i,e),...percages.faces[i]||[]]})});percages.tunnels.forEach(t=>percerParois(t,A));
  /* v127 : pas de plinthe sur les formes pleines (le mur descend jusqu'au sol) */
  SALLE.geo.sol=A(poly(pts,0,fm,'floor'));SALLE.geo.sol.receiveShadows=true;
  if(gap){const R=A(new BABYLON.TransformNode('gap',scene));R.position.set(gap.e.m[0]+gap.e.d[0]*gap.a,0,gap.e.m[1]+gap.e.d[1]*gap.a);R.rotation.y=Math.atan2(-gap.e.n[0],-gap.e.n[1]);doorGlow(R,{a:0,w:gap.W})}
  /* Ronds : cylindre parfait (96 facettes) inscrit dans le polygone, plinthe en retrait de 5 cm et liseré sombre */
  LP.forEach((p,li)=>{murRond({A,E,circ,kh,li,loopStart,p})});
  /* une forme posée est pleine, comme sur le plan : ses parois de 20 cm reçoivent un dessus (avant : vue de haut, elle était creuse). Les ronds ont déjà le leur */
  LP.forEach((p,li)=>{if(circ[li]||!li&&!S.solid)return;const aire=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0),c=A(poly(aire<0?p.slice().reverse()/* le découpage en triangles attend ce sens */:p,SALLE.hauteur-.002,edgeM(edgeCol(loopStart[li])),'dessus'));c.isPickable=false});
  /* plinthes réglées à 0 : aucune, ni son liseré sombre */
  if(!kh)room.forEach(n=>[n,...(n.getDescendants?n.getDescendants(false):[])].forEach(m=>{if(m.material&&(m.material===skirt||m.material===skD))m.dispose()}));
  bakeFloor(pts,LP,A);fillSurf();applyAll()}
/* Ombre de contact précuite : empreinte des murs vue de dessus, floutée en deux passes (large + serrée), plaquée sur le sol */
function bakeFloor(pts,LP,A){const B=bboxOf(pts),mg=2,X0=B.x0-mg,X1=B.x1+mg,Z0=B.z0-mg,Z1=B.z1+mg,W=X1-X0,Dp=Z1-Z0,
  ppm=Math.min(2048/W,2048/Dp,90),c=cnv(Math.max(8,Math.round(W*ppm)),Math.max(8,Math.round(Dp*ppm))),x=c.getContext('2d');
  const path=(q,o)=>{x.beginPath();q.forEach((p,i)=>{const X=(p[0]-X0)*ppm-o,Y=(Z1-p[1])*ppm;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath()};
  [[2.4,.18],[1.1,.16],[.4,.12]].forEach(([bl,al])=>{x.shadowColor='rgba(0,0,0,'+al+')';x.shadowBlur=bl*ppm;x.shadowOffsetX=4000;x.shadowOffsetY=0;x.fillStyle='#000';x.strokeStyle='#000';
    if(S.solid&&S.plan)LP.forEach(q=>{path(q,4000);x.lineWidth=.4*ppm;x.lineJoin='round';x.stroke();x.fill()});else{x.lineWidth=.5*ppm;x.lineCap='square';SALLE.geo.E.forEach((e,i)=>{if(!e.ol)return;const seg=(t0,t1)=>{if(t1-t0<.01)return;x.beginPath();x.moveTo((e.m[0]+e.d[0]*t0-X0)*ppm-4000,(Z1-(e.m[1]+e.d[1]*t0))*ppm);x.lineTo((e.m[0]+e.d[0]*t1-X0)*ppm-4000,(Z1-(e.m[1]+e.d[1]*t1))*ppm);x.stroke()};
      if(e.op){seg(-e.len/2,e.op.a-e.op.w/2);seg(e.op.a+e.op.w/2,e.len/2)}else seg(-e.len/2,e.len/2)});LP.slice(1).forEach(q=>{path(q,4000);x.fill()})}});
  const m=new BABYLON.Mesh('fsh',scene),vd=new BABYLON.VertexData();vd.positions=[X0,.004,Z0,X1,.004,Z0,X1,.004,Z1,X0,.004,Z1];vd.indices=[0,2,1,0,3,2];vd.normals=[0,1,0,0,1,0,0,1,0,0,1,0];vd.uvs=[0,0,1,0,1,1,0,1];vd.applyToMesh(m);
  const mat=shMat(c);mat.alpha=1;m.material=mat;m.isPickable=false;m.onDisposeObservable.add(()=>mat.dispose(false,true));A(m)}

/* Plan SVG : plus grande forme fermée */
function linePts(d){const T=d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g)||[],out=[];let cur=[],x=0,y=0,c='',i=0;const n=()=>+T[i++];
  while(i<T.length){if(/[a-zA-Z]/.test(T[i]))c=T[i++];const r=c===c.toLowerCase();
    if(c==='z'||c==='Z'){if(cur.length>2)out.push(cur);cur=[];continue}
    if(c==='M'||c==='m'){if(cur.length>2)out.push(cur);cur=[];x=n()+(r?x:0);y=n()+(r?y:0);c=r?'l':'L'}
    else if(c==='L'||c==='l'){x=n()+(r?x:0);y=n()+(r?y:0)}else if(c==='H'||c==='h')x=n()+(r?x:0);else if(c==='V'||c==='v')y=n()+(r?y:0);else{i++;continue}
    cur.push([x,y])}
  if(cur.length>2)out.push(cur);return out}
function curvePts(d){const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg'),pa=document.createElementNS(ns,'path');
  sv.setAttribute('style','position:absolute;width:0;height:0;visibility:hidden');pa.setAttribute('d',d);sv.append(pa);document.body.append(sv);
  const L=pa.getTotalLength(),o=[];for(let i=0;i<48;i++){const q=pa.getPointAtLength(L*i/48);o.push([q.x,q.y])}sv.remove();return o}
function svgPlan(txt){const doc=new DOMParser().parseFromString(txt,'image/svg+xml');if(doc.querySelector('parsererror'))return null;const cands=[],vb=(doc.documentElement.getAttribute('viewBox')||'').split(/[ ,]+/).map(Number);
  const area=aireP;
  doc.querySelectorAll('polygon,polyline,rect,path').forEach(el=>{const t=el.tagName.toLowerCase();
    if(t==='rect'){const x=+el.getAttribute('x')||0,y=+el.getAttribute('y')||0,w=+el.getAttribute('width'),hh=+el.getAttribute('height');if(w>0&&hh>0)cands.push([[x,y],[x+w,y],[x+w,y+hh],[x,y+hh]])}
    else if(t==='path'){const d=el.getAttribute('d')||'';(/[CcSsQqTtAa]/.test(d)?d.split(/(?=M)/).filter(q=>q[0]==='M').map(curvePts):linePts(d)).forEach(q=>cands.push(q))}
    else{const nn=(el.getAttribute('points')||'').match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi)||[],q=[];for(let i=0;i+1<nn.length;i+=2)q.push([+nn[i],+nn[i+1]]);cands.push(q)}});
  let best=null,ba=0;const ALL=[];
  cands.forEach(q=>{q=q.filter((a,i)=>i===0||Math.hypot(a[0]-q[i-1][0],a[1]-q[i-1][1])>1e-6);if(q.length>2&&Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])<1e-6)q.pop();if(q.length<3)return;
    const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]),bw=Math.max(...xs)-Math.min(...xs),bh=Math.max(...ys)-Math.min(...ys);
    if(vb[2]&&bw*bh>=.98*vb[2]*vb[3]&&cands.length>1)return;const a=area(q);ALL.push({q:a<0?q.slice().reverse():q,a:Math.abs(a)});if(Math.abs(a)>ba){ba=Math.abs(a);best=a<0?q.slice().reverse():q}});
  if(!best)return null;const xs=best.map(q=>q[0]),ys=best.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const mv=q=>[q[0]-cx,cy-q[1]],cw=q=>{const m=q.map(mv);return area(m)>0?m.reverse():m},ccw=q=>{const m=q.map(mv);return area(m)<0?m.reverse():m},ou=ccw(best),pin=(p,pg)=>{let c=false;for(let i=0,j=pg.length-1;i<pg.length;j=i++)if((pg[i][1]>p[1])!==(pg[j][1]>p[1])&&p[0]<(pg[j][0]-pg[i][0])*(p[1]-pg[i][1])/(pg[j][1]-pg[i][1])+pg[i][0])c=!c;return c};
  /* formes intérieures = volumes pleins de 3 m (sens horaire : murs tournés vers l'extérieur) */
  const solids=ALL.filter(o=>o.a>1e-6).map(o=>cw(o.q)),holes=ALL.filter(o=>o.a!==ba&&o.a>1e-6).map(o=>cw(o.q)).filter(q=>pin([q.reduce((t,p)=>t+p[0],0)/q.length,q.reduce((t,p)=>t+p[1],0)/q.length],ou));
  return {outer:ou,holes,solids}}

