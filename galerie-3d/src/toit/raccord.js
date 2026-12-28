/* v190 : toit — les matières créées à chaque reconstruction sans servir (lumière, verrière, ciel, ombre, joints : options désactivées) restaient en mémoire ; on libère celles qu'aucun objet n'utilise, sauf celles gardées en cache */
TOIT.matieres=before=>{const keep=new Set(),add=o=>{try{if(o instanceof Map)o.forEach(x=>keep.add(x));else if(o)Object.values(o).forEach(x=>keep.add(x))}catch(e){signale('matières',e)}};
    [typeof WM!=='undefined'&&WM,typeof WFMs!=='undefined'&&WFMs,typeof WGMs!=='undefined'&&WGMs,typeof WAM!=='undefined'&&WAM,typeof IM2!=='undefined'&&IM2,typeof CM!=='undefined'&&CM,typeof NM!=='undefined'&&NM,typeof RZM!=='undefined'&&RZM,typeof CTM!=='undefined'&&CTM,typeof TBM!=='undefined'&&TBM].forEach(add);
    scene.meshes.forEach(m=>{const t=m.material;if(t){keep.add(t);(t.subMaterials||[]).forEach(x=>keep.add(x))}const md=m.metadata;if(md&&typeof md==='object')Object.values(md).forEach(v=>{if(v instanceof BABYLON.Material)keep.add(v)})});
    scene.materials.filter(m=>!before.has(m)&&!keep.has(m)).forEach(m=>{try{m.dispose(false,true)}catch(e){signale('libération de mémoire',e)}})};
/* Toits adaptés au plan : un toit en pente, une voûte ou des caissons demandent un plan simple (sans mur rentrant, 8 côtés au plus, assez proche d'un rectangle).
   Un petit décrochement (renfoncement, niche : moins de 7 % de la surface) ne compte pas.
   Plafonds plats, verrière et puits de lumière suivent toutes les formes. Renvoie '' si le toit convient, sinon la raison, en clair. */
function toitRefuse(t){const LIB=['none','flat','light','glass','cat','catoct','catpuits','catbeton','cattreillis'];if(!GE||S.solid||LIB.includes(t))return '';const P=GE.pts,n=P.length,aire=Q=>Math.abs(aireP(Q)),
    xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),A=aire(P);
  if(t==='lantern'){const cx=(x0+x1)/2,cz=(z0+z1)/2;return P.every(p=>ptIn(cx+(p[0]-cx)*.52,cz+(p[1]-cz)*.52,P))?'':'le lanterneau central sortirait des murs'}
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),Q=[...P].sort((a,b)=>a[0]-b[0]||a[1]-b[1]),demi=L=>{const h=[];L.forEach(p=>{while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)});h.pop();return h},env=[...demi(Q),...demi(Q.reverse())];
  if(A<aire(env)*.93)return 'le plan a des murs rentrants';
  const coins=P.filter((b,i)=>{const a=P[(i+n-1)%n],c=P[(i+1)%n],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];return Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))>.05}).length;
  if(coins>8)return 'le plan a trop de côtés ou des murs arrondis';
  return A<(x1-x0)*(z1-z0)*(t==='coffer'?.9:.7)?'le plan est trop éloigné d’un rectangle':''}
/* Menu « Forme du toit » : les toits inadaptés n'y sont plus, sans message (le menu s'adapte seul au plan). Un toit déjà choisi (ancien fichier, plan modifié ensuite) est gardé, avec un avertissement. */
function limiterToits(){const e=document.getElementById('rft'),d=document.getElementById('rfdesc');if(!e||!GE)return;const t=(S.roof&&S.roof.t)||'none';
  [...e.options].forEach(o=>{const r=toitRefuse(o.value),cache=!!r&&o.value!==t;if(o.disabled!==cache)o.disabled=o.hidden=cache});
  let n=document.getElementById('rflim');if(!n&&d){n=document.createElement('p');n.id='rflim';n.style.cssText='margin:0 0 4px;font-size:12.5px;line-height:1.4;color:#8a5a00';d.after(n)}
  if(!n)return;const ici=toitRefuse(t);n.hidden=!ici;n.textContent=ici?'Ce toit convient mal : '+ici+'. Un plafond plat, une verrière ou un puits de lumière suivra mieux les murs.':''}
/* Raccord murs → toit : ce qui manque entre le haut des murs et la toiture. Une seule fonction pour toutes les formes de toit :
   1. pignons : le mur monte jusqu'à la pente (même matière, texture continue) ; au-dessus d'un bandeau vitré, le vitrage monte jusqu'à la pente ;
   2. rive : couvre l'épaisseur des murs et déborde de 6 cm dehors, bord de toit épais ;
   3. dedans : joint fin et ombre douce au lieu d'un trait noir ; cornière sous les toits en pente.
   Renvoie les objets créés ; matières gardées en cache (MT), murs exceptés (matière du mur). */
const MT={};
function raccord(){const R=Object.assign({t:'none',r:1.5,c:'#e8e8e6',st:'none',bd:0},S.roof||{}),t=R.t,out=[];if(!GE||S.solid||t==='none')return out;
  const pts=GE.pts,n=pts.length,xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),along=(x1-x0)>=(z1-z0),
    v0=along?z0:x0,v1=along?z1:x1,vc=(v0+v1)/2,T=(v1-v0)/2||1,rise=Math.max(.2,+R.r||1.5),hall=t==='cathall',cat=t==='cat'||t==='catoct'||t==='catpuits'||t==='catbeton'||t==='cattreillis';
  let base=h+(cat?0:Math.max(0,+R.bd||0)),Y=null;/* Y : dessous de la couverture en fonction de la position dans la largeur */
  if(hall){const k=HALW[R.hw||'f']||.48,H=2*T*Math.max(0,Math.min(.4,R.hr==null?.12:+R.hr));base=h+Math.max(0,Math.min(3,R.cl==null?1.2:+R.cl));const yo=.18*k+.04*k+(.08*k+.02)/2+.03;Y=v=>base+H*(1-Math.abs(v-vc)/T)+yo}
  else if(['gable','truss','gablegl'].includes(t))Y=v=>base+rise*(1-Math.abs(v-vc)/T);
  else if(t==='shed')Y=v=>base+rise*(v-v0)/(2*T);
  else if(t==='vault')Y=v=>base+rise*Math.sqrt(Math.max(0,1-((v-vc)/T)**2));
  const vitre=base>h+.05,plat=!Y;if(plat)Y=()=>base;
  /* contours décalés vers l'extérieur, angles en onglet */
  const N=pts.map((p,i)=>{const q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;let a=(q[1]-p[1])/L,b=-(q[0]-p[0])/L;if(ptIn((p[0]+q[0])/2+a*.05,(p[1]+q[1])/2+b*.05,pts)){a=-a;b=-b}return [a,b]}),
    dec=o=>pts.map((p,i)=>{const a=N[(i+n-1)%n],b=N[i],d=1+a[0]*b[0]+a[1]*b[1],k=d>.2?o/d:o;return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]}),
    O1=dec(.2),O2=dec(.26),mix=mixP,at=(q,y)=>[q[0],y,q[1]];
  /* petit constructeur de surfaces : chaque face est tournée vers la direction D */
  const F=()=>{const ps=[],ix=[],nm=[],uv=[];return {f(P,D,U){const u=P[1].map((x,i)=>x-P[0][i]),w=P[2].map((x,i)=>x-P[0][i]);let c=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...c);
      if(l<1e-7){const w2=P[3].map((x,i)=>x-P[0][i]);c=[w[1]*w2[2]-w[2]*w2[1],w[2]*w2[0]-w[0]*w2[2],w[0]*w2[1]-w[1]*w2[0]];l=Math.hypot(...c);if(l<1e-7)return}
      const sg=c[0]*D[0]+c[1]*D[1]+c[2]*D[2]<0?-1:1,o=ps.length/3;P.forEach((p,i)=>{ps.push(...p);nm.push(...c.map(x=>x*sg/l));uv.push(...(U?U[i]:[0,0]))});ix.push(...(sg<0?[o,o+1,o+2,o,o+2,o+3]:[o,o+2,o+1,o,o+3,o+2]))},
    fin(nom,mat,ombre){if(!ps.length)return;const m=new BABYLON.Mesh(nom,scene),vd=new BABYLON.VertexData();vd.positions=ps;vd.indices=ix;vd.normals=nm;vd.uvs=uv;vd.applyToMesh(m);m.material=mat;m.isPickable=false;m.receiveShadows=!!ombre;out.push(m)}}};
  const peint=c=>MT[c]||(MT[c]=(()=>{const m=pbr(c,.7,.1);m.maxSimultaneousLights=12;return m})()),stC=hall?(R.hc||'#2a2d31'):R.sc||defStC(R),
    ombre=MT.ombre||(MT.ombre=(()=>{const c=cnv(4,64),g=c.getContext('2d');for(let y=0;y<64;y++){g.fillStyle='rgba(0,0,0,'+Math.pow(1-y/63,1.8).toFixed(3)+')';g.fillRect(0,y,4,1)}const m=new BABYLON.StandardMaterial('rombre',scene),x=new BABYLON.Texture(c.toDataURL(),scene);x.hasAlpha=true;x.wrapU=x.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;
      m.diffuseTexture=x;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=m.specularColor=m.emissiveColor=BABYLON.Color3.Black();m.disableLighting=true;m.alpha=.34;m.disableDepthWrite=true;return m})()),
    verre=hall&&CTM.cg||MT.verre||(MT.verre=(()=>{const m=new BABYLON.StandardMaterial('rverre',scene);m.disableLighting=true;m.emissiveColor=new BABYLON.Color3(.97,.98,1);m.backFaceCulling=false;return m})());
  const JD=raccordDefaut(R),JR=RJT[JD.jt],DC={},kh=SKH(),Hh=Math.max(.5,h-kh),V1=y=>(y-kh)/Hh,rive=F(),trait=F(),shade=F(),vit=F(),men=F();let cum=0;
  pts.forEach((p,i)=>{const j=(i+1)%n,q=pts[j],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.02)return;const nx=N[i][0],nz=N[i][1],D=[-nx,0,-nz],E=[nx,0,nz],d=[(q[0]-p[0])/L,(q[1]-p[1])/L],v=k=>{const m=mix(p,q,k);return along?m[1]:m[0]};
    /* découpe : faîtage, et 24 morceaux sous une voûte */
    const K=[0,1],va=v(0),vb=v(1);if(t==='vault'&&Math.abs(vb-va)>.05)for(let k=1;k<24;k++)K.push(k/24);if((va-vc)*(vb-vc)<0)K.push((vc-va)/(vb-va));K.sort((a,b)=>a-b);
    const y=k=>Y(v(k)),wi=GE.gapI>=0&&i>GE.gapI-1?i+1:i,wl=(GE.E[wi]||{}).wl||L,haut=Math.max(...K.map(y))-base,mur=!vitre&&haut>.03?F():null;
    for(let s=0;s+1<K.length;s++){const a=K[s],b=K[s+1];if(b-a<1e-5)continue;const ya=y(a),yb=y(b),A=mix(p,q,a),B=mix(p,q,b),ua=(cum+a*L)/wl,ub=(cum+b*L)/wl,Ao=mix(O1[i],O1[j],a),Bo=mix(O1[i],O1[j],b);
      if(mur){const U=[[ua,V1(h)],[ub,V1(h)],[ub,V1(yb)],[ua,V1(ya)]];mur.f([at(A,h),at(B,h),at(B,yb),at(A,ya)],D,U);mur.f([at(Ao,h),at(Bo,h),at(Bo,yb),at(Ao,ya)],E,U)}
      if(vitre&&haut>.03){const G=hall?dec1(.08):pts;vit.f([at(mix(G[i],G[j],a),base-.03),at(mix(G[i],G[j],b),base-.03),at(mix(G[i],G[j],b),yb),at(mix(G[i],G[j],a),ya)],D)}
      if(!plat){const Ar=mix(O2[i],O2[j],a),Br=mix(O2[i],O2[j],b),e=.06,r=.08,UP=[0,1,0],DN=[0,-1,0];
        rive.f([at(A,ya+e),at(B,yb+e),at(Br,yb+e),at(Ar,ya+e)],UP);rive.f([at(Ar,ya-r),at(Br,yb-r),at(Br,yb+e),at(Ar,ya+e)],E);rive.f([at(Ao,ya-r),at(Bo,yb-r),at(Br,yb-r),at(Ar,ya-r)],DN);
        if(vitre)rive.f([at(A,ya-.002),at(B,yb-.002),at(Bo,yb-.002),at(Ao,ya-.002)],DN)}
      /* dedans : cornière de 4 cm sous un toit en pente, joint d'ombre de 1,5 cm sous un plafond plat */
      const g=JR.g,I=o=>{const X=dec1(o);return [mix(X[i],X[j],a),mix(X[i],X[j],b)]},[Ai,Bi]=I(JR.o),[As,Bs]=I(-.004);
      if(g>0)trait.f([at(Ai,ya-g),at(Bi,yb-g),at(Bi,yb),at(Ai,ya)],D);if(g>0)trait.f([at(A,ya-g),at(B,yb-g),at(Bi,yb-g),at(Ai,ya-g)],[0,-1,0]);
      if(!vitre&&JR.ombre)shade.f([at(As,ya-g-.085),at(Bs,yb-g-.085),at(Bs,yb-g),at(As,ya-g)],D,[[0,0],[1,0],[1,1],[0,1]])}
    if(mur)mur.fin('pignon',wmat(wi),true);
    /* meneaux du vitrage de pignon, alignés sur ceux du bandeau */
    if(vitre&&haut>.03){const c=Math.max(1,Math.round(L/(hall?1.25:1.4))),w=.0175;for(let k=0;k<=c;k++){const u=Math.max(w/L,Math.min(1-w/L,k/c)),yt=y(u);if(yt-base<.06)continue;const M=mix(...(hall?[dec1(.08)[i],dec1(.08)[j]]:[p,q]),u),a=[M[0]-d[0]*w-nx*w*2,M[1]-d[1]*w-nz*w*2],b=[M[0]+d[0]*w-nx*w*2,M[1]+d[1]*w-nz*w*2],a2=[a[0]+nx*w*2,a[1]+nz*w*2],b2=[b[0]+nx*w*2,b[1]+nz*w*2];
      men.f([at(a,base),at(b,base),at(b,yt),at(a,yt)],D);men.f([at(a,base),at(a2,base),at(a2,yt),at(a,yt)],[-d[0],0,-d[1]]);men.f([at(b,base),at(b2,base),at(b2,yt),at(b,yt)],[d[0],0,d[1]])}}
    /* appui sous le bandeau vitré : couvre le dessus du mur */
    if(vitre&&!hall){rive.f([at(p,h+.02),at(q,h+.02),at(O2[j],h+.02),at(O2[i],h+.02)],[0,1,0]);rive.f([at(O2[i],h-.03),at(O2[j],h-.03),at(O2[j],h+.02),at(O2[i],h+.02)],E)}
    /* halle : poteau d'angle, ferme le jour entre deux bandeaux vitrés */
    if(hall&&vitre){const G=dec1(.02)[i],H=dec1(.12)[i],w=.05,q4=[[G[0]-w,G[1]-w],[G[0]+w,G[1]-w],[G[0]+w,G[1]+w],[G[0]-w,G[1]+w]].map(c=>[c[0]+(H[0]-G[0])/2,c[1]+(H[1]-G[1])/2]);[[0,-1],[1,0],[0,1],[-1,0]].forEach((dd,k)=>{const a=q4[k],b=q4[(k+1)%4];men.f([at(a,h),at(b,h),at(b,y(0)),at(a,y(0))],[dd[0],0,dd[1]])})}
    cum+=L});
  function dec1(o){return DC[o]||(DC[o]=dec(o))}
  rive.fin('rive',peint(stC),true);trait.fin('cornière',peint(JD.jc));shade.fin('ombre-haut',ombre);vit.fin('pignon-vitre',verre);men.fin('meneaux',peint(stC));return out}
/* Finitions du toit : dernière étape de buildRoof (après chaque buildRoom et à chaque changement de toit).
   R5 (audit Babylon) : murs, sol, plinthes, gorges et toit sont reconstruits, jamais déplacés ; leur position est figée et Babylon ne la recalcule plus à chaque image. */
{const figer=n=>{if(!n.freezeWorldMatrix||n.isDisposed()||n.billboardMode)return;/* halos des lampes : ils se tournent vers la caméra, à ne pas figer */n.freezeWorldMatrix();n.getChildMeshes(false).forEach(figer)};
 /* Avec un toit, chaque ouverture garde 10 cm de mur au-dessus : linteau sur l'ouverture de la pièce ; les fenêtres s'arrêtent 10 cm sous le haut du mur (buildRoom).
    Le linteau a la matière du mur voisin, texture à la même échelle ; rangé dans room, il est reconstruit avec la salle. */
 let lint=[];
 const linteau=on=>{lint.forEach(m=>{if(!m.isDisposed())m.dispose()});room=room.filter(m=>!lint.includes(m));lint=on?raccord():[];room.push(...lint);
  /* sous un linteau resté couleur du mur, les côtés de l'ouverture ne sont pas peints non plus */
  room.forEach(n=>(n.getChildMeshes?n.getChildMeshes(false):[]).forEach(m=>{if(m.metadata&&m.metadata.chantOuv)m.setEnabled(!(on&&GE.gap&&!S.solid))}));const g=GE.gap;if(!on||!g||S.solid)return;
  const wi=Math.max(0,GE.gapI-1),L=(GE.E[wi]||{}).wl||g.W,Hh=Math.max(.5,h-SKH()),v0=1-.1/Hh,face=new BABYLON.Vector4(0,v0,g.W/L,1),bout=new BABYLON.Vector4(0,v0,.2/L,1),plat=new BABYLON.Vector4(0,0,g.W/L,.2/Hh);
  const b=Box({width:g.W,height:.1,depth:.2,faceUV:[face,face,bout,bout,plat,plat]},'linteau'),n=g.e.n;b.position.set(g.e.m[0]+g.e.d[0]*g.a-n[0]*.1,h-.05,g.e.m[1]+g.e.d[1]*g.a-n[1]*.1);b.rotation.y=Math.atan2(-n[0],-n[1]);
  /* dessous du linteau : même ombre et même arête que sur les côtés de l'ouverture */
  {const w=g.W/2,q=(P,A)=>{const m=vaMesh(b,P,A.flatMap(v=>[0,0,0,v]),[0,1,2,0,2,3],aoMat);if(m)m.isPickable=false};
    q([-w,-.058,-.1,w,-.058,-.1,w,-.058,.1,-w,-.058,.1],[.1,.1,.36,.36]);q([-w,-.05,-.108,w,-.05,-.108,w,-.038,-.108,-w,-.038,-.108],[.34,.34,.34,.34])}
  b.material=wmat(wi);b.isPickable=false;b.receiveShadows=true;room.push(b);lint.push(b)};
 TOIT.finitions=()=>{if(!GE)return;try{limiterToits()}catch(e){signale('toits proposés',e)}
  const on=!!(S.roof&&S.roof.t&&S.roof.t!=='none');
  if(GE.rOn!==on&&(GE.WIN||[]).length){rebuildAll();return}/* toit mis ou enlevé : le haut des fenêtres change ; la salle refaite rappelle buildRoof */
  try{linteau(on);[...room,...roofN].forEach(figer)}catch(e){signale('raccord du toit',e)}}}

