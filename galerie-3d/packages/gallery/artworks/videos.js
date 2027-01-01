/* ===== Vidéos : tableau vidéo (texture vidéo sans éclairage) + lecteur flottant au bas de la vidéo (lecture / pause, progression, son) ===== */
const VTS={},VB={k:null,vol:.8,drag:0},fmt=t=>{t=Math.floor(t||0);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
/* adresses temporaires des vidéos choisies : chacune retient le fichier en mémoire. Rendues quand plus aucune œuvre ne s'en sert ; 2 s plus tard, car une ouverture de projet qui échoue remet les œuvres d'avant */
const VADR=new Set();let vadrT=0;
function libererVideos(){if(!VADR.size)return;clearTimeout(vadrT);vadrT=setTimeout(()=>VADR.forEach(u=>{if(!EXPO.tableaux.some(k=>k.vsrc===u)){URL.revokeObjectURL(u);VADR.delete(u)}}),2000)}
function vidApply(cm,k){let vt=VT[k.id];if(vt&&VTS[k.id]!==k.vsrc){vt.dispose();vt=null}
  if(!vt){vt=VT[k.id]=new BABYLON.VideoTexture(k.id,k.vsrc,scene,false,false,BABYLON.Texture.TRILINEAR_SAMPLINGMODE,{autoPlay:false,loop:true,muted:false,autoUpdateTexture:true});VTS[k.id]=k.vsrc;vt.video.volume=VB.vol}
  cm.unlit=true;cm.albedoTexture=vt;cm.emissiveTexture=null}
/* vidéo accrochée la plus centrée à l'écran, à moins de 9 m, parmi celles que « choisie » retient : milieu, bas et largeur en pixels de la page. Au passage, le son de chacune baisse avec la distance */
function videoEnVue(choisie){const rc=$('c').getBoundingClientRect(),rw=eng.getRenderWidth(),rh=eng.getRenderHeight(),sx=rc.width/rw,sy=rc.height/rh,tm=scene.getTransformMatrix(),vp=cam.viewport.toGlobal(rw,rh),fw=cam.getForwardRay(1).direction;let best=null,bd=1e9;
  EXPO.tableaux.forEach(k=>{if(!k.video||k.wall<0||!VT[k.id])return;const q=pos(k.wall,k.a,k.y),E=SALLE.geo.E[k.wall%SALLE.geo.E.length],dist=Math.hypot(q[0]-cam.position.x,q[2]-cam.position.z),v=VT[k.id].video;
    v.volume=Math.max(0,Math.min(1,VB.vol*(1-(dist-1.5)/9)));if(dist>9||!choisie(k))return;
    if(BABYLON.Vector3.Dot(V(q[0]-cam.position.x,0,q[2]-cam.position.z),fw)<=.2)return;
    const hw=k.w/200,yb=k.y-k.h/200,P=g=>BABYLON.Vector3.Project(V(q[0]+E.d[0]*hw*g+E.n[0]*.03,yb,q[2]+E.d[1]*hw*g+E.n[1]*.03),BABYLON.Matrix.Identity(),tm,vp),L=P(-1),R=P(1),
      X0=rc.left+L.x*sx,X1=rc.left+R.x*sx,Y=rc.top+L.y*sy,w=Math.abs(X1-X0),cx=(X0+X1)/2;
    if(w<100||cx<rc.left||cx>rc.right||Y<rc.top||Y>rc.bottom+40)return;const off=Math.abs(cx-(rc.left+rc.width/2));if(off<bd){bd=off;best={k,cx,Y,w}}});
  return best}
const vidOf=()=>VB.k&&VT[VB.k.id]&&VT[VB.k.id].video;
const addVideos=(files,target)=>patienter('Lecture de la vidéo…',()=>ajouterVideos(files,target));
async function ajouterVideos(files,target){for(const f of files){const url=URL.createObjectURL(f),vid=document.createElement('video');vid.preload='auto';vid.muted=true;vid.src=url;
    await Promise.race([new Promise(r=>{vid.onloadeddata=r;vid.onerror=r}),new Promise(r=>setTimeout(r,4000))]);
    if(vid.error){URL.revokeObjectURL(url);notify('« '+f.name+' » n’est pas une vidéo lisible par ce navigateur (MP4 ou WebM).');continue}const vw=vid.videoWidth||16,vh=vid.videoHeight||9;let poster;
    try{await Promise.race([new Promise(r=>{vid.onseeked=r;vid.currentTime=Math.min(.5,(vid.duration||1)/2)}),new Promise(r=>setTimeout(r,3000))]);const c=cnv(640,Math.round(640*vh/vw));c.getContext('2d').drawImage(vid,0,0,c.width,c.height);poster=c.toDataURL('image/jpeg',.85)}
    catch(_){const c=cnv(640,360),x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,640,360);poster=c.toDataURL('image/jpeg',.8)}
    /* lecteur d'essai : il ne sert plus */vid.onerror=null;vid.removeAttribute('src');vid.load();VADR.add(url);
    if(target){Object.assign(target,{vsrc:url,video:true});if(!target.img)target.img=poster;continue}
    const fs=SL().find(z=>!EXPO.tableaux.some(w=>slotMatch(z,w)));
    const info=nomNumerote(f.name);EXPO.tableaux.push({id:'v'+Date.now()+EXPO.tableaux.length,video:true,vsrc:url,title:info.titre,year:'',medium:'Vidéo',w:120,h:Math.round(120*vh/vw),wall:fs?fs.wall:-1,a:fs?fs.a:0,y:fs?fs.y:1.5,f:0,m:0,fc:'#141414',img:poster});{const k=EXPO.tableaux.at(-1);appliquerNom(k,info);if(!fs||hits(k,k.wall,k.a,k.y))placeFree(k)}}
  buildWorks()}
/* Fichiers glissés depuis l'ordinateur : ajoutés comme avec les boutons. Sans cela, le navigateur quittait l'éditeur pour afficher l'image */
{const fichiers=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
 addEventListener('dragover',e=>{if(fichiers(e))e.preventDefault()});
 addEventListener('drop',e=>{if(!fichiers(e))return;e.preventDefault();if(EDITION.mode!=='edit'||fenetreDevant())return;
  const F=[...e.dataTransfer.files],de=t=>F.filter(f=>f.type.startsWith(t)),im=de('image/'),vi=de('video/');
  if(im.length){EDITION.changer({emplacement:null});$('f').onchange({target:{files:im}})}if(vi.length)addVideos(vi);
  if(!im.length&&!vi.length)notify('Seules les images et les vidéos se déposent ici. Pour un projet : menu Fichier › Ouvrir.')})}
$('addv').onclick=()=>$('vf').click();
$('vf').onchange=e=>{const F=[...e.target.files];e.target.value='';addVideos(F)};
$('e_vr').onclick=()=>$('e_vf').click();
$('e_vf').onchange=e=>{const f=e.target.files[0],k=cur();e.target.value='';if(f&&k)addVideos([f],k)};
