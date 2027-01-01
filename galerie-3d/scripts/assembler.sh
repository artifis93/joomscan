#!/bin/sh
# Recolle les morceaux en index.html  (usage : npm run assembler, ou sh scripts/assembler.sh)
# Les fichiers sont rangés par domaine dans packages/ (docs/ARCHITECTURE.md). L'ordre de la liste ci-dessous est l'ordre d'exécution :
# un fichier peut utiliser tout de suite ce que définissent les fichiers placés avant lui.
# Pour en ajouter un : le ranger dans son dossier et écrire son nom ici (un oubli arrête l'assemblage).
# Moteur 3D : dans vendor/, fichiers officiels jamais modifiés, écrits dans la page tels quels par {{moteur/nom}} : la galerie marche sans aucun serveur extérieur.
# Images (textures) : dans packages/assets/textures/, appelées dans le code par '{{images/nom.jpg}}' ; elles sont écrites dans la page à l'assemblage.
# Compactage : notre code et nos styles sont écrits dans la page sans commentaires ni indentation (esbuild, version fixée par
# package.json : « npm ci » une fois dans galerie-3d/). Le moteur 3D n'est pas touché. Les sources restent lisibles.
# G3D_LISIBLE=1 : assemblage non compacté (sans esbuild), pour les tests qui découpent le code ; G3D_SORTIE=chemin : autre fichier.
cd "$(dirname "$0")/.." && python3 - <<'P'
import glob,sys,os,subprocess
A='''
core/application/outils
core/application/langue
platform/hardware/appareils
core/geometry/lieux
render-engine/engine/moteur-3d
render-engine/materials/verre
render-engine/scene/scene
render-engine/scene/acces
render-engine/scene/objets-construits
render-engine/scene/photo
render-engine/materials/formes-matieres
gallery/walls/mesures
gallery/architecture/geometrie
gallery/walls/reperes
gallery/rooms/choix
gallery/rooms/refaire
gallery/artworks/audio
gallery/openings/fenetres
gallery/ceilings/toit
gallery/ceilings/etat-toit
gallery/walls/murs-sol
gallery/walls/tenir
gallery/furniture/depart
gallery/artworks/piles
gallery/artworks/emplacements
gallery/furniture/chaises-tables
gallery/furniture/poses
gallery/furniture/cubes
gallery/artworks/oeuvres
interaction/selection/souris-3d
ui/panels/reglages-salle
gallery/rooms/choisir-espace
interaction/manipulation/deplacer
ui/panels/edition-mobilier
ui/panels/exposition
interaction/navigation/marche
interaction/navigation/visite
ui/panels/fiche-visiteur
ui/menus/menu-visiteur
ui/components/langue
ui/panels/mini-plan
gallery/artworks/textes
ui/panels/fiche-oeuvre
ui/panels/superposer
gallery/rooms/formes
ui/panels/reglages-toit
projects/serialization/projet
gallery/artworks/ajouter
gallery/layout/emplacements
gallery/layout/modele
ui/plan2d/plan
ui/plan2d/accrochage
ui/plan2d/emplacements
ui/plan2d/plan-dessin
ui/plan2d/panneaux
ui/plan2d/modifier
ui/plan2d/souris
ui/plan2d/champs
gallery/artworks/videos
ui/components/lecteur-video
interaction/navigation/gestes
render-engine/performance/repos
ui/components/onglets-couleurs
ui/menus/menu-haut
gallery/furniture/table
projects/persistence/enregistrer-sous
gallery/furniture/fauteuil
export/site/traduction
export/site/publier
render-engine/lighting/gorges
ui/panels/matieres-salle
render-engine/shadows/ombres
gallery/furniture/objets
ui/panels/ambiances
ui/panels/reglages-objet
gallery/furniture/banc
core/lifecycle/branchements
'''.split()
B='''
vendor/earcut
gallery/ceilings/plafonds-matieres
render-engine/lighting/plafonds-luminaires
gallery/ceilings/plafonds-puits
gallery/ceilings/plafonds-halle
gallery/ceilings/plafonds-detailles
gallery/furniture/plantes-detaillees
core/lifecycle/chargement
'''.split()
C='''
gallery/furniture/plantes
gallery/furniture/chaises-bois
gallery/furniture/canapes
assets/loaders/formes-importees
gallery/furniture/formes-importees
gallery/ceilings/halle
interaction/navigation/boutons
ui/components/editeur-texte
gallery/furniture/canapes-design
ui/panels/familles-mobilier
ui/components/diagnostic
ui/dialogs/a-propos
gallery/ceilings/formes-realistes
render-engine/lighting/lumieres-lineaires
gallery/ceilings/plafonds-poutres
ui/plan2d/fenetres
ui/plan2d/historique
ui/plan2d/renfoncements
ui/panels/texture-perso
gallery/walls/proportions-image
interaction/controls/tactile
projects/persistence/sauvegarde-auto
projects/history/annuler
ui/plan2d/cotes
ui/plan2d/mobilier
ui/plan2d/couleurs
ui/plan2d/orientation
ui/plan2d/onglets
interaction/navigation/centre
ui/plan2d/outils-familles
render-engine/performance/nettete
gallery/furniture/fauteuils-chaises-v188
gallery/furniture/matieres-meuble
ui/panels/fiche-meuble
core/lifecycle/exposition-neuve
gallery/ceilings/raccord
render-engine/performance/grandes-photos
assets/processors/fiches-excel
ui/panels/fiches-excel
ui/panels/liste-oeuvres
ui/dialogs/intro
'''.split()
D='''
export/video/montage
export/video/polices
export/video/cartons
export/video/export
export/video/panneau
gallery/rooms/apercu-3d
ui/plan2d/barre-menus
'''.split()
# noms de la liste : relatifs à packages/, sauf les bibliothèques officielles (vendor/)
chemin=lambda n:(n if n.startswith('vendor/') else 'packages/'+n)+'.js'
lire=lambda f:open(f,encoding='utf-8',newline='').read()
noms_de=lambda motif:{f.replace('\\','/') for f in glob.glob(motif,recursive=True)}
liste=[chemin(n) for n in A+B+C+D]
ecarts=sorted((noms_de('packages/**/*.js')|{'vendor/earcut.js'})^set(liste))
if ecarts:sys.exit('Assemblage arrêté : fichier absent, ou oublié dans la liste de scripts/assembler.sh : '+', '.join(ecarts))
if len(set(liste))!=len(liste):sys.exit('Assemblage arrêté : un fichier est écrit deux fois dans la liste de scripts/assembler.sh')
# même portée pour tous : deux fonctions du même nom, et la seconde remplace la première sans rien dire
import re
noms={}
for n in liste:
  for m in re.findall(r'^(?:async )?function ([\w$]+)',lire(n),re.M):noms.setdefault(m,[]).append(n)
doubles=[m+' ('+', '.join(v)+')' for m,v in noms.items() if len(v)>1]
if doubles:sys.exit('Assemblage arrêté : fonction écrite deux fois : '+' ; '.join(doubles))
feuilles=[n for n in liste if "createElement('style')" in lire(n)]
if feuilles:sys.exit('Assemblage arrêté : styles écrits dans le code (les mettre dans packages/ui/styles/) : '+', '.join(feuilles))
js=lambda L:''.join(lire(chemin(n)) for n in L)
LISIBLE=os.environ.get('G3D_LISIBLE')=='1'
ESBUILD=os.environ.get('ESBUILD') or os.path.abspath('node_modules/.bin/esbuild')
def compacter(t,genre,*options):
  if LISIBLE:return t
  if not os.path.exists(ESBUILD):sys.exit('Assemblage arrêté : compacteur absent. Lancer une fois « npm ci » dans galerie-3d/ (ou indiquer son chemin : ESBUILD=…)')
  r=subprocess.run([ESBUILD,'--loader='+genre,'--charset=utf8','--log-level=warning',*options],input=t.encode('utf-8'),capture_output=True)
  if r.returncode or r.stderr:sys.exit('Assemblage arrêté : compactage refusé : '+r.stderr.decode('utf-8','replace')[:800])
  return r.stdout.decode('utf-8')
s=lire('apps/web/page.html').replace('<body>','<body>'+lire('apps/web/overlay.html'),1)
# nouveau code (TypeScript) : apps/web/modules.ts et tout ce qu'il appelle, réunis en tête sous un seul nom. L'ancien code écrit MODULES.nom
def modules():
  if not os.path.exists('apps/web/modules.ts'):return ''
  if not os.path.exists(ESBUILD):sys.exit('Assemblage arrêté : esbuild absent. Lancer une fois « npm ci » dans galerie-3d/ (ou indiquer son chemin : ESBUILD=…)')
  r=subprocess.run([ESBUILD,'apps/web/modules.ts','--bundle','--jsx=automatic','--define:process.env.NODE_ENV="production"','--format=iife','--global-name=MODULES','--target=es2022','--charset=utf8','--log-level=warning'],capture_output=True)
  if r.returncode or r.stderr:sys.exit('Assemblage arrêté : modules refusés : '+r.stderr.decode('utf-8','replace')[:800])
  return r.stdout.decode('utf-8')+'\n'
code=modules()+js(A)+'\n'+''.join(js([n])+'\n' for n in B)+js(C)+'\n'+js(D)+'\n'
# des lignes courtes (400) : le numéro de ligne d'un message d'erreur reste utilisable
code=compacter(code,'js','--minify','--line-limit=400')
# le compacteur peut couper une ligne au milieu d'un nom d'image (barre oblique inverse et retour à la ligne) : on le recolle, sinon l'image n'est plus reconnue
code=re.sub(r'\{(?:\\\n)?\{(?:[\w./-]|\\\n){1,80}\}(?:\\\n)?\}',lambda m:m[0].replace('\\\n',''),code)
# de même pour les empreintes « sha512-… » : coupées, même juste avant, elles ne sont plus retrouvables telles quelles dans la page
code=re.sub(r'(?:\\\n)?sha512-(?:[A-Za-z0-9+/=]|\\\n)+',lambda m:m[0].replace('\\\n',''),code)
if not LISIBLE and re.search(r'</script',code,re.I):sys.exit('Assemblage arrêté : le code contient </script et couperait la page')
s+=code+lire('apps/web/fin.html')
# styles : chaque {{styles/nom.css}} de page.html et d'overlay.html est remplacé par le fichier (l'ordre compte : à force égale, la dernière règle l'emporte)
css=re.findall(r'\{\{(styles/[\w-]+\.css)\}\}\n',s);ecarts=sorted(set(css)^{'styles/'+os.path.basename(f) for f in glob.glob('packages/ui/styles/*.css')})
if ecarts or len(set(css))!=len(css):sys.exit('Assemblage arrêté : fichier de styles absent, oublié dans la page, ou placé deux fois : '+', '.join(ecarts or css))
for f in css:s=s.replace('{{'+f+'}}\n',compacter(lire('packages/ui/'+f),'css','--minify'),1)
# images : chaque {{images/nom.jpg}} du code est remplacé par l'image, écrite dans la page (data:…;base64), qui reste un fichier unique
import base64
img=re.findall(r'\{\{(images/[\w-]+\.(?:jpg|png))\}\}',s);fichier=lambda f:'packages/assets/textures/'+os.path.basename(f)
ecarts=sorted(set(img)^{'images/'+os.path.basename(f) for g in ('jpg','png') for f in glob.glob('packages/assets/textures/*.'+g)})
if ecarts or len(set(img))!=len(img):sys.exit("Assemblage arrêté : image absente, inutilisée, ou appelée deux fois : "+', '.join(ecarts or img))
for f in img:s=s.replace('{{'+f+'}}','data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(fichier(f),'rb').read()).decode(),1)
# polices de la vidéo : {{polices}} est remplacé par les fichiers de packages/assets/fonts/ (nom.poids.alphabet.woff2), en base64
import json
if s.count('{{polices}}')!=1:sys.exit('Assemblage arrêté : {{polices}} doit être une fois dans la page')
s=s.replace('{{polices}}',json.dumps({os.path.basename(f)[:-6]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('packages/assets/fonts/*.woff2'))},separators=(',',':')),1)
reste=re.search(r'\{\{(?!moteur/)[\w/.-]+\}\}',s)
if reste:sys.exit('Assemblage arrêté : un {{…}} reste dans la page : '+reste.group(0))
# moteur 3D : écrit en dernier, son code ne doit être ni lu ni modifié par les étapes précédentes
mot=re.findall(r'\{\{(moteur/[\w.-]+)\}\}',s);ecarts=sorted(set(mot)^{'moteur/'+os.path.basename(f) for f in glob.glob('vendor/*') if not f.endswith(('.md','/earcut.js'))})
if ecarts or len(set(mot))!=len(mot):sys.exit('Assemblage arrêté : fichier du moteur absent, inutilisé, ou appelé deux fois : '+', '.join(ecarts or mot))
for f in mot:
  v='vendor/'+f[7:]
  if f.endswith('.js'):
    t=lire(v)
    if re.search(r'</script|<!--',t,re.I):sys.exit('Assemblage arrêté : '+f+' ne peut pas être écrit dans la page (</script ou <!--)')
  else:t=base64.b64encode(open(v,'rb').read()).decode()
  a,z=s.split('{{'+f+'}}');s=a+t+z
open(os.environ.get('G3D_SORTIE') or 'index.html','w',encoding='utf-8',newline='').write(s)
P
