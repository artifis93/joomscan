/* ===== Exporter en vidéo, 3/4 : la 3D de la galerie, image par image (formats et fichier : encodage.ts ; son : son.ts) ===== */
/* Qualité maximale, pour le fichier seulement : image calculée jusqu’à deux fois plus fine puis réduite (contours lisses), dans la limite
   de la carte graphique ; 1 pour l’aperçu */
const videoFinesse=(W,H)=>Math.max(1,Math.min(2,Math.min(5760,eng.getCaps().maxTextureSize,eng.getCaps().maxRenderTextureSize)/Math.max(W,H)));
/* photos des tableaux en pleine définition et ombres deux fois plus précises le temps du calcul ; rend la fonction qui remet comme avant */
async function videoQualiteMax(){const P=window._photos,ombres=[sunSG,...gens].filter(Boolean),tailles=ombres.map(g=>g.mapSize),maxi=Math.min(4096,eng.getCaps().maxTextureSize);
  const remettre=()=>{ombres.forEach((g,i)=>{try{if(g.getShadowMap())g.mapSize=tailles[i]}catch(e){signale('ombres de la vidéo',e)}});if(P)P.arreter(false)};
  ombres.forEach((g,i)=>{try{g.mapSize=Math.min(maxi,tailles[i]*2)}catch(e){signale('ombres de la vidéo',e)}});
  if(P){P.arreter(true);for(const k of EXPO.tableaux){const it=TX[k.id]&&TX[k.id]._texture;if(it&&it.niv>0&&!P.charge.has(it))P.recharger(it,0)}
    for(let i=0;i<200&&P.charge.size;i++)await new Promise(r=>setTimeout(r,100))}
  return remettre}
/* la 3D passe à la taille de la vidéo et la boucle d'affichage s'arrête ; rend la fonction qui remet tout comme avant */
function videoScene(W,H){const etait=EDITION.mode,taille=eng.resize,echelle=eng.setHardwareScalingLevel,propre=Object.prototype.hasOwnProperty.call(eng,'resize'),niveau=eng.getHardwareScalingLevel(),
    ou={p:cam.position.clone(),r:cam.rotation.clone(),fov:cam.fov,viewY:VISITE.hauteur,viewPitch:VISITE.inclinaison,FOVT:VISITE.champVoulu,FOVB:VISITE.champ,lastOK:VISITE.place};
  if(tourT)tour(0);if(EDITION.mode!=='visit')$('mode').click();$('card').hidden=true;cacherEtiquette();arreterSon();
  eng.stopRenderLoop();eng.resize=()=>{};eng.setHardwareScalingLevel=()=>{}/* les réglages automatiques de netteté changeraient la taille en cours de route */;eng.setSize(W,H);
  const caches=scene.meshes.filter(m=>(m.name==='son'||m.name==='ring')&&m.isEnabled());caches.forEach(m=>m.setEnabled(false));
  return ()=>{caches.forEach(m=>{if(!m.isDisposed())m.setEnabled(true)});if(propre)eng.resize=taille;else delete eng.resize;eng.setHardwareScalingLevel=echelle;eng.setHardwareScalingLevel(niveau);eng.resize();
    cam.position.copyFrom(ou.p);cam.rotation.copyFrom(ou.r);cam.fov=ou.fov;VISITE.changer({hauteur:ou.viewY,inclinaison:ou.viewPitch,champVoulu:ou.FOVT,champ:ou.FOVB,place:ou.lastOK,but:null,cap:null});
    eng.runRenderLoop(BOUCLE.dessiner);if(etait!==EDITION.mode)$('mode').click()}}
/* une image de la 3D vue depuis pose */
function videoVue(p){cam.position.set(p.x,p.y,p.z);cam.rotation.set(p.pitch,p.ry,0);cam.fov=p.fov;VISITE.changer({champVoulu:p.fov,hauteur:p.y,inclinaison:p.pitch,but:null,cap:null,place:{x:p.x,z:p.z}});MODULES.figerVisiteur(cam);
  eng.beginFrame();scene.render();eng.endFrame()}
const videoCarton=(...p)=>MODULES.dessinerCarton(...p,videoFonte);
/* l'image complète à l'instant t, sur le canevas 2D c ; P : {M, images, legendes} */
function videoImage(c,W,H,P,t){const I=MODULES.instantVideo(P.M,t),p=I.plan;
  if(p.type==='carton'){const carton=p.carton,img=carton.fond==='oeuvre'?P.images.get(carton.image):null,logo=carton.logo?P.images.get(carton.logo):null;
    if(carton.fond==='salle'||carton.fond==='oeuvre'&&!img){const q=P.depart;videoVue({...q,ry:q.ry+(I.k-.5)*.5});c.drawImage($('c'),0,0,W,H)}
    videoCarton(c,W,H,carton,I.k,p.d,{fond:img,logo},P.police)}
  else{videoVue(I.pose);c.drawImage($('c'),0,0,W,H);if(p.type==='arret'&&P.legendes&&p.nom)MODULES.dessinerLegende(c,W,H,p.nom.titre,p.nom.artiste,I.k,p.d,P.style,P.police,videoFonte)}
  const noir=MODULES.noirVideo(P.M,t);if(noir>0){c.fillStyle='rgba(0,0,0,'+Math.min(1,noir)+')';c.fillRect(0,0,W,H)}
  return I}
/* P : le montage préparé (voir panneau.js) ; d : destination ; codec ; son : bande-son ou null ; suivi(part de 0 à 1, canevas) ; arret() : true pour abandonner.
   Rend {blob, codec, son} ou null si abandonné */
async function videoFabriquer(P,d,codec,son,suivi,arret){const {w:W,h:H}=d,toile=cnv(W,H),c=toile.getContext('2d',{alpha:false}),finesse=videoFinesse(W,H),remettre=videoScene(Math.round(W*finesse),Math.round(H*finesse));c.imageSmoothingQuality='high';let qualite=null;
  try{qualite=await videoQualiteMax();
    for(let i=0;i<3;i++){videoVue(P.depart);await new Promise(r=>setTimeout(r,120))}/* premiers dessins : textures et ombres à la nouvelle taille */
    return await MODULES.encoder({destination:d,codec,duree:P.M.duree,son,toile,dessiner:t=>videoImage(c,W,H,P,t),suivi:part=>suivi(part,toile),arret,signaler:signale})}
  finally{if(qualite)qualite();remettre()}}
