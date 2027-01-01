# Feuille de route de la refonte

Chaque étape donne une page livrable et se défait par un simple retour Git.

Règle d'enchaînement (accord du 31/12/2026, étapes 4 à 10) : les étapes s'enchaînent ; à la fin de chacune, l'artefact est mis à jour si les tests sont bons, avec un
compte rendu. On s'arrête pour demander si quelque chose change à l'écran (images d'abord) ou si un échec reste sans solution. L'étape 11 attend un Mac.
Ensuite (demande du 01/01/2027) : continuer les tests, les réorganisations et les simplifications, par petits lots, sans retirer de fonction ni changer l'image.

| Étape | Contenu | Critère pour la valider | Prévu | État |
|---|---|---|---|---|
| **0. Référence** | Version figée, batterie complète, images de référence, collection de projets anciens | Batterie complète relue, chaque échec expliqué | 1 h – 1 h 40 | fait le 31/12/2026 (images, projets anciens, batterie relue) |
| **1. Outils** | TypeScript, ESLint, Vitest ; documentation de départ | Page identique à l'octet près ; contrôles lancés par une seule commande | 45 min – 1 h | faite le 31/12/2026, en 10 min |
| **2. Rangement** | Déplacement des fichiers dans `packages/`, tests reclassés | Page identique à l'octet près ; suite express sans échec | 1 h – 1 h 30 | fait le 31/12/2026, en 5 min ; batteries entières réussies depuis |
| **3. Données** | `projects` et types communs en TypeScript strict ; les modules indépendants d'abord | Anciens projets ouverts puis réenregistrés avec le même contenu ; aucun `any` dans ces modules | 1 h 30 – 2 h 30 | format des projets et types communs faits le 31/12/2026 ; enregistrement, ouverture et sauvegarde automatique lisent l'état de la page : ils passent en TypeScript avec l'étape 4 |
| **4. État et événements** | État central, 46 réaffectations remplacées par des commandes, `commun` rendu indépendant | Boucle de 46 fichiers disparue ; tests d'enregistrement et d'annulation réussis | 4 – 8 h | données faites le 01/01/2027, environ 6 h batteries comprises : sélection, caméra et visite, contenu de l'exposition, salle et toit (46 → 0 variable modifiée à distance), batterie réussie. Boucle de 46 fichiers pas encore ouverte : coupée aux étapes 5, 6 et 7 |
| **5. Moteur 3D** | `render-engine` : création, scène, boucle, lumières, matières, destruction | Images comparées à la référence ; mémoire stable (`memoire-3d`) ; appels de dessin non augmentés | 3 – 5 h | faite le 01/01/2027, environ 2 h 30 batterie comprise : moteur, scène, boucle, lumières, matières, reflets et ombres en modules typés ; images identiques, batterie relue |
| **6. Galerie** | Séparer les calculs de la construction 3D : murs, toits, œuvres, mobilier | Calculs testés sans navigateur ; images comparées ; tests du domaine réussis | 6 – 10 h | faite le 01/01/2027, environ 3 h batterie comprise (menée en partie pendant l'étape 5) : formes, murs, trous, accrochage, toits et place des meubles en modules typés, plus d'appel vers l'interface ; images identiques, batterie relue |
| **7. Interaction** | Navigation, sélection, déplacement | Tests souris, clavier et tactile simulé ; essai sur un vrai téléphone | 2 – 3 h | code et batterie faits le 01/01/2027, environ 3 h 20 (étape 8 commencée pendant la batterie) : 0 échec ; essai sur un vrai téléphone à faire |
| **8. Interface** | Séparation des panneaux et de la 3D, puis React panneau par panneau, en commençant par « À propos » | Aucun accès de `ui` à Babylon.js ; scène conservée au changement de panneau | 6 – 12 h | faite en partie le 01/01/2027, environ 3 h batterie comprise (menée pendant la batterie de l'étape 7) : `ui` n'appelle plus Babylon.js ; fenêtres du visiteur, fiches d'objets, catalogue et « Superposer » en React. Restent en code d'origine : fiche d'un tableau, réglages de la salle et de l'exposition, liste en tableur, éditeur de texte, introduction, plan 2D |
| **9. Vite** | Assemblage final par Vite, retrait de `scripts/assembler.sh` | Page unique, sans Internet ; batterie complète réussie ; artefact et site publié vérifiés | 2 – 4 h | faite le 01/01/2027, environ 2 h batterie comprise : page unique, 0 échec, même image qu'à l'étape 7 ; publication du site couverte par les tests, artefact mis à jour mais à ouvrir sur un vrai appareil |
| **10. Matériel** | Niveaux de qualité, essai WebGPU | Mesures sur de vraies machines ; WebGL 2 toujours disponible | 2 – 3 h | partie sans matériel faite le 01/01/2027 : niveaux de qualité mesurés, WebGPU non concluant ici, WebGL 2 gardé. **Mesures sur un vrai téléphone et un Mac à faire** (`MATERIEL.md`) |
| **11. Bureau** | Tauri 2 | Ouvrir, enregistrer et publier depuis l'application installée | 2 – 4 h | à faire |

À partir de l'étape 3, la page ne peut plus être identique à l'octet près. La preuve devient : mêmes tests, mêmes projets, mêmes images.

Un module n'est terminé que si ses tests passent, si sa documentation est à jour et si l'ancienne version du code est retirée.

## La boucle de 46 fichiers

Mesure du 01/01/2027 : 370 liens entre ces fichiers, dont 69 « montants » (un domaine de base qui appelle un domaine placé au-dessus de lui). Les couper ramène la plus grande
boucle de 46 à 16 fichiers. Ils sont de deux sortes : une fonction rangée au mauvais endroit (à déplacer), ou un écran prévenu directement (à remplacer par un événement).
Le critère de l'étape 4 n'est donc pas encore atteint ; chaque étape coupe les liens montants de son domaine : `render-engine` à l'étape 5, `gallery` à la 6, `interaction` à la 7.

## Risques et parades

| Risque | Niveau | Parade |
|---|---|---|
| Ordre d'exécution changé par les modules | Élevé | Ouvrir les boucles d'abord ; l'ancien code reste collé dans l'ordre actuel jusqu'à son remplacement |
| Projets existants abîmés | Élevé par ses effets | Format traité en premier, collection de vrais fichiers anciens, aucun changement de format sans étape de migration |
| Rendu modifié sans qu'on le voie | Moyen | Images de référence ; toute différence voulue est montrée avant |
| Tests cassés par les noms internes | Moyen | Accès de test déclaré, conservé pendant la migration ; aucun test affaibli |
| Deux architectures en même temps trop longtemps | Moyen | Un domaine à la fois, terminé avant le suivant |
| Page unique perdue avec Vite | Moyen | Écarté le 01/01/2027 : batterie complète réussie avec la page assemblée par Vite, ancien assembleur retiré |
| Site publié ou artefact cassé | Moyen | Les contrôles visiteur font partie des critères |
| Mémoire ou fluidité dégradées | Moyen | Mesure avant et après chaque étape touchant la 3D |
| Safari, Firefox et téléphones non couverts ici | Élevé | Essais sur de vrais appareils aux étapes 0, 7 et 9 |
