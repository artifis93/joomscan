/* ===== Ombres réalistes, avec « Réalisme renforcé » seulement (sans la case : la tache ronde et les réglages d'avant, à l'identique) =====
   1. Ombre portée (sun) : profondeur et cadre réglés sur la salle. Sans cela la profondeur va jusqu'à la portée de la caméra (10 km), la marge
      de précision vaut 6 m et l'ombre des meubles, calculée, ne se voit jamais.
   2. Ombre au sol : silhouette du vrai meuble, projetée à l'opposé de chaque lumière proche (fenêtres, ouvertures, projecteurs, soleil) ;
      nette au pied, plus floue en s'éloignant. Une ombre douce, sans direction, reste sous les plateaux et les assises.
   3. Ombre des cadres sur le mur : deux projecteurs en hauteur, donc serrée sous le cadre et à peine marquée au-dessus.
   Images calculées une fois et partagées entre objets identiques au même éclairage ; celles qui ne servent plus sont libérées.
   Limites : le relief d'un meuble au-dessus de 2 m ne compte pas dans l'ombre de contact ; un tableau de forme découpée garde l'ombre d'avant. */
var OMBRES=null;/* clé → {mat, l, p, cx, cz} ; null : jamais servi (var : lu pendant le chargement, avant cette ligne) */
const ombreMatiere=(A,nx,nz,force)=>{const d=new Uint8Array(nx*nz*4);
  /* un léger bruit évite les paliers visibles dans un dégradé très doux */
  for(let i=0;i<nx*nz;i++)d[i*4+3]=A[i]>0?Math.max(0,Math.min(255,A[i]*255+Math.random()-.5)):0;
  const t=BABYLON.RawTexture.CreateRGBATexture(d,nx,nz,scene,false,false,BABYLON.Texture.BILINEAR_SAMPLINGMODE);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;
  const m=new BABYLON.StandardMaterial('ombre-contact',scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=m.emissiveColor=m.specularColor=BABYLON.Color3.Black();
  m.disableLighting=true;m.alpha=force;m.backFaceCulling=false;m.metadata={keep:1};return m};
/* flou proche d'une gaussienne : trois moyennes glissantes de demi-largeur r, sur les lignes puis les colonnes */
function ombreFlou(A,nx,nz,r){r=Math.max(1,Math.round(r));
  /* seulement la partie dessinée, plus ce que le flou déborde : le reste est vide */
  let i0=nx,i1=-1,j0=nz,j1=-1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(A[j*nx+i]){if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j}
  if(i1<0)return new Float32Array(nx*nz);const d=3*r+1;i0=Math.max(0,i0-d);j0=Math.max(0,j0-d);i1=Math.min(nx-1,i1+d);j1=Math.min(nz-1,j1+d);
  const m=i1-i0+1,n=j1-j0+1;if(m<nx||n<nz){const p=new Float32Array(m*n);for(let j=0;j<n;j++)p.set(A.subarray((j+j0)*nx+i0,(j+j0)*nx+i1+1),j*m);
    const f=ombreFlouPlein(p,m,n,r),R=new Float32Array(nx*nz);for(let j=0;j<n;j++)R.set(f.subarray(j*m,j*m+m),(j+j0)*nx+i0);return R}
  return ombreFlouPlein(A,nx,nz,r)}
function ombreFlouPlein(A,nx,nz,r){let a=Float32Array.from(A),b=new Float32Array(a.length);const w=2*r+1;
  const passe=(n,m,pas,saut)=>{for(let j=0;j<m;j++){const o=j*saut;let s=0;for(let i=0;i<=r&&i<n;i++)s+=a[o+i*pas];for(let i=0;i<n;i++){b[o+i*pas]=s/w;if(i+r+1<n)s+=a[o+(i+r+1)*pas];if(i-r>=0)s-=a[o+(i-r)*pas]}}[a,b]=[b,a]};
  for(let k=0;k<3;k++){passe(nx,nz,1,nx);passe(nz,nx,nx,1)}return a}
/* triangles d'un objet dans le repère du sol qui le porte */
function ombreTriangles(meshes,repere){const inv=BABYLON.Matrix.Invert(repere),L=[];let n=0;
  meshes.forEach(m=>{const P=m.getVerticesData('position'),I=m.getIndices();if(!P||!I||!I.length)return;const W=m.computeWorldMatrix(true),M=m.thinInstanceCount>0?m.thinInstanceGetWorldMatrices():[null];
    M.forEach(t=>L.push({P,I,M:(t?t.multiply(W):W).multiply(inv).m}));n+=I.length/3*M.length});return {L,n}}
/* lumières qui donnent une direction aux ombres du sol, vues du point (x, z) : fenêtres, ouvertures, projecteurs des tableaux (trois au plus, les
   plus fortes). {x, y, z : position ; r : demi-largeur, qui fait la largeur du flou ; f : part de l'éclairage du sol qui vient d'elle}.
   Une lumière cachée par un mur ou une cloison ne compte pas */
function lumieresSol(x,z){const L=[],voit=(X,Z,mur)=>!GE.E.some((e,i)=>{if(i===mur)return false;const a=(x-e.m[0])*e.n[0]+(z-e.m[1])*e.n[1],b=(X-e.m[0])*e.n[0]+(Z-e.m[1])*e.n[1];if(a*b>=0)return false;
      const k=a/(a-b),t=surMur(e,x+(X-x)*k,z+(Z-z)*k);return Math.abs(t)<e.len/2&&!(GE.WIN||[]).some(w=>w.wall===i&&w.o&&Math.abs(t-w.a)<w.hw)}),
    pose=(X,Y,Z,r,k,mur)=>{const d2=(X-x)**2+(Z-z)**2+Y*Y,E=k*Y/Math.sqrt(d2)/(d2+1),f=.7*E/(E+.22);if(f>.08&&voit(X,Z,mur))L.push({x:X,y:Y,z:Z,r,f})};
  (GE.WIN||[]).forEach(w=>{const e=GE.E[w.wall],o=S.win[(GE.WIN||[]).indexOf(w)],li=w.o||w.t?1:Math.max(0,Math.min(100,+(o&&o.li)||0))/100;if(e&&!w.t)pose(e.m[0]+e.d[0]*w.a,w.o?1.7:w.y+w.hh*.3,e.m[1]+e.d[1]*w.a,Math.min(1,w.hw),14*w.hw*w.hh*li,w.wall)});
  const g=GE.gap;if(g&&!S.solid)pose(g.e.m[0]+g.e.d[0]*g.a,1.8,g.e.m[1]+g.e.d[1]*g.a,Math.min(1,g.W/2),5*g.W,-1);
  /* les deux projecteurs d'un tableau, vus du sol, comptent pour un (placés comme dans oeuvres.js) */
  works.forEach(k=>{const e=k.wall>=0&&!k.cont&&GE.E[k.wall%GE.E.length];if(!e)return;const d=Math.max(.6,Math.min(1.5,h-.1-k.y));pose(e.m[0]+e.d[0]*k.a+e.n[0]*d,k.y+d,e.m[1]+e.d[1]*k.a+e.n[1]*d,.12,4,k.wall)});
  /* une direction domine, comme en photo de studio : les autres lumières ne laissent qu'une ombre discrète */
  return L.sort((a,b)=>b.f-a.f).slice(0,3).map((q,i)=>i?{...q,f:q.f*.3}:q).filter((q,i)=>!i||q.f>.06)}
/* Ombre d'un meuble au sol. Trois parts :
   – une silhouette par lumière, projetée à l'opposé d'elle : elle part du pied, s'allonge et devient floue avec la hauteur ;
   – le soleil, pour ce qui est à moins de 40 cm du sol : l'ombre portée (sun) est trop grossière pour un pied fin ;
   – la lumière diffuse du plafond : douce, sous les plateaux et les assises seulement, jamais en rond autour d'un pied.
   lum : lumières dans le repère du meuble ; centre : image centrée sur l'objet ; dedans(x, z) : ce point est dans la salle */
const OMBRE_NIV=[.02,.05,.1,.18,.3,.46,.68,.95,1.3,2],OMBRE_LOIN=1.7;
function ombreContact(meshes,repere,lum,centre,dedans){const {L,n}=ombreTriangles(meshes,repere);if(!n)return null;
  /* où tombe l'ombre d'un point (x, y, z) : décalage t par rapport à la lumière, et force w qui faiblit avec la longueur */
  const proj=(q,p,o)=>{let dx,dz,w;if(q.soleil){dx=q.x*p[1];dz=q.z*p[1];w=1-p[1]/.4}else{const t=q.y-p[1]<.15?9:p[1]/(q.y-p[1]);dx=(p[0]-q.x)*t;dz=(p[2]-q.z)*t;w=Math.max(0,1-Math.hypot(dx,dz)/OMBRE_LOIN)**1.4}
      o[0]=p[0]+dx;o[1]=p[2]+dz;o[2]=w;return o},o=[0,0,0];
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const v=(M,P,i,o)=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];o[0]=x*M[0]+y*M[4]+z*M[8]+M[12];o[1]=x*M[1]+y*M[5]+z*M[9]+M[13];o[2]=x*M[2]+y*M[6]+z*M[10]+M[14]},a=[0,0,0],b=[0,0,0],c=[0,0,0],
    etend=(x,z)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z};
  L.forEach(({P,M})=>{for(let i=0;i<P.length/3;i++){v(M,P,i,a);if(a[1]>2)continue;etend(a[0],a[2]);lum.forEach(q=>{proj(q,a,o);if(o[2]>0)etend(o[0],o[1])})}});if(x0>x1)return null;
  const marge=.45;x0-=marge;x1+=marge;z0-=marge;z1+=marge;if(centre){x1=Math.max(x1,-x0);x0=-x1;z1=Math.max(z1,-z0);z0=-z1}
  const pas=Math.max(.012,Math.max(x1-x0,z1-z0)/170),nx=Math.ceil((x1-x0)/pas),nz=Math.ceil((z1-z0)/pas),couches=[null,...lum].map(()=>OMBRE_NIV.map(()=>null)),
    marque=(k,l,x,z,w)=>{const N=couches[k],i=Math.min(nz-1,Math.max(0,(z-z0)/pas|0))*nx+Math.min(nx-1,Math.max(0,(x-x0)/pas|0)),T=N[l]||(N[l]=new Float32Array(nx*nz));if(T[i]<w)T[i]=w};
  /* objets très détaillés (feuillages) : un triangle sur k, dessiné plus large d'autant */const k=Math.max(1,Math.ceil(n/60000)),p=[0,0,0];
  L.forEach(({P,I,M})=>{for(let t=0;t<I.length;t+=3*k){v(M,P,I[t],a);v(M,P,I[t+1],b);v(M,P,I[t+2],c);
    /* parcours du triangle en éventail depuis le sommet opposé au plus petit côté */
    const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),ab=d(a,b),bc=d(b,c),ca=d(c,a);let A=a,B=b,C=c,court=bc,long=Math.max(ab,ca);if(ab<=bc&&ab<=ca){A=c;B=a;C=b;court=ab;long=Math.max(ca,bc)}else if(ca<=bc&&ca<=ab){A=b;B=c;C=a;court=ca;long=Math.max(ab,bc)}
    /* une ombre projetée s'étire : points plus serrés pour ne pas y laisser de trous */const ym=Math.min(2,Math.max(a[1],b[1],c[1])),et=lum.reduce((m,q)=>Math.max(m,q.soleil?1.3:Math.min(3,1+ym/Math.max(.15,q.y-ym))),1),
      nu=Math.min(500,Math.ceil(long*et/pas/.8)+1),nv0=Math.min(500,court*et/pas/.8);
    for(let i=0;i<=nu;i++){const u=i/nu,nv=Math.ceil(nv0*u)+1;for(let j=0;j<=nv;j++){const s=j/nv;p[1]=A[1]+u*(B[1]-A[1]+s*(C[1]-B[1]));if(p[1]>2)continue;p[0]=A[0]+u*(B[0]-A[0]+s*(C[0]-B[0]));p[2]=A[2]+u*(B[2]-A[2]+s*(C[2]-B[2]));if(p[1]<0)p[1]=0;
      let l=0;while(p[1]>OMBRE_NIV[l])l++;marque(0,l,p[0],p[2],1);for(let q=0;q<lum.length;q++){proj(lum[q],p,o);if(o[2]>0)marque(q+1,l,o[0],o[1],o[2])}}}}});
  const O=new Float32Array(nx*nz).fill(1),milieu=l=>((l?OMBRE_NIV[l-1]:0)+OMBRE_NIV[l])/2;
  couches[0].forEach((c0,l)=>{if(!c0)return;const y=milieu(l);
    if(y<.14){const f=ombreFlou(c0,nx,nz,.008/pas);for(let i=0;i<O.length;i++)O[i]*=1-.3*f[i];return}/* juste sous l'objet : aucun débord */
    const f=ombreFlou(c0,nx,nz,(.02+y*.6)/pas),g=ombreFlou(c0,nx,nz,(.05+y*1.3)/pas);for(let i=0;i<O.length;i++)O[i]*=1-Math.min(1,.22*f[i]+.4*g[i])});
  lum.forEach((q,k)=>{const T=new Float32Array(nx*nz);couches[k+1].forEach((c0,l)=>{if(!c0)return;const y=milieu(l),r=q.soleil?.006+y*.12:.006+Math.min(.3,.16*y+.32*q.r*y/Math.max(.3,q.y-y)),f=ombreFlou(c0,nx,nz,r/pas);for(let i=0;i<T.length;i++)T[i]+=f[i]});
    for(let i=0;i<O.length;i++)O[i]*=1-q.f*Math.min(1,T[i])});
  /* rien au bord de l'image, sinon son contour se verrait ; rien de l'autre côté d'un mur */const bord=(i,n)=>{const t=Math.min(1,Math.min(i,n-1-i)*pas/(marge*.6));return t*t*(3-2*t)};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const m=j*nx+i;O[m]=(1-O[m])*bord(i,nx)*bord(j,nz);if(dedans&&O[m]>.004&&!dedans(x0+(i+.5)*pas,z0+(j+.5)*pas))O[m]=0}
  return {mat:ombreMatiere(O,nx,nz,.8),l:nx*pas,p:nz*pas,cx:x0+nx*pas/2,cz:z0+nz*pas/2}}
/* tout ce dont dépend l'ombre d'un objet posé en (x, z), repère W : lumières dans son repère (arrondies : deux meubles voisins et identiques peuvent
   partager leur image), limite de la salle si un mur est assez près pour couper l'ombre ; cle : à ajouter à celle de sa forme */
function ombreScene(x,z,W){const inv=BABYLON.Matrix.Invert(W),a=(v,p)=>Math.round(v/p)*p,lum=lumieresSol(x,z).map(q=>{const p=BABYLON.Vector3.TransformCoordinates(V(q.x,q.y,q.z),inv);return {x:a(p.x,.1),y:a(p.y,.05),z:a(p.z,.1),r:a(q.r,.05),f:a(q.f,.02)}}),
    d=sun.direction,s=BABYLON.Vector3.TransformNormal(V(d.x/-d.y,0,d.z/-d.y),inv);lum.push({soleil:1,x:a(s.x,.02),z:a(s.z,.02),f:lum.length?.12:.4});
  let pres=false;if(inRoom(x,z))for(let k=0;k<16&&!pres;k++)for(const r of [.9,1.8,2.7])if(!inRoom(x+r*Math.cos(k*Math.PI/8),z+r*Math.sin(k*Math.PI/8)))pres=true;
  const m=W.m;return {lum,dedans:pres?(u,w)=>inRoom(u*m[0]+w*m[8]+m[12],u*m[2]+w*m[10]+m[14]):null,cle:JSON.stringify([lum,pres?[x.toFixed(2),z.toFixed(2),GE.pts,S.rects||0]:0])}}
/* cadre de l × t m, épais de e, posé sur le mur : ombre des deux projecteurs (placés comme dans oeuvres.js) et de la lumière de la salle.
   Un bord flou est une courbe en S (tanh) : pas de flou à calculer */
function ombreCadre(l,t,e){const g=.42,L=l+2*g,T=t+2*g,nx=Math.min(256,Math.ceil(L/.008)),nz=Math.min(256,Math.ceil(T/.008)),A=new Float32Array(nx*nz),
    rect=(x,y,cx,cy,w,h2,f)=>{const s=(u,d)=>.5*(Math.tanh((d+u)/f)+Math.tanh((d-u)/f));return s(x-cx,w/2)*s(y-cy,h2/2)},lat=Math.max(.35,l/2+.25);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=(i+.5)/nx*L-L/2,y=(j+.5)/nz*T-T/2,dx=e*lat*1.1;
    A[j*nx+i]=Math.min(1,.22*rect(x,y,dx,-e*1.6,l,t,.035)+.22*rect(x,y,-dx,-e*1.6,l,t,.035)+.42*rect(x,y,0,-.03-e*.6,l,t,.06)+.36*rect(x,y,0,-.06,l,t,.15))*Math.min(1,Math.min(i,nx-1-i)/8,Math.min(j,nz-1-j)/8)}
  return {mat:ombreMatiere(A,nx,nz,.55),l:L,p:T,cx:0,cz:0}}
/* pose l'ombre calculée sur le plan d'ombre m (dimensions d'origine l0 × p0), ou lui rend la sienne */
function ombrePoser(m,o,l0,p0,mur){if(!m._av)m._av={mat:m.material,s:m.scaling.clone(),p:m.position.clone()};const v=m._av;
  if(!o){m.material=v.mat;m.scaling.copyFrom(v.s);if(m.parent)m.position.copyFrom(v.p);return}
  m.material=o.mat;if(mur){m.scaling.set(o.l/l0,o.p/p0,1);m.position.set(0,0,v.p.z);return}
  m.scaling.set(o.l/l0,1,o.p/p0);if(m.parent)m.position.set(o.cx,v.p.y,o.cz)}
/* beaucoup d'objets d'un coup : les premiers tout de suite, les autres par petits lots entre deux images, pour ne pas bloquer l'écran.
   En attendant la sienne, un objet n'a pas d'ombre au sol (surtout pas l'ancienne tache ronde) */
let ombresSuite=0;
function ombresMaj(lot){const on=rzRenforce();if(ombresSuite){clearTimeout(ombresSuite);ombresSuite=0}if(!on&&!OMBRES)return;const O=OMBRES||(OMBRES=new Map()),sert=new Set(),t0=performance.now();let faits=0,reste=false;
  const prendre=(k,f)=>{sert.add(k);if(!O.has(k)){if(faits>=(lot?1:4)&&performance.now()-t0>(lot?20:150)){reste=true;return}O.set(k,f());faits++}return O.get(k)},
    poser=(m,o,l,p)=>{m.isVisible=o!==undefined;if(o!==undefined)ombrePoser(m,o,l,p)};
  chairs.forEach(c=>{const r=c._n,m=r&&r.getChildMeshes(true).find(x=>x.name==='cs');if(!m)return;m.isVisible=true;if(!on)return ombrePoser(m);
    const M=r.getChildMeshes().filter(x=>x!==m&&x.isVisible&&x.isEnabled()&&x.name!=='ds'&&!/^sel/.test(x.name)),{_n,id,x,z,ry,mdl,...forme}=c,W=r.computeWorldMatrix(true),E=ombreScene(x,z,W);
    /* le nombre de sommets change quand une forme importée a fini de se charger */
    const o=prendre('m'+JSON.stringify(forme)+(mdl?mdl.length+mdl.slice(-40):'')+M.reduce((s,q)=>s+q.getTotalVertices()*Math.max(1,q.thinInstanceCount),0)+E.cle,()=>ombreContact(M,W,E.lum,false,E.dedans));poser(m,o,1.3,1.3)});
  blocks.forEach(b=>{const m=b._s;if(!m||!b._n)return;m.isVisible=true;if(!on)return ombrePoser(m);
    const W=BABYLON.Matrix.RotationY(b.ry||0).multiply(BABYLON.Matrix.Translation(b.x,0,b.z)),E=ombreScene(b.x,b.z,W);poser(m,prendre('b'+[b.w,b.h,b.d]+E.cle,()=>ombreContact([b._n],W,E.lum,true,E.dedans)),b.w/100+1,b.d/100+1)});
  works.forEach(k=>{const m=!k.cont&&k._r&&!k._r.isDisposed()&&k._r.getChildMeshes(true).find(x=>x.name==='ds');if(!m)return;if(!on)return ombrePoser(m);
    const b=2*((k.f||0)+(k.m||0))/100,l=k.w/100+b,t=k.h/100+b,e=(k.t||((k.f>0||k.m>0)?2.5:2))/100;ombrePoser(m,prendre('c'+[l.toFixed(3),t.toFixed(3),e],()=>ombreCadre(l,t,e)),l*2,t*2,true)});
  O.forEach((o,k)=>{if(!sert.has(k)){if(o)o.mat.dispose(false,true);O.delete(k)}});if(!on)OMBRES=null;else if(reste)ombresSuite=setTimeout(()=>{ombresSuite=0;try{ombresMaj(true)}catch(e){signale('ombres',e)}},30)}
const ombreFiltre=net=>{const t=net?512:2048;if(sunSG.mapSize!==t)sunSG.mapSize=t;if(net!==sunSG.usePercentageCloserFiltering){if(net)sunSG.usePercentageCloserFiltering=true;else sunSG.useContactHardeningShadow=true}};
/* cadre de l'ombre portée : toute la salle, toit compris. Flou : 13 cm par mètre entre l'objet et son ombre; le flou variable du moteur semait des points noirs sous une verrière : flou fixe */
function ombreCadrer(){const on=rzRenforce();if(!on||!GE){if(sun.shadowFrustumSize){sun.shadowFrustumSize=0;sun.shadowMinZ=sun.shadowMaxZ=undefined;sun.position.set(0,9,0);sunSG.bias=.0006;ombreFiltre(false)}return}
  const {x0,x1,z0,z1}=bboxOf(GE.pts),d=sun.direction.normalizeToNew(),haut=h+3.5,C=V((x0+x1)/2,haut/2,(z0+z1)/2),r=Math.hypot(x1-x0,z1-z0,haut)/2+.3;let p=0;
  [x0,x1].forEach(x=>[z0,z1].forEach(z=>[-.1,haut].forEach(y=>{p=Math.max(p,Math.abs(BABYLON.Vector3.Dot(V(x,y,z).subtract(C),d)))})));p+=.3;
  /* sous une verrière, le soleil entre vraiment : la structure dessine son ombre au sol */const jour=laisseJour(S.roof||{});sun.intensity=jour?1.7:1.3;sunSG.setDarkness(jour?.55:.5);ombreFiltre(true);
  sun.position=C.subtract(d.scale(p+1));sun.shadowMinZ=1;sun.shadowMaxZ=2*p+1;sun.shadowFrustumSize=2*r;sunSG.contactHardeningLightSizeUVRatio=.13*2*p/(2*r);sunSG.bias=.006/(2*p)}
/* pied des murs : ombre continue de quelques centimètres, fondue sur 30 cm. Elle remplace le liseré de 5 mm (skD), plus fin qu'un pixel
   dès qu'on s'éloigne : il n'apparaissait qu'en pointillé. Arrêtée aux ouvertures ; arrondie autour des angles saillants (cloisons, piliers) */
const PIED=[[0,.3],[.012,.24],[.035,.13],[.09,.07],[.18,.03],[.3,0]];let piedMurs=null;/* {ge, m} : la salle pour laquelle l'ombre a été faite */
function ombrePied(){const on=rzRenforce()&&!!GE;if(piedMurs&&on&&piedMurs.ge===GE)return;
  skD.getBindedMeshes().forEach(m=>{m.isVisible=!on});if(piedMurs){piedMurs.m.dispose();piedMurs=null}if(!on)return;
  const P=[],C=[],I=[],n=PIED.length,bande=(a,b)=>{const o=P.length/3;PIED.forEach(([r,f])=>{P.push(...a(r),...b(r));C.push(0,0,0,f,0,0,0,f)});for(let k=0;k<n-1;k++){const q=o+2*k;I.push(q,q+1,q+3,q,q+3,q+2)}},
    r0=SKH()&&!S.solid?.05:0/* la plinthe est en retrait du mur */;
  GE.E.forEach((e,i)=>{const pt=(t,r)=>[e.m[0]+e.d[0]*t+e.n[0]*(r-r0),.0055,e.m[1]+e.d[1]*t+e.n[1]*(r-r0)];let L=[[-e.len/2,e.len/2]];
    (GE.WIN||[]).forEach(w=>{if(w.wall===i&&w.o)L=L.flatMap(([u,v])=>w.a+w.hw<=u||w.a-w.hw>=v?[[u,v]]:[[u,w.a-w.hw],[w.a+w.hw,v]].filter(q=>q[1]-q[0]>.01))});
    L.forEach(([u,v])=>bande(r=>pt(u,r),r=>pt(v,r)));
    /* angle saillant : l'ombre tourne autour (quart de rond) */
    [-1,1].forEach(s=>{const x=e.m[0]+e.d[0]*s*e.len/2,z=e.m[1]+e.d[1]*s*e.len/2;if(!inRoom(x+(e.d[0]*s-e.n[0])*.04,z+(e.d[1]*s-e.n[1])*.04))return;
      const ray=k=>r=>{const t=k/6*Math.PI/4,c=Math.max(0,r-r0);return [x+(e.n[0]*Math.cos(t)+e.d[0]*s*Math.sin(t))*c,.0055,z+(e.n[1]*Math.cos(t)+e.d[1]*s*Math.sin(t))*c]};for(let k=0;k<6;k++)bande(ray(k),ray(k+1))})});
  const m=vaMesh(null,P,C,I,aoMat);m.name='ds-pied';piedMurs={ge:GE,m}}
/* appelée chaque fois que la liste des objets qui font de l'ombre est refaite, et quand le rendu change */
var OMBRES_PRET=1;/* avant cette ligne, la page se charge encore : rien à faire */
function ombresJour(){if(!OMBRES_PRET)return;try{ombreCadrer();
  /* taches des projecteurs sur les murs : bords fondus avec « Réalisme renforcé » */const on=rzRenforce();roofN.forEach(m=>{const t=m.material&&m.material._tache;if(t&&t!==(on?2:1))m.material=ctScallopM(on)});
  ombrePied();ombresMaj()}catch(e){signale('ombres',e)}}
