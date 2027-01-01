/* Caméra du visiteur (render-engine/camera/camera.ts) */
const cam=MODULES.creerCamera(scene,$('c'));

/* Lumière d'ambiance et soleil (render-engine/lighting/eclairage.ts) */
const {ciel:hemi,soleil:sun}=MODULES.creerLumieres(scene),rendu=()=>({photo:RZ.on,renforce:rzRenforce()});
const lumiereJour=()=>MODULES.reglerAmbiance(hemi,S.roof||{},rendu());

/* Reflets : image écrite dans la page (moteur/reflets.env), posée quand elle est entièrement prête et seulement tant que l'écran de
   chargement est là. Absente ou trop longue à préparer : la salle elle-même, captée par rzEnv, sert de reflets pour toute la visite (aucun changement sous les yeux du visiteur) */
const REFLETS=(async()=>{const e=$('reflets3d'),avantVisite=()=>{const l=document.getElementById('ldr');return !!l&&!l.classList.contains('out')};if(!e||!e.textContent)return;
 /* adresse « data: » : lue par Babylon.js sans passer par le réseau, et relue telle quelle si la carte graphique est réinitialisée */
 const t=BABYLON.CubeTexture.CreateFromPrefilteredData('data:application/octet-stream;base64,'+e.textContent.trim(),scene,'.env');
 await new Promise(fini=>{const poser=()=>{if(avantVisite()){scene.environmentTexture=t;scene.environmentIntensity=.35}else t.dispose();fini()};
  if(t.isReady())poser();else t.onLoadObservable.addOnce(poser)})})().catch(e=>signale('reflets',e));

/* Salle : polygone (rectangle 12 × 8 m ou plan SVG), surfaces indépendantes, porte, chaises, cubes */
const sunSG=MODULES.carteSoleil(t=>new BABYLON.ShadowGenerator(t,sun));/* réglages : render-engine/lighting/shadow-config.ts */
const cp=c=>{const o=cnv(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o},PC={},WM=[];
const MURB='{{images/mur-blanc.jpg}}';
const fm=Object.assign(pbr('#ffffff',.4),{environmentIntensity:0}),wmat=i=>WM[i]||(WM[i]=(()=>{const m=pbr('#ffffff',.9);m.maxSimultaneousLights=12;m.environmentIntensity=0;return m})());
const dk=pbr('#1c1c20',.5,.5),skD=(()=>{const m=new BABYLON.StandardMaterial('skd',scene);m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=BABYLON.Color3.FromHexString('#707070');return m})(),skirt=(()=>{const m=new BABYLON.StandardMaterial('skm',scene);m.disableLighting=true;m.diffuseColor=m.specularColor=BABYLON.Color3.Black();m.emissiveColor=BABYLON.Color3.FromHexString('#d2d2d2');return m})(),doorM=pbr(S.door.c,.38,.7);
/* sol extérieur et ciel (render-engine/scene/decor.ts) */
const gnd=MODULES.creerSolExterieur(scene,fm);MODULES.creerCiel(scene);
