/* ===== Exporter en vidéo : la fenêtre reliée à la galerie (fenetre-video.tsx, réglages : reglages.ts) =====
   Réglages gardés avec l'exposition (S.video ; temps devant un tableau : k.tps). La musique choisie n'est pas enregistrée dans le projet
   (fichier trop lourd) : elle reste le temps de la session. */
const VID={tour:0,fen:null,panneau:null,musique:null,musiqueNom:'',onglet:'format',occupe:false,stop:false,lecture:0,resultat:null,part:0,etat:''};
const videoReglages=()=>S.video=MODULES.completerReglages(S.video,S.title);
/* les polices et les images dont les cartons et la légende ont besoin : la promesse se termine quand tout est prêt à dessiner */
function videoAttendre(P){const r=videoReglages(),ids=new Set([r.police,r.leg.police,...[...r.gen,...r.fin].map(c=>c.police)].filter(Boolean));
  return Promise.all([...[...ids].map(videoChargerPolice),...[...P.images.values()].map(i=>i.pret)])}
const videoOeuvres=()=>EXPO.tableaux.filter(k=>k.wall>=0);
/* tout ce qu'il faut pour dessiner : montage, images des cartons. voix : Map id → son décodé (allonge l'arrêt), vide pour une estimation */
function videoPreparer(voix){const r=videoReglages(),d=MODULES.DESTINATIONS[r.dest],asp=d.w/d.h;
  const arrets=videoOeuvres().filter(k=>!r.exclus.includes(k.id)).map(k=>{const q=cadrage(k,asp,asp<1?.9:.82,true),son=voix&&voix.get(k.id);
    return {id:k.id,pose:{x:q.x,z:q.z,vise:q.vise,y:q.vy,ry:q.ry,pitch:q.pitch,fov:q.fovb},duree:Math.max(+k.tps||r.duree,son?son.duration+.8:0),nom:{titre:selonLangue(k,'title')||'',artiste:k.artist||''}}});
  const centre=centerPoint(),vers=arrets[0]?Math.atan2(arrets[0].pose.x-centre.x,arrets[0].pose.z-centre.z):0,depart={x:centre.x,z:centre.z,y:1.7,ry:vers,pitch:0,fov:MODULES.CHAMP_NORMAL};
  const fin=r.fin.map((c,i)=>i===r.fin.length-1&&r.lien?{...c,sous:(c.sous?c.sous+'\n':'')+r.lien}:c);
  const images=new Map;[...r.gen,...r.fin].forEach(c=>{if(c.logo)images.set(c.logo,videoImageDe(c.logo));if(c.fond!=='oeuvre')return;const k=EXPO.tableaux.find(w=>w.id===c.image)||videoOeuvres()[0];if(!k)return;c.image=k.id;images.set(k.id,videoImageDe(k.img))});
  return {M:MODULES.monterVideo({gen:r.gen,fin,depart,arrets,libre:inRoom,vitesse:r.vitesse}),depart,images,legendes:r.legendes,style:r.leg,police:r.police,arrets}}
function videoFermer(){if(VID.occupe)return notify('La vidéo est en cours : « Arrêter » d’abord.');videoArretLecture();if(VID.fen){VID.panneau.fermer();VID.fen.remove();VID.fen=VID.panneau=null}VID.resultat=null;VID.etat=''}
function videoOuvrir(){if(PUB)return;if(VID.fen)return;if(!videoOeuvres().length)return notify('Accrochez au moins un tableau avant de créer la vidéo.');
  const o=document.createElement('div');o.id='vdm';o.onkeydown=e=>{if(e.key==='Escape')videoFermer();e.stopPropagation()};document.body.append(o);VID.fen=o;VID.panneau=MODULES.monter(o,MODULES.FenetreVideo);videoPage();videoMontrer(1)}
/* un fichier choisi par l'auteur : lu, sinon le message dit pourquoi */
const videoLireFichier=async(sujet,f,lire,raison)=>{try{await lire(f)}catch(e){signale(sujet,e);notify(raison(f,e&&e.message||'fichier illisible'))}};
/* ce que l'auteur demande dans la fenêtre */
const VID_ACTIONS={onFermer:videoFermer,onOnglet:k=>{if(!VID.occupe){VID.onglet=k;videoPage()}},onLecture:()=>VID.lecture?videoArretLecture():videoLire(),onInstant:t=>{videoArretLecture();videoMontrer(t)},
  onRegler:(cible,valeurs)=>{for(const k in valeurs)if(valeurs[k]===undefined)delete cible[k];else cible[k]=valeurs[k];videoChange()},
  onSecondes:(id,s)=>{const k=EXPO.tableaux.find(w=>w.id===id);if(!k)return;if(s)k.tps=s;else delete k.tps;videoChange()},onVoirTableau:videoVoirTableau,
  onPolice:f=>videoLireFichier('police importée',f,async f=>{const x=await MODULES.importerPolice(f),r=videoReglages();VID_ACTIONS.onRegler(r,{polices:[...r.polices,x],police:x.id})},(_,m)=>'Police non ajoutée : '+m),
  onLogo:(c,f)=>videoLireFichier('logo',f,async f=>VID_ACTIONS.onRegler(c,{logo:await MODULES.lireLogo(f,videoPdf)}),(_,m)=>'Logo non ajouté : '+m),
  onMusique:async f=>{if(!f){VID.musique=null;VID.musiqueNom=''}else await videoLireFichier('musique de la vidéo',f,async f=>{VID.musique=await MODULES.decoderSon(f);VID.musiqueNom=f.name},f=>'« '+f.name+' » n’a pas pu être lu : choisissez un MP3, M4A ou WAV.');VID.resultat=null;VID.etat='';videoPage()},
  chercherCodec:async()=>{const r=videoReglages();return MODULES.phraseCodec(await MODULES.codecsPossibles(MODULES.DESTINATIONS[r.dest],signale),r.codec)},
  onCreer:()=>videoCreer(),onArreter:()=>{VID.stop=true},onEnregistrer:()=>enregistrerFichier(S.title||'galerie','.mp4',VID.resultat.blob,'Vidéo','video/mp4'),
  onCopier:async z=>{try{await navigator.clipboard.writeText(z.value);notify('Description copiée.')}catch(e){signale('copie',e);z.select();notify('Copiez le texte sélectionné (Ctrl + C ou ⌘ + C).')}}};
/* la fenêtre montre les réglages du moment */
function videoPage(){if(!VID.fen)return;const r=videoReglages(),montage=videoPreparer().M;
  VID.panneau.afficher({...VID_ACTIONS,r,montage,onglet:VID.onglet,lecture:!!VID.lecture,description:MODULES.descriptionVideo(montage,S.title,r.lien),musique:VID.musique&&{nom:VID.musiqueNom,duree:VID.musique.duration},
    oeuvres:videoOeuvres().map(k=>({id:k.id,titre:selonLangue(k,'title')||'Sans titre',image:k.img,audio:!!k.audio,secondes:k.tps||null})),creation:{enCours:VID.occupe,part:VID.part,texte:VID.etat,prete:!!VID.resultat}})}
/* un réglage a changé : gardé avec l'exposition, estimation et aperçu refaits */
function videoChange(){etatModifie();VID.resultat=null;VID.etat='';videoPage();if(!VID.occupe)videoMontrer(Math.min(VID.vu||1,videoPreparer().M.duree))}
/* dessine l’aperçu à l’instant t, réduit à 960 points au plus */
const videoApercuK=d=>Math.min(1,960/Math.max(d.w,d.h));
function videoVignette(P,t){const d=MODULES.DESTINATIONS[videoReglages().dest],k=videoApercuK(d),toile=$('vd_c');toile.width=Math.round(d.w*k);toile.height=Math.round(d.h*k);
  videoImage(toile.getContext('2d'),toile.width,toile.height,P,t);VID.vu=t;$('vd_t').value=Math.round(t/P.M.duree*1000);$('vd_h').textContent=MODULES.repereVideo(t)+' / '+MODULES.repereVideo(P.M.duree)}
function videoMontrer(t){if(VID.occupe||!VID.fen)return;const P=videoPreparer(),d=MODULES.DESTINATIONS[videoReglages().dest],k=videoApercuK(d),remettre=videoScene(Math.round(d.w*k),Math.round(d.h*k));
  try{videoVignette(P,t)}catch(e){signale('aperçu de la vidéo',e)}finally{remettre()}
  /* une police ou une image pas encore prête : l’aperçu est redessiné quand elle arrive */
  const attendu=++VID.tour;videoAttendre(P).then(()=>{if(attendu!==VID.tour||!VID.fen||VID.occupe||VID.lecture)return;const r2=videoScene(Math.round(d.w*k),Math.round(d.h*k));try{videoVignette(P,t)}catch(e){signale('aperçu de la vidéo',e)}finally{r2()}})}
function videoLire(){const P=videoPreparer(),d=MODULES.DESTINATIONS[videoReglages().dest],k=videoApercuK(d),remettre=videoScene(Math.round(d.w*k),Math.round(d.h*k)),t0=performance.now()-(VID.vu<P.M.duree-1?VID.vu||0:0)*1000;
  const pas=()=>{const t=(performance.now()-t0)/1000;if(!VID.lecture)return;if(t>=P.M.duree)return videoArretLecture();try{videoVignette(P,t)}catch(e){signale('aperçu de la vidéo',e);return videoArretLecture()}VID.lecture=requestAnimationFrame(pas)};
  VID.remettre=remettre;VID.lecture=requestAnimationFrame(pas);videoPage()}
function videoArretLecture(){if(!VID.lecture)return;cancelAnimationFrame(VID.lecture);VID.lecture=0;if(VID.remettre){VID.remettre();VID.remettre=null}videoPage()}
/* montre un tableau dans l’aperçu : celui qu’on regarde déjà, sinon le premier ; suivant : passe au tableau d’après (le bouton) */
function videoVoirTableau(suivant){const L=videoPreparer().M.plans.filter(q=>q.type==='arret');if(!L.length)return notify('Aucun tableau n’est filmé : cochez-en un dans l’onglet Visite.');
  const i=L.findIndex(q=>(VID.vu||0)>=q.t0&&(VID.vu||0)<q.t0+q.d),p=L[i<0?0:suivant===true?(i+1)%L.length:i];videoArretLecture();videoMontrer(p.t0+p.d/2)}
async function videoCreer(){const r=videoReglages(),d=MODULES.DESTINATIONS[r.dest],dire=(texte,part)=>{VID.etat=texte;if(part!==undefined)VID.part=part;videoPage()};videoArretLecture();
  let L=await MODULES.codecsPossibles(d,signale);if(!L.length)return dire(MODULES.VIDEO_IMPOSSIBLE);
  VID.occupe=true;VID.stop=false;VID.resultat=null;
  try{dire('Préparation du son…',0);const voix=new Map;
    if(r.sons)for(const k of videoOeuvres())if(k.audio&&!r.exclus.includes(k.id))try{voix.set(k.id,await MODULES.decoderSon(k.audio))}catch(e){signale('commentaire audio',e);notify('Le commentaire de « '+(k.title||'Sans titre')+' » n’a pas pu être lu : il manquera dans la vidéo.')}
    const P=videoPreparer(voix),son=await MODULES.bandeSon(P.M,VID.musique,r.volume,voix);
    await videoAttendre(P);
    let sortie=null;/* un format annoncé peut échouer en route : le suivant prend le relais */
    for(let codec=MODULES.choisirCodec(L,r.codec);codec&&!sortie&&!VID.stop;codec=L[0]){const t0=performance.now();
      try{sortie=await videoFabriquer(P,d,codec,son,(k,toile)=>{const passe=(performance.now()-t0)/1000;
          dire('Calcul en '+codec.nom+' : '+Math.round(k*100)+' %'+(k>.03?' — encore environ '+MODULES.dureeDite(passe/k*(1-k)):''),k);const v=$('vd_c');v.getContext('2d').drawImage(toile,0,0,v.width,v.height)},()=>VID.stop)}
      catch(e){signale('vidéo en '+codec.nom,e);L=L.filter(c=>c!==codec);if(!L.length)throw e}
      if(!sortie&&VID.stop)break}
    if(!sortie)VID.etat='Vidéo abandonnée.';
    else{VID.resultat={blob:sortie.blob};VID.etat=MODULES.phraseFin(P.M.duree,sortie.blob.size,sortie.codec.nom,son?sortie.son?'mis':'impossible':null)}}
  catch(e){signale('création de la vidéo',e);VID.etat='La vidéo n’a pas pu être créée ('+(e&&e.message||e)+'). Essayez « Envoi léger » dans l’onglet Format.'}
  finally{VID.occupe=false;videoPage();videoMontrer(1)}}
$('vid').onclick=()=>videoOuvrir();
