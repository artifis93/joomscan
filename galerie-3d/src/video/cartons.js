/* ===== Exporter en vidéo, 2/4 : les cartons des génériques et la légende des tableaux =====
   Dessinés sur un canevas 2D par-dessus l'image de la 3D. Un carton : {titre, sous, duree, fond, effet, couleur, place, image}. */
const VID_FONDS={salle:'La salle en 3D',oeuvre:'Un tableau',noir:'Noir',blanc:'Blanc'},
  VID_EFFETS={fondu:'Fondu',montee:'Le texte monte',zoom:'Zoom lent',aucun:'Sans effet'},
  VID_PLACES={centre:'Au centre',bas:'En bas',gauche:'À gauche'};
function videoLignes(c,texte,large){const out=[];String(texte||'').split('\n').forEach(par=>{let l='';par.split(/\s+/).forEach(mot=>{const e=l?l+' '+mot:mot;if(l&&c.measureText(e).width>large){out.push(l);l=mot}else l=e});out.push(l)});return out}
/* opacité d'un carton : monte et descend en une demi-seconde */
const videoVoile=(k,d)=>Math.max(0,Math.min(1,k*d/.6,(1-k)*d/.6));
/* c : contexte 2D (W × H). fond3D : l'image de la salle est-elle déjà dessinée ; image : le tableau choisi, s'il y en a un */
function videoCarton(c,W,H,carton,k,d,image){const u=Math.min(W,H)/100,a=carton.effet==='aucun'?1:videoVoile(k,d),couvrir=(img,z)=>{const s=Math.max(W/img.width,H/img.height)*z;c.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s)};
  c.save();
  if(carton.fond==='noir'||carton.fond==='blanc'){c.fillStyle=carton.fond==='noir'?'#0d0e10':'#f7f6f3';c.fillRect(0,0,W,H)}
  else{if(carton.fond==='oeuvre'&&image)couvrir(image,carton.effet==='zoom'?1+.12*k:1);c.fillStyle='rgba(8,9,11,.45)';c.fillRect(0,0,W,H)}
  const place=carton.place||'centre',x=place==='gauche'?W*.08:W/2,large=W*(place==='gauche'?.6:.84),monte=carton.effet==='montee'?(1-videoDoux(Math.min(1,k*d/1.2)))*u*6:0,
    grossir=carton.effet==='zoom'?1+.05*k:1,couleur=/^#[0-9a-f]{6}$/i.test(carton.couleur||'')?carton.couleur:'#ffffff';
  c.globalAlpha=a;c.textAlign=place==='gauche'?'left':'center';c.textBaseline='alphabetic';
  c.fillStyle=carton.fond==='blanc'&&couleur.toLowerCase()==='#ffffff'?'#17181b':couleur;
  const bloc=(texte,taille,graisse)=>{c.font=graisse+' '+taille+'px Georgia, "Times New Roman", serif';return {L:texte?videoLignes(c,texte,large):[],taille,font:c.font}};
  const T=bloc(carton.titre,u*8*grossir,'400'),P=bloc(carton.sous,u*3.6*grossir,'italic 400'),haut=T.L.length*T.taille*1.18+(P.L.length?u*3+P.L.length*P.taille*1.35:0);
  let y=(place==='bas'?H-haut-u*9:(H-haut)/2)+monte;
  [[T,1.18],[P,1.35]].forEach(([B,i],n)=>{if(n&&B.L.length)y+=u*3;c.font=B.font;B.L.forEach(l=>{y+=B.taille*i;c.fillText(l,x,y-B.taille*(i-1))})});
  c.restore()}
/* bandeau discret en bas pendant l'arrêt devant un tableau */
function videoLegende(c,W,H,titre,artiste,k,d){const a=Math.max(0,Math.min(1,(k*d-.4)/.6,(1-k)*d/.6));if(!a||!titre&&!artiste)return;const u=Math.min(W,H)/100;c.save();c.globalAlpha=a;
  c.font='400 '+u*3.6+'px Georgia, "Times New Roman", serif';const l1=c.measureText(titre||'').width;c.font=u*2.6+'px system-ui, sans-serif';const l=Math.min(W*.86,Math.max(l1,c.measureText(artiste||'').width))+u*5,h=u*(titre&&artiste?11:7),x=u*4,y=H-h-u*5;
  c.fillStyle='rgba(10,11,13,.62)';c.fillRect(x,y,l,h);c.fillStyle='#fff';c.textAlign='left';
  if(titre){c.font='400 '+u*3.6+'px Georgia, "Times New Roman", serif';c.fillText(titre,x+u*2.5,y+u*4.8,l-u*5)}
  if(artiste){c.font=u*2.6+'px system-ui, sans-serif';c.fillStyle='rgba(255,255,255,.82)';c.fillText(artiste,x+u*2.5,y+u*(titre?8.8:4.6),l-u*5)}
  c.restore()}
