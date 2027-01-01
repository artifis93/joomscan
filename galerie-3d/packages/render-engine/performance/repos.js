/* Ombres figées, boucle d'affichage et repos, interruption de la carte graphique : branchements des modules render-engine/engine et lighting */
MODULES.figerOmbres(scene,sun,sunSG,()=>gens);
eng.resize();
const videoEnLecture=()=>Object.values(VT).some(t=>{const v=t&&t.video;return !!v&&!v.paused&&!v.ended});
const BOUCLE=MODULES.creerBoucle({moteur:eng,scene,enMouvement:()=>!!VISITE.but||VISITE.cap!==null||videoEnLecture(),
 /* grain immobile au repos : redessiné 4 fois par seconde, il clignoterait */rythme:repos=>{const g=window._PP&&_PP.grain;if(g)g.animated=!repos}});
eng.runRenderLoop(BOUCLE.dessiner);
MODULES.suivreInterruptions(eng,{perdue:()=>{signale('carte graphique interrompue',new Error('webglcontextlost'));notify('L’affichage 3D a été interrompu par l’appareil. Il va revenir tout seul.')},
 longue:()=>notify('L’affichage 3D n’est pas revenu.'+(PUB?' Rechargez la page.':' Votre exposition n’est pas perdue : enregistrez-la (menu Fichier), puis rechargez la page.')),
 revenue:()=>notify('L’affichage 3D est revenu.')});
