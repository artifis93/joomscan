// Usage : node performances/performances.js ../index.html   (JSON=fichier.json pour garder les mesures et comparer deux versions)
// Exposition de référence (24 tableaux de 1600 px, 12 meubles, toit vitré). Contrôlé : ce qui ne dépend pas de la machine (appels de dessin, triangles, textures).
// Limites : un quart de plus que les mesures du 25/12/2026 (239 appels, 23 810 triangles, 219 Mo). Un dépassement demande une explication, pas un relèvement de la limite.
// Les durées sont affichées sans être jugées : ici le rendu est fait par le processeur, elles ne disent rien de la fluidité sur une vraie carte graphique
const {ok,ouvrir}=require('../outils');const fs=require('fs');
(async()=>{const t0=Date.now();const {b,p,errs}=await ouvrir(process.argv[2],{viewport:{width:800,height:500}});await p.waitForFunction(()=>!document.getElementById('ldr'),null,{timeout:60000});const ouverture=Date.now()-t0;
const r=await p.evaluate(async()=>{eng.stopRenderLoop();const w=ms=>new Promise(z=>setTimeout(z,ms)),img=i=>{const c=document.createElement('canvas');c.width=1600;c.height=1200;const x=c.getContext('2d');x.fillStyle='hsl('+i*15+' 60% 50%)';x.fillRect(0,0,1600,1200);x.fillStyle='#fff';x.fillText('n'+i,40,40);return c.toDataURL('image/jpeg',.7)};
 const im=[...Array(24).keys()].map(img),murs=[0,2,1,3],K=im.map((s,i)=>({id:'p'+i,title:'T'+i,img:s,w:90,h:68,wall:murs[i%4],a:(Math.floor(i/4)-2.5)*1.25,y:1.5,f:2,m:4}));
 const projetRef={S:{title:'Reference',plan:null,planW:18,roof:{t:'gable',lt:'rail',lc:'#fff0d6',ti:null}},works:K,chairs:[...Array(12).keys()].map(i=>({x:(i%4)*2-3,z:Math.floor(i/4)*1.4-1.4,ry:0})),blocks:[],texts:[]};
 const t=performance.now();loadProject(JSON.parse(JSON.stringify(projetRef)));const chargement=performance.now()-t;
 const rendre=async n=>{for(let i=0;i<n;i++){eng.beginFrame();scene.render();eng.endFrame();await w(5)}};await w(1500);await rendre(12);
 const inst=new BABYLON.SceneInstrumentation(scene);inst.captureFrameTime=true;eng.setHardwareScalingLevel(1);
 const vues=[];for(const y of [0,Math.PI/2,Math.PI,-Math.PI/2]){cam.position.set(0,1.6,0);cam.rotation.set(0,y,0);await rendre(3);const a=performance.now();scene.render();vues.push({appels:inst.drawCallsCounter.current,triangles:Math.round(scene.getActiveIndices()/3),ms:Math.round(performance.now()-a)})}
 let oct=0;for(const x of eng.getLoadedTexturesCache()){const f=x.isCube?6:1;oct+=x.width*x.height*f*(x.type===1?16:x.type===2?8:4)*(x.generateMipMaps?4/3:1)}
 const tps=f=>{const L=[];for(let i=0;i<5;i++){const a=performance.now();f();L.push(performance.now()-a)}return Math.round(L.sort((x,y)=>x-y)[2])};
 const durees={chargement:Math.round(chargement),toit:tps(buildRoof),oeuvres:tps(buildWorks),salle:tps(rebuildAll),enregistrement:tps(projectText)};await rendre(6);
 const o={vues,objets:scene.meshes.length,matieres:scene.materials.length,lumieres:scene.lights.length,textures:scene.textures.length,texturesMo:Math.round(oct/1048576),durees};
return o});
/* galerie_Mo : la page sans les fichiers officiels de Babylon.js qu'elle contient (moteur, lecteur de formes, image des reflets) ; moteur-verifie contrôle ceux-là à l'octet près ;
   de même pour les polices de la vidéo et le lecteur des logos .ai (pdf.js), lus seulement à la demande et absents de la galerie publiée (accord du 30/12) */
const Mo=n=>+(n/1048576).toFixed(2),texte=fs.readFileSync(process.argv[2],'utf8'),seule=texte.replace(/(<script id="(?:moteur3d|lecteur3d|reflets3d|polices3d|pdf3d|pdfw3d)"[^>]*>)[\s\S]*?<\/script>/g,'$1</script>'),M={page_Mo:Mo(Buffer.byteLength(texte)),galerie_Mo:Mo(Buffer.byteLength(seule)),ouverture_ms:ouverture,...r};if(process.env.JSON)fs.writeFileSync(process.env.JSON,JSON.stringify(M,null,1));
const max=k=>Math.max(...r.vues.map(v=>v[k]));
console.log('MESURES '+JSON.stringify(M));
ok('appels de dessin par image',max('appels')>0&&max('appels')<=+(process.env.MAX_APPELS||320),max('appels'));
ok('triangles par image',max('triangles')>0&&max('triangles')<=+(process.env.MAX_TRI||32000),max('triangles'));
ok('mémoire des textures (Mo)',r.texturesMo>0&&r.texturesMo<=+(process.env.MAX_MO||290),r.texturesMo);
ok('page de moins de 1,5 Mo, sans le moteur 3D fourni',M.galerie_Mo>.5&&M.galerie_Mo<1.5,[M.galerie_Mo,M.page_Mo]);ok('aucune erreur JavaScript',!errs.length,errs);await b.close()})();
