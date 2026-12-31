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
/* triangles d'un objet dans le repère du sol qui le porte */
function ombreTriangles(meshes,repere){const inv=BABYLON.Matrix.Invert(repere),L=[];
  meshes.forEach(m=>{const P=m.getVerticesData('position'),I=m.getIndices();if(!P||!I||!I.length)return;const W=m.computeWorldMatrix(true),M=m.thinInstanceCount>0?m.thinInstanceGetWorldMatrices():[null];
    M.forEach(t=>L.push({P,I,M:(t?t.multiply(W):W).multiply(inv).m}))});return L}
/* lumières qui donnent une direction aux ombres du sol, vues du point (x, z) : fenêtres, ouvertures, projecteurs des tableaux (une seule
   est gardée, la plus forte). {x, y, z : position ; r : demi-largeur, qui fait la largeur du flou ; f : part de l'éclairage du sol qui vient d'elle}.
   Une lumière cachée par un mur ou une cloison ne compte pas */
function lumieresSol(x,z){const L=[],voit=(X,Z,mur)=>!GE.E.some((e,i)=>{if(i===mur)return false;const a=(x-e.m[0])*e.n[0]+(z-e.m[1])*e.n[1],b=(X-e.m[0])*e.n[0]+(Z-e.m[1])*e.n[1];if(a*b>=0)return false;
      const k=a/(a-b),t=surMur(e,x+(X-x)*k,z+(Z-z)*k);return Math.abs(t)<e.len/2&&!(GE.WIN||[]).some(w=>w.wall===i&&w.o&&Math.abs(t-w.a)<w.hw)}),
    pose=(X,Y,Z,r,k,mur)=>{const d2=(X-x)**2+(Z-z)**2+Y*Y,E=k*Y/Math.sqrt(d2)/(d2+1),f=.7*E/(E+.22);if(f>.08&&voit(X,Z,mur))L.push({x:X,y:Y,z:Z,r,f})};
  (GE.WIN||[]).forEach(w=>{const e=GE.E[w.wall],o=S.win[(GE.WIN||[]).indexOf(w)],li=w.o||w.t?1:Math.max(0,Math.min(100,+(o&&o.li)||0))/100;if(e&&!w.t)pose(e.m[0]+e.d[0]*w.a,w.o?1.7:w.y+w.hh*.3,e.m[1]+e.d[1]*w.a,Math.min(1,w.hw),14*w.hw*w.hh*li,w.wall)});
  const g=GE.gap;if(g&&!S.solid)pose(g.e.m[0]+g.e.d[0]*g.a,1.8,g.e.m[1]+g.e.d[1]*g.a,Math.min(1,g.W/2),5*g.W,-1);
  /* les deux projecteurs d'un tableau, vus du sol, comptent pour un (placés comme dans oeuvres.js) */
  works.forEach(k=>{const e=k.wall>=0&&!k.cont&&GE.E[k.wall%GE.E.length];if(!e)return;const d=Math.max(.6,Math.min(1.5,h-.1-k.y));pose(e.m[0]+e.d[0]*k.a+e.n[0]*d,k.y+d,e.m[1]+e.d[1]*k.a+e.n[1]*d,.12,4,k.wall)});
  /* une seule direction, comme en photo de studio : les autres lumières ne font qu'adoucir (part diffuse de l'ombre) */
  return L.sort((a,b)=>b.f-a.f).slice(0,1).map(q=>({...q,f:Math.max(q.f,MODULES.SOL.dominante)}))}
/* images calculées par le module des ombres (render-engine/lighting/) → matière et dimensions */
const ombreImage=(i,force)=>i&&{mat:ombreMatiere(i.A,i.nx,i.nz,force),l:i.l,p:i.p,cx:i.cx,cz:i.cz};
const ombreContact=(meshes,repere,lum,centre,dedans)=>ombreImage(MODULES.ombreAuSol(ombreTriangles(meshes,repere),lum,centre,dedans,MODULES.NIVEAUX[DEVQ()].points),MODULES.SOL.force);
/* tout ce dont dépend l'ombre d'un objet posé en (x, z), repère W : lumières dans son repère (arrondies : deux meubles voisins et identiques peuvent
   partager leur image), limite de la salle si un mur est assez près pour couper l'ombre ; cle : à ajouter à celle de sa forme */
function ombreScene(x,z,W){const inv=BABYLON.Matrix.Invert(W),a=(v,p)=>Math.round(v/p)*p,lum=lumieresSol(x,z).map(q=>{const p=BABYLON.Vector3.TransformCoordinates(V(q.x,q.y,q.z),inv);return {x:a(p.x,.1),y:a(p.y,.05),z:a(p.z,.1),r:a(q.r,.05),f:a(q.f,.02)}}),
    d=sun.direction,s=BABYLON.Vector3.TransformNormal(V(d.x/-d.y,0,d.z/-d.y),inv);/* le soleil ne compte que s'il entre par le toit, ou s'il n'y a aucune autre lumière : sinon l'objet aurait deux ombres */if(!lum.length||laisseJour(S.roof||{}))lum.push({soleil:1,x:a(s.x,.02),z:a(s.z,.02),f:lum.length?.4:MODULES.SOL.dominante});
  let pres=false;if(inRoom(x,z))for(let k=0;k<16&&!pres;k++)for(const r of [.9,1.8,2.7])if(!inRoom(x+r*Math.cos(k*Math.PI/8),z+r*Math.sin(k*Math.PI/8)))pres=true;
  const m=W.m;return {lum,dedans:pres?(u,w)=>inRoom(u*m[0]+w*m[8]+m[12],u*m[2]+w*m[10]+m[14]):null,cle:DEVQ()+JSON.stringify([lum,pres?[x.toFixed(2),z.toFixed(2),GE.pts,S.rects||0]:0])}}
const ombreCadre=(l,t,e)=>ombreImage(MODULES.ombreDeCadre(l,t,e),MODULES.CADRE.force);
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
    const M=r.getChildMeshes().filter(x=>x!==m&&x.isVisible&&x.isEnabled()&&!ombreVerre(x)&&x.name!=='ds'&&!/^sel/.test(x.name)),{_n,id,x,z,ry,mdl,...forme}=c,W=r.computeWorldMatrix(true),E=ombreScene(x,z,W);
    /* le nombre de sommets change quand une forme importée a fini de se charger */
    const o=prendre('m'+JSON.stringify(forme)+(mdl?mdl.length+mdl.slice(-40):'')+M.reduce((s,q)=>s+q.getTotalVertices()*Math.max(1,q.thinInstanceCount),0)+E.cle,()=>ombreContact(M,W,E.lum,false,E.dedans));poser(m,o,1.3,1.3)});
  blocks.forEach(b=>{const m=b._s;if(!m||!b._n)return;m.isVisible=true;if(!on)return ombrePoser(m);
    const W=BABYLON.Matrix.RotationY(b.ry||0).multiply(BABYLON.Matrix.Translation(b.x,0,b.z)),E=ombreScene(b.x,b.z,W);poser(m,prendre('b'+[b.w,b.h,b.d]+E.cle,()=>ombreContact([b._n],W,E.lum,true,E.dedans)),b.w/100+1,b.d/100+1)});
  works.forEach(k=>{const m=!k.cont&&k._r&&!k._r.isDisposed()&&k._r.getChildMeshes(true).find(x=>x.name==='ds');if(!m)return;if(!on)return ombrePoser(m);
    const b=2*((k.f||0)+(k.m||0))/100,l=k.w/100+b,t=k.h/100+b,e=(k.t||((k.f>0||k.m>0)?2.5:2))/100;ombrePoser(m,prendre('c'+[l.toFixed(3),t.toFixed(3),e],()=>ombreCadre(l,t,e)),l*2,t*2,true)});
  O.forEach((o,k)=>{if(!sert.has(k)){if(o)o.mat.dispose(false,true);O.delete(k)}});if(!on)OMBRES=null;else if(reste)ombresSuite=setTimeout(()=>{ombresSuite=0;try{ombresMaj(true)}catch(e){signale('ombres',e)}},30)}
/* Plafond fermé : le sol est éclairé par une copie du soleil, sans ombre. Ainsi la carte d'ombre du soleil sert aux objets et aux murs sans
   ajouter au sol une seconde ombre, d'une autre direction que celle des fenêtres */
const sunSol=new BABYLON.DirectionalLight('sunSol',V(0,-1,0),scene);sunSol.setEnabled(false);
function ombreSolApart(on){const sols=on?scene.meshes.filter(m=>m.name==='floor'||m.name==='gnd'):[];sun.excludedMeshes=sols;sunSol.setEnabled(on);if(!on)return;
  sunSol.includedOnlyMeshes=sols;sunSol.direction.copyFrom(sun.direction);sunSol.intensity=sun.intensity;sunSol.diffuse=sun.diffuse;sunSol.specular=sun.specular}
/* le verre laisse passer la lumière : il ne fait pas d'ombre, seuls ses pieds et ses montants en font */
const ombreVerre=m=>!!m.material&&m.material.alpha<.5;
/* les meubles reçoivent l'ombre des autres. Ceux qui n'en recevaient pas sans « Réalisme renforcé » sont notés, pour y revenir */
const ombreRecus=new WeakSet();
function ombreEntreObjets(on){if(on){const l=sunSG.getShadowMap().renderList;for(let i=l.length;i--;)if(ombreVerre(l[i]))l.splice(i,1)}
  [...chN,...bN].forEach(n=>[n,...n.getChildMeshes()].forEach(m=>{if(m.isAnInstance||!m.getTotalVertices||!m.getTotalVertices()||m.name==='cs'||m.name==='ds')return;
    if(on&&!m.receiveShadows){m.receiveShadows=true;ombreRecus.add(m)}else if(!on&&ombreRecus.has(m)){m.receiveShadows=false;ombreRecus.delete(m)}}));
  /* l'ombre du cadre est peinte sur le mur (ombreCadre) : la carte d'ombre du projecteur n'y ajoutait rien de visible, mesuré le 31/12/2026 */
  gens.forEach(g=>{g.getLight().shadowEnabled=!on})}
/* cadre de l'ombre portée : toute la salle, toit compris. Réglages : render-engine/lighting/shadow-config.ts */
function ombreCadrer(){const on=rzRenforce(),jour=laisseJour(S.roof||{});ombreEntreObjets(on);if(!on||!GE){ombreSolApart(false);if(sun.shadowFrustumSize){sun.shadowFrustumSize=0;sun.shadowMinZ=sun.shadowMaxZ=undefined;sun.position.set(0,9,0);MODULES.soleilSimple(sunSG)}return}
  const {x0,x1,z0,z1}=bboxOf(GE.pts),d=sun.direction.normalizeToNew(),haut=h+3.5,C=V((x0+x1)/2,haut/2,(z0+z1)/2),r=Math.hypot(x1-x0,z1-z0,haut)/2+.3;let p=0;
  [x0,x1].forEach(x=>[z0,z1].forEach(z=>[-.1,haut].forEach(y=>{p=Math.max(p,Math.abs(BABYLON.Vector3.Dot(V(x,y,z).subtract(C),d)))})));p+=.3;
  /* sous une verrière, le soleil entre vraiment : la structure dessine son ombre au sol */sun.intensity=MODULES.soleilRenforce(sunSG,jour,2*p,2*r,DEVQ());ombreSolApart(!jour);
  sun.position=C.subtract(d.scale(p+1));sun.shadowMinZ=1;sun.shadowMaxZ=2*p+1;sun.shadowFrustumSize=2*r}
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
