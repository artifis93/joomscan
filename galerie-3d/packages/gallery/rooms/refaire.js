/* Refaire la salle et tout ce qu'elle contient, après un changement de plan, de hauteur ou de projet */
function planChanged(){const dedans=[...EXPO.meubles,...EXPO.cubes].filter(o=>ptIn(o.x,o.z,SALLE.geo.pts));buildRoom();tenirSurMurs();meublesNouvelleSalle();const n=ramenerDansLaSalle(dedans);if(n)notify(n>1?n+' meubles étaient hors des nouveaux murs : ils ont été ramenés dans la salle.':'Un meuble était hors des nouveaux murs : il a été ramené dans la salle.');
  if(S.start&&!inRoom(S.start.x,S.start.z))S.start=null;/* point de départ hors des nouveaux murs : celui par défaut */buildChairs();CHOIX.oublier('meuble');buildBlocks();buildTexts();/* murs raccourcis : deux tableaux ramenés au même endroit sont séparés */blocs().forEach(k=>{if(k.wall>=0&&hits(k,k.wall,k.a,k.y||1.5))placeFree(k)});buildWorks();spawn();fillUI();syncPanel()}
/* nouvelle forme de salle (null = salle rectangulaire de départ) : une œuvre d'un mur disparu passe sur le premier mur, ou ailleurs s'il est pris (planChanged) ; les textes : reposerTexte */
function poserPlan(pl){S.plan=pl;S.holes=null;S.solid=false;S.rm=false;EXPO.tableaux.forEach(w=>{if(w.wall>=(pl?pl.length:4))w.wall=0});planChanged()}
function rebuildAll(tenir){buildRoom();if(tenir===true)tenirSurMurs();buildChairs();CHOIX.oublier('meuble','cube');buildBlocks();buildTexts();buildWorks();fillUI()}
/* met en place une exposition lue dans un fichier, une sauvegarde ou l'historique */
function poserProjet(lu){
  oublierPoses();EXPO.remplacer({tableaux:lu.works,meubles:lu.chairs,cubes:lu.blocks,textes:lu.texts});verifierPiles();try{redresserPlan()}catch(e){signale('sens du plan',e)}Object.keys(TX).forEach(k=>{try{TX[k].dispose()}catch(e){signale('libération de mémoire',e)}delete TX[k]});
  /* R3 (audit Babylon F3) : les œuvres ne sont construites qu'une fois (avant : rebuildAll() les construisait, puis TX était revidé et buildWorks() refait tout : images décodées et lumières créées deux fois) */CHOIX.oublier('tableau','texte');etapes('exposition');rebuildAll();syncPanel()}
/* hauteur des murs (S.wh) : entre 2,4 et 12 m, et pas plus bas que ce qui est dans la salle ; refusée, le panneau reprend la hauteur en place */
function reglerHauteurMurs(v){const fr=x=>String(x).replace('.',','),min=hauteurMini(),avant=S.wh||3;
  if(!(v>=Math.min(min.m,avant)&&v<=12)){etapes('surfaces');notify(min.quoi&&v>=2.4&&v<min.m?'Murs trop bas : '+min.quoi+' monte à '+fr(min.m)+' m. La hauteur reste à '+fr(avant)+' m.':'Hauteur des murs : entre 2,4 et 12 m.');return}
  S.wh=rd2(v);rebuildAll(true);syncPanel()}
