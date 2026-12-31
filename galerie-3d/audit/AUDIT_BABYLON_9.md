# Essai de Babylon.js 9.40.0 (30/12)

Essai sur une copie du projet. La galerie, ses tests et l'artefact ne sont pas modifiés.

## Point de départ

Version actuelle : 6.49.0, fichier officiel dans `src/moteur/`, rendu WebGL. Dernière version stable au registre npm : 9.40.0.
L'architecture et les matériaux sont décrits dans `AUDIT_VITRES.md`.

## Essai

Le moteur et le lecteur de formes 9.40.0 remplacent ceux de la 6.49.0, puis la page est assemblée. Aucun réglage changé.

**Images** (six vues : fenêtres, vitrine, quatre toits vitrés) : pratiquement identiques, moins de 2 % des points diffèrent
légèrement. La galerie démarre sans erreur sur ces vues.

**Mesures**

| | 6.49.0 | 9.40.0 |
|---|---|---|
| Fichier moteur | 5,05 Mo | 9,12 Mo |
| Page complète | 9,16 Mo | 13,71 Mo (+50 %) |
| Appels de dessin, triangles | 221 à 227, 26 600 | 221, 26 600 |
| Mémoire des textures | 221 à 225 Mo | 228 Mo |

Les durées mesurées ici viennent d'un rendu par le processeur : elles ne permettent pas de conclure sur la fluidité.

**Gain de performances mesuré : aucun.**

**Tests lancés sur la copie** : vitres, ouvertures, performances, mémoire 3D et publication réussis (publication après mise à
jour de l'empreinte du lecteur de formes). Échecs :

- `moteur-verifie` : 2 contrôles. La version attendue est écrite en dur, et les adresses de secours (cdnjs, jsDelivr) visent la 6.49.0.
- `format-projet` : 1 contrôle sur la page publiée, lié aux noms de fichiers du moteur dans ma copie ; non analysé jusqu'au bout.

La batterie complète n'a pas été lancée en 9.40. Safari, Firefox, téléphone et carte graphique réelle : non testés.

## Ce que la 9.40 ajoute

Présent dans le fichier 9.40 et absent de la 6.49 : ombres issues de l'éclairage ambiant (`IblShadowsRenderPipeline`), matériau
OpenPBR, lumières surfaciques (utiles pour les verrières et plafonds lumineux), lumières en grappes, graphe de rendu. Les reflets
en espace écran (SSR) sont nettement étendus. Ces apports ne changent rien tant qu'on ne les active pas, un par un.

WebGPU : pas une simple case à cocher. `rendu/grandes-photos.js` écrit directement en WebGL et ne fonctionnerait pas ; le moteur
s'initialise aussi autrement. À traiter à part.

## Effets poussés sur la copie 9.40 (salle d'exemple, deux vues)

| Effet | Résultat |
|---|---|
| Lumière, contraste, gorges, ombrage des recoins | Gain visible et propre. Ces réglages existent déjà en 6.49. |
| Reflets en espace écran (SSR) | Inutilisable en l'état : bulles autour des spots (faisceaux pris pour des solides), puis image délavée ou blanche après deux essais de correction. Demande une vraie intégration à la chaîne de rendu. |
| Lissage temporel (TAA) | Essayé seulement par-dessus le SSR ; écart faible. Pas jugé seul. |
| Ombres ambiantes (IBL) | Aucune erreur, mais effet faible ici et le moteur va chercher une image de bruit sur assets.babylonjs.com (bloquée ici) : à intégrer à la page avant tout usage. Résultat mesuré sans cette image, et par-dessus le SSR défectueux. |
| Lumières surfaciques | Non essayées : elles demandent aussi un fichier de ce site. |

## Modifications nécessaires

Empreintes du moteur et du lecteur (`page/fin.html`, `mobilier/formes-importees.js`), adresses de secours, noms de fichiers et
version dans `build.sh`, `page/`, `projet/publier.js` et les tests.

## Risques

Page plus lourde pour les visiteurs ; apparence à revérifier sur toutes les salles, toits et matières ; chargement des formes 3D ;
galeries déjà publiées (elles gardent leur 6.49.0, donc pas touchées) ; adresses de secours à vérifier pour la 9.40.

## Plan proposé

1. Branche séparée, moteur 9.40, empreintes et adresses : image inchangée.
2. Batterie complète et essais sur un vrai ordinateur et un téléphone.
3. Ombres ambiantes, puis lumières surfaciques, puis SSR : une nouveauté à la fois, images et mesures à l'appui.
4. Décision de fusion. Retour arrière : revenir au commit précédent, la 6.49.0 reste dans l'historique.

## Protocole de tests

`lancer-express.sh` à chaque étape, `lancer-tout.sh` sur copie figée avant fusion, les six vues de référence comparées, mesures de
`performances.js`, puis contrôle à l'œil sur Mac (Chrome, Safari, Firefox) et téléphone.

## Avis

Migrer n'apporte aujourd'hui ni image plus réaliste ni vitesse mesurée, et alourdit la page. À ne faire que pour une nouveauté
précise (ombres ambiantes ou lumières surfaciques). Le réalisme se gagne d'abord sur la lumière, les ombres et les reflets, avec le
moteur actuel.
