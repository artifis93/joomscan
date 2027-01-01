/* ===== Rendu photoréaliste : reflets du sol et de la salle, effets d'image, profils de matières, trame des toiles. Les calculs sont dans les modules
   typés de render-engine (reflections, effects, materials) ; ici, ce qui les relie aux réglages de l'exposition ===== */
/* niveau de qualité : économique, élevé ou ultra (render-engine/lighting/shadow-quality.ts) */
const CARTE3D=(()=>{try{return String(eng.getGlInfo().renderer||'')}catch(e){signale('carte graphique',e);return ''}})();
function DEVQ(){return S.q||MODULES.niveauAuto(DEV,CARTE3D)}
/* « Réalisme renforcé » (S.rr, coché d'office, aussi pour un projet qui ne le précise pas : voir core/lifecycle/exposition-neuve.js) : lumière plus dirigée, ombres de contact, contraste et reflets du sol plus marqués.
   Sans effet si « Rendu photo » est décoché */
const rzRenforce=()=>!!(RZ.on&&S.rr);
const MIROIR=MODULES.creerMiroirDuSol(scene,fm,()=>SALLE.geo?.sol),EFFETS=MODULES.creerEffets(scene,signale),PROFILS=MODULES.suivreProfils(scene,fm,rzRenforce);
const SONDE=MODULES.creerSonde(scene,m=>room.includes(m)||m.name==='floor'||roofN.includes(m)||!!m.parent&&room.includes(m.parent));
/* on : « Rendu photo » */
const RZ={on:true,get mir(){return MIROIR.texture},get ao(){return EFFETS.occlusion},get probe(){return SONDE.sonde}};

/* -- Reflets du sol (miroir flouté selon la brillance de la matière) -- */
function rzFloor(){if(!SALLE.geo?.sol)return;const s=sf('f');try{MIROIR.regler({photo:RZ.on,renforce:rzRenforce(),niveau:DEVQ(),brillance:(s.img?.15:(MODULES.BRILLANCES[s.t]??.15))*(S.rf??1)})}catch(e){signale('reflets',e)}}

/* -- Effets d'image ; aussi pour la caméra de l'aperçu 3D du plan : sans eux, elle n'affichait rien en qualité haute -- */
function rzPipe(){EFFETS.refaire({photo:RZ.on,renforce:rzRenforce(),niveau:DEVQ(),appareil:DEV,exposition:S.ex},scene.cameras.filter(c=>c===cam||c.name==='pxpvCam'));window._PP=EFFETS.chaine}

/* -- Salle prise en photo une fois, quand l'image de reflets de la page n'a pas servi (chromes, verres, cuirs) -- */
function rzEnv(){if(!SALLE.geo)return;const {x0,x1,z0,z1}=bboxOf(SALLE.geo.pts);try{SONDE.prendre(V((x0+x1)/2,Math.min(1.7,SALLE.hauteur*.55),(z0+z1)/2))}catch(e){signale('environnement',e)}}
/* la salle a changé : reprendre la vue qui sert de reflets */
function rzEnvRefresh(){if(RZ.probe)rzEnv()}

/* -- Toile des tableaux : trame de lin visible de près -- */
let RZW=null;function rzWeave(){if(RZW)return RZW;const N=128,c=cnv(N,N),x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,N,N);
  for(let i=0;i<N;i+=4){for(let j=0;j<N;j+=4){const o=((i+j)/4)%2;x.fillStyle=o?'#a8a8a8':'#5c5c5c';x.fillRect(i,j,4,2);x.fillStyle=o?'#5c5c5c':'#a8a8a8';x.fillRect(i,j+2,4,2)}}
  RZW=TT(nrm(c,2.2));return RZW}
/* trame de toile sur les tableaux ; retirée sur téléphone, tablette et en qualité « low », où elle scintillait */
const rzLeger=()=>{try{return DEVQ()==='low'||DEV!=='desktop'}catch(_){return false}};
function rzCanvases(){if(rzLeger()){try{EXPO.tableaux.forEach(k=>{const r=k._r;if(r)r.getChildMeshes(true).forEach(m=>{if(/^c\d/.test(m.name)&&m.material&&m.material.bumpTexture){m.material.bumpTexture.dispose();m.material.bumpTexture=null}})})}catch(e){signale('libération de mémoire',e)}return}
 try{if(!RZ.on)return;EXPO.tableaux.forEach(k=>{const r=k._r;if(!r||k.video||k.cont)return;r.getChildMeshes(true).forEach(m=>{if(!/^c\d/.test(m.name)||!m.material||m.material.bumpTexture)return;const t=rzWeave().clone(),aw=k.w/100,ah=k.h/100;t.uScale=aw/.03;t.vScale=ah/.03;m.material.bumpTexture=t;t.level=.22;m.material.onDisposeObservable.addOnce(()=>{try{t.dispose()}catch(e){signale('libération de mémoire',e)}})})})}catch(e){signale('toile',e)}}

