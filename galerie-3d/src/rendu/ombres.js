/* ===== Ombres réalistes, avec « Réalisme renforcé » seulement (sans la case : la tache ronde et les réglages d'avant, à l'identique) =====
   1. Ombre portée (sun) : profondeur et cadre réglés sur la salle. Sans cela la profondeur va jusqu'à la portée de la caméra (10 km), la marge
      de précision vaut 6 m et l'ombre des meubles, calculée, ne se voit jamais.
   2. Ombre de contact au sol : calculée d'après la vraie forme du meuble, vu de dessous ; nette sous un pied, large et douce sous un plateau.
   3. Ombre des cadres sur le mur : deux projecteurs en hauteur, donc serrée sous le cadre et à peine marquée au-dessus.
   Images calculées une fois et partagées entre objets identiques ; celles qui ne servent plus sont libérées.
   Limites : le relief d'un meuble au-dessus de 2 m ne compte pas dans l'ombre de contact ; un tableau de forme découpée garde l'ombre d'avant. */
var OMBRES=null;/* clé → {mat, l, p, cx, cz} ; null : jamais servi (var : lu pendant le chargement, avant cette ligne) */
const ombreMatiere=(A,nx,nz,force)=>{const d=new Uint8Array(nx*nz*4);
  /* un léger bruit évite les paliers visibles dans un dégradé très doux */
  for(let i=0;i<nx*nz;i++)d[i*4+3]=A[i]>0?Math.max(0,Math.min(255,A[i]*255+Math.random()-.5)):0;
  const t=BABYLON.RawTexture.CreateRGBATexture(d,nx,nz,scene,false,false,BABYLON.Texture.BILINEAR_SAMPLINGMODE);t.hasAlpha=true;t.wrapU=t.wrapV=BABYLON.Texture.CLAMP_ADDRESSMODE;
  const m=new BABYLON.StandardMaterial('ombre-contact',scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.diffuseColor=m.emissiveColor=m.specularColor=BABYLON.Color3.Black();
  m.disableLighting=true;m.alpha=force;m.backFaceCulling=false;m.metadata={keep:1};return m};
/* flou proche d'une gaussienne : trois moyennes glissantes de demi-largeur r, sur les lignes puis les colonnes */
function ombreFlou(A,nx,nz,r){r=Math.max(1,Math.round(r));let a=Float32Array.from(A),b=new Float32Array(a.length);const w=2*r+1;
  const passe=(n,m,pas,saut)=>{for(let j=0;j<m;j++){const o=j*saut;let s=0;for(let i=0;i<=r&&i<n;i++)s+=a[o+i*pas];for(let i=0;i<n;i++){b[o+i*pas]=s/w;if(i+r+1<n)s+=a[o+(i+r+1)*pas];if(i-r>=0)s-=a[o+(i-r)*pas]}}[a,b]=[b,a]};
  for(let k=0;k<3;k++){passe(nx,nz,1,nx);passe(nz,nx,nx,1)}return a}
/* triangles d'un objet dans le repère du sol qui le porte */
function ombreTriangles(meshes,repere){const inv=BABYLON.Matrix.Invert(repere),L=[];let n=0;
  meshes.forEach(m=>{const P=m.getVerticesData('position'),I=m.getIndices();if(!P||!I||!I.length)return;const W=m.computeWorldMatrix(true),M=m.thinInstanceCount>0?m.thinInstanceGetWorldMatrices():[null];
    M.forEach(t=>L.push({P,I,M:(t?t.multiply(W):W).multiply(inv).m}));n+=I.length/3*M.length});return {L,n}}
/* part de la lumière du plafond et des murs cachée en chaque point du sol. Une surface à la hauteur y assombrit le sol sur un rayon proche de y */
const OMBRE_NIV=[.02,.05,.1,.18,.3,.46,.68,.95,1.3,2];
function ombreContact(meshes,repere){const {L,n}=ombreTriangles(meshes,repere);if(!n)return null;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const v=(M,P,i,o)=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2];o[0]=x*M[0]+y*M[4]+z*M[8]+M[12];o[1]=x*M[1]+y*M[5]+z*M[9]+M[13];o[2]=x*M[2]+y*M[6]+z*M[10]+M[14]},a=[0,0,0],b=[0,0,0],c=[0,0,0];
  L.forEach(({P,M})=>{for(let i=0;i<P.length/3;i++){v(M,P,i,a);if(a[1]>2)continue;if(a[0]<x0)x0=a[0];if(a[0]>x1)x1=a[0];if(a[2]<z0)z0=a[2];if(a[2]>z1)z1=a[2]}});if(x0>x1)return null;
  const marge=.55;x0-=marge;x1+=marge;z0-=marge;z1+=marge;const pas=Math.max(.012,Math.max(x1-x0,z1-z0)/144),nx=Math.ceil((x1-x0)/pas),nz=Math.ceil((z1-z0)/pas),N=OMBRE_NIV.map(()=>null);
  /* objets très détaillés (feuillages) : un triangle sur k, dessiné plus large d'autant */const k=Math.max(1,Math.ceil(n/60000));
  L.forEach(({P,I,M})=>{for(let t=0;t<I.length;t+=3*k){v(M,P,I[t],a);v(M,P,I[t+1],b);v(M,P,I[t+2],c);
    /* parcours du triangle en éventail depuis le sommet opposé au plus petit côté */
    const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),ab=d(a,b),bc=d(b,c),ca=d(c,a);let A=a,B=b,C=c,court=bc,long=Math.max(ab,ca);if(ab<=bc&&ab<=ca){A=c;B=a;C=b;court=ab;long=Math.max(ca,bc)}else if(ca<=bc&&ca<=ab){A=b;B=c;C=a;court=ca;long=Math.max(ab,bc)}
    const nu=Math.min(400,Math.ceil(long/pas/.8)+1),nv0=Math.min(400,court/pas/.8);
    for(let i=0;i<=nu;i++){const u=i/nu,nv=Math.ceil(nv0*u)+1;for(let j=0;j<=nv;j++){const s=j/nv,y=A[1]+u*(B[1]-A[1]+s*(C[1]-B[1]));if(y>2)continue;const x=A[0]+u*(B[0]-A[0]+s*(C[0]-B[0])),z=A[2]+u*(B[2]-A[2]+s*(C[2]-B[2]));
      let l=0;while(y>OMBRE_NIV[l])l++;(N[l]||(N[l]=new Float32Array(nx*nz)))[Math.min(nz-1,Math.max(0,(z-z0)/pas|0))*nx+Math.min(nx-1,Math.max(0,(x-x0)/pas|0))]=1}}}});
  /* O : part de lumière qui reste cachée ; les étages se cumulent (pied + assise). Ce qui touche presque le sol (moins de 18 cm) reçoit en plus
     un liseré sombre qui déborde de quelques centimètres : sans lui, l'ombre d'un pied fin reste cachée dessous et le meuble semble flotter */
  const O=new Float32Array(nx*nz).fill(1);N.forEach((c0,l)=>{if(!c0)return;const y=((l?OMBRE_NIV[l-1]:0)+OMBRE_NIV[l])/2,f=ombreFlou(c0,nx,nz,(.02+y*.6)/pas),g=ombreFlou(c0,nx,nz,(.05+y*1.3)/pas),
      bas=Math.max(0,1-y/.18),p=bas>0?ombreFlou(c0,nx,nz,(.014+y*.4)/pas):null,q=bas>0?ombreFlou(c0,nx,nz,(.05+y*.6)/pas):null;
    for(let i=0;i<O.length;i++){let o=.45*f[i]+.55*g[i];if(p)o=Math.max(o,bas*Math.min(.6,p[i]*1.6),bas*Math.min(.22,q[i]));O[i]*=1-Math.min(1,o)}});
  for(let i=0;i<O.length;i++)O[i]=1-O[i];
  /* rien au bord de l'image, sinon son contour se verrait */const bord=(i,n)=>{const t=Math.min(1,Math.min(i,n-1-i)*pas/(marge*.6));return t*t*(3-2*t)};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)O[j*nx+i]*=bord(i,nx)*bord(j,nz);
  return {mat:ombreMatiere(O,nx,nz,.8),l:nx*pas,p:nz*pas,cx:x0+nx*pas/2,cz:z0+nz*pas/2}}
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
function ombresMaj(){const on=rzRenforce();if(!on&&!OMBRES)return;const O=OMBRES||(OMBRES=new Map()),sert=new Set(),prendre=(k,f)=>{sert.add(k);if(!O.has(k))O.set(k,f());return O.get(k)};
  chairs.forEach(c=>{const r=c._n,m=r&&r.getChildMeshes(true).find(x=>x.name==='cs');if(!m)return;if(!on)return ombrePoser(m);
    const M=r.getChildMeshes().filter(x=>x!==m&&x.isVisible&&x.isEnabled()&&x.name!=='ds'&&!/^sel/.test(x.name)),{_n,id,x,z,ry,mdl,...forme}=c;
    /* le nombre de sommets change quand une forme importée a fini de se charger */
    const o=prendre('m'+JSON.stringify(forme)+(mdl?mdl.length+mdl.slice(-40):'')+M.reduce((s,q)=>s+q.getTotalVertices()*Math.max(1,q.thinInstanceCount),0),()=>ombreContact(M,r.computeWorldMatrix(true)));ombrePoser(m,o,1.3,1.3)});
  blocks.forEach(b=>{const m=b._s;if(!m||!b._n)return;if(!on)return ombrePoser(m);
    ombrePoser(m,prendre('b'+[b.w,b.h,b.d],()=>ombreContact([b._n],BABYLON.Matrix.RotationY(b.ry||0).multiply(BABYLON.Matrix.Translation(b.x,0,b.z)))),b.w/100+1,b.d/100+1)});
  works.forEach(k=>{const m=!k.cont&&k._r&&!k._r.isDisposed()&&k._r.getChildMeshes(true).find(x=>x.name==='ds');if(!m)return;if(!on)return ombrePoser(m);
    const b=2*((k.f||0)+(k.m||0))/100,l=k.w/100+b,t=k.h/100+b,e=(k.t||((k.f>0||k.m>0)?2.5:2))/100;ombrePoser(m,prendre('c'+[l.toFixed(3),t.toFixed(3),e],()=>ombreCadre(l,t,e)),l*2,t*2,true)});
  O.forEach((o,k)=>{if(!sert.has(k)){if(o)o.mat.dispose(false,true);O.delete(k)}});if(!on)OMBRES=null}
const ombreFiltre=net=>{const t=net?512:2048;if(sunSG.mapSize!==t)sunSG.mapSize=t;if(net!==sunSG.usePercentageCloserFiltering){if(net)sunSG.usePercentageCloserFiltering=true;else sunSG.useContactHardeningShadow=true}};
/* cadre de l'ombre portée : toute la salle, toit compris. Flou : 13 cm par mètre entre l'objet et son ombre; sous une verrière, bords nets d'un vrai soleil (le flou variable y semait des points noirs) */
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
