/* ===== v143 : rendu photoréaliste — matières haute définition, reflets du sol, occlusion ambiante, gorges lumineuses, ambiances ===== */
const RZ={on:true,refl:null,mir:null,ao:null,probe:null};
/* -- 2. Reflets du sol (miroir flouté selon la brillance de la matière) -- */
function rzFloorGloss(){const s=sf('f');return s.img?.15:(MODULES.BRILLANCES[s.t]??.15)}
function rzFloor(){try{if(!SALLE.geo?.sol)return;const g=rzFloorGloss()*(S.rf??1)*(rzRenforce()?1.7:1),on=RZ.on&&g>.04&&DEVQ()!=='low';
  if(!on){if(RZ.mir){fm.reflectionTexture=null;RZ.mir.dispose();RZ.mir=null}fm.environmentIntensity=0;fm.roughness=.4;return}
  if(!RZ.mir){const mr=new BABYLON.MirrorTexture('rzm',{ratio:DEVQ()==='high'?.6:.4},scene,true);mr.mirrorPlane=new BABYLON.Plane(0,-1,0,0);
    mr.renderListPredicate=m=>m.isEnabled()&&m.isVisible&&m!==SALLE.geo?.sol&&m.name!=='gnd'&&m.name!=='dome'&&m.name!=='floor'&&!(m.material&&m.material.alpha<.05)&&!/^(cs|ds|sel|gd|gl[0-9])/.test(m.name);
    /* seulement ce qui est dans le champ du miroir (le reste serait dessiné hors de l'image) : à ce moment, scene.frustumPlanes est celui de la vue réfléchie */
    const vus=[];mr.getCustomRenderList=(_,L,n)=>{const F=scene.frustumPlanes;vus.length=0;for(let i=0;i<n;i++){const m=L[i];if(m.alwaysSelectAsActiveMesh||m.isInFrustum(F))vus.push(m)}return vus};
    mr.clearColor=new BABYLON.Color4(1,1,1,1);RZ.mir=mr;fm.reflectionTexture=mr}
  RZ.mir.adaptiveBlurKernel=Math.round(6+(1-Math.min(1,g))*30);RZ.mir.level=1;fm.environmentIntensity=1;fm.roughness=.18;
  const k=(.7+g*2.4)*(rzRenforce()?.7:1)/* un reflet trop clair voile les ombres du sol */;fm.reflectionColor=new BABYLON.Color3(k,k,k);fm.useRadianceOverAlpha=false}catch(e){signale('reflets',e)}}
function DEVQ(){let d='desktop';try{d=DEV}catch(_){/* normal : DEV pas encore créé au premier appel */}return S.q||MODULES.niveauAuto(d,CARTE3D)}/* économique, élevé ou ultra : render-engine/lighting/shadow-quality.ts */
const CARTE3D=(()=>{try{return String(eng.getGlInfo().renderer||'')}catch(e){signale('carte graphique',e);return ''}})();

/* -- 3. Chaîne d'images « photo » : occlusion ambiante, tonalité filmique, halo des sources, grain et vignettage d'objectif -- */
/* « Réalisme renforcé » (S.rr, coché dans une exposition neuve ; un projet qui ne le précise pas reste sans) : lumière plus dirigée, ombres de contact, contraste et reflets du sol plus marqués.
   Sans effet si « Rendu photo » est décoché. Occlusion : selon la qualité, voir render-engine/lighting/shadow-config.ts */
const rzRenforce=()=>!!(RZ.on&&S.rr);
/* Profils de matières, avec « Réalisme renforcé » seulement : métaux et surfaces lisses renvoient davantage la salle. Bois, textiles, murs et
   verres ne changent pas. Les valeurs d'origine sont gardées sur la matière et rendues quand la case est décochée. */
function rzProfils(){const on=rzRenforce();for(const m of scene.materials){try{
  if(!(m instanceof BABYLON.PBRMaterial)||m===fm||m.alpha<1||/^wgl/.test(m.name))continue;
  const o=m._profil;
  if(o&&!on){if(m.roughness===o.r1)m.roughness=o.r0;if(m.environmentIntensity===o.e1)m.environmentIntensity=o.e0;delete m._profil}
  else if(!o&&on&&typeof m.roughness==='number'){const metal=(m.metallic||0)>=.5;if(!metal&&m.roughness>.4)continue;
    const r0=m.roughness,e0=m.environmentIntensity,r1=r0*(metal?.85:.9),e1=e0*(metal?1.35:1.2);m.roughness=r1;m.environmentIntensity=e1;m._profil={r0,r1,e0,e1}}
 }catch(e){signale('matières',e)}}}
/* une matière créée après coup (meuble ajouté, toit changé) reçoit son profil à l'image suivante, une fois ses réglages écrits */
/* var et function : la salle est construite une première fois avant la lecture de cette ligne */
var PROFILS_VU=0;function revoirProfils(){PROFILS_VU=0}scene.onBeforeRenderObservable.add(()=>{if(!rzRenforce())return;const M=scene.materials,d=M.length?M[M.length-1].uniqueId:0;if(d!==PROFILS_VU){PROFILS_VU=d;rzProfils()}});
function rzPipe(){try{const q=DEVQ(),cams=scene.cameras.filter(c=>c===cam||c.name==='pxpvCam');/* aussi la caméra de l'aperçu 3D du plan : sans ces effets, elle n'affichait rien en qualité haute */
  try{if(window._PP){window._PP.dispose();window._PP=null}}catch(e){signale('effets d’image',e)}try{if(RZ.ao){RZ.ao.dispose();RZ.ao=null}}catch(e){signale('effets d’image',e)}
  const oc=RZ.on&&MODULES.occlusion(q,rzRenforce(),DEV);if(oc){try{const ao=new BABYLON.SSAO2RenderingPipeline('rzao',scene,{ssaoRatio:.5,blurRatio:.5},cams);ao.radius=oc.rayon;ao.totalStrength=oc.force;ao.base=oc.base;ao.samples=oc.echantillons;ao.maxZ=60;ao.minZAspect=.4;ao.expensiveBlur=oc.flouFin;RZ.ao=ao}catch(e){signale('occlusion',e)}}
  const p=new BABYLON.DefaultRenderingPipeline('p',true,scene,cams);window._PP=p;/* lignes fines nettes : MSAA ×4 (WebGL 2) + FXAA ; pas de filtre de netteté, il accentuait les marches d'escalier */p.samples=eng.webGLVersion>=2?4:1;p.fxaaEnabled=true;p.sharpenEnabled=false;
  const ip=p.imageProcessing;
  if(RZ.on){ip.toneMappingEnabled=true;ip.toneMappingType=BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;ip.exposure=S.ex??1.35;ip.contrast=1.18;
    p.bloomEnabled=q!=='low';p.bloomThreshold=1.6;p.bloomWeight=.35;p.bloomKernel=72;p.bloomScale=.5;
    ip.vignetteEnabled=true;ip.vignetteWeight=1.6;ip.vignetteStretch=.6;ip.vignetteColor=new BABYLON.Color4(0,0,0,0);ip.vignetteBlendMode=BABYLON.ImageProcessingConfiguration.VIGNETTEMODE_MULTIPLY;
    p.grainEnabled=q!=='low';p.grain.intensity=5;p.grain.animated=true;
    if(rzRenforce()){ip.contrast=1.34;ip.vignetteWeight=2.2;/* halo réservé aux sources de lumière : plus large, il voilait de blanc les tableaux sur un mur éclairé (cadre noir devenu gris), qui semblaient flous de loin */p.bloomThreshold=2.6;p.bloomWeight=.14;p.bloomKernel=40}}
  else{ip.toneMappingEnabled=false;ip.exposure=1;ip.contrast=1.05;p.bloomEnabled=false}
 }catch(e){signale('effets',e)}}

/* -- 4. Environnement de reflets : la salle elle-même, captée une fois (chromes, verres, cuirs) -- */
function rzEnv(){try{if(scene.environmentTexture&&!RZ.probe)return;if(!RZ.probe){const pr=new BABYLON.ReflectionProbe('rzp',128,scene,true,true,true/* lumière linéaire, comme la scène : lue autrement, la salle se reflétait bien plus sombre qu'elle n'est */);pr.refreshRate=BABYLON.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;pr.position=V(0,1.6,0);RZ.probe=pr;
    pr.renderList=null;pr.cubeTexture.renderListPredicate=m=>m.isEnabled()&&m.isVisible&&(room.includes(m)||m.name==='floor'||roofN.includes(m)||(m.parent&&room.includes(m.parent)));scene.environmentTexture=pr.cubeTexture;scene.environmentIntensity=.6;
    /* pendant la prise de vue, les matières lisent une image vide : une texture ne peut pas être lue et dessinée à la fois, les murs manquaient dans les reflets */
    const vide=new BABYLON.ReflectionProbe('rzv',128,scene,true,true,true).cubeTexture;vide.refreshRate=0;vide.renderList=[];let av=null;
    pr.cubeTexture.onBeforeBindObservable.add(()=>{av=scene.environmentTexture;if(av===pr.cubeTexture)scene.environmentTexture=vide});pr.cubeTexture.onAfterUnbindObservable.add(()=>{scene.environmentTexture=av})}
  const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts);RZ.probe.position.set((x0+x1)/2,Math.min(1.7,SALLE.hauteur*.55),(z0+z1)/2);RZ.probe.cubeTexture.resetRefreshCounter()}catch(e){signale('environnement',e)}}

/* la salle a changé : reprendre la vue qui sert de reflets */
function rzEnvRefresh(){try{if(RZ.probe){rzEnv()}}catch(e){signale('reflets',e)}}
/* -- 5. Gorges lumineuses : bandeau LED caché au plafond qui lave le haut des murs -- */
function rzCove(){(RZ.cv||[]).forEach(n=>{try{n.dispose(false,true)}catch(e){signale('libération de mémoire',e)}});const n0=room.length;rzGorge();RZ.cv=room.slice(n0)}/* libère l'ancienne gorge lumineuse avant de la refaire */
function rzGorge(){try{const C=S.cove;if(!C||!C.on||!SALLE.geo)return;const c=BABYLON.Color3.FromHexString(C.c||'#ffd6a0'),I=Math.max(.1,Math.min(1.5,C.i??.9)),dh=Math.min(1.6,SALLE.hauteur*.45);
  /* R2 : un seul matériau des gorges, réutilisé (avant : un de plus perdu à chaque reconstruction) */const mat=RZ.cvM&&scene.materials.includes(RZ.cvM)?RZ.cvM:(RZ.cvM=new BABYLON.StandardMaterial('rzcv',scene));mat.diffuseColor=mat.specularColor=BABYLON.Color3.Black();mat.emissiveColor=c;mat.disableLighting=true;mat.backFaceCulling=false;mat.zOffset=-3;mat.alphaMode=BABYLON.Engine.ALPHA_ADD;
  const led=new BABYLON.StandardMaterial('rzled',scene);led.disableLighting=true;led.emissiveColor=new BABYLON.Color3(c.r*3+1.5,c.g*3+1.5,c.b*3+1.5);
  const slot=pbr('#e9e7e3',.9);slot.environmentIntensity=0;
  SALLE.geo.E.forEach((e,i)=>{if(!e.ol||e.len<.3)return;const R=new BABYLON.TransformNode('rzc'+i,scene);R.position.set(e.m[0],0,e.m[1]);R.rotation.y=Math.atan2(-e.n[0],-e.n[1]);room.push(R);
    const L=e.len,nx=Math.max(2,Math.round(L/.5)),ny=10,P=[],Cc=[],Id=[];
    for(let j=0;j<=ny;j++){const t=j/ny,y=SALLE.hauteur-.12-dh*t,a=I*Math.pow(1-t,2.2)*(.55+.45*Math.exp(-t*7));for(let k=0;k<=nx;k++){const x=-L/2+L*k/nx,edge=Math.min(1,Math.min(x+L/2,L/2-x)/.35);P.push(x,y,-.009);Cc.push(1,1,1,a*(.35+.65*edge))}}
    for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){const a=j*(nx+1)+k;Id.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    const m=vaMesh(R,P,Cc,Id,mat);m.name='rzcove';
    /* retombée de faux plafond (caisson) et ruban LED visible en bas */
    const b=Box({width:L+.02,height:.1,depth:.22},'rzsl');b.parent=R;b.position.set(0,SALLE.hauteur-.05,-.11-.01);b.material=slot;b.isPickable=false;room.push(b);
    const l=Box({width:L,height:.012,depth:.02},'rzled');l.parent=R;l.position.set(0,SALLE.hauteur-.105,-.205);l.material=led;l.isPickable=false;room.push(l)})}catch(e){signale('gorges',e)}}

/* -- 6. Toile des tableaux : trame de lin visible de près -- */
let RZW=null;function rzWeave(){if(RZW)return RZW;const N=128,c=cnv(N,N),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,N,N);
  for(let i=0;i<N;i+=4){for(let j=0;j<N;j+=4){const o=((i+j)/4)%2;x.fillStyle=o?'#a8a8a8':'#5c5c5c';x.fillRect(i,j,4,2);x.fillStyle=o?'#5c5c5c':'#a8a8a8';x.fillRect(i,j+2,4,2)}}
  RZW=TT(nrm(c,2.2));return RZW}
/* trame de toile sur les tableaux ; retirée sur téléphone, tablette et en qualité « low », où elle scintillait */
const rzLeger=()=>{try{return DEVQ()==='low'||DEV!=='desktop'}catch(_){return false}};
function rzCanvases(){if(rzLeger()){try{EXPO.tableaux.forEach(k=>{const r=k._r;if(r)r.getChildMeshes(true).forEach(m=>{if(/^c\d/.test(m.name)&&m.material&&m.material.bumpTexture){m.material.bumpTexture.dispose();m.material.bumpTexture=null}})})}catch(e){signale('libération de mémoire',e)}return}
 try{if(!RZ.on)return;EXPO.tableaux.forEach(k=>{const r=k._r;if(!r||k.video||k.cont)return;r.getChildMeshes(true).forEach(m=>{if(!/^c\d/.test(m.name)||!m.material||m.material.bumpTexture)return;const t=rzWeave().clone(),aw=k.w/100,ah=k.h/100;t.uScale=aw/.03;t.vScale=ah/.03;m.material.bumpTexture=t;t.level=.22;m.material.onDisposeObservable.addOnce(()=>{try{t.dispose()}catch(e){signale('libération de mémoire',e)}})})})}catch(e){signale('toile',e)}}

