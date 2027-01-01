/* ce qui est choisi (tableau, texte, cube, meuble) : lu ici, changé seulement par CHOIX.choisir, oublier et oublierSi (core/application/selection.ts) */
const CHOIX=MODULES.choix;
/* où va le visiteur et ce qu'il regarde : changé seulement par les commandes de VISITE (core/application/visite.ts) */
const VISITE=MODULES.visite;
/* contenu de l'exposition (tableaux, meubles, cubes, textes) et geste en cours en 3D : les listes ne sont changées que par EXPO.remplacer et EXPO.retirer */
const EXPO=MODULES.expo,EDITION=MODULES.edition;
/* salle construite : SALLE.hauteur et SALLE.geo, remplacées seulement par la construction de la salle */
const SALLE=MODULES.salle;
/* étapes du toit, ajoutées par les fichiers de gallery/ceilings et appelées dans l'ordre par buildRoof */
const TOIT={};
const FICHIERS_MOTEUR=[['moteur3d','src','moteur/babylon-9.40.0.js'],['lecteur3d','data-src','moteur/lecteur-formes-9.40.0.js']];
/* page d'origine, reprise par « Publier » : le fichier ne peut pas se relire lui-même quand il est ouvert depuis l'ordinateur. On n'en garde que ce que l'assemblage a écrit :
   ni l'avancement de l'écran de chargement, ni les classes d'appareil, ni ce que les extensions du navigateur ajoutent. L'état de l'exposition n'y est jamais : il est dans expo.json */
const PRISTINE=(()=>{try{const d=document.documentElement.cloneNode(true),b=d.querySelector('body');
 for(const e of [d,b])for(const a of [...e.attributes])if(a.name!=='lang')e.removeAttribute(a.name);
 for(const e of [...d.children])if(!/^(HEAD|BODY)$/.test(e.tagName))e.remove();
 d.querySelectorAll('head link,head script,head style').forEach(n=>{if(n.tagName!=='STYLE'||n.attributes.length)n.remove()});
 for(let n=d.querySelector('#main').nextElementSibling;n&&n.nextSibling;)n.nextSibling.remove();
 /* galerie publiée : moteur et lecteur de formes dans des fichiers à part (dossier moteur/), que le navigateur du visiteur garde d'une visite à l'autre */
 for(const [id,a,nom] of FICHIERS_MOTEUR){const e=d.querySelector('#'+id);if(e.textContent){e.textContent='';e.setAttribute(a,nom)}}
 /* la création de vidéo n’existe pas pour les visiteurs : son écriture de fichiers, ses polices et son lecteur de logos ne sont pas publiés */
 for(const id of ['mp4mux','polices3d','pdf3d','pdfw3d']){const e=d.querySelector('#'+id);if(e)e.textContent=''}
 const l=d.querySelector('#ldr');l.className='texte';/* la page publiée repart du texte d'origine, jamais de celui affiché ici */let z=l.querySelector('#ldrin');if(!z){z=l.ownerDocument.createElement('div');z.id='ldrin';l.insertBefore(z,l.querySelector('.br'))}z.innerHTML=window.__ldrDefaut;z.removeAttribute('hidden');z.setAttribute('style','border:1px solid #8f8c86');l.querySelector('#ldrb').removeAttribute('style');l.querySelector('#ldrt').textContent='Ouverture de la galerie…';l.querySelector('#ldrh').textContent='Galerie 3D';l.querySelector('#ldrh').removeAttribute('class');
 return '<!DOCTYPE html>\n'+d.outerHTML}catch(_){return null}})();

/* fonctions absentes des navigateurs de 2021-2022 (Safari 15.3 et 15.6, Firefox 111) : ajoutées seulement si elles manquent. structuredClone ne sert ici qu'à des fiches simples (nombres, textes, listes) */
if(!window.structuredClone)window.structuredClone=o=>JSON.parse(JSON.stringify(o));
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{configurable:true,writable:true,value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]}});
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2);this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};

const $=id=>document.getElementById(id),notify=(t)=>{try{let b=document.getElementById('g3dnote');if(!b){b=document.createElement('div');b.id='g3dnote';b.setAttribute('role','alert');b.style.cssText='position:fixed;left:50%;top:70px;transform:translateX(-50%);max-width:min(560px,92vw);background:#1f2430;color:#fff;padding:12px 18px;border-radius:10px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0006;z-index:calc(var(--z-toast) + 1);cursor:pointer;white-space:pre-wrap';b.onclick=()=>b.remove();document.body.appendChild(b)}b.textContent=t;clearTimeout(notify.t);notify.t=setTimeout(()=>b.remove(),8000)}catch(e){signale('commande',e)}},esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* une erreur rattrapée n'arrête pas la galerie, mais laisse une trace dans la console : une seule fois par problème, même si elle se répète à chaque image ; signale.nb les compte par sujet */
function signale(ou,e){const n=signale.nb;n[ou]=(n[ou]||0)+1;const k=ou+'|'+(e&&e.message||e);if(signale.vus.has(k))return;signale.vus.add(k);
  signale.journal.push([new Date(),ou,e]);if(signale.journal.length>60)signale.journal.shift();console.warn('[Galerie3D] '+ou,e)}
signale.nb={};signale.vus=new Set();signale.journal=[];
/* ce que rien n'a rattrapé entre aussi dans le journal */
addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message))signale('erreur non rattrapée',e.error||new Error(e.message))});
addEventListener('unhandledrejection',e=>{if(!e.reason||e.reason.name!=='AbortError')signale('erreur non rattrapée',e.reason)});
/* texte à envoyer pour demander de l'aide : appareil, taille de l'exposition, journal des erreurs. Ni image, ni texte, ni nom de l'exposition : un message de lecture de fichier cite son contenu, il est donc écarté */
function diagnostic(){const g=eng.getGlInfo(),dit=e=>e instanceof SyntaxError?'fichier illisible':String(e&&e.message||e).replace(/(data|blob|file|https?):\S+/g,'$1:…').slice(0,160),ou=e=>{const m=/:(\d+):\d+\)?$/m.exec(e&&e.stack||'');return m?' (ligne '+m[1]+')':''};
  return ['Galerie 3D v190, moteur '+BABYLON.Engine.Version+', '+new Date().toLocaleString('fr-FR'),'Navigateur : '+navigator.userAgent,'Carte graphique : '+g.renderer+' ; '+g.version,'Écran : '+innerWidth+' × '+innerHeight+', densité '+devicePixelRatio+', image calculée '+eng.getRenderWidth()+' × '+eng.getRenderHeight(),
   'Exposition : '+EXPO.tableaux.length+' œuvres, '+EXPO.meubles.length+' meubles, '+EXPO.cubes.length+' cubes, '+EXPO.textes.length+' textes, '+SALLE.geo.E.length+' murs, toit '+((S.roof||{}).t||'aucun'),'Scène : '+scene.meshes.length+' objets, '+scene.materials.length+' matières, '+scene.textures.length+' textures, '+scene.lights.length+' lumières',
   'Journal : '+(signale.journal.length?'':'aucune erreur'),...signale.journal.map(([d,o,e])=>'- '+d.toLocaleTimeString('fr-FR')+' '+o+(signale.nb[o]>1?' (×'+signale.nb[o]+')':'')+' : '+dit(e)+ou(e))].join('\n')}
async function copierDiagnostic(){const t=diagnostic();try{await navigator.clipboard.writeText(t)}catch(_){const z=document.createElement('textarea');z.value=t;document.body.append(z);z.select();const fait=document.execCommand('copy');z.remove();if(!fait)return notify(t)}
  notify('Diagnostic copié. Collez-le dans votre message de demande d’aide. Il ne contient ni vos images, ni vos textes.')}
/* le navigateur peut refuser de lancer une vidéo sans geste, ou être interrompu par une pause : ce n'est pas une panne */
function refusLecture(e){if(e&&e.name!=='NotAllowedError'&&e.name!=='AbortError')signale('lecture de la vidéo',e)}
const BASE=1/Math.min(window.devicePixelRatio||1,2),eng=new BABYLON.Engine($('c'),true,{antialias:true},false),scene=new BABYLON.Scene(eng);
scene.clearColor=new BABYLON.Color4(1,1,1,1);scene.fogMode=BABYLON.Scene.FOGMODE_LINEAR;scene.fogColor=new BABYLON.Color3(1,1,1);scene.fogStart=12;scene.fogEnd=50;scene.collisionsEnabled=true;
const V=(x,y,z)=>new BABYLON.Vector3(x,y,z),col=h=>BABYLON.Color3.FromHexString(h).toLinearSpace();
/* point (x,z) dans le polygone P = [[x,z],…] (parité des croisements) */
const ptIn=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
/* boîte qui entoure le contour P = [[x,z],…] */
const bboxOf=P=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;P.forEach(([x,z])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)});return {x0,x1,z0,z1}};
/* distance du point (x,z) au segment a-b ; t : où tombe le point le plus proche (0 en a, 1 en b) */
const segDist=(gx,gz,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((gx-a[0])*dx+(gz-a[1])*dz)/(dx*dx+dz*dz||1)));return {d:Math.hypot(gx-a[0]-t*dx,gz-a[1]-t*dz),t}};
/* Géométrie du plan, commune à tout le logiciel : aire signée, point entre a et b, tranches d'un contour coupé par la droite x=val, contour décalé de o (angles en onglet) */
const aireP=P=>{let s=0;for(let i=0,j=P.length-1;i<P.length;j=i++)s+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return s/2},
 mixP=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],
 coupeP=(P,val)=>{const q=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[0]<=val&&b[0]>val)||(b[0]<=val&&a[0]>val))q.push(a[1]+(b[1]-a[1])*(val-a[0])/(b[0]-a[0]))}q.sort((p,r)=>p-r);const o=[];for(let i=0;i+1<q.length;i+=2)o.push([q[i],q[i+1]]);return o},
 decaleP=(p,o)=>p.map((a,i)=>{const pa=p[(i+p.length-1)%p.length],pb=p[(i+1)%p.length],d1=[a[0]-pa[0],a[1]-pa[1]],d2=[pb[0]-a[0],pb[1]-a[1]],l1=Math.hypot(...d1)||1,l2=Math.hypot(...d2)||1,n1=[d1[1]/l1,-d1[0]/l1],n2=[d2[1]/l2,-d2[0]/l2],den=1+n1[0]*n2[0]+n1[1]*n2[1],k=den>.2?1/den:5;return [a[0]+(n1[0]+n2[0])*k*o,a[1]+(n1[1]+n2[1])*k*o]});
/* l'événement clavier vient d'un champ de saisie (les raccourcis l'ignorent) */
/* fenêtre (publier, choisir un espace, écrire un texte…) ouverte devant l'éditeur, s'il y en a une */
const fenetreDevant=()=>[...document.querySelectorAll('[aria-modal="true"]')].find(x=>x.getClientRects().length);
/* touche qui n'est pas pour la galerie : on écrit dans un champ, ou une fenêtre la cache (avant : Suppr effaçait le tableau sélectionné derrière la fenêtre) */
const inField=e=>/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable||!!fenetreDevant();
/* Échap ferme la fenêtre même après un clic à côté de ses boutons */
addEventListener('keydown',e=>{const m=e.key==='Escape'&&fenetreDevant();if(m&&!m.contains(e.target))m.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))});
/* libellé de la prochaine étape de l'historique du plan 2D (défini par l'historique, plus bas) */
const pxAct=l=>{try{window._pxAct&&window._pxAct(l)}catch(e){signale('historique',e)}};
/* nombre saisi (virgule décimale acceptée) ; arrondi au millimètre */
const num=v=>parseFloat(String(v).replace(',','.')),rd3=v=>Math.round(v*1000)/1000;
/* image importée : null si le fichier n'est pas une image lisible (HEIC, PDF, fichier abîmé…), avec un message */
const imgOf=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u}),badImg=f=>notify('« '+(f&&f.name||'Fichier')+' » n’est pas une image lisible (JPEG, PNG, WebP ou GIF).');
/* Lecture d'un fichier choisi : l'éditeur attend qu'elle soit finie. Sinon l'image allait à ce qui était sélectionné à la fin, pas à ce qui l'était au moment du choix,
   ou dans un autre projet ouvert entre-temps. L'attente ne s'affiche qu'après 0,3 s ; « Annuler » abandonne (fichier stocké en ligne qui n'arrive pas).
   patienter(texte, faire(surAnnuler)) rend le résultat de faire ; patienter.annule : vrai si la dernière attente a été abandonnée */
const patienter=async(texte,faire)=>{const P=patienter,voile=P.voile||(P.voile=document.createElement('div'));P.n=(P.n||0)+1;P.annule=false;
  if(!voile.isConnected){voile.id='occ';voile.style.cssText='position:fixed;inset:0;z-index:calc(var(--z-toast) + 2);cursor:progress;display:flex;align-items:center;justify-content:center;touch-action:none';
    voile.innerHTML='<div role="status" style="display:none;align-items:center;gap:16px;background:#fff;color:#1d1f23;padding:14px 18px;border-radius:14px;font:15px/1.4 system-ui,sans-serif;box-shadow:0 12px 40px #0005;max-width:90vw"><span></span><button type="button" style="font:inherit;padding:8px 14px;border:0;border-radius:9px;background:#eceef2;color:#1d1f23;cursor:pointer">Annuler</button></div>';
    document.body.append(voile);const boite=voile.firstChild;P.t=setTimeout(()=>boite.style.display='flex',300)}
  const [boite]=voile.children,[mot,bt]=boite.children;mot.textContent=texte;bt.hidden=true;
  try{return await faire(stop=>{bt.hidden=false;bt.onclick=()=>{P.annule=true;stop()}})}finally{P.n--;setTimeout(()=>{if(!P.n){clearTimeout(P.t);voile.remove()}},0)}};
/* clavier, collage et dépôt attendent aussi (Entrée et Tab restent utiles au bouton Annuler) */
['keydown','paste','drop'].forEach(t=>addEventListener(t,e=>{if(patienter.n&&!(patienter.voile.contains(e.target)&&['Enter',' ','Tab'].includes(e.key))){e.preventDefault();e.stopImmediatePropagation()}},true));
/* lecture d'un fichier : null si le navigateur n'arrive pas à le lire (déplacé, supprimé, pas encore téléchargé…) */
const lireFic=(f,texte='Lecture du fichier…')=>patienter(texte,surAnnuler=>new Promise(r=>{const x=new FileReader;x.onload=()=>r(x.result);x.onerror=x.onabort=()=>r(null);surAnnuler(()=>x.abort());x.readAsDataURL(f)}));
/* image choisie → {u: adresse data, im: image décodée} ; null, avec un message, si elle est illisible */
const lireImg=(f,texte='Lecture de l’image…')=>patienter(texte,async()=>{const u=await lireFic(f,texte);if(patienter.annule)return null;if(!u){notify('« '+(f.name||'Fichier')+' » n’a pas pu être lu. Vérifiez que le fichier existe toujours et qu’il est bien téléchargé sur cet appareil.');return null}const im=await imgOf(u);if(!im){badImg(f);return null}return {u,im}});
/* fichier image choisi → JPEG réduit (côté max px) ; l'original si le canvas est refusé */
const fileImg=async(f,max,q,cb)=>{const l=f&&await lireImg(f);if(!l)return;let src;try{src=fitCv(l.im,max).toDataURL('image/jpeg',q)}catch(_){src=l.u}cb(src)};
/* copie de l'image dans un canevas d'au plus max pixels de côté */
const fitCv=(im,max)=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
const pbr=(h,r=.9,m=0)=>{const x=new BABYLON.PBRMaterial('m',scene);x.albedoColor=col(h);x.roughness=r;x.metallic=m;return x};
const Box=(o,n='b')=>BABYLON.MeshBuilder.CreateBox(n,o,scene);
const cnv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function nrm(c,st){const w=c.width,h=c.height,x=c.getContext('2d'),d=x.getImageData(0,0,w,h).data,o=x.createImageData(w,h),g=(i,j)=>d[(((j+h)%h)*w+((i+w)%w))*4];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(g(i+1,j)-g(i-1,j))*st/255,dy=(g(i,j+1)-g(i,j-1))*st/255,l=Math.hypot(dx,dy,1),k=(j*w+i)*4;
    o.data[k]=(.5-dx/l*.5)*255;o.data[k+1]=(.5+dy/l*.5)*255;o.data[k+2]=(.5+.5/l)*255;o.data[k+3]=255}
  x.putImageData(o,0,0);return c}
const URLC=new WeakMap(),TT=(c,u=1,v=1)=>{let d=URLC.get(c);if(!d)URLC.set(c,d=c.toDataURL());const t=new BABYLON.Texture(d,scene);t.uScale=u;t.vScale=v;return t};
function grain(base,n,a,sz){const c=cnv(256,256),x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
  for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;x.fillRect(Math.random()*256,Math.random()*256,sz*(1+Math.random()*3),sz*(1+Math.random()*3))}return c}
function contour(c){const N=96,s=cnv(N,N),x=s.getContext('2d');x.drawImage(c,0,0,N,N);const d=x.getImageData(0,0,N,N).data;let a=0;
  for(let i=3;i<d.length;i+=4)if(d[i]<250)a++;if(a<N*N*.01)return null;
  const out=[];for(let q=0;q<72;q++){const th=q/72*2*Math.PI;let r=N/2-1;
    for(;r>0;r--){const px=Math.round(N/2+r*Math.cos(th)),py=Math.round(N/2+r*Math.sin(th));if(d[(py*N+px)*4+3]>128)break}
    out.push([(N/2+r*Math.cos(th))/N-.5,-((N/2+r*Math.sin(th))/N-.5)])}return out}
