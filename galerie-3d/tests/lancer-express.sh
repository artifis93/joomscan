#!/bin/bash
# Test express de la Galerie 3D, à lancer après chaque modification : environ 25 minutes sous rendu 3D
# sans carte graphique (dont 20 pour le test complet), moins sur un Mac ; 5 minutes avec SANS_SUITE=1.
# La batterie complète (lancer-tout.sh, environ 2 h 30) reste à lancer une fois par jour sur une version figée.
#   1. la page : index.html est bien ce que scripts/assembler.sh produit, et son empreinte est celle de LISEZMOI.md ;
#      puis types, règles d'écriture et tests unitaires (npm run verifier) ;
#   2. le test complet sur ordinateur, dans Chromium (suite.js, sans téléphone, tablette ni visiteur) ;
#   3. les calculs sans navigateur et quelques tests rapides, au moins un par dossier.
# Usage :   cd galerie-3d/tests && bash lancer-express.sh
# Options : SANS_SUITE=1 saute le test complet (page, calculs et tests rapides seulement) ;
#           EXPRESS="copies selection-2d" remplace la liste des tests rapides (noms, ou dossiers, comme CIBLES).
# Résultat : tests/resultats/bilan-express.txt ; code de sortie 1 si un contrôle échoue.
cd "$(dirname "$0")" || exit 1
. ./cibles.sh
OUT=resultats; mkdir -p "$OUT"; B="$OUT/bilan-express.txt"; : > "$B"
log(){ echo "$@" | tee -a "$B"; }
ligne(){ log "$(printf '%-24s %4s OK %3s échec' "$1" "$2" "$3")$4"; }
log "=== Galerie 3D — test express — $(date) ==="
ECHEC=0; DEBUT=$(date +%s)

# 1. La page : reconstruite à part (index.html n'est pas touché) puis comparée
#    (compacteur : celui de ../node_modules, installé par « npm ci » dans galerie-3d/)
export ESBUILD="${ESBUILD:-$(cd .. && pwd)/node_modules/.bin/esbuild}"
if command -v python3 >/dev/null; then
  T=$(mktemp -d)
  if G3D_SORTIE="$T/index.html" sh ../scripts/assembler.sh >/dev/null 2>"$T/erreur.txt" && cmp -s "$T/index.html" ../index.html; then
    ligne "page = assemblage" 1 0
  else
    ligne "page = assemblage" 0 1 "  ← index.html n'est pas ce que l'assemblage produit : relancer « npm run assembler » $(head -c 200 "$T/erreur.txt")"; ECHEC=1
  fi
  rm -rf "$T"
else
  log "page = assemblage            NON VÉRIFIÉ : python3 absent"
fi
H=$( (sha256sum ../index.html 2>/dev/null || shasum -a 256 ../index.html) | cut -d' ' -f1)
if grep -q "$H" ../LISEZMOI.md; then ligne "empreinte LISEZMOI" 1 0
else ligne "empreinte LISEZMOI" 0 1 "  ← mettre à jour l'empreinte de index.html dans LISEZMOI.md"; ECHEC=1; fi

# Types, règles d'écriture, liens entre fichiers de l'ancien code, tests unitaires (outils installés par « npm ci » dans galerie-3d/)
if [ -x ../node_modules/.bin/vitest ]; then
  if (cd .. && npm run verifier) > "$OUT/express-verifier.txt" 2>&1; then ligne "types, règles, unitaires" 1 0
  else ligne "types, règles, unitaires" 0 1 "  ← voir $OUT/express-verifier.txt"; ECHEC=1; fi
else log "types, règles, unitaires  NON VÉRIFIÉ : lancer « npm ci » dans galerie-3d/"; fi

# 2. Le test complet, sur ordinateur, dans Chromium
if [ -z "$SANS_SUITE" ]; then
  NAVIGATEUR=chromium node suite.js ../index.html desktop > "$OUT/express-suite.txt" 2>&1; C=$?
  OK=$(grep -c " OK " "$OUT/express-suite.txt"); KO=$(grep -cE " (ECHEC|ÉCHEC|ERREUR JS) " "$OUT/express-suite.txt")
  if [ $C -ne 0 ] && [ "$KO" -eq 0 ] || [ "$OK" -eq 0 ]; then KO=$((KO+1)); M="  ← arrêté (code $C), voir $OUT/express-suite.txt"; else M=""; fi
  [ "$KO" -eq 0 ] || ECHEC=1; ligne "test complet (ordinateur)" "$OK" "$KO" "$M"
  mv -f res_*.json "$OUT"/ 2>/dev/null; rm -f site_desktop.zip
else
  log "test complet (ordinateur) sauté (SANS_SUITE=1)"
fi

# 3. Les tests rapides (chacun dure moins d'une minute), au moins un par dossier
EXPRESS="${EXPRESS:-format-seul unitaires-geometrie erreurs-muettes copies marche-murs catalogue fenetre-et-reperes format-projet publication rendu-repos}"
for T in $(CIBLES="$EXPRESS" cibles); do
  N="$(basename "$T" .js)"; F="$OUT/cible-$N.txt"
  [ -f "$T" ] || { ligne "$N" 0 1 "  ← fichier $T introuvable"; ECHEC=1; continue; }
  node "$T" ../index.html > "$F" 2>&1; C=$?
  OK=$(grep -c '^OK' "$F"); KO=$(grep -c '^ÉCHEC' "$F"); KN=$(grep -c '^NON VÉRIFIÉ' "$F")
  # un test qui s'arrête sur une exception n'écrit pas de ligne ÉCHEC : il compte quand même comme raté
  if [ $C -ne 0 ] && [ "$KO" -eq 0 ]; then KO=1; M="  ← arrêté (code $C), voir $F"; else M=""; fi
  [ "$KN" -gt 0 ] && M="$M  ($KN non vérifiable(s) ici)"
  [ "$KO" -eq 0 ] || ECHEC=1; ligne "$N" "$OK" "$KO" "$M"
done
log "--- durée : $(( ($(date +%s)-DEBUT)/60 )) min ---"
[ $ECHEC -eq 0 ] && log "=== Bilan express : tout est OK (la batterie complète reste à faire : lancer-tout.sh) ===" \
                 || log "=== Bilan express : AU MOINS UN ÉCHEC — voir les fichiers de $OUT/ ==="
exit $ECHEC
