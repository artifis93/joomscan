#!/bin/bash
# Test complet de la Galerie 3D sur Mac (ou Linux) : Chromium (Chrome/Edge), Firefox, WebKit (Safari).
# Usage, dans le Terminal :   cd galerie-3d/tests && bash lancer-tests.sh
# Ensuite, tous les tests ciblés du dossier (mobilier, plan 2D, toits, menus, fiche des meubles…), dans Chromium.
# Résultats : dossier tests/resultats/ (rapport.txt + fichiers res_*.json).
cd "$(dirname "$0")" || exit 1
OUT=resultats; mkdir -p "$OUT"; R="$OUT/rapport.txt"
log(){ echo "$@" | tee -a "$R"; }
: > "$R"
if ! command -v node >/dev/null; then
  echo "Node.js n'est pas installé : téléchargez la version LTS sur https://nodejs.org puis relancez ce script."; exit 1
fi
log "=== Galerie 3D — test complet — $(date) ==="
log "Système : $(uname -sm) · Node $(node -v)"
if [ -z "$SANS_INSTALL" ]; then
  [ -f package.json ] || npm init -y >/dev/null
  log "--- Installation de Playwright et du moteur 3D (une seule fois, quelques minutes) ---"
  npm install --no-audit --no-fund playwright babylonjs@6.49.0 2>&1 | tail -2
  npx playwright install chromium firefox webkit 2>&1 | tail -3
fi
NAVS="${NAVS:-chromium firefox webkit}"
for N in $NAVS; do
  log "--- Ordinateur · $N ---"
  NAVIGATEUR=$N node suite.js ../index.html desktop 2>&1 | tee -a "$R"
  [ -f site_desktop.zip ] && cp site_desktop.zip "$OUT/site_$N.zip"
done
for P in phone tablet; do
  log "--- $P (simulation tactile) · chromium ---"
  NAVIGATEUR=chromium node suite.js ../index.html $P 2>&1 | tee -a "$R"
done
# Site publié, vu par un visiteur : le ZIP créé par le test est servi par un petit serveur web local
Z=$(ls "$OUT"/site_*.zip 2>/dev/null | head -1)
if [ -n "$Z" ]; then
  rm -rf "$OUT/site"; mkdir -p "$OUT/site"; unzip -q "$Z" -d "$OUT/site"
  D=$(dirname "$(find "$OUT/site" -name index.html | head -1)")
  node -e "const h=require('http'),f=require('fs'),p=require('path'),r=process.argv[1],T={'.html':'text/html; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.js':'application/javascript'};h.createServer((q,s)=>{const x=p.join(r,decodeURIComponent(q.url.split('?')[0]));f.readFile(x,(e,d)=>{if(e){s.writeHead(404);s.end();return}s.writeHead(200,{'Content-Type':T[p.extname(x)]||'application/octet-stream'});s.end(d)})}).listen(8765,'127.0.0.1')" "$D" &
  SRV=$!; sleep 1
  for N in $NAVS; do
    log "--- Visiteur (site publié) · $N ---"
    NAVIGATEUR=$N node suite.js "$D/index.html" visitor http://127.0.0.1:8765/index.html 2>&1 | tee -a "$R"
  done
  kill $SRV 2>/dev/null
fi
# Tests ciblés (*.js du dossier, sauf suite.js et outils.js), dans Chromium, l'un après l'autre.
# Chaque ligne du rapport commence par [cible:nom] ; sortie brute : resultats/cible-<nom>.txt.
# SANS_CIBLES=1 : les sauter (lancer-tout.sh le fait, car il les lance lui-même avec son propre bilan).
# CIBLES="fiche-meubles lissage-3d" : n'en lancer que certains.
if [ -z "$SANS_CIBLES" ]; then
  if [ -n "$CIBLES" ]; then LISTE=$(for T in $CIBLES; do echo "${T%.js}.js"; done); else LISTE=$(ls *.js); fi
  for T in $LISTE; do
    case "$T" in suite.js|outils.js) continue;; esac
    N="${T%.js}"; F="$OUT/cible-$N.txt"
    [ -f "$T" ] || { log "[cible:$N] ECHEC fichier $T introuvable"; continue; }
    log "--- Test ciblé · $N ---"
    node "$T" ../index.html > "$F" 2>&1; C=$?
    sed "s/^/[cible:$N] /" "$F" | tee -a "$R"
    # un test qui s'arrête sur une exception n'écrit pas de ligne ÉCHEC : il compte quand même comme raté
    if [ $C -ne 0 ] && ! grep -q '^ÉCHEC' "$F"; then log "[cible:$N] ECHEC arrêté (code $C), voir $F"; fi
  done
fi
mv -f res_*.json "$OUT"/ 2>/dev/null
OK=$(grep -c " OK " "$R"); KO=$(grep -cE " (ECHEC|ÉCHEC|ERREUR JS) " "$R"); KN=$(grep -c " NON VÉRIFIÉ" "$R")
log "=== Bilan : $OK contrôles OK, $KO en échec, $KN non vérifiable(s) ici — détail dans $R ==="
