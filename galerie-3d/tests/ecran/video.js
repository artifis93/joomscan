// Usage : node ecran/video.js ../index.html
// Étape 0.5 : vidéos accrochées au mur (aucun test ne les couvrait).
// 1. « Ajouter une vidéo… » : l'œuvre vidéo est créée, accrochée, avec une
//    image d'aperçu et les proportions de la vidéo, et jouée en 3D ;
// 2. lecteur : lecture, pause, arrêt (retour au début), son coupé ;
// 3. fichier illisible : message, aucune œuvre ajoutée ;
// 4. « Charger la vidéo… » sur une œuvre existante la transforme en vidéo ;
// 5. dans le fichier enregistré, la vidéo n'est pas incluse (vsrc vide) :
//    c'est le comportement actuel, gardé tel quel.
// video.webm : 1 s, 64 × 48 (4:3, pour ne pas confondre avec le 16:9 utilisé par
// défaut), VP8, fabriquée avec ffmpeg (mire de test).
// addVideos attend la vidéo 4 s au plus. Si le lecteur vidéo du navigateur est
// plus lent (mesuré : 5,7 s pour 4 Ko dans le conteneur Linux sans carte
// graphique), la vidéo est prise en 16:9 par défaut et un fichier illisible
// n'est pas refusé. Le test mesure d'abord ce délai : s'il dépasse 3,5 s, ces
// deux contrôles sont NON VÉRIFIÉ, avec la raison.
const {ok,nonVerifie,ouvrir}=require('../outils');const fs=require('fs');const path=require('path');
(async()=>{const {b,p,errs}=await ouvrir(process.argv[2],{echelle:1,console:'avert'});
const VID=path.join(__dirname,'../video.webm');
// l'exposition de démonstration (œuvres images) pour avoir une œuvre à transformer
await p.evaluate(async j=>{loadProject(j);await new Promise(z=>setTimeout(z,3000))},JSON.parse(fs.readFileSync(path.join(__dirname,'../exemple.json'),'utf8')));
const lent=await p.evaluate(async s=>{const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);const v=document.createElement('video');v.preload='auto';v.muted=true;const t0=performance.now();
  v.src=URL.createObjectURL(new Blob([a],{type:'video/webm'}));await Promise.race([new Promise(r=>{v.onloadeddata=r;v.onerror=r}),new Promise(r=>setTimeout(r,10000))]);return Math.round(performance.now()-t0)},fs.readFileSync(VID).toString('base64'));
const raison='le lecteur vidéo de ce navigateur met '+(lent/1000).toFixed(1)+' s à charger une vidéo de 4 Ko, plus que les 4 s d’attente de l’application';
console.log('info chargement d’une vidéo dans ce navigateur : '+lent+' ms');
const n0=await p.evaluate(()=>works.length);
// 1. ajout
await p.setInputFiles('#vf',VID);
await p.waitForFunction(n=>works.length>n,n0,{timeout:20000}).catch(()=>{});
await p.waitForFunction(()=>{const k=works.find(k=>k.video&&k.title==='video');return k&&k.video&&VT[k.id]&&VT[k.id].video.readyState>=2},null,{timeout:20000}).catch(()=>{});
const e1=await p.evaluate(()=>{const k=works.find(k=>k.video&&k.title==='video'),t=k&&VT[k.id];return {n:works.length,video:k&&k.video,titre:k&&k.title,w:k&&k.w,h:k&&k.h,mur:k&&k.wall,blob:k&&/^blob:/.test(k.vsrc),apercu:k&&/^data:image\/jpeg/.test(k.img||''),texture:!!t&&t instanceof BABYLON.VideoTexture,pret:!!t&&t.video.readyState,
  surLeMur:!!t&&scene.materials.some(m=>m.albedoTexture===t)}});
ok('« Ajouter une vidéo… » : une œuvre vidéo de plus, titre tiré du nom du fichier',e1.n===n0+1&&e1.video===true&&e1.titre==='video',e1);
if(lent>3500)nonVerifie('proportions de la vidéo gardées (120 × 90 cm pour du 64 × 48)',raison);
else ok('proportions de la vidéo gardées (120 × 90 cm pour du 64 × 48)',e1.w===120&&e1.h===90,{w:e1.w,h:e1.h});
ok('image d’aperçu fabriquée à partir de la vidéo',e1.apercu&&e1.blob,e1);
ok('vidéo accrochée et affichée en 3D (texture vidéo prête)',e1.mur>=0&&e1.texture&&e1.pret>=2&&e1.surLeMur,e1);
// 2. lecteur (les boutons agissent sur la dernière vidéo regardée)
await p.evaluate(()=>{VB.last=works.find(k=>k.video&&k.title==='video');VB.k=null});
const v=()=>p.evaluate(()=>{const x=VT[works.find(k=>k.video&&k.title==='video').id].video;return {pause:x.paused,t:Math.round(x.currentTime*10)/10,muet:x.muted}});
await p.evaluate(()=>$('vpp').click());await p.waitForFunction(()=>{const x=VT[works.find(k=>k.video&&k.title==='video').id].video;return !x.paused&&x.currentTime>0},null,{timeout:10000}).catch(()=>{});
ok('lecteur ▶ : la vidéo joue',!(await v()).pause,await v());
await p.evaluate(()=>{VB.last=works.find(k=>k.video&&k.title==='video');$('vpp').click()});await p.waitForTimeout(300);
ok('lecteur ❚❚ : la vidéo est en pause',(await v()).pause,await v());
await p.evaluate(()=>{VB.last=works.find(k=>k.video&&k.title==='video');$('vpst').click()});await p.waitForTimeout(300);
ok('lecteur ■ : arrêt et retour au début',(await v()).pause&&(await v()).t===0,await v());
const m0=(await v()).muet;await p.evaluate(()=>{VB.last=works.find(k=>k.video&&k.title==='video');$('vpm').click()});
ok('lecteur 🔇 : coupe ou remet le son',(await v()).muet===!m0,{avant:m0,apres:(await v()).muet});
// 3. fichier illisible
await p.evaluate(()=>{const n=$('g3dnote');if(n)n.textContent=''});
await p.setInputFiles('#vf',{name:'faux.webm',mimeType:'video/webm',buffer:Buffer.from('ceci n’est pas une vidéo')});
const msg=await p.waitForFunction(()=>{const n=$('g3dnote');return n&&/pas une vidéo lisible/.test(n.textContent)&&n.textContent},null,{timeout:15000}).then(h=>h.jsonValue(),()=>null);
await p.waitForTimeout(6000);
if(lent>3500)nonVerifie('vidéo illisible : message, aucune œuvre ajoutée',raison);
else ok('vidéo illisible : message, aucune œuvre ajoutée',!!msg&&await p.evaluate(n=>works.length===n,n0+1),msg);
// 4. une œuvre image devient une vidéo
const img=await p.evaluate(()=>{const k=works.find(k=>!k.video);if(!k)return null;select(k);return k.id});
if(img){await p.setInputFiles('#e_vf',VID);await p.waitForFunction(id=>{const k=works.find(k=>k.id===id);return k.video&&VT[id]&&VT[id].video.readyState>=2},img,{timeout:20000}).catch(()=>{});
  const e4=await p.evaluate(id=>{const k=works.find(k=>k.id===id);return {video:k.video,img:!!k.img,texture:!!VT[id]}},img);
  ok('« Charger la vidéo… » transforme l’œuvre sélectionnée en vidéo',e4.video===true&&e4.texture&&e4.img,e4)}
else ok('« Charger la vidéo… » : une œuvre image à transformer',false,'aucune œuvre image dans l’exposition de départ');
// 5. fichier enregistré
const e5=await p.evaluate(()=>{const j=JSON.parse(projectText()),v=j.works.filter(k=>k.video);return {n:v.length,vsrc:v.map(k=>k.vsrc),apercu:v.every(k=>/^data:image/.test(k.img||''))}});
ok('fichier enregistré : œuvres vidéo gardées avec leur aperçu, sans la vidéo elle-même',e5.n>=1&&e5.vsrc.every(s=>s==='')&&e5.apercu,e5);
// 6. R1 (audit Babylon F1) : une vidéo dont l'œuvre disparaît ne doit plus jouer en arrière-plan.
//    Les vidéos sont mises en lecture directement (play) : le contrôle porte sur l'arrêt, pas sur le lecteur.
const joue=()=>p.evaluate(async()=>{for(const t of Object.values(VT))try{await t.video.play()}catch(_){}return Object.values(VT).filter(t=>!t.video.paused).length});
const etat=()=>p.evaluate(()=>({VT:Object.keys(VT).length,enLecture:scene.textures.filter(t=>t instanceof BABYLON.VideoTexture&&t.video&&!t.video.paused).length,texturesVideo:scene.textures.filter(t=>t instanceof BABYLON.VideoTexture).length}));
const j0=await joue();
const id6=await p.evaluate(()=>{const k=works.find(k=>k.video&&k.title==='video');window.__v6=VT[k.id].video;window.__n6=Object.keys(VT).length;select(k);$('e_d').click();return k.id});await p.waitForTimeout(500);
const s6=await p.evaluate(id=>({resteDansVT:!!VT[id],enPause:__v6.paused,VTavant:__n6,VTapres:Object.keys(VT).length,texturesVideo:scene.textures.filter(t=>t instanceof BABYLON.VideoTexture).length}),id6);
ok('œuvre vidéo supprimée : sa vidéo est arrêtée et libérée, les autres restent',j0>=1&&!s6.resteDansVT&&s6.enPause&&s6.VTapres===s6.VTavant-1&&s6.texturesVideo===s6.VTapres,{avantEnLecture:j0,apres:s6});
await joue();
await p.evaluate(()=>{works.filter(k=>k.video).forEach(k=>k.wall=-1);buildWorks()});await p.waitForTimeout(500);
const s7=await etat();
ok('œuvres vidéo décrochées du mur : leurs vidéos sont arrêtées et libérées',s7.VT===0&&s7.enLecture===0&&s7.texturesVideo===0,s7);
// remise au mur, lecture, puis ouverture d'une autre exposition
await p.evaluate(()=>{works.filter(k=>k.video).forEach(k=>placeFree(k));buildWorks()});
await p.waitForFunction(()=>Object.keys(VT).length>=1,null,{timeout:10000}).catch(()=>{});let j8=await joue();
for(let i=0;i<20&&j8<1;i++){await p.waitForTimeout(500);j8=await joue()}// machine chargée : laisser la vidéo se préparer
await p.evaluate(async j=>{loadProject(j);await new Promise(z=>setTimeout(z,2000))},JSON.parse(fs.readFileSync(path.join(__dirname,'../exemple.json'),'utf8')));
const s8=await etat();
ok('autre exposition ouverte : plus aucune vidéo en lecture ni en mémoire',j8>=1&&s8.VT===0&&s8.enLecture===0&&s8.texturesVideo===0,{avantEnLecture:j8,apres:s8});
ok('aucune erreur JavaScript',errs.length===0,errs);await b.close()})();
