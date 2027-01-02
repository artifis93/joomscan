/* Ce que l'auteur colle dans son site, et le mode d'emploi joint au dossier publié. */
export type Site = 'wp' | 'jo';
const enAttribut = (t: string): string => t.replace(/"/g, '&quot;');

/** Nom du dossier sur le site : lettres, chiffres, « - » et « _ » seulement */
export const nomDossier = (saisi: string): string => (saisi || 'expo3d').trim().replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'expo3d';
/** Adresse du dossier publié, « https:// » ajouté s'il manque */
export function adresseDossier(site: string, dossier: string): string {
  let u = site.trim().replace(/[\s"'<>`]+/g, '');
  if (u && !/^https?:\/\//i.test(u)) u = `https://${u}`;
  return `${(u || 'https://VOTRE-SITE').replace(/\/+$/, '')}/${nomDossier(dossier)}/`;
}

/** Code à coller dans une page : un cadre qui s'adapte à l'écran ; hauteur en % de l'écran */
export const codeACopier = (site: Site, adresse: string, hauteur: number, titre: string): string => site === 'wp' ? `<!-- Galerie 3D : collez ce bloc dans un bloc « HTML personnalisé » -->
<div class="g3d" style="--h:${hauteur}vh">
<iframe src="${adresse}" title="${enAttribut(titre)}" allow="fullscreen; autoplay" allowfullscreen loading="lazy"></iframe>
</div>
<style>
.g3d{position:relative;width:100%;height:clamp(420px,var(--h),900px);margin:1.5em 0;border-radius:12px;overflow:hidden;background:#e8e8e6}
.g3d iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
@media(max-width:700px){.g3d{height:78vh;height:78svh;border-radius:0}}
</style>` : `<!-- Galerie 3D (Joomla 5 / 6) : collez ce code dans un module « Personnalisé » ou un article, avec l'éditeur « CodeMirror » ou « Aucun » -->
<div style="position:relative;width:100%;height:${hauteur}vh;min-height:420px;max-height:900px;margin:1.2rem 0;overflow:hidden;background:#e8e8e6;border-radius:12px">
<iframe src="${adresse}" title="${enAttribut(titre)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allow="fullscreen; autoplay" allowfullscreen loading="lazy"></iframe>
</div>`;

/** Fichier LISEZMOI.txt du dossier publié */
export const modeEmploi = (dossier: string, adresse: string): string => `GALERIE 3D – DOSSIER À PUBLIER
===============================

Contenu :
- index.html : la galerie (mode visiteur, sans outils d’édition)
- expo.json  : votre exposition (œuvres, salle, textes…)
- img/       : les images et les sons (MP3) de l’exposition (à envoyer avec le reste)
- moteur/    : le moteur 3D (à envoyer avec le reste) : Babylon.js 9.40.0, licence Apache 2.0 ; reflets : Babylon.js Assets, licence CC BY 4.0
- integration-wordpress.html : le code à coller dans WordPress
- integration-joomla.html : le code à coller dans Joomla 5 ou 6

Étapes :
1. Envoyez le dossier « ${dossier} » à la racine de votre site (FTP ou gestionnaire de fichiers de l’hébergeur).
   La galerie sera visible à : ${adresse}
2. Dans WordPress : Pages > Ajouter > bloc « HTML personnalisé » > collez le contenu de integration-wordpress.html > Publier.
   Dans Joomla 5/6 : Système > Configuration globale > Filtres de texte : « Aucun filtrage » pour votre groupe ; choisissez l’éditeur CodeMirror (ou Aucun) dans votre profil ; créez un module « Personnalisé » (ou un article) et collez integration-joomla.html.
3. Testez sur ordinateur, tablette et téléphone (l’affichage s’adapte automatiquement à l’appareil).

Mettre à jour l’exposition : rouvrez votre projet (.json) dans la galerie, modifiez-le, refaites « Publier sur un site » puis remplacez le dossier sur votre site.

Important : le site doit être en https. WordPress.com gratuit n’accepte pas ce type de contenu (voir l’aide dans la fenêtre « Publier »).
`;
