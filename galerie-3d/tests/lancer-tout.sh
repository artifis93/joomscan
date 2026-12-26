#!/bin/bash
# Tous les tests de la Galerie 3D, l'un après l'autre, avec un seul bilan.
#   1. le test complet (lancer-tests.sh, toujours sur ../index.html : ordinateur, téléphone, tablette, visiteur) ;
#   2. chaque test ciblé (rangés par dossier, liste dans cibles.sh), dans Chromium.
# Usage :   cd galerie-3d/tests && bash lancer-tout.sh [fichier.html]
# Options : SANS_INSTALL=1 et NAVS=… sont transmis à lancer-tests.sh ;
#           SANS_SUITE=1 saute le test complet (tests ciblés seulement) ;
#           CIBLES="plan2d fiche-meubles" ne lance que ces dossiers ou ces tests.
# Les tests ne sont jamais lancés en parallèle : sous rendu 3D logiciel,
# deux navigateurs en même temps rendent les délais instables.
# Résultat : tests/resultats/bilan-tout.txt ; code de sortie 1 si un contrôle échoue.
# Les lignes NON VÉRIFIÉ (contrôle impossible dans cet environnement, avec la
# raison) sont comptées à part : ni réussies, ni en échec.
cd "$(dirname "$0")" || exit 1
. ./cibles.sh
HTML="${1:-../index.html}"; OUT=resultats; mkdir -p "$OUT"; B="$OUT/bilan-tout.txt"; : > "$B"
log(){ echo "$@" | tee -a "$B"; }
log "=== Galerie 3D — tous les tests — $(date) — $HTML ==="
ECHEC=0
if [ -z "$SANS_SUITE" ]; then
  SANS_CIBLES=1 bash lancer-tests.sh >/dev/null 2>&1   # les tests ciblés sont lancés plus bas, une seule fois
  L=$(tail -1 "$OUT/rapport.txt")
  KO=$(grep -cE " (ECHEC|ERREUR JS) " "$OUT/rapport.txt"); OK=$(grep -c " OK " "$OUT/rapport.txt")
  [ "$KO" -eq 0 ] && [ "$OK" -gt 0 ] || ECHEC=1
  log "$(printf '%-24s %4s OK %3s échec' 'test complet' "$OK" "$KO")   (détail : $OUT/rapport.txt)"
fi
TOK=0; TKO=0; TKN=0
for T in $(cibles); do
  N="$(basename "$T" .js)"; F="$OUT/cible-$N.txt"
  node "$T" "$HTML" > "$F" 2>&1; C=$?
  OK=$(grep -c '^OK' "$F"); KO=$(grep -c '^ÉCHEC' "$F"); KN=$(grep -c '^NON VÉRIFIÉ' "$F")
  # un test qui s'arrête sur une exception n'écrit pas de ligne ÉCHEC : il compte quand même comme raté
  if [ $C -ne 0 ] && [ "$KO" -eq 0 ]; then KO=1; M="  ← arrêté (code $C), voir $F"; else M=""; fi
  [ "$KO" -eq 0 ] || ECHEC=1
  TOK=$((TOK+OK)); TKO=$((TKO+KO)); TKN=$((TKN+KN))
  [ "$KN" -gt 0 ] && M="$M  ($KN contrôle(s) non vérifiable(s) ici, voir le fichier)"
  log "$(printf '%-24s %4s OK %3s échec' "$N" "$OK" "$KO")$M"
done
log "--- tests ciblés : $TOK contrôles OK, $TKO en échec, $TKN non vérifiable(s) ici ---"
[ $ECHEC -eq 0 ] && log "=== Bilan : tout est OK ===" || log "=== Bilan : AU MOINS UN ÉCHEC — voir les fichiers de $OUT/ ==="
exit $ECHEC
