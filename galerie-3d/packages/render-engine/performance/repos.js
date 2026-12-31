/* Ombres figées : recalculées seulement quand un objet qui en fait, ou une lumière, a bougé, est apparu ou a disparu. Marcher, cliquer ou taper ne
   les recalcule plus. Le délai laisse finir le chargement des formes et des matières */
{let act=performance.now()+6000,sig='',objets='';const bump=ms=>{act=Math.max(act,performance.now()+ms)};
 scene.onBeforeRenderObservable.add(()=>{
  const g0=[sunSG,...gens],k=scene.meshes.length+'|'+scene.materials.length+'|'+scene.lights.length+'|'+g0.length;
  if(k!==sig){sig=k;bump(2500)}
  const o=MODULES.etatDesOmbres(g0.map(g=>g.getShadowMap().renderList||[]),[...sun.direction.asArray(),...sun.position.asArray(),sun.shadowFrustumSize||0,sunSG.mapSize]);
  if(o!==objets){objets=o;bump(600)}
  const on=performance.now()<act;
  g0.forEach(g=>{const m=g&&g.getShadowMap&&g.getShadowMap();if(!m)return;
   if(on){if(m._g3d!==1){m.refreshRate=1;m._g3d=1}}else if(m._g3d!==0){m.refreshRate=0;m._g3d=0}})})}
eng.resize();
/* R6 (audit Babylon) : à l'arrêt complet (rien touché depuis 2 s, caméra immobile, aucune animation, aucune vidéo en lecture), la scène est
   dessinée 4 fois par seconde au lieu de 60 : l'image ne change pas, la carte graphique se repose. Le moindre geste remet le rythme normal ;
   un changement sans geste (minuterie, chargement d'image) apparaît au plus tard 1/4 s après. */
{let t0=performance.now(),last=0,ck='';const bump=()=>{t0=performance.now()};
 ['pointerdown','pointerup','pointermove','keydown','keyup','input','change','click','wheel','touchstart','touchmove','touchend','resize','focus','visibilitychange','dragover','drop'].forEach(ev=>addEventListener(ev,bump,true));
 const repos=()=>{const n=performance.now(),c=scene.activeCamera;
   if(c){const k=[c.position.x,c.position.y,c.position.z,c.rotation?c.rotation.x:0,c.rotation?c.rotation.y:0,c.fov,c.alpha||0,c.beta||0,c.radius||0,eng.getRenderWidth(),eng.getRenderHeight(),scene.meshes.length,scene.materials.length,scene.lights.length,scene.textures.length].map(v=>Math.round(v*1e4)).join();if(k!==ck){ck=k;t0=n}}
   if(n-t0<2000||VISITE.but||VISITE.cap!==null||scene.animatables.length)return false;
   try{if(Object.keys(VT).some(id=>{const v=VT[id]&&VT[id].video;return v&&!v.paused&&!v.ended}))return false}catch(e){signale('vidéos',e)}
   return true};
 window._g3dRepos=()=>performance.now()-(window._g3dReposT||0)<2000;
 /* gardée sous ce nom : la création d'une vidéo arrête la boucle puis la relance */window._g3dBoucle=()=>{const n=performance.now(),r=repos();try{const g=window._PP&&_PP.grain;if(g)g.animated=!r}catch(e){signale('effets d’image',e)}/* grain immobile au repos : redessiné 4 fois par seconde, il clignoterait */
   if(r){window._g3dReposT=n;if(n-last<250)return}last=n;scene.render()};eng.runRenderLoop(window._g3dBoucle)}
/* Carte graphique interrompue par le système (veille, trop d'onglets, pilote) : Babylon refait tout au retour ; on le dit, sans le confondre avec un refus de lecture vidéo */
{let attente=0;
 eng.onContextLostObservable.add(()=>{signale('carte graphique interrompue',new Error('webglcontextlost'));clearTimeout(attente);notify('L’affichage 3D a été interrompu par l’appareil. Il va revenir tout seul.');
   attente=setTimeout(()=>notify('L’affichage 3D n’est pas revenu.'+(PUB?' Rechargez la page.':' Votre exposition n’est pas perdue : enregistrez-la (menu Fichier), puis rechargez la page.')),10000)});
 eng.onContextRestoredObservable.add(()=>{clearTimeout(attente);notify('L’affichage 3D est revenu.')})}
