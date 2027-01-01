/* Réglages d'une exposition neuve, notés une fois que toutes les parties du logiciel ont donné les leurs : ouvrir un projet repart de là pour ce que le
   fichier ne précise pas (sinon titre, présentation, hauteur des murs, toit… du projet précédent restaient). Doit rester après ces parties dans apps/web/ordre.txt */
/* « Réalisme renforcé » est coché d'office, aussi pour un projet enregistré avant ce réglage ; décoché exprès, il est noté 0 et le reste. Pas pour les
   visiteurs d'un site déjà en ligne : il garde l'aspect choisi à sa publication */
if(!PUB){S.rr=1;rzSet()}
OUVRIR.depart=JSON.stringify({S,SF,chairs:[]});
