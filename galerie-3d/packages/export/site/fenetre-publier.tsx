/* Fenêtre « Publier votre galerie sur votre site » : adresse et dossier, dossier à télécharger, code à coller. Ne lit rien d'elle-même : la galerie lui donne
   ce qu'elle montre, et elle annonce ce que l'auteur demande. */
import { useRef, useState, type ReactNode } from 'react';
import { adresseDossier, codeACopier, type Site } from './integration.ts';

export interface ReglagesPublier { readonly site: string; readonly dir: string; readonly h: number; readonly cms: Site }
/** Avancement de la préparation : texte du bouton (null : libre) et note sous le bouton */
export interface Avancement { readonly etape: (texte: string | null) => void; readonly note: (texte: string) => void }
export interface DemandeDossier extends ReglagesPublier { /** côté maximal des images, en pixels ; null : images laissées telles quelles */ readonly images: number | null }

const ETAPES: Readonly<Record<Site, ReactNode>> = {
  wp: <><b>Collez le code dans une page WordPress</b><p>Pages › Ajouter › bouton « + » › bloc <b>HTML personnalisé</b> › collez le code ci-dessous › Publier.</p></>,
  jo: <><b>Collez le code dans Joomla 5 ou 6</b><p><b>a.</b> Autorisez les iframes : <em>Système › Configuration globale › Filtres de texte</em> › pour votre groupe (Super utilisateurs) choisissez « Aucun filtrage ».<br /><b>b.</b> Le plus simple : <em>Utilisateurs › Gérer › votre compte › Paramètres de base › Éditeur</em> = « Éditeur - CodeMirror » (ou « Aucun »). TinyMCE retire souvent l’iframe ; si vous le gardez, ouvrez <em>Système › Greffons › Éditeur - TinyMCE</em> et retirez <code>iframe</code> de « Éléments interdits » (option absente de certaines versions récentes).<br /><b>c.</b> <em>Contenu › Modules du site › Nouveau › Personnalisé</em> (ou <em>Contenu › Articles › Nouveau</em>) › collez le code ci-dessous › choisissez la position › Enregistrer et fermer.</p></>,
};
const AIDES: Readonly<Record<Site, ReactNode>> = {
  wp: <>• <b>WordPress.com (offre gratuite)</b> n’accepte ni dépôt de dossier ni iframe : utilisez WordPress.org chez un hébergeur, ou déposez le dossier sur un hébergement statique gratuit (Netlify, GitHub Pages, Cloudflare Pages) et gardez le même code en changeant l’adresse.<br />• Seuls les comptes <b>Administrateur</b> peuvent coller un iframe dans WordPress.<br />• Le site doit être en <b>https</b>, comme la galerie.<br />• Pour modifier l’exposition plus tard : rouvrez votre projet (.json), modifiez, puis refaites « Publier » et remplacez le dossier.<br />• La galerie publiée n’a besoin d’aucun autre site : le moteur 3D est dans le dossier (<code>moteur/</code>).</>,
  jo: <>• Placez le dossier à la racine de Joomla, à côté de <code>administrator</code> et <code>components</code>, avec un nom qui n’existe pas déjà (évitez <code>images</code>, <code>media</code>, <code>templates</code>…).<br />• Ce code n’utilise ni balise <code>&lt;style&gt;</code> ni script : il passe mieux les filtres de Joomla. Il est identique pour Joomla 5 et 6 ; les intitulés de menus peuvent varier légèrement.<br />• Si l’iframe disparaît à l’enregistrement, une extension gratuite de type « Custom Code » est une solution de repli.<br />• Si votre template limite la largeur du contenu, choisissez une position de module pleine largeur ou réduisez la hauteur avec le curseur.<br />• Si vous avez activé une politique de sécurité (CSP) dans le greffon « System - HTTP Headers », autorisez votre propre domaine pour les cadres.<br />• Le site doit être en <b>https</b>. Pour modifier l’exposition : refaites « Publier » et remplacez le dossier.</>,
};
const SITES = [['wp', 'WordPress'], ['jo', 'Joomla 5 / 6']] as const, APPAREILS = [['', 'Automatique'], ['ordi', 'Ordinateur'], ['tablette', 'Tablette'], ['tel', 'Smartphone']] as const;
const LIBELLE = { fontSize: 13, color: '#4a5060', marginBottom: 6 } as const, NOTE = { fontSize: '12.5px' } as const;

interface Props {
  /** poids du projet, en Mo ; vidéos accrochées, qui ne sont pas dans le projet */
  readonly mo: number;
  readonly videos: number;
  readonly titre: string;
  readonly depart: ReglagesPublier;
  readonly appareil: string;
  readonly onRegler: (r: ReglagesPublier) => void;
  readonly onAppareil: (cle: string) => void;
  readonly onTelecharger: (demande: DemandeDossier, suivi: Avancement) => Promise<void>;
  readonly onFermer: () => void;
}
export const FenetrePublier = ({ mo, videos, titre, depart, appareil, onRegler, onAppareil, onTelecharger, onFermer }: Props): ReactNode => {
  const [r, setR] = useState(depart), [dv, setDv] = useState(appareil), [optimiser, setOptimiser] = useState(true), [cote, setCote] = useState(2048);
  const [etape, setEtape] = useState<string | null>(null), [note, setNote] = useState(''), [copie, setCopie] = useState(false), code = useRef<HTMLTextAreaElement>(null);
  const regler = (v: Partial<ReglagesPublier>): void => {
    const suite = { ...r, ...v };
    setR(suite);
    onRegler(suite);
  };
  const adresse = adresseDossier(r.site, r.dir), texte = codeACopier(r.cms, `${adresse}index.html`, r.h, titre), s = videos > 1 ? 's' : '';
  const copier = async (): Promise<void> => {
    try { await navigator.clipboard.writeText(texte); } catch {
      code.current?.select(); /* presse-papiers refusé (page dans un cadre) : ancienne méthode */
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- seule méthode quand le presse-papiers est refusé
      document.execCommand('copy');
    }
    setCopie(true);
    setTimeout(() => { setCopie(false); }, 2500);
  };
  return (
    <div className="bx" role="dialog" aria-modal="true" aria-label="Publier sur un site"><h2>Publier votre galerie sur votre site</h2>
      <p>Solution la plus fiable : la galerie est placée dans un dossier de votre site, puis affichée dans une page grâce à un petit cadre (iframe) qui s’adapte à l’écran, ordinateur comme téléphone. Rien à installer dans WordPress.</p>
      <div><div style={LIBELLE}>Votre site fonctionne avec :</div><div className="seg" id="pb_cms" role="group" aria-label="Votre site fonctionne avec">
        {SITES.map(([c, nom]) => <button key={c} type="button" data-c={c} className={r.cms === c ? 'on' : ''} aria-pressed={r.cms === c} onClick={() => { regler({ cms: c }); }}>{nom}</button>)}</div></div>
      <div className="fl"><label>Adresse de votre site<input type="text" id="pb_site" placeholder="https://www.monsite.fr" autoCapitalize="off" spellCheck={false} value={r.site} onChange={(e) => { regler({ site: e.target.value }); }} /></label>
        <label>Nom du dossier<input type="text" id="pb_dir" placeholder="expo3d" autoCapitalize="off" spellCheck={false} value={r.dir} onChange={(e) => { regler({ dir: e.target.value }); }} /></label></div>
      <label><span>Hauteur de la galerie sur ordinateur : <b id="pb_hv">{r.h}</b> % de l’écran</span><input type="range" id="pb_h" min="55" max="95" step="5" value={r.h} onChange={(e) => { regler({ h: Number(e.target.value) }); }} /></label>
      <div className="fl"><label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" id="pb_opt" checked={optimiser} style={{ width: 'auto' }} onChange={(e) => { setOptimiser(e.target.checked); }} /><span><b>Optimiser les images</b> (recommandé) : chargement bien plus rapide, qualité quasi identique. Vos originaux ne sont pas modifiés.</span></label>
        <label>Taille maximale des images<select id="pb_px" value={cote} onChange={(e) => { setCote(Number(e.target.value)); }}><option value="1600">1600 px (très léger)</option><option value="2048">2048 px (recommandé)</option><option value="2560">2560 px (haute qualité)</option></select></label></div>
      <div><div style={LIBELLE}>Tester l’affichage par appareil dans l’éditeur (ordinateur, tablette, smartphone) : la galerie publiée choisit automatiquement.</div><div className="seg" id="pb_dv">
        {APPAREILS.map(([d, nom]) => <button key={d} type="button" data-d={d} className={dv === d ? 'on' : ''} aria-pressed={dv === d} onClick={() => { setDv(d); onAppareil(d); }}>{nom}</button>)}</div></div>
      <div className="rw3"><button type="button" className="pri" id="pb_zip" disabled={etape !== null} onClick={() => { void onTelecharger({ ...r, images: optimiser ? cote : null }, { etape: setEtape, note: setNote }); }}>{etape ?? '1. Télécharger le dossier à publier (.zip)'}</button></div>
      <p style={NOTE}>À la création du dossier, vos textes sont traduits en anglais, sauf les titres des œuvres (depuis l’artefact Claude ou Chrome sur ordinateur).</p><p id="pb_info" style={NOTE}>{note}</p>
      {videos > 0 && <div className="wn"><b>{`${videos} vidéo${s} non incluse${s}.`}</b> Les vidéos chargées ne sont pas enregistrées dans le projet : elles n’apparaîtront pas sur le site.</div>}
      {mo > 40 && <div className="wn"><b>{`Exposition lourde (${mo.toFixed(0)} Mo).`}</b> Le chargement sera long sur téléphone : réduisez le nombre ou la taille des images si possible.</div>}
      <div className="st"><i>1</i><div><b>Téléchargez le ZIP puis décompressez-le</b><p>Vous obtenez un dossier avec la galerie (<code>index.html</code>), votre exposition (<code>expo.json</code>, <span id="pb_mb">{`${mo.toFixed(1)} Mo`}</span>), le code à coller et un mode d’emploi.</p></div></div>
      <div className="st"><i>2</i><div><b>Envoyez ce dossier sur votre site</b><p>Avec un logiciel FTP (FileZilla…) ou le « Gestionnaire de fichiers » de votre hébergeur, déposez le dossier à la racine du site (souvent <code>public_html</code> ou <code>www</code>). Il sera visible à l’adresse <b id="pb_url">{adresse}</b><br /><b>Important :</b> ce nom de dossier doit être différent de l’adresse de vos pages (par exemple, si une page s’appelle « galerie3d », gardez « expo3d » pour le dossier), sinon votre site peut afficher la page à la place de la galerie.</p></div></div>
      <div className="st" id="pb_s3"><i>3</i><div>{ETAPES[r.cms]}</div></div>
      <label>Code à coller (mis à jour automatiquement)<textarea id="pb_code" ref={code} readOnly value={texte} /></label>
      <div className="rw3"><button type="button" className="pri" id="pb_cp" onClick={() => { void copier(); }}>{copie ? 'Code copié ✓' : '2. Copier le code'}</button><button type="button" id="pb_x" onClick={onFermer}>Fermer</button></div>
      <div className="st"><i>4</i><div><b>Vérifiez sur téléphone</b><p>Ouvrez la page sur votre mobile : la galerie occupe la largeur de l’écran ; le menu ☰ l’ouvre en plein écran.</p></div></div>
      <details><summary>Bon à savoir</summary><p id="pb_know">{AIDES[r.cms]}</p></details></div>
  );
};
