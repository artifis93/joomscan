/* Réglages d'une exposition neuve, notés une fois que toutes les parties du logiciel ont donné les leurs : ouvrir un projet repart de là pour ce que le
   fichier ne précise pas (sinon titre, présentation, hauteur des murs, toit… du projet précédent restaient). Doit rester après ces parties dans scripts/assembler.sh */
OUVRIR.depart=JSON.stringify({S,SF,chairs:[]});
/* Réglages choisis d'office pour une exposition créée maintenant, à part de depart : un projet enregistré avant, qui ne les précise pas, garde son aspect */
OUVRIR.neuve={rr:1};if(!PUB){Object.assign(S,OUVRIR.neuve);rzSet()}
