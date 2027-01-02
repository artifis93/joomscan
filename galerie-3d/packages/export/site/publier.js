/* ===== Publier sur un site (WordPress, Joomla…) : dossier ZIP prêt à envoyer et code à coller. La fenêtre : fenetre-publier.tsx ===== */
/* une image réduite à « cote » pixels ; PNG si elle a des parties transparentes, sinon JPEG */
async function reduireImage(source,cote){const im=await imgOf(source);if(!im)throw new Error('image illisible');const k=Math.min(1,cote/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*k)),h=Math.max(1,Math.round(im.naturalHeight*k)),c=cnv(w,h),x=c.getContext('2d');x.drawImage(im,0,0,w,h);
  if(/^data:image\/(png|webp|gif)/.test(source)){const d=x.getImageData(0,0,w,h).data;for(let i=3;i<d.length;i+=4*7)if(d[i]<250)return c.toDataURL('image/png')}
  /* fond blanc dessous : un point à peine transparent deviendrait noir en JPEG */x.globalCompositeOperation='destination-over';x.fillStyle='#fff';x.fillRect(0,0,w,h);return c.toDataURL('image/jpeg',.85)}
/* ce que les visiteurs reçoivent. Un tableau non accroché reste dans le projet : aucun visiteur ne le voit, et son image serait publique et alourdirait le site ; de même les lignes en attente d'image */
function expoPubliee(){const j=projet(),{lignes,...salle}=j.S;return JSON.stringify({...j,S:salle,works:j.works.filter(k=>k.wall>=0)})}
/* prépare le dossier à publier (.zip) puis l'enregistre */
async function telechargerDossier(r,suivi){const en=new TextEncoder(),d=MODULES.nomDossier(r.dir),titre=S.title||'Galerie 3D',adresse=MODULES.adresseDossier(r.site,r.dir),note=e=>signale('projet',e);
  await traduireAvantPublication(suivi.etape);let expo=expoPubliee();
  if(r.images){suivi.etape('Optimisation des images…');const avant=expo.length;try{expo=await MODULES.allegerImages(expo,u=>reduireImage(u,r.images),note);suivi.note('Exposition : '+(avant/1048576).toFixed(1)+' Mo → '+(expo.length/1048576).toFixed(1)+' Mo après optimisation.')}catch(e){signale('publication',e);suivi.note('Optimisation impossible, images conservées telles quelles.')}suivi.etape(null)}
  if(!PRISTINE){notify('Impossible de préparer la page de la galerie. Rechargez la page puis réessayez.');return}
  const page=PRISTINE.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">').replace(/<title>[\s\S]*?<\/title>/,()=>'<title>'+esc(titre)+'</title>'),{json,fichiers}=await MODULES.separerImages(expo,note),
    F=[['index.html',page],['expo.json',json],...FICHIERS_MOTEUR.map(([id,,nom])=>[nom,$(id).textContent]),...fichiers.map(f=>[f.name,f.data]),
      ...[['wp','integration-wordpress.html'],['jo','integration-joomla.html']].map(([site,nom])=>[nom,MODULES.codeACopier(site,adresse+'index.html',r.h,titre)]),['LISEZMOI.txt',MODULES.modeEmploi(d,adresse)]];
  await enregistrerFichier(d,'.zip',MODULES.ecrireZip(F.map(([nom,x])=>({name:d+'/'+nom,data:typeof x==='string'?en.encode(x):x}))),'Archive ZIP','application/zip')}
$('pub').onclick=()=>{const json=texteAEnregistrer();if(!json)return;const mo=json.length/1048576,garde=(()=>{try{return JSON.parse(localStorage.getItem('g3dpub')||'{}')}catch(_){/* normal : réglages refusés ou illisibles */return {}}})(),o=document.createElement('div'),fermer=()=>o.remove();
  o.className='pbd';document.body.appendChild(o);o.onclick=e=>{if(e.target===o)fermer()};o.onkeydown=e=>{if(e.key==='Escape')fermer();e.stopPropagation()};
  MODULES.monter(o,MODULES.FenetrePublier).afficher({mo,videos:EXPO.tableaux.filter(k=>k.video&&k.wall>=0).length,titre:S.title||'Galerie 3D',appareil:DEVF||'',onAppareil:setDev,onFermer:fermer,
    depart:{site:garde.site||'',dir:garde.dir||'expo3d',h:+garde.h||80,cms:garde.cms==='jo'?'jo':'wp'},
    onRegler:r=>{try{localStorage.setItem('g3dpub',JSON.stringify(r))}catch(e){signale('projet',e)}},
    onTelecharger:async(r,suivi)=>{try{await telechargerDossier(r,suivi)}catch(e){signale('publication',e);suivi.etape(null);notify('Le dossier à publier n’a pas pu être préparé : exposition trop lourde pour cet appareil ('+mo.toFixed(0)+' Mo). Cochez l’optimisation des images avec une taille plus petite, ou retirez des images.')}}})};
if(PUB){document.body.classList.add('pub');window.__ldrAttente(true);fetch('expo.json',{cache:'no-cache'}/* le navigateur redemande au site s'il y a du nouveau */).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{loadProject(j);fillUI();spawn();try{eng.resize();menuAct.back()}catch(e){signale('projet',e)}window.__ldrAttente(false)}).catch(e=>{signale('exposition',e);window.__ldrPanne('L’exposition ne s’ouvre pas',location.protocol==='file:'?'Cette page doit être ouverte depuis votre site, pas depuis un fichier de l’ordinateur.':'Le fichier de l’exposition (expo.json) est absent, incomplet ou n’a pas pu être téléchargé. Vérifiez votre connexion, puis réessayez.')})}

