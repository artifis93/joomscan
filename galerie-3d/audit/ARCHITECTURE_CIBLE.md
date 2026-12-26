# Architecture cible — Galerie 3D

Audit fait le 21/12/2026. **Appliqué le 23/12/2026 :** le rangement des sources par
thème (§ 2), en dossiers plutôt qu'en numéros ; l'ordre est la liste de
`src/build.sh`. Dans les autres documents d'audit, les numéros de ligne de
`base.html` et `real8.js` désignent les fichiers d'avant ce découpage.

## 1. Contraintes à respecter

- **Le livrable reste un seul fichier `index.html`.**
  - On l'ouvre directement depuis le disque.
  - On le publie dans un ZIP avec `expo.json`.
  - Il s'intègre dans une page (iframe).
  - Le visiteur n'installe rien.

  On garde donc l'assemblage par `src/build.sh`. Seule l'organisation des
  sources change.
- **Le moteur reste Babylon.js 6.49**, chargé depuis 3 CDN de secours. On
  n'ajoute aucune bibliothèque : il n'y a pas de besoin qui le justifie.
- **Pas de modules ES6 pour l'instant.** Le script principal partage plus
  de 300 déclarations globales, et plus de 40 propriétés `window.*`
  servent de passerelles entre les couches. Les tests appellent aussi ces
  globales par leur nom. Un passage aux modules demande d'abord les étapes
  1 à 6 du plan.
- **Les fichiers d'exposition existants doivent toujours s'ouvrir.**

## 2. Organisation des sources proposée

Le principe : `src/build.sh` colle dans l'ordre des fichiers numérotés,
chacun dédié à un domaine. L'ordre des numéros **est** l'ordre
d'initialisation.

| Fichier source | Domaine (sections A à N du cahier des charges) | Contenu actuel à y regrouper |
|---|---|---|
| `src/page.html` | – | HTML, CSS, chargeur de Babylon (aujourd'hui `base.html` sans son script) |
| `src/00-outils.js` | L. Fonctions communes | `$`, `notify`, `esc`, `num`, `rd2` / `rd3`, `col`, `ptIn`, `polyArea` (unique), `imgOf`, `fitCv`, `fileImg`, `cnv`… |
| `src/05-erreurs.js` | M. Gestion des erreurs | `warn(lieu, e)` unique (remplace 87 `console.warn` et une partie des 208 `catch` vides), bandeau d'erreur |
| `src/10-etat.js` | B. Données et état | `S`, `SF`, `works`, `chairs`, `blocks`, `texts` ; valeurs par défaut ; `normaliser(projet)` ; **numéro de version du format** ; `changed(quoi)` (voir § 3) |
| `src/20-moteur.js` | C. Moteur 3D | `eng`, `scene`, rendu (pipeline, SSAO, MSAA / FXAA, qualité adaptative), boucle de rendu, moteur des vignettes |
| `src/25-materiaux.js` | G. Matériaux et textures | `pbr` / `rzP` fusionnés, **un seul cache** de matériaux avec règle de libération, textures procédurales (`grain`, `tnoise`, `fbm`…), matières des murs |
| `src/30-salle.js` | E. Architecture des espaces | `buildRoom`, sol, murs, fenêtres, renfoncements, `buildRoof` (une seule version), éclairage du plafond |
| `src/35-espaces.js` | D. Scènes et environnements | catalogue « Choisir un espace », vignettes, ambiances |
| `src/40-oeuvres.js` | F. Œuvres et objets | œuvres (placement, ordre, emplacements, éclairage), vidéos, textes et affiches |
| `src/45-mobilier.js` | F. Œuvres et objets | chaises, canapés, tables, cubes, plantes, socles, formes 3D importées (`m3Parse`) |
| `src/50-camera.js` | H. Caméras et déplacements | visite, navigation, visite guidée, plan de situation, gestes tactiles |
| `src/60-plan2d.js` | I. Interactions | éditeur du plan (outils, sélection, historique, Pathfinder, calques) |
| `src/65-plan2d-ui.js` | J. Interface | barre de menus, panneaux et onglets du plan, aperçu 3D, Formes |
| `src/70-interface.js` | J. Interface | panneaux d'édition en 3D, fiches, nuancier, À propos, éditeur de texte riche |
| `src/80-fichiers.js` | K. Sauvegarde et restauration | `projectText`, `loadProject` (une seule version), enregistrer / ouvrir, sauvegarde automatique, publication ZIP |
| `src/90-demarrage.js` | A + N. Configuration et démarrage | lecture des paramètres d'URL, mode visiteur / éditeur, premier `rebuildAll`, reprise automatique |

Ce découpage remplace `base.html` + `real5…9.js`, qui sont rangés **par
date** et non par sujet. Il garde le même résultat : un seul `index.html`.

## 3. Trois mécanismes à introduire, et seulement trois

Ils remplacent des motifs répétés des dizaines de fois. Ce ne sont pas des
abstractions décoratives.

### 3.1 Points d'extension nommés au lieu des surcharges

Aujourd'hui, 28 fonctions sont remplacées par des surcharges en chaîne
(`const _f = f; f = function () { … _f() … }`), jusqu'à 9 fois pour
`pxDraw`.

Cible : chaque fonction centrale a **une seule définition**, qui appelle
des étapes nommées :

```js
function loadProject(j) {
  const p = normaliser(j);          // un seul endroit pour les valeurs par défaut
  appliquerProjet(p);               // état + reconstruction 3D
  apres('projetOuvert', p);         // sauvegarde auto, plan 2D, meubles… s'y abonnent
}
```

`apres(nom, …)` est une liste d'abonnés de 10 lignes. Elle est seulement
utilisée là où plusieurs domaines doivent réagir au même événement :
projet ouvert, projet enregistré, forme du plan modifiée, sélection
changée.

### 3.2 Signal « état modifié » au lieu des minuteries

**Fait le 25/12/2026**, sous une forme plus simple : un seul signal,
`APRES.etat`, émis par `etatModifie()`. Ce qui suit est l'analyse
d'origine.

Aujourd'hui, 11 `setInterval` relisent l'état toutes les 0,3 à 30 s pour
mettre l'interface à jour : panneaux, nom du document, visite guidée,
qualité…

Cible : `changed('salle' | 'oeuvres' | 'mobilier' | 'selection' | …)` est
appelé là où l'état change. Les panneaux s'y abonnent.

On garde **une** minuterie : la sauvegarde automatique, qui a une vraie
raison d'être périodique.

### 3.3 Propriétaire unique de chaque ressource 3D

Chaque domaine possède :

- un nœud racine (`TransformNode`) ;
- la liste de ses maillages ;
- une règle claire pour ses matériaux :
  - matériau **partagé** → il vient du cache, on ne le libère jamais au
    cas par cas ;
  - matériau **propre** → il est libéré avec le maillage
    (`dispose(false, true)`).

Aujourd'hui, **aucune fuite n'a été mesurée** (AUDIT_TECHNIQUE § 6), mais
la libération est assurée de 3 façons différentes :

- `dispose(false, true)` ;
- `onDisposeObservable` ;
- caches jamais vidés.

Il y a aussi 4 caches aux règles différentes. Le but de ce point est la
**lisibilité** : savoir, en lisant une fonction, qui libère quoi. Il ne
s'agit pas de corriger une fuite. Priorité moyenne.

## 4. Conventions

- **Noms.** On garde les préfixes existants qui fonctionnent bien (`px…`
  pour le plan, `rz…` pour le mobilier haut de gamme, `sp…` pour les
  espaces). On les étend aux fonctions locales trop courtes (`add`, `sync`,
  `fill`, `save`…).
- **Une instruction par ligne** dans les sources. Aujourd'hui, les lignes
  de `base.html` font 265 caractères en moyenne, et 85 lignes des sources
  dépassent 500 caractères (dont 56 dans `base.html`). On ne compacte qu'au moment de l'assemblage, si besoin.
- **Commentaires.** Un en-tête par fichier et par fonction centrale, qui
  dit *ce que fait* la fonction. Les notes de version (`/* v71 : … */`)
  vont dans l'historique Git et dans TESTS.md, pas dans le code.
- **Erreurs.**
  - `try { … } catch (e) { warn('lieu', e) }` quand l'erreur est
    tolérable.
  - Pas de `catch` vide, sauf dans les fonctions de nettoyage (`dispose`)
    où l'échec est attendu.
- **Format de fichier.** Ajouter un champ `v: 1` au JSON enregistré ;
  `normaliser()` gère les versions précédentes.

## 5. Tests dans l'architecture cible

- `tests/outils.js` : démarrage commun des tests.
- Tests ciblés rangés par type : `calculs`, `ecran`, `plan2d`, `enregistrement`, `performances` (liste : `tests/cibles.sh`).
- Les tests de parcours utilisateur passent par l'interface : clics et
  clavier.
- Les tests internes passent par une **façade de test unique**,
  `window.G3D_TEST`. Elle expose les quelques fonctions utiles :
  `loadProject`, `projectText`, l'état, les compteurs 3D. Ainsi, renommer
  une fonction interne ne casse plus 14 tests.
- `tests/lancer-tout.sh` : la suite principale, puis tous les tests ciblés.

## 6. Ce qui ne change pas

- Le rendu visuel : mêmes matériaux, lumières, réglages de qualité,
  anticrénelage.
- Le format des expositions existantes (tout ce qui le définit est dans `src/projet/format.js`).
- Le site publié (ZIP) et le mode visiteur.
- Les textes affichés à l'utilisateur.
