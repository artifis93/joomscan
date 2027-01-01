// Outils communs des tests ciblés de la Galerie 3D.
//
//   const {ok, ouvrir} = require('../outils');
//   const {b, p, errs} = await ouvrir(process.argv[2], {options});
//
// ouvrir() lance Chromium (rendu 3D logiciel SwiftShader), sert babylon.js
// depuis le disque (BABYLON_JS ou node_modules), coupe les ressources
// externes facultatives, ouvre la galerie et attend la fin de l'animation
// d'ouverture.
//
// Options (toutes facultatives) :
//   viewport        {width, height}                 défaut 1500 × 1000
//   echelle         deviceScaleFactor               défaut : celui de Playwright (1)
//   tactile         true : écran tactile, comme un téléphone ou une tablette
//   telechargements true : accepte les téléchargements
//   dialogues       true : accepte les boîtes confirm() / alert()
//   init            fonction exécutée dans la page avant le script de la galerie
//   console         'avert' : les avertissements « [Galerie3D] » comptent comme erreurs
//                   'tout'  : tous les messages « [Galerie3D] » comptent comme erreurs
//   pile            true : erreurs avec leur pile d'appels (900 caractères)
//   pause           attente en ms après l'animation d'ouverture   défaut 1500
//   charger         false : ne pas ouvrir la galerie (le test appelle p.goto lui-même)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const BJS=fs.readFileSync(process.env.BABYLON_JS||require.resolve('babylonjs/babylon.js'));
/* les tests n'ont de valeur qu'avec le moteur que charge la galerie */
const VERSION='9.40.0';
if(!BJS.includes('"'+VERSION+'"')){console.error('ÉCHEC version de Babylon.js : les tests exigent la '+VERSION+', celle de la galerie. Lancer : npm install babylonjs@'+VERSION);process.exit(1)}

/* une ligne de bilan par contrôle ; un échec rend le code de sortie non nul */
const ok=(n,c,x)=>{if(!c)process.exitCode=1;console.log((c?'OK  ':'ÉCHEC ')+n+(x!==undefined?' → '+JSON.stringify(x):''))};

/* attendre qu'une condition soit vraie dans la page, max ms au plus (étape 0.7).
   Remplace une attente fixe seulement si la condition décrit l'état que l'action
   doit produire (menu ouvert, outil actif…), jamais un « rien n'a changé ».
   Ne lève pas d'erreur : le contrôle qui suit dit OK ou ÉCHEC. */
const attendre=(p,fn,arg,max=10000)=>p.waitForFunction(fn,arg,{timeout:max,polling:50}).then(()=>true,()=>false);

/* contrôle impossible dans cet environnement : ligne NON VÉRIFIÉ avec la raison
   (ni OK ni ÉCHEC ; le bilan la compte à part) */
const nonVerifie=(n,raison)=>console.log('NON VÉRIFIÉ '+n+' → '+raison);

/* ===== Façade de test (étape 0.6) =====
   Les tests lisent et appellent directement des noms internes de l'application
   (variables et fonctions du script principal). INTERNES les recense tous :
   à chaque ouverture, ouvrir() vérifie qu'ils existent encore. Si une
   refactorisation en renomme un, chaque test affiche une ligne ÉCHEC « façade »
   qui le nomme, au lieu d'échouer plus loin sans explication.
   Pour réparer sans toucher aux tests : ajouter dans ALIAS l'ancien nom et
   l'expression qui donne le nouveau, par exemple  pxDraw:'planDessiner'.
   L'alias est installé sur window, en lecture seule : suffisant pour appeler
   une fonction ou lire un objet ; un test qui réaffecte une variable renommée
   doit être corrigé lui-même. Liste établie le 21/12/2026 par l'analyse des
   fonctions envoyées à la page par les 19 tests ciblés, complétée à la main. */
const INTERNES=['$','S','PX','chairs','blocks','works','texts','selC','mode','scene','cam','eng',
  'buildChairs','buildBlocks','buildRoof','buildWorks','rebuildAll','selChair','select','selText','syncPanel','fillUI',
  'projectText','loadProject','BASE','PGS','rzCenter','rzPipe','rzSel','RZD','chW','col','bboxOf','centerPoint',
  'pxDraw','pxFill','pxApply','pxCreate','pxHit','slotHit','shapePoly','polyArea','setTool','orMsg','pxc','pxx','sx','sz','wx','wz',
  'mmT','mmMap','mmc','m3Parse','VT','VB','_autoSave','_PXM','_winAPI'];
const ALIAS={};
/* vérifie les noms internes, installe les alias ; rend la liste des noms introuvables */
const facade=p=>p.evaluate(([noms,alias])=>{const manque=[];for(const n of noms){let t;try{t=(0,eval)('typeof '+n)}catch(_){t='erreur'}
    if(t!=='undefined'&&t!=='erreur')continue;
    if(alias[n]){Object.defineProperty(window,n,{configurable:true,get:()=>(0,eval)(alias[n])});continue}manque.push(n)}return manque},[INTERNES,ALIAS]);

/* la galerie est prête quand l'écran de chargement a disparu (et les alias de la façade sont remis, après un rechargement) */
const pret=async p=>{await p.waitForFunction(()=>{const l=document.getElementById('ldr');/* retiré de la page une fois « Entrer » cliqué */return l?l.classList.contains('out'):document.readyState==='complete'},null,{timeout:90000});return facade(p)};

/* page telle que « Publier » l'écrit : le moteur 3D n'est plus dedans, il est dans un fichier à côté */
const sansMoteur=page=>page.replace(/<script id="moteur3d">[\s\S]*?<\/script>/,()=>'<script id="moteur3d" src="moteur/babylon-9.40.0.js"></script>');

/* le moteur est dans la page. Ses sites de secours (galerie publiée dont le dossier moteur/ manque) sont servis depuis le disque ; en-tête CORS : la galerie contrôle son empreinte */
const servirBabylon=p=>p.route('**/babylon.js',r=>r.fulfill({body:BJS,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}}));

/* sur une machine lente, une durée fixe peut s'écouler avant que la page ait traité le geste précédent : après chaque durée,
   on attend en plus que la page ait fini ce qu'elle faisait et affiché une image (5 s au plus : page bloquée par une boîte de dialogue, ou fermée) */
const attentesSures=p=>{const w=p.waitForTimeout.bind(p);p.waitForTimeout=async ms=>{await w(ms);
  await Promise.race([p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))).catch(()=>{}),new Promise(r=>setTimeout(r,5000).unref())])};return p};

/* la sélection, la visite, le contenu et le geste en cours sont dans MODULES.choix, visite, expo et edition (core/application) : les tests gardent les anciens noms, en lecture et en écriture */
const nomsDeLEtat=c=>c.addInitScript(()=>{for(const [n,t] of Object.entries({goal:'but',goalYaw:'cap',lastOK:'place',viewY:'hauteur',viewPitch:'inclinaison',FOVB:'champ',FOVT:'champVoulu',curW:'tableau',curFrame:'cadre',SETTLE:'recentrage',fd:'glisse'}))Object.defineProperty(window,n,{configurable:true,get:()=>MODULES.visite[t],set:v=>MODULES.visite.changer({[t]:v})});
  for(const [n,t] of Object.entries({works:'tableaux',chairs:'meubles',blocks:'cubes',texts:'textes'}))Object.defineProperty(window,n,{configurable:true,get:()=>MODULES.expo[t],set:v=>MODULES.expo.remplacer({[t]:v})});
  for(const [n,t] of Object.entries({mode:'mode',drag:'auMur',dragC:'auSol',moved:'mouvements',pend:'emplacement'}))Object.defineProperty(window,n,{configurable:true,get:()=>MODULES.edition[t],set:v=>MODULES.edition.changer({[t]:v})});
  for(const [n,t] of Object.entries({h:'hauteur',GE:'geo'}))Object.defineProperty(window,n,{configurable:true,get:()=>MODULES.salle[t],set:v=>MODULES.salle.changer({[t]:v})});
  Object.defineProperty(window,'_g3dReposT',{configurable:true,get:()=>BOUCLE.dernierRepos});Object.defineProperty(window,'_g3dMoving',{configurable:true,get:()=>NETTETE.bouge});
  Object.defineProperty(window,'OMBRES',{configurable:true,get:()=>RESERVE.images});
  Object.defineProperty(window,'floor',{configurable:true,get:()=>MODULES.salle.geo?.sol});
  for(const [n,t] of Object.entries({sel:'tableau',selT:'texte',selB:'cube',selC:'meuble'}))Object.defineProperty(window,n,{configurable:true,get:()=>MODULES.choix[t],set:v=>MODULES.choix.choisir(t,v)})});
/* le texte d'introduction attend « Entrer » : les tests cliquent dès que le bouton paraît (sur un contexte ou une page) */
const passerIntro=async c=>{await nomsDeLEtat(c);return c.addInitScript(()=>new MutationObserver(()=>{const x=document.querySelector('#ldr.texte:not(.out):not(.panne) button');if(x&&!x.textContent.startsWith('Fermer'))x.click()}).observe(document,{subtree:true,childList:true}))};

async function ouvrir(fichier,o={}){
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await b.newContext({viewport:o.viewport||{width:1500,height:1000},...(o.echelle?{deviceScaleFactor:o.echelle}:{}),...(o.tactile?{hasTouch:true,isMobile:true}:{}),...(o.telechargements?{acceptDownloads:true}:{})});
  if(o.init)await ctx.addInitScript(o.init);
  await nomsDeLEtat(ctx);if(!o.intro)await passerIntro(ctx);
  const p=attentesSures(await ctx.newPage());/* sans carte graphique, un clic peut attendre plus de 20 s */p.setDefaultTimeout(90000);const errs=[];
  p.on('pageerror',e=>errs.push(o.pile?e.stack.slice(0,900):e.message));
  if(o.console==='avert')p.on('console',m=>{if(m.type()==='warning'&&/Galerie3D/.test(m.text()))errs.push(m.text())});
  else if(o.console==='tout')p.on('console',m=>{if(/Galerie3D/.test(m.text()))errs.push(o.pile?m.text().slice(0,300):m.text())});
  if(o.dialogues)p.on('dialog',d=>d.accept());
  await servirBabylon(p);
  await p.route(/assets\.babylonjs|fonts\.g/,r=>r.abort());
  if(o.charger!==false){await p.goto('file://'+path.resolve(fichier));const manque=await pret(p);
    if(manque.length)ok('façade de test : noms internes de l’application introuvables (à ajouter dans ALIAS de tests/outils.js)',false,manque);
    await p.waitForTimeout(o.pause===undefined?1500:o.pause)}
  return {b,ctx,p,errs}}

/* page dont l'image de reflets est absente (texte vide) ou illisible */
const reflets=(page,texte)=>page.replace(/(<script id="reflets3d"[^>]*>)[\s\S]*?(<\/script>)/,(_,a,z)=>a+texte+z);

/* galerie publiée, vue par un visiteur : http://galerie.test/index.html, avec l'exposition que rend expo() */
const servirVisiteur=(p,f,expo)=>{const page=require('fs').readFileSync(f,'utf8').replace('<meta charset="utf-8">','<meta charset="utf-8"><meta name="g3d-visiteur" content="1">');
  return p.route('http://galerie.test/**',q=>{const u=q.request().url();q.fulfill(/index/.test(u)?{body:page,contentType:'text/html; charset=utf-8'}:/expo\.json/.test(u)?{body:JSON.stringify(expo())}:{status:404,body:''})})};
module.exports={servirVisiteur,reflets,sansMoteur,ok,attentesSures,servirBabylon,attendre,nonVerifie,ouvrir,pret,passerIntro,facade,INTERNES,ALIAS,BJS};
