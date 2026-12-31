/* ===== Exporter en vidéo : polices et logos =====
   Les polices sont dans la page (polices/, script « polices3d ») et ne sont chargées que si on les choisit : rien n’est demandé à un autre site.
   « gras » : épaisseur de la version grasse ; 0 quand la police n’en a qu’une (elle est déjà forte). */
const VID_POLICES=[['Classique (celle d’origine)',[['georgia','Georgia',700]]],
  ['Sous-titres et texte courant',[['roboto','Roboto',700],['inter','Inter',700],['open-sans','Open Sans',700],['source-sans-3','Source Sans 3',700],['noto-sans','Noto Sans',700],['lato','Lato',700],['dm-sans','DM Sans',700]]],
  ['Titres et sous-titres',[['montserrat','Montserrat',800],['poppins','Poppins',700],['work-sans','Work Sans',700],['plus-jakarta-sans','Plus Jakarta Sans',700],['manrope','Manrope',700],['outfit','Outfit',700]]],
  ['Titres percutants',[['oswald','Oswald',700],['bebas-neue','Bebas Neue',0],['anton','Anton',0],['archivo','Archivo',700],['archivo-black','Archivo Black',0],['space-grotesk','Space Grotesk',700],['barlow','Barlow',700],['barlow-condensed','Barlow Condensed',700]]]];
const VID_FAMILLES=new Map(VID_POLICES.flatMap(g=>g[1]).map(p=>[p[0],{nom:p[1],gras:p[2]}]));
let VID_DONNEES=null;const VID_CHARGEES=new Map;
const videoOctets=b64=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer;
/* police importée par l’utilisateur (Satoshi ou autre), gardée avec l’exposition */
const videoPolicePerso=id=>((S.video&&S.video.polices)||[]).find(p=>p&&p.id===id);
/* écriture à donner au canevas pour la police id */
function videoFonte(id,gras,taille){const f=VID_FAMILLES.get(id),perso=!f&&videoPolicePerso(id);
  if(f&&id==='georgia')return (gras?'700 ':'400 ')+taille+'px Georgia, "Times New Roman", serif';
  return (f?(gras&&f.gras?f.gras:400):gras?700:400)+' '+taille+'px "g3dv-'+(f||perso?id:'absente')+'", system-ui, sans-serif'}
/* charge la police une fois ; la promesse est rendue prête ou non, sans bloquer la vidéo */
function videoChargerPolice(id){if(id==='georgia')return Promise.resolve();let p=VID_CHARGEES.get(id);if(p)return p;const faces=[];
  try{if(VID_FAMILLES.has(id)){if(!VID_DONNEES)VID_DONNEES=JSON.parse($('polices3d').textContent);
      for(const cle in VID_DONNEES){const [nom,poids]=cle.split('.');if(nom===id)faces.push(new FontFace('g3dv-'+id,videoOctets(VID_DONNEES[cle]),{weight:poids,unicodeRange:VID_ALPHABETS[cle.split('.')[2]]}))}}
    else{const x=videoPolicePerso(id);if(x)faces.push(new FontFace('g3dv-'+id,videoOctets(x.data.slice(x.data.indexOf(',')+1))))}}catch(e){signale('police '+id,e)}
  p=Promise.all(faces.map(f=>f.load().then(()=>{document.fonts.add(f)}))).catch(e=>signale('police '+id,e));VID_CHARGEES.set(id,p);return p}
const VID_ALPHABETS={latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  'latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
  cyrillic:'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',greek:'U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF'};
const videoDataURL=f=>new Promise((ok,non)=>{const l=new FileReader;l.onload=()=>ok(l.result);l.onerror=()=>non(l.error);l.readAsDataURL(f)});
/* importer une police : vérifiée avant d’être gardée ; rend sa fiche */
async function videoImporterPolice(fichier){if(fichier.size>2e6)throw new Error('fichier de plus de 2 Mo');const essai=new FontFace('g3dv-essai',await fichier.arrayBuffer());await essai.load();
  return {id:'perso-'+Date.now().toString(36),nom:fichier.name.replace(/\.\w+$/,''),data:await videoDataURL(fichier)}}
/* images des cartons (logos, tableaux), décodées une fois */
const VID_IMAGES=new Map;
function videoImageDe(src){let i=VID_IMAGES.get(src);if(!i){i=new Image;i.src=src;i.pret=i.decode().catch(e=>signale('image d’un carton',e));VID_IMAGES.set(src,i)}return i}
/* pdf.js, chargé à la première demande */
function videoPdf(){if(!window.pdfjsLib)for(const id of ['pdf3d','pdfw3d']){const s=document.createElement('script');s.textContent=$(id).textContent;document.head.append(s);s.remove()}
  if(!window.pdfjsLib)throw new Error('lecteur de fichiers .ai indisponible');return window.pdfjsLib}
/* retire les marges transparentes (plan de travail plus grand que le dessin) */
function videoRogner(toile){const W=toile.width,H=toile.height,d=toile.getContext('2d').getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)throw new Error('le dessin est vide');const c=cnv(x1-x0+1,y1-y0+1);c.getContext('2d').drawImage(toile,-x0,-y0);return c}
/* un fichier PNG, JPG, SVG ou AI (enregistré avec la compatibilité PDF) → image PNG à fond transparent, 1000 px au plus */
async function videoLireLogo(fichier){const MAX=1000,nom=fichier.name.toLowerCase();if(fichier.size>15e6)throw new Error('fichier de plus de 15 Mo');let toile;
  const tete=new TextDecoder().decode(await fichier.slice(0,1024).arrayBuffer());
  if(tete.includes('%PDF')){const doc=await videoPdf().getDocument({data:new Uint8Array(await fichier.arrayBuffer()),isEvalSupported:false}).promise;
    try{const page=await doc.getPage(1),base=page.getViewport({scale:1}),vp=page.getViewport({scale:MAX/Math.max(base.width,base.height)});toile=cnv(Math.ceil(vp.width),Math.ceil(vp.height));
      await page.render({canvasContext:toile.getContext('2d'),viewport:vp,background:'rgba(0,0,0,0)'}).promise}finally{await doc.destroy()}}
  else if(/\.(ai|eps|pdf)$/.test(nom))throw new Error('ce fichier .ai n’a pas été enregistré avec « Créer un fichier compatible PDF »');
  else{let src=await videoDataURL(fichier);
    if(/\.svg$/.test(nom)){/* un SVG sans taille n’aurait aucune dimension : on lui donne celle de son cadre */
      const x=new DOMParser().parseFromString(await fichier.text(),'image/svg+xml'),r=x.documentElement,vb=(r.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number);
      if(r.nodeName!=='svg')throw new Error('fichier SVG illisible');const w=vb[2]>0?vb[2]:parseFloat(r.getAttribute('width'))||300,h=vb[3]>0?vb[3]:parseFloat(r.getAttribute('height'))||300,k=MAX/Math.max(w,h);
      if(!(vb[2]>0))r.setAttribute('viewBox','0 0 '+w+' '+h);r.setAttribute('width',Math.round(w*k));r.setAttribute('height',Math.round(h*k));
      src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(x))}
    const img=new Image;img.src=src;await img.decode();const k=Math.min(1,MAX/Math.max(img.naturalWidth,img.naturalHeight));
    toile=cnv(Math.max(1,Math.round(img.naturalWidth*k)),Math.max(1,Math.round(img.naturalHeight*k)));toile.getContext('2d').drawImage(img,0,0,toile.width,toile.height)}
  return videoRogner(toile).toDataURL('image/png')}
