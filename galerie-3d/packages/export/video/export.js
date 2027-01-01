/* ===== Exporter en vidéo, 3/4 : fabriquer le fichier =====
   Les images sont calculées une par une (30 par seconde), pas filmées en direct : un appareil lent met plus de temps mais la vidéo reste fluide.
   Encodage par le navigateur (WebCodecs), fichier .mp4 écrit par moteur/mp4-muxer. Limites : les œuvres vidéo ne sont pas synchronisées ;
   la vidéo est construite en mémoire (compter environ 75 Mo par minute en 1080p). */
/* « Pour où ? » : le choix adapte la forme de l'image, la définition et le débit */
const VID_DESTINATIONS={
  youtube:{nom:'YouTube, Vimeo, site web — paysage 16:9, 1080p',w:1920,h:1080,debit:16e6,pourquoi:'Image en largeur, comme un écran d’ordinateur ou de télévision : le format normal de YouTube et de Vimeo, en haute définition.'},
  uhd:{nom:'YouTube 4K — paysage 16:9, 2160p',w:3840,h:2160,debit:45e6,pourquoi:'Quatre fois plus de points que la haute définition : le plus beau rendu, mais un calcul très long et un fichier très lourd (environ 340 Mo par minute). Pour un ordinateur puissant.'},
  leger:{nom:'Envoi léger — paysage 16:9, 720p',w:1280,h:720,debit:8e6,pourquoi:'Même forme, moins de points : le fichier pèse deux fois moins et se calcule plus vite. Pour un courriel ou un essai.'},
  vertical:{nom:'Instagram, TikTok, Shorts — vertical 9:16',w:1080,h:1920,debit:16e6,pourquoi:'Image en hauteur, comme un téléphone tenu droit. La caméra recule ou élargit sa vue pour que chaque tableau tienne en entier.'},
  carre:{nom:'Facebook, Instagram — carré 1:1',w:1080,h:1080,debit:12e6,pourquoi:'Image carrée, bien affichée dans les fils d’actualité.'}};
const VID_CODECS=[
  {id:'h265',nom:'H.265',mux:'hevc',codec:'hvc1.1.6.L123.B0',codec4k:'hvc1.1.6.L153.B0',plus:{hevc:{format:'hevc'}}},
  {id:'h264',nom:'H.264',mux:'avc',codec:'avc1.640028',codec4k:'avc1.640033',plus:{avc:{format:'avc'}}},
  {id:'vp9',nom:'VP9',mux:'vp9',codec:'vp09.00.40.08',codec4k:'vp09.00.50.08',plus:{}}];
const VID_SONS=[{mux:'aac',codec:'mp4a.40.2'},{mux:'opus',codec:'opus'}],VID_IPS=30;
const videoPossible=()=>'VideoEncoder' in window&&'VideoFrame' in window&&!!window.Mp4Muxer;
const videoReglageCodec=(c,d)=>({codec:Math.max(d.w,d.h)>1920?c.codec4k:c.codec,width:d.w,height:d.h,bitrate:d.debit,framerate:VID_IPS,...c.plus});
/* les formats que cet appareil sait fabriquer, du meilleur au plus courant */
async function videoCodecs(d){if(!videoPossible())return [];const out=[];for(const c of VID_CODECS){try{if((await VideoEncoder.isConfigSupported(videoReglageCodec(c,d))).supported)out.push(c)}catch(e){signale('format vidéo '+c.nom,e)}}return out}
/* laisse l'écran se redessiner et le bouton « Arrêter » répondre, sans le ralentissement des minuteries d'un onglet caché */
const videoPause=()=>new Promise(r=>{const m=new MessageChannel;m.port1.onmessage=()=>{m.port1.close();r()};m.port2.postMessage(0)});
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
  /* fondu au noir au début, à la fin, et au passage entre un carton et la visite */
  let noir=Math.max(0,1-t/.5,1-(P.M.duree-t)/.8);
  const voisin=n=>P.M.plans[I.i+n];
  if(voisin(-1)&&voisin(-1).type!==p.type&&(p.type==='carton'||voisin(-1).type==='carton'))noir=Math.max(noir,1-(t-p.t0)/.35);
  if(voisin(1)&&voisin(1).type!==p.type&&(p.type==='carton'||voisin(1).type==='carton'))noir=Math.max(noir,1-(p.t0+p.d-t)/.35);
  if(noir>0){c.fillStyle='rgba(0,0,0,'+Math.min(1,noir)+')';c.fillRect(0,0,W,H)}
  return I}
/* son : un fichier ou l'adresse d'un son du projet → échantillons à 48 kHz */
async function videoDecoder(src){const lecteur=new OfflineAudioContext(2,1,48000);let buf;
  if(typeof src!=='string')buf=await src.arrayBuffer();
  else if(src.startsWith('data:'))buf=Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0)).buffer;
  else buf=await (await fetch(src)).arrayBuffer();
  return lecteur.decodeAudioData(buf)}
/* la bande-son : la musique en boucle, baissée pendant le commentaire d'un tableau, fondue au début et à la fin ; null s'il n'y a rien à entendre */
async function videoBandeSon(M,musique,volume,voix){const parle=M.plans.filter(p=>p.type==='arret'&&voix.has(p.id));if(!musique&&!parle.length)return null;
  const ctx=new OfflineAudioContext(2,Math.ceil(M.duree*48000),48000);
  if(musique){const s=ctx.createBufferSource(),baisse=ctx.createGain(),fondu=ctx.createGain();s.buffer=musique;s.loop=true;baisse.gain.value=volume;
    parle.forEach(p=>{const fin=Math.min(p.t0+p.d,p.t0+.3+voix.get(p.id).duration);baisse.gain.setTargetAtTime(volume*.2,p.t0,.15);baisse.gain.setTargetAtTime(volume,fin,.3)});
    fondu.gain.setValueAtTime(0,0);fondu.gain.linearRampToValueAtTime(1,Math.min(1.5,M.duree/3));fondu.gain.setValueAtTime(1,Math.max(Math.min(1.5,M.duree/3),M.duree-2.5));fondu.gain.linearRampToValueAtTime(0,M.duree);
    s.connect(baisse).connect(fondu).connect(ctx.destination);s.start()}
  parle.forEach(p=>{const s=ctx.createBufferSource();s.buffer=voix.get(p.id);s.connect(ctx.destination);s.start(p.t0+.3,0,Math.max(.1,p.d-.3))});
  return ctx.startRendering()}
/* P : le montage préparé (voir panneau.js) ; d : destination ; codec ; son : bande-son ou null ; suivi(part de 0 à 1, canevas) ; arret() : true pour abandonner.
   Rend {blob, codec, son} ou null si abandonné */
async function videoFabriquer(P,d,codec,son,suivi,arret){const {w:W,h:H}=d;let codecSon=null;
  if(son)for(const a of VID_SONS){try{if((await AudioEncoder.isConfigSupported({codec:a.codec,sampleRate:48000,numberOfChannels:2,bitrate:160e3})).supported){codecSon=a;break}}catch(e){signale('format audio '+a.mux,e)}}
  const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:codec.mux,width:W,height:H,frameRate:VID_IPS},...(codecSon?{audio:{codec:codecSon.mux,numberOfChannels:2,sampleRate:48000}}:{}),fastStart:'in-memory'});
  let erreur=null;const venc=new VideoEncoder({output:(ch,meta)=>muxer.addVideoChunk(ch,meta),error:e=>{erreur=e}});let aenc=null;
  const toile=cnv(W,H),c=toile.getContext('2d',{alpha:false}),finesse=videoFinesse(W,H),remettre=videoScene(Math.round(W*finesse),Math.round(H*finesse));c.imageSmoothingQuality='high';let qualite=null;
  try{qualite=await videoQualiteMax();venc.configure(videoReglageCodec(codec,d));
    for(let i=0;i<3;i++){videoVue(P.depart);await new Promise(r=>setTimeout(r,120))}/* premiers dessins : textures et ombres à la nouvelle taille */
    const N=Math.ceil(P.M.duree*VID_IPS);
    for(let i=0;i<N;i++){if(arret())return null;if(erreur)throw erreur;
      videoImage(c,W,H,P,i/VID_IPS);const f=new VideoFrame(toile,{timestamp:Math.round(i*1e6/VID_IPS),duration:Math.round(1e6/VID_IPS)});venc.encode(f,{keyFrame:i%(2*VID_IPS)===0});f.close();
      while(venc.encodeQueueSize>4&&!erreur)await videoPause();if(i%3===0){suivi(i/N,toile);await videoPause()}}
    await venc.flush();
    if(codecSon){aenc=new AudioEncoder({output:(ch,meta)=>muxer.addAudioChunk(ch,meta),error:e=>{erreur=e}});aenc.configure({codec:codecSon.codec,sampleRate:48000,numberOfChannels:2,bitrate:160e3});
      const G=son.getChannelData(0),D=son.getChannelData(Math.min(1,son.numberOfChannels-1));
      for(let o=0;o<son.length;o+=4800){const n=Math.min(4800,son.length-o),data=new Float32Array(2*n);data.set(G.subarray(o,o+n),0);data.set(D.subarray(o,o+n),n);
        const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(o*1e6/48000),data});aenc.encode(a);a.close();
        while(aenc.encodeQueueSize>8&&!erreur)await videoPause()}
      await aenc.flush()}
    if(erreur)throw erreur;muxer.finalize();suivi(1,toile);
    return {blob:new Blob([muxer.target.buffer],{type:'video/mp4'}),codec,son:codecSon?codecSon.mux:null}}
  finally{for(const e of [venc,aenc])if(e&&e.state!=='closed')e.close();if(qualite)qualite();remettre()}}
