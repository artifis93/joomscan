/* Objet choisi dans la salle : un seul à la fois ; les panneaux suivent par l'étape « panneau » */
/* tableau choisi, s'il y en a un */
function cur(){return EXPO.tableaux.find(k=>k.id===CHOIX.tableau)}
/* un seul objet choisi à la fois (œuvre, texte, cube ou meuble) : sinon deux fiches s'ouvraient l'une sur l'autre, et celle du cube cachait celle du tableau.
   garde : 'tableau', 'texte', 'cube' ou 'meuble', le choix à ne pas toucher */
function unSeulChoisi(garde){if(garde!=='tableau'&&CHOIX.tableau!=null){CHOIX.oublier('tableau');buildWorks()}if(garde!=='texte'&&CHOIX.texte){CHOIX.oublier('texte');buildTexts()}if(garde!=='cube'&&CHOIX.cube){CHOIX.oublier('cube');buildBlocks()}
  if(garde!=='meuble'&&CHOIX.meuble){CHOIX.oublier('meuble');EXPO.meubles.forEach(c=>c._n&&c._n.getChildMeshes().forEach(m=>m.renderOutline=false))}}
function selChair(c){unSeulChoisi('meuble');CHOIX.choisir('meuble',c);tbLoad();efLoad();bN.forEach(m=>m.renderOutline=false);syncPanel()}
function selBlock(b){unSeulChoisi('cube');CHOIX.choisir('cube',b);buildBlocks();syncPanel()}
function select(k){unSeulChoisi('tableau');if(CHOIX.tableau!==k.id){CHOIX.choisir('tableau',k.id);buildWorks()}syncPanel()}
function oterOeuvre(k){EXPO.retirer(k);CHOIX.oublierSi('tableau',k.id);buildWorks();syncPanel()}
