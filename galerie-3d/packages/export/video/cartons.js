/* ===== Exporter en vidéo, 2/4 : les cartons des génériques et la légende des tableaux =====
   Dessinés sur un canevas 2D par-dessus l’image de la 3D. Un carton : {titre, sous, duree, fond, effet, couleur, place, image,
   police, gras, taille, contour, contourCouleur, cadre, cadreCouleur, opacite, logo, logoPlace, logoTaille}. Ce qui manque prend sa valeur d’origine. */
const VID_FONDS={salle:'La salle en 3D',oeuvre:'Un tableau',noir:'Noir',blanc:'Blanc'},
  VID_EFFETS={fondu:'Fondu',montee:'Le texte monte',zoom:'Zoom lent',aucun:'Sans effet'},
  VID_PLACES={centre:'Au centre',haut:'En haut',bas:'En bas',gauche:'À gauche',droite:'À droite'},
  VID_PLACES_LEGENDE={'bas-gauche':'En bas à gauche',bas:'En bas au centre','bas-droite':'En bas à droite','haut-gauche':'En haut à gauche',haut:'En haut au centre','haut-droite':'En haut à droite'},
  VID_CADRES={aucun:'Sans',boite:'Boîte autour du texte',bandeau:'Bandeau sur toute la largeur'},
  VID_LOGOS={dessus:'Au-dessus du texte',dessous:'Au-dessous du texte','haut-gauche':'En haut à gauche','haut-droite':'En haut à droite','bas-gauche':'En bas à gauche','bas-droite':'En bas à droite'};
const videoTeinte=(v,defaut)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:defaut;
const videoBorne=(v,min,max,defaut)=>Number.isFinite(+v)&&v!==''&&v!==null?Math.max(min,Math.min(max,+v)):defaut;
function videoLignes(c,texte,large){const out=[];String(texte||'').split('\n').forEach(par=>{let l='';par.split(/\s+/).forEach(mot=>{const e=l?l+' '+mot:mot;if(l&&c.measureText(e).width>large){out.push(l);l=mot}else l=e});out.push(l)});return out}
/* opacité d’un carton : monte et descend en une demi-seconde */
const videoVoile=(k,d)=>Math.max(0,Math.min(1,k*d/.6,(1-k)*d/.6));
/* le fond du texte : boîte autour du bloc (x, y, l, h) ou bandeau sur toute la largeur W */
function videoCadre(c,style,W,x,y,l,h,u){if(style.cadre!=='boite'&&style.cadre!=='bandeau')return;const a=c.globalAlpha;c.globalAlpha=a*videoBorne(style.opacite,0,100,60)/100;c.fillStyle=videoTeinte(style.cadreCouleur,'#0a0b0d');
  if(style.cadre==='bandeau')c.fillRect(0,y-u*2,W,h+u*4);else{c.beginPath();c.roundRect?c.roundRect(x-u*2.5,y-u*2,l+u*5,h+u*4,u*1.2):c.rect(x-u*2.5,y-u*2,l+u*5,h+u*4);c.fill()}c.globalAlpha=a}
/* une ligne de texte, avec son contour s’il y en a un (dessiné dessous : il n’épaissit pas les lettres) */
function videoEcrire(c,style,texte,x,y,u,large){const e=videoBorne(style.contour,0,10,0);if(e){c.strokeStyle=videoTeinte(style.contourCouleur,'#000000');c.lineWidth=e*u*.18;c.lineJoin='round';c.strokeText(texte,x,y,large)}c.fillText(texte,x,y,large)}
/* c : contexte 2D (W × H) ; images : {fond, logo} déjà décodées, ou rien ; police : celle de la vidéo quand le carton n’en choisit pas */
function videoCarton(c,W,H,carton,k,d,images,police){const u=Math.min(W,H)/100,a=carton.effet==='aucun'?1:videoVoile(k,d),couvrir=(img,z)=>{const s=Math.max(W/img.width,H/img.height)*z;c.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s)};
  c.save();
  if(carton.fond==='noir'||carton.fond==='blanc'){c.fillStyle=carton.fond==='noir'?'#0d0e10':'#f7f6f3';c.fillRect(0,0,W,H)}
  else{if(carton.fond==='oeuvre'&&images.fond&&images.fond.width)couvrir(images.fond,carton.effet==='zoom'?1+.12*k:1);c.fillStyle='rgba(8,9,11,.45)';c.fillRect(0,0,W,H)}
  const place=carton.place||'centre',cote=place==='gauche'||place==='droite',x=place==='gauche'?W*.08:place==='droite'?W*.92:W/2,large=W*(cote?.6:.84),
    monte=carton.effet==='montee'?(1-videoDoux(Math.min(1,k*d/1.2)))*u*6:0,grossir=(carton.effet==='zoom'?1+.05*k:1)*videoBorne(carton.taille,40,250,100)/100;
  let couleur=videoTeinte(carton.couleur,'#ffffff');if(carton.fond==='blanc'&&couleur.toLowerCase()==='#ffffff'&&carton.cadre!=='boite'&&carton.cadre!=='bandeau')couleur='#17181b';
  c.globalAlpha=a;c.textAlign=place==='gauche'?'left':place==='droite'?'right':'center';c.textBaseline='alphabetic';
  const id=carton.police||police||'georgia',bloc=(texte,taille,gras,penche)=>{c.font=(penche&&id==='georgia'?'italic ':'')+videoFonte(id,gras,taille);const L=texte?videoLignes(c,texte,large):[];return {L,taille,font:c.font,l:Math.max(0,...L.map(t=>Math.min(large,c.measureText(t).width)))}};
  const T=bloc(carton.titre,u*8*grossir,carton.gras),P=bloc(carton.sous,u*3.6*grossir,false,true),texteH=T.L.length*T.taille*1.18+(P.L.length?u*3+P.L.length*P.taille*1.35:0);
  const logo=images.logo&&images.logo.width?images.logo:null,lp=carton.logoPlace||'dessus';let lw=0,lh=0;
  if(logo){lw=u*videoBorne(carton.logoTaille,5,90,25);lh=lw*logo.height/logo.width;const max=H*.45;if(lh>max){lw*=max/lh;lh=max}}
  const avec=logo&&(lp==='dessus'||lp==='dessous'),xl=place==='gauche'?x:place==='droite'?x-lw:x-lw/2,haut=texteH+(avec?lh+(texteH?u*4:0):0);
  let y=(place==='bas'?H-haut-u*9:place==='haut'?u*9:(H-haut)/2)+monte;
  if(logo&&!avec){const m=u*5;c.drawImage(logo,lp.endsWith('gauche')?m:W-m-lw,lp.startsWith('haut')?m:H-m-lh,lw,lh)}
  if(avec&&lp==='dessus'){c.drawImage(logo,xl,y,lw,lh);y+=lh+(texteH?u*4:0)}
  const l=Math.max(T.l,P.l);if(texteH)videoCadre(c,carton,W,place==='gauche'?x:place==='droite'?x-l:x-l/2,y,l,texteH,u);
  [[T,1.18],[P,1.35]].forEach(([B,i],n)=>{if(n&&B.L.length)y+=u*3;c.font=B.font;c.fillStyle=couleur;B.L.forEach(t=>{y+=B.taille*i;videoEcrire(c,carton,t,x,y-B.taille*(i-1),u,large)})});
  if(avec&&lp==='dessous')c.drawImage(logo,xl,y+(texteH?u*4:0),lw,lh);
  c.restore()}
/* le titre et l’artiste pendant l’arrêt devant un tableau ; style : réglages de la légende */
function videoLegende(c,W,H,titre,artiste,k,d,style,police){const a=Math.max(0,Math.min(1,(k*d-.4)/.6,(1-k)*d/.6));if(!a||!titre&&!artiste)return;const u=Math.min(W,H)/100,f=videoBorne(style.taille,40,250,100)/100,id=style.police||police||'georgia',place=style.place||'bas-gauche';
  c.save();c.globalAlpha=a;c.textBaseline='alphabetic';
  const large=W*.84,L=[[titre,u*3.6*f,style.gras],[artiste,u*2.6*f,false]].filter(x=>x[0]).map(([t,taille,gras])=>{c.font=videoFonte(id,gras,taille);return {t,taille,font:c.font,l:Math.min(large,c.measureText(t).width)}});
  const l=Math.max(...L.map(x=>x.l)),h=L.reduce((s,x)=>s+x.taille*1.3,0),m=u*6,x=place.endsWith('gauche')?m:place.endsWith('droite')?W-m-l:(W-l)/2;let y=place.startsWith('haut')?m:H-m-h;
  videoCadre(c,style,W,x,y,l,h,u);c.textAlign=place.endsWith('gauche')?'left':place.endsWith('droite')?'right':'center';const ax=c.textAlign==='left'?x:c.textAlign==='right'?x+l:x+l/2;
  c.fillStyle=videoTeinte(style.couleur,'#ffffff');L.forEach(o=>{c.font=o.font;y+=o.taille*1.3;videoEcrire(c,style,o.t,ax,y-o.taille*.3,u,large)});
  c.restore()}
