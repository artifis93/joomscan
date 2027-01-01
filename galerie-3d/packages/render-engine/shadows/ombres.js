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
/* lumières qui donnent une direction aux ombres du sol, vues du point (x, z) */
const lumieresSol=(x,z)=>{const g=SALLE.geo;return MODULES.lampesDuSol(x,z,{E:g.E,vitres:g.WIN||[],entree:S.solid?null:g.gap,hauteur:SALLE.hauteur,tableaux:EXPO.tableaux,luminosite:i=>+(S.win[i]&&S.win[i].li)||0})};
/* images calculées par le module des ombres (render-engine/lighting/) → matière et dimensions */
const ombreImage=(i,force)=>i&&{mat:ombreMatiere(i.A,i.nx,i.nz,force),l:i.l,p:i.p,cx:i.cx,cz:i.cz};
const ombreContact=(meshes,repere,lum,centre,dedans)=>ombreImage(MODULES.ombreAuSol(ombreTriangles(meshes,repere),lum,centre,dedans,MODULES.NIVEAUX[DEVQ()].points),MODULES.SOL.force);
/* tout ce dont dépend l'ombre d'un objet posé en (x, z), repère W : lumières dans son repère (arrondies : deux meubles voisins et identiques peuvent
   partager leur image), limite de la salle si un mur est assez près pour couper l'ombre ; cle : à ajouter à celle de sa forme */
function ombreScene(x,z,W){const inv=BABYLON.Matrix.Invert(W),d=sun.direction,m=W.m,pres=MODULES.presDuBord(x,z,inRoom),
    lum=MODULES.arrondirSources(lumieresSol(x,z).map(q=>{const p=BABYLON.Vector3.TransformCoordinates(V(q.x,q.y,q.z),inv);return {...q,x:p.x,y:p.y,z:p.z}}),BABYLON.Vector3.TransformNormal(V(d.x/-d.y,0,d.z/-d.y),inv));
  return {lum,dedans:pres?(u,w)=>inRoom(u*m[0]+w*m[8]+m[12],u*m[2]+w*m[10]+m[14]):null,cle:DEVQ()+JSON.stringify([lum,pres?[x.toFixed(2),z.toFixed(2),SALLE.geo.pts,S.rects||0]:0])}}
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
  EXPO.meubles.forEach(c=>{const r=c._n,m=r&&r.getChildMeshes(true).find(x=>x.name==='cs');if(!m)return;m.isVisible=true;if(!on)return ombrePoser(m);
    const M=r.getChildMeshes().filter(x=>x!==m&&x.isVisible&&x.isEnabled()&&!ombreVerre(x)&&x.name!=='ds'&&!/^sel/.test(x.name)),{_n,id,x,z,ry,mdl,...forme}=c,W=r.computeWorldMatrix(true),E=ombreScene(x,z,W);
    /* le nombre de sommets change quand une forme importée a fini de se charger */
    const o=prendre('m'+JSON.stringify(forme)+(mdl?mdl.length+mdl.slice(-40):'')+M.reduce((s,q)=>s+q.getTotalVertices()*Math.max(1,q.thinInstanceCount),0)+E.cle,()=>ombreContact(M,W,E.lum,false,E.dedans));poser(m,o,1.3,1.3)});
  EXPO.cubes.forEach(b=>{const m=b._s;if(!m||!b._n)return;m.isVisible=true;if(!on)return ombrePoser(m);
    const W=BABYLON.Matrix.RotationY(b.ry||0).multiply(BABYLON.Matrix.Translation(b.x,0,b.z)),E=ombreScene(b.x,b.z,W);poser(m,prendre('b'+[b.w,b.h,b.d]+E.cle,()=>ombreContact([b._n],W,E.lum,true,E.dedans)),b.w/100+1,b.d/100+1)});
  EXPO.tableaux.forEach(k=>{const m=!k.cont&&k._r&&!k._r.isDisposed()&&k._r.getChildMeshes(true).find(x=>x.name==='ds');if(!m)return;if(!on)return ombrePoser(m);
    const b=2*((k.f||0)+(k.m||0))/100,l=k.w/100+b,t=k.h/100+b,e=(k.t||((k.f>0||k.m>0)?2.5:2))/100;ombrePoser(m,prendre('c'+[l.toFixed(3),t.toFixed(3),e],()=>ombreCadre(l,t,e)),l*2,t*2,true)});
  O.forEach((o,k)=>{if(!sert.has(k)){if(o)o.mat.dispose(false,true);O.delete(k)}});if(!on)OMBRES=null;else if(reste)ombresSuite=setTimeout(()=>{ombresSuite=0;try{ombresMaj(true)}catch(e){signale('ombres',e)}},30)}
/* le verre laisse passer la lumière : il ne fait pas d'ombre, seuls ses pieds et ses montants en font */
const ombreVerre=m=>!!m.material&&m.material.alpha<.5;
/* cartes d'ombre du moteur : sans le verre, et sans celles des tableaux en qualité économique (l'ombre du cadre est déjà peinte sur le mur) */
function ombreCartes(on){if(on){const l=sunSG.getShadowMap().renderList;for(let i=l.length;i--;)if(ombreVerre(l[i]))l.splice(i,1)}
  gens.forEach(g=>{g.getLight().shadowEnabled=!on||MODULES.NIVEAUX[DEVQ()].tableaux})}
/* cadre de l'ombre portée : toute la salle, toit compris. Réglages : render-engine/lighting/shadow-config.ts */
function ombreCadrer(){const on=rzRenforce();ombreCartes(on);if(!on||!SALLE.geo){if(sun.shadowFrustumSize){sun.shadowFrustumSize=0;sun.shadowMinZ=sun.shadowMaxZ=undefined;sun.position.set(0,9,0);MODULES.soleilSimple(sunSG)}return}
  const d=sun.direction.normalizeToNew(),c=MODULES.cadreDuSoleil(bboxOf(SALLE.geo.pts),SALLE.hauteur,d);
  /* sous une verrière, le soleil entre vraiment : la structure dessine son ombre au sol */sun.intensity=MODULES.soleilRenforce(sunSG,MODULES.laisseJour(S.roof||{}),c.profondeur,c.largeur,DEVQ());
  sun.position=V(...c.centre).subtract(d.scale(c.recul));sun.shadowMinZ=1;sun.shadowMaxZ=c.profondeur+1;sun.shadowFrustumSize=c.largeur}
/* pied des murs : ombre continue de quelques centimètres, fondue sur 30 cm. Elle remplace le liseré de 5 mm (skD), plus fin qu'un pixel
   dès qu'on s'éloigne : il n'apparaissait qu'en pointillé. Arrêtée aux ouvertures ; arrondie autour des angles saillants (cloisons, piliers) */
let piedMurs=null;/* {ge, m} : la salle pour laquelle l'ombre a été faite */
function ombrePied(){const on=rzRenforce()&&!!SALLE.geo;if(piedMurs&&on&&piedMurs.ge===SALLE.geo)return;
  skD.getBindedMeshes().forEach(m=>{m.isVisible=!on});if(piedMurs){piedMurs.m.dispose();piedMurs=null}if(!on)return;
  const b=MODULES.piedDesMurs(SALLE.geo,SALLE.geo.WIN||[],SKH()&&!S.solid?.05:0/* la plinthe est en retrait du mur */,inRoom);
  const m=vaMesh(null,b.positions,b.couleurs,b.indices,aoMat);m.name='ds-pied';piedMurs={ge:SALLE.geo,m}}
/* appelée chaque fois que la liste des objets qui font de l'ombre est refaite, et quand le rendu change */
var OMBRES_PRET=1;/* avant cette ligne, la page se charge encore : rien à faire */
function ombresJour(){if(!OMBRES_PRET)return;try{ombreCadrer();
  /* taches des projecteurs sur les murs : bords fondus avec « Réalisme renforcé » */const on=rzRenforce();roofN.forEach(m=>{const t=m.material&&m.material._tache;if(t&&t!==(on?2:1))m.material=ctScallopM(on)});
  ombrePied();ombresMaj()}catch(e){signale('ombres',e)}}
/* -- 3. Ombres portées plus marquées en mode photo (le « soleil » zénithal pèse plus, l'ambiance un peu moins) -- */
function rzShadows(){try{lumiereJour();MODULES.reglerSoleil(sun,sunSG,rendu());/* refait la liste de ce qui jette une ombre, puis ombresJour */sunList()}catch(e){signale('lumière',e)}}
