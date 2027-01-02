/* ===== Exporter en vidéo : polices et logos, reliés à la page et à l'exposition (calculs : polices.ts et logos.ts) ===== */
const VID_TEXTES=MODULES.creerPolices({fichiers:()=>$('polices3d').textContent,importees:()=>((S.video&&S.video.polices)||[]).filter(Boolean),signaler:signale});
const videoFonte=VID_TEXTES.fonte,videoChargerPolice=VID_TEXTES.charger;
/* images des cartons (logos, tableaux), décodées une fois */
const VID_IMAGES=new Map;
function videoImageDe(src){let i=VID_IMAGES.get(src);if(!i){i=new Image;i.src=src;i.pret=i.decode().catch(e=>signale('image d’un carton',e));VID_IMAGES.set(src,i)}return i}
/* pdf.js, chargé à la première demande */
function videoPdf(){if(!window.pdfjsLib)for(const id of ['pdf3d','pdfw3d']){const s=document.createElement('script');s.textContent=$(id).textContent;document.head.append(s);s.remove()}
  if(!window.pdfjsLib)throw new Error('lecteur de fichiers .ai indisponible');return window.pdfjsLib}
