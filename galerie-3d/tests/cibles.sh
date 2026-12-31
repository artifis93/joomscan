# Liste des tests ciblés, un chemin par ligne (lu par lancer-tests.sh et lancer-tout.sh).
# Rangement : unit (calculs, sans navigateur), e2e (vue 3D, menus, mobilier, toits), e2e-plan2d, integration (ouvrir, enregistrer, publier), performance.
# CIBLES="e2e-plan2d fiche-meubles" : seulement un dossier, ou un test par son nom. Un test oublié à la racine est lancé aussi (sauf scene-ombres, qui ne juge rien).
cibles(){
  local TOUS T L; TOUS=$(ls *.js */*.js 2>/dev/null | grep -vE '^(node_modules|resultats)/|^(suite|outils|scene-ombres)\.js$')
  if [ -z "$CIBLES" ]; then echo "$TOUS"; return; fi
  for T in $CIBLES; do T="${T%/}"; T="${T%.js}"; L=$(echo "$TOUS" | grep -E "^$T/|(^|/)$T\.js$"); echo "${L:-$T.js}"; done
}
