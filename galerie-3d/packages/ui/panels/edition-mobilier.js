/* ===== Boutons du mobilier (ajouter, tourner, supprimer) ===== */
$('rl').onclick=()=>rot(-Math.PI/12);$('rr').onclick=()=>rot(Math.PI/12);
function retirerMeuble(){EXPO.retirer(CHOIX.meuble);CHOIX.oublier('meuble');buildChairs();syncPanel()}
$('cd').onclick=retirerMeuble;
