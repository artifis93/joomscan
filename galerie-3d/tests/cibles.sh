# Liste des tests ciblés, un chemin par ligne (lu par lancer-tests.sh et lancer-tout.sh).
# Rangement : calculs (sans navigateur), ecran (vue 3D, menus, mobilier, toits), plan2d, enregistrement (ouvrir, enregistrer, publier), performances.
# CIBLES="plan2d fiche-meubles" : seulement un dossier, ou un test par son nom. Un test oublié à la racine est lancé aussi.
cibles(){
  local TOUS T L; TOUS=$(ls *.js */*.js 2>/dev/null | grep -vE '^(node_modules|resultats)/|^(suite|outils)\.js$')
  if [ -z "$CIBLES" ]; then echo "$TOUS"; return; fi
  for T in $CIBLES; do T="${T%/}"; T="${T%.js}"; L=$(echo "$TOUS" | grep -E "^$T/|(^|/)$T\.js$"); echo "${L:-$T.js}"; done
}
