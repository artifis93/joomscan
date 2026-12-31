#!/bin/sh
# Recolle les morceaux en ../index.html  (usage : sh build.sh)
# Les fichiers sont rangés par thème. L'ordre de la liste ci-dessous est l'ordre d'exécution :
# un fichier peut utiliser tout de suite ce que définissent les fichiers placés avant lui.
# Pour en ajouter un : le ranger dans son dossier et écrire son nom ici (un oubli arrête l'assemblage).
# Moteur 3D : dans moteur/, fichiers officiels jamais modifiés, écrits dans la page tels quels par {{moteur/nom}} : la galerie marche sans aucun serveur extérieur.
# Images (textures) : dans images/, appelées dans le code par '{{images/nom.jpg}}' ; elles sont écrites dans la page à l'assemblage.
# Compactage : notre code et nos styles sont écrits dans la page sans commentaires ni indentation (esbuild, version fixée par
# ../package.json : « npm ci » une fois dans galerie-3d/). Le moteur 3D n'est pas touché. Les sources de src/ restent lisibles.
# G3D_LISIBLE=1 : assemblage non compacté (sans esbuild), pour les tests qui découpent le code ; G3D_SORTIE=chemin : autre fichier.
cd "$(dirname "$0")" && python3 - <<'P'
import glob,sys,os,subprocess
A='''
commun/outils salle/verre rendu/scene salle/geometrie oeuvres/audio toit/toit salle/fenetres salle/murs-sol mobilier/depart
oeuvres/piles oeuvres/emplacements mobilier/chaises-tables oeuvres/oeuvres commun/souris-3d salle/reglages
salle/choisir-espace mobilier/deplacer visite/visite oeuvres/textes oeuvres/fiche oeuvres/superposer salle/formes
toit/reglages projet/format projet/projet plan2d/pathfinder plan2d/plan plan2d/plan-accrochage plan2d/plan-emplacements plan2d/plan-dessin plan2d/panneaux plan2d/modele
plan2d/souris plan2d/champs oeuvres/videos visite/appareils rendu/repos interface/onglets-couleurs interface/menu-haut
mobilier/table projet/enregistrer-sous mobilier/fauteuil projet/traduction projet/publier rendu/photo rendu/ombres mobilier/objets
rendu/ambiances mobilier/banc rendu/branchements
'''.split()
B=['toit/earcut','toit/plafonds-matieres','toit/plafonds-luminaires','toit/plafonds-puits','toit/plafonds-halle','toit/plafonds-detailles','mobilier/plantes-detaillees','page/chargement']
C='''
mobilier/plantes mobilier/chaises-bois mobilier/canapes mobilier/formes-importees toit/halle
visite/boutons interface/editeur-texte mobilier/canapes-design mobilier/familles interface/a-propos
toit/formes-realistes toit/lumieres-lineaires toit/plafonds-poutres plan2d/fenetres plan2d/historique plan2d/renfoncements salle/texture-perso
visite/tactile projet/sauvegarde-auto projet/annuler plan2d/cotes plan2d/mobilier plan2d/couleurs
plan2d/orientation plan2d/onglets plan2d/outils-familles rendu/lissage
mobilier/fauteuils-chaises-v188 mobilier/fiche projet/ouvrir toit/raccord rendu/grandes-photos oeuvres/fiches-excel oeuvres/liste-oeuvres interface/intro
'''.split()
D=['video/montage','video/polices','video/cartons','video/export','video/panneau','plan2d/barre-menus']
lire=lambda f:open(f,encoding='utf-8',newline='').read()
liste=[n+'.js' for n in A+B+C+D];presents=[g for g in (f.replace('\\','/') for f in glob.glob('**/*.js',recursive=True)) if not g.startswith('moteur/')]
ecarts=sorted(set(presents)^set(liste))
if ecarts:sys.exit('Assemblage arrêté : fichier absent, ou oublié dans la liste de build.sh : '+', '.join(ecarts))
if len(set(liste))!=len(liste):sys.exit('Assemblage arrêté : un fichier est écrit deux fois dans la liste de build.sh')
# même portée pour tous : deux fonctions du même nom, et la seconde remplace la première sans rien dire
import re
noms={}
for n in liste:
  for m in re.findall(r'^(?:async )?function ([\w$]+)',lire(n),re.M):noms.setdefault(m,[]).append(n)
doubles=[m+' ('+', '.join(v)+')' for m,v in noms.items() if len(v)>1]
if doubles:sys.exit('Assemblage arrêté : fonction écrite deux fois : '+' ; '.join(doubles))
feuilles=[n for n in liste if "createElement('style')" in lire(n)]
if feuilles:sys.exit('Assemblage arrêté : styles écrits dans le code (les mettre dans styles/) : '+', '.join(feuilles))
js=lambda L:''.join(lire(n+'.js') for n in L)
LISIBLE=os.environ.get('G3D_LISIBLE')=='1'
ESBUILD=os.environ.get('ESBUILD') or os.path.abspath('../node_modules/.bin/esbuild')
def compacter(t,genre,*options):
  if LISIBLE:return t
  if not os.path.exists(ESBUILD):sys.exit('Assemblage arrêté : compacteur absent. Lancer une fois « npm ci » dans galerie-3d/ (ou indiquer son chemin : ESBUILD=…)')
  r=subprocess.run([ESBUILD,'--loader='+genre,'--charset=utf8','--log-level=warning',*options],input=t.encode('utf-8'),capture_output=True)
  if r.returncode or r.stderr:sys.exit('Assemblage arrêté : compactage refusé : '+r.stderr.decode('utf-8','replace')[:800])
  return r.stdout.decode('utf-8')
s=lire('page/page.html').replace('<body>','<body>'+lire('overlay.html'),1)
code=js(A)+'\n'+''.join(js([n])+'\n' for n in B)+js(C)+'\n'+js(D)+'\n'
# des lignes courtes (400) : le numéro de ligne d'un message d'erreur reste utilisable
code=compacter(code,'js','--minify','--line-limit=400')
# le compacteur peut couper une ligne au milieu d'un nom d'image (barre oblique inverse et retour à la ligne) : on le recolle, sinon l'image n'est plus reconnue
code=re.sub(r'\{(?:\\\n)?\{(?:[\w./-]|\\\n){1,80}\}(?:\\\n)?\}',lambda m:m[0].replace('\\\n',''),code)
# de même pour les empreintes « sha512-… » : coupées, elles ne sont plus retrouvables telles quelles dans la page
code=re.sub(r'sha512-(?:[A-Za-z0-9+/=]|\\\n)+',lambda m:m[0].replace('\\\n',''),code)
if not LISIBLE and re.search(r'</script',code,re.I):sys.exit('Assemblage arrêté : le code contient </script et couperait la page')
s+=code+lire('page/fin.html')
# styles : chaque {{styles/nom.css}} de page.html et d'overlay.html est remplacé par le fichier (l'ordre compte : à force égale, la dernière règle l'emporte)
css=re.findall(r'\{\{(styles/[\w-]+\.css)\}\}\n',s);ecarts=sorted(set(css)^{f.replace('\\','/') for f in glob.glob('styles/*.css')})
if ecarts or len(set(css))!=len(css):sys.exit('Assemblage arrêté : fichier de styles absent, oublié dans la page, ou placé deux fois : '+', '.join(ecarts or css))
for f in css:s=s.replace('{{'+f+'}}\n',compacter(lire(f),'css','--minify'),1)
# images : chaque {{images/nom.jpg}} du code est remplacé par l'image, écrite dans la page (data:…;base64), qui reste un fichier unique
import base64
img=re.findall(r'\{\{(images/[\w-]+\.(?:jpg|png))\}\}',s);ecarts=sorted(set(img)^{f.replace('\\','/') for f in glob.glob('images/*')})
if ecarts or len(set(img))!=len(img):sys.exit("Assemblage arrêté : image absente, inutilisée, ou appelée deux fois : "+', '.join(ecarts or img))
for f in img:s=s.replace('{{'+f+'}}','data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode(),1)
# polices de la vidéo : {{polices}} est remplacé par les fichiers de polices/ (nom.poids.alphabet.woff2), en base64
import json
if s.count('{{polices}}')!=1:sys.exit('Assemblage arrêté : {{polices}} doit être une fois dans la page')
s=s.replace('{{polices}}',json.dumps({os.path.basename(f)[:-6]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('polices/*.woff2'))},separators=(',',':')),1)
reste=re.search(r'\{\{(?!moteur/)[\w/.-]+\}\}',s)
if reste:sys.exit('Assemblage arrêté : un {{…}} reste dans la page : '+reste.group(0))
# moteur 3D : écrit en dernier, son code ne doit être ni lu ni modifié par les étapes précédentes
mot=re.findall(r'\{\{(moteur/[\w.-]+)\}\}',s);ecarts=sorted(set(mot)^{g for g in (f.replace('\\','/') for f in glob.glob('moteur/*')) if not g.endswith('.md')})
if ecarts or len(set(mot))!=len(mot):sys.exit('Assemblage arrêté : fichier du moteur absent, inutilisé, ou appelé deux fois : '+', '.join(ecarts or mot))
for f in mot:
  if f.endswith('.js'):
    t=lire(f)
    if re.search(r'</script|<!--',t,re.I):sys.exit('Assemblage arrêté : '+f+' ne peut pas être écrit dans la page (</script ou <!--)')
  else:t=base64.b64encode(open(f,'rb').read()).decode()
  a,z=s.split('{{'+f+'}}');s=a+t+z
open(os.environ.get('G3D_SORTIE') or '../index.html','w',encoding='utf-8',newline='').write(s)
P
