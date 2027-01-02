/* ===== Exporter en vidéo, 4/4 : la fenêtre =====
   Elle montre ce qu'on lui donne et annonce ce que l'auteur demande. L'aperçu (#vd_c), la position (#vd_t) et l'heure (#vd_h) sont écrits par la galerie
   à chaque image : React ne fait que leur donner une place. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CHOIX_VIDEO, nombreBorne, type Carton } from './cartons.ts';
import { BoutonFichier, Case, Champ, Choix, ChoixPolice, Curseur, Explication, Ligne, Nombre, ReglagesTexte, Texte, TexteLong } from './champs-video.tsx';
import { DESTINATIONS, IPS, poidsVideo } from './encodage.ts';
import { dureeDite, type Montage } from './montage.ts';
import { cartonNeuf, STYLE_CARTON, STYLE_LEGENDE, type ReglagesVideo } from './reglages.ts';

export interface OeuvreFilmee { readonly id: string; readonly titre: string; readonly image: string; readonly audio: boolean; /** secondes propres à ce tableau */ readonly secondes: number | null }
export interface Creation { readonly enCours: boolean; /** de 0 à 1 */ readonly part: number; readonly texte: string; readonly prete: boolean }
interface Props {
  readonly onglet: string;
  readonly r: ReglagesVideo;
  readonly montage: Montage;
  readonly oeuvres: readonly OeuvreFilmee[];
  readonly description: string;
  readonly musique: { readonly nom: string; readonly duree: number } | null;
  readonly lecture: boolean;
  readonly creation: Creation;
  readonly onFermer: () => void;
  readonly onOnglet: (cle: string) => void;
  /** lance ou arrête l'aperçu */ readonly onLecture: () => void;
  /** montre la vidéo à cet instant, en secondes */ readonly onInstant: (t: number) => void;
  /** écrit ces valeurs dans les réglages, la légende ou un carton ; undefined retire la valeur */
  readonly onRegler: (cible: object, valeurs: object) => void;
  readonly onSecondes: (id: string, secondes: number | null) => void;
  /** montre un tableau dans l'aperçu ; suivant : passe au tableau d'après */ readonly onVoirTableau: (suivant: boolean) => void;
  readonly onPolice: (f: File) => void;
  readonly onLogo: (c: Carton, f: File) => void;
  readonly onMusique: (f: File | null) => void;
  /** ce que l'appareil sait fabriquer, en une phrase */ readonly chercherCodec: () => Promise<string>;
  readonly onCreer: () => void;
  readonly onArreter: () => void;
  readonly onEnregistrer: () => void;
  readonly onCopier: (texte: HTMLTextAreaElement) => void;
}
type Page = (p: Props) => ReactNode;

const Logo = ({ c, p }: { readonly c: Carton; readonly p: Props }): ReactNode => <>
  <Ligne>{c.logo && <img className="vlogo" src={c.logo} alt="Logo" />}<BoutonFichier nom={c.logo ? 'Changer le logo…' : 'Ajouter un logo (SVG, AI, PNG)…'} classe="vajlogo" formats=".svg,.png,.ai,.pdf,.jpg,.jpeg,.webp,image/*" onFichier={(f) => { p.onLogo(c, f); }} />
    {c.logo && <button type="button" onClick={() => { p.onRegler(c, { logo: undefined }); }}>Retirer le logo</button>}</Ligne>
  {c.logo && <Ligne><Champ nom="Place du logo"><Choix liste={CHOIX_VIDEO.logos} valeur={c.logoPlace ?? 'dessus'} onValide={(logoPlace) => { p.onRegler(c, { logoPlace }); }} /></Champ>
    <Champ nom="Largeur du logo (%)"><Nombre valeur={c.logoTaille ?? 25} min={5} max={90} onValide={(v) => { p.onRegler(c, { logoTaille: nombreBorne(v, 5, 90, 25) }); }} /></Champ></Ligne>}
</>;
const Cartons = ({ p, cle }: { readonly p: Props; readonly cle: 'gen' | 'fin' }): ReactNode => {
  const L = p.r[cle], ecrire = (cartons: readonly Carton[]): void => { p.onRegler(p.r, { [cle]: cartons }); };
  /** le carton i change de place avec son voisin */
  const bouger = (i: number, n: 1 | -1): void => { ecrire(L.map((c, j) => (j === i ? L[i + n] : j === i + n ? L[i] : c) ?? c)); };
  return <>{L.map((c, i) => {
    const garder = (v: Carton): void => { p.onRegler(c, v); };
    return <fieldset key={i}><legend>{`Carton ${i + 1}`}</legend>
      <Champ nom="Titre"><Texte valeur={c.titre ?? ''} onValide={(titre) => { garder({ titre }); }} /></Champ><Champ nom="Texte dessous"><TexteLong valeur={c.sous ?? ''} onValide={(sous) => { garder({ sous }); }} /></Champ>
      <Ligne><Champ nom="Durée (s)"><Nombre valeur={c.duree ?? ''} min={1} max={60} pas={0.5} onValide={(v) => { garder({ duree: Math.max(1, Math.min(60, Number(v) || 4)) }); }} /></Champ>
        <Champ nom="Fond"><Choix liste={CHOIX_VIDEO.fonds} valeur={c.fond || 'noir'} onValide={(fond) => { garder({ fond }); }} /></Champ>
        {c.fond === 'oeuvre' && <Champ nom="Tableau"><Choix liste={Object.fromEntries(p.oeuvres.map((o, n) => [o.id, `${n + 1}. ${o.titre}`]))} valeur={c.image || (p.oeuvres[0]?.id ?? '')} onValide={(image) => { garder({ image }); }} /></Champ>}</Ligne>
      <Ligne><Champ nom="Effet"><Choix liste={CHOIX_VIDEO.effets} valeur={c.effet || 'fondu'} onValide={(effet) => { garder({ effet }); }} /></Champ><Champ nom="Place"><Choix liste={CHOIX_VIDEO.places} valeur={c.place || 'centre'} onValide={(place) => { garder({ place }); }} /></Champ></Ligne>
      <ReglagesTexte style={c} defaut={STYLE_CARTON} importees={p.r.polices} onRegler={garder} /><Logo c={c} p={p} />
      <Ligne><button type="button" disabled={i === 0} onClick={() => { bouger(i, -1); }}>↑ Monter</button><button type="button" disabled={i === L.length - 1} onClick={() => { bouger(i, 1); }}>↓ Descendre</button><button type="button" onClick={() => { ecrire(L.filter((x) => x !== c)); }}>Retirer</button></Ligne>
    </fieldset>;
  })}<button type="button" className="vplus" onClick={() => { ecrire([...L, cartonNeuf()]); }}>+ Ajouter un carton</button></>;
};

/** demande une fois ce que l'appareil sait fabriquer */
const PhraseCodec = ({ chercher }: { readonly chercher: () => Promise<string> }): ReactNode => {
  const [phrase, setPhrase] = useState(''), demande = useRef(chercher);
  useEffect(() => {
    let ici = true;
    void demande.current().then((t) => { if (ici) setPhrase(t); });
    return () => { ici = false; };
  }, []);
  return <Explication id="vd_codec">{phrase || 'Recherche des formats de cet appareil…'}</Explication>;
};
const PageFormat: Page = (p) => {
  const { dest, codec } = p.r;
  return <><Champ nom="Où sera publiée la vidéo ?"><Choix liste={Object.fromEntries(Object.entries(DESTINATIONS).map(([k, d]) => [k, d.nom]))} valeur={dest} onValide={(v) => { p.onRegler(p.r, { dest: v }); }} /></Champ><Explication>{DESTINATIONS[dest]?.pourquoi}</Explication>
    <Champ nom="Encodage"><Choix liste={{ auto: 'Automatique (conseillé)', h265: 'H.265', h264: 'H.264' }} valeur={codec} onValide={(v) => { p.onRegler(p.r, { codec: v }); }} /></Champ><PhraseCodec key={`${dest} ${codec}`} chercher={p.chercherCodec} /></>;
};
const PageVisite: Page = (p) => {
  const { r } = p;
  return <><Explication>La caméra part du centre de la salle, va devant le premier tableau, puis passe d’un tableau à l’autre dans l’ordre de la visite guidée, en contournant les cloisons.</Explication>
    <Ligne><Champ nom="Temps devant chaque tableau (s)"><Nombre valeur={r.duree} min={1} max={600} pas={0.5} onValide={(v) => { p.onRegler(r, { duree: Math.max(1, Math.min(600, Number(v) || 6)) }); }} /></Champ>
      <Champ nom="Vitesse des déplacements"><Choix liste={{ lente: 'Lente', normale: 'Normale', rapide: 'Rapide' }} valeur={r.vitesse} onValide={(vitesse) => { p.onRegler(r, { vitesse }); }} /></Champ></Ligne>
    <table><tbody><tr><th>Filmé</th><th>Tableau</th><th>Secondes</th></tr>{p.oeuvres.map((o) => {
      const nom = `${o.titre}${o.audio ? ' 🎧' : ''}`;
      return <tr key={o.id}><td><Case valeur={!r.exclus.includes(o.id)} dit={`Filmer « ${nom} »`} onValide={(oui) => { p.onRegler(r, { exclus: [...r.exclus.filter((x) => x !== o.id), ...(oui ? [] : [o.id])] }); }} /></td>
        <td><img src={o.image} alt="" /> {nom}</td><td><Nombre valeur={o.secondes ?? ''} min={1} max={600} pas={0.5} invite={r.duree} dit={`Secondes devant « ${nom} »`} onValide={(v) => { p.onSecondes(o.id, Number(v) > 0 ? Math.min(600, Number(v)) : null); }} /></td></tr>;
    })}</tbody></table><Explication>Case « Secondes » vide : le temps général ci-dessus.</Explication></>;
};
const PageTextes: Page = (p) => {
  const { r } = p;
  return <><Explication>La police de toute la vidéo. Chaque carton peut en choisir une autre.</Explication><Champ nom="Police de la vidéo"><ChoixPolice valeur={r.police} importees={r.polices} onValide={(police) => { p.onRegler(r, { police }); }} /></Champ>
    <Ligne><BoutonFichier nom="Importer une police…" formats=".woff2,.woff,.ttf,.otf" onFichier={p.onPolice} /></Ligne>
    <Explication>Satoshi : sa licence ne permet pas de la livrer avec la galerie. Téléchargez-la sur fontshare.com, puis importez le fichier .otf ou .woff2.</Explication>
    <h4>Titre et artiste sous les tableaux</h4><Case valeur={r.legendes} onValide={(legendes) => { p.onRegler(r, { legendes }); }}>Les écrire pendant l’arrêt devant un tableau</Case>
    <Champ nom="Place"><Choix liste={CHOIX_VIDEO.placesLegende} valeur={r.leg.place ?? 'bas-gauche'} onValide={(place) => { p.onRegler(r.leg, { place }); p.onVoirTableau(false); }} /></Champ>
    <ReglagesTexte style={r.leg} defaut={STYLE_LEGENDE} importees={r.polices} onRegler={(v) => { p.onRegler(r.leg, v); }} />
    <button type="button" id="vd_voir" onClick={() => { p.onVoirTableau(true); }}>Voir sur un tableau (le suivant à chaque clic)</button></>;
};
const PageSon: Page = (p) => {
  const { r, musique: m } = p;
  return <><Explication>Une musique pour toute la vidéo (elle recommence si elle est plus courte, et baisse pendant les commentaires). Vérifiez que vous avez le droit de la publier : YouTube coupe ou bloque les musiques protégées.</Explication>
    <Ligne><BoutonFichier nom={m ? 'Changer la musique…' : 'Ajouter une musique…'} formats="audio/*" onFichier={p.onMusique} />{m && <button type="button" onClick={() => { p.onMusique(null); }}>Retirer</button>}</Ligne>
    <p>{m ? `${m.nom} — ${dureeDite(m.duree)}` : 'Aucune musique.'}</p><Champ nom="Volume de la musique"><Curseur valeur={Math.round(r.volume * 100)} onValide={(v) => { p.onRegler(r, { volume: v / 100 }); }} /></Champ>
    <Case valeur={r.sons} onValide={(sons) => { p.onRegler(r, { sons }); }}>Faire entendre les commentaires audio des tableaux (🎧) ; l’arrêt dure au moins le temps du commentaire</Case></>;
};
const PageCreer: Page = (p) => {
  const d = DESTINATIONS[p.r.dest], { enCours, part, texte, prete } = p.creation;
  return <><Explication>{`Durée ${dureeDite(p.montage.duree)}, ${d?.w ?? 0} × ${d?.h ?? 0} points, ${IPS} images par seconde, qualité 3D maximale (images calculées plus fines puis réduites, photos en pleine définition, ombres renforcées). Le calcul se fait sur cet appareil, image par image : gardez cet onglet ouvert et visible jusqu’à la fin.`}</Explication>
    <Ligne><button type="button" className="pri" id="vd_go" disabled={enCours} onClick={p.onCreer}>Créer la vidéo</button><button type="button" hidden={!enCours} onClick={p.onArreter}>Arrêter</button><button type="button" className="pri" id="vd_sv" hidden={!prete} onClick={p.onEnregistrer}>Enregistrer la vidéo (.mp4)</button></Ligne>
    <progress max={1} value={part} hidden={!enCours} /><p id="vd_etat" role="status">{texte}</p></>;
};
const GUIDES: readonly (readonly [titre: string, ...etapes: string[]])[] = [
  ['YouTube', 'Ouvrez youtube.com, connectez-vous, puis « Créer » (+) › « Mettre en ligne une vidéo ».', 'Choisissez le fichier .mp4 enregistré.', 'Titre ; dans « Description », collez le texte ci-dessus.', 'Indiquez si la vidéo est destinée aux enfants, puis la visibilité : « Non répertoriée » pour la montrer à qui vous voulez avant de la rendre publique.'],
  ['Vimeo', 'vimeo.com › « Upload » (mettre en ligne), choisissez le fichier, collez la description.'],
  ['Facebook', 'Nouvelle publication › « Photo/vidéo » › le fichier .mp4 ; collez la description.'],
  ['Instagram et TikTok', 'Choisissez d’abord « vertical 9:16 » dans l’onglet Format.', 'Envoyez le fichier sur le téléphone, puis « Nouveau » › « Reel » (Instagram) ou « + » › « Importer » (TikTok). La durée acceptée est limitée : vérifiez-la dans l’application.'],
];
const PageAide: Page = (p) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  return <><Explication>Description prête à coller (titre, lien, chapitres) :</Explication><textarea ref={ref} id="vd_desc" rows={9} defaultValue={p.description} /><button type="button" onClick={() => { if (ref.current) p.onCopier(ref.current); }}>Copier la description</button>
    {GUIDES.map(([titre, ...etapes]) => <div key={titre}><h4>{titre}</h4><ol>{etapes.map((e) => <li key={e}>{e}</li>)}</ol></div>)}</>;
};
const PAGES: readonly (readonly [cle: string, nom: string, page: Page])[] = [
  ['format', '1. Format', PageFormat],
  ['debut', '2. Début', (p) => <><Explication>Le générique d’ouverture : un ou plusieurs cartons, l’un après l’autre.</Explication><Cartons p={p} cle="gen" /></>],
  ['visite', '3. Visite', PageVisite],
  ['textes', '4. Textes', PageTextes],
  ['son', '5. Son', PageSon],
  ['fin', '6. Fin', (p) => <><Explication>Le générique de fin. Le lien est écrit sur le dernier carton. Dans une vidéo il ne se clique pas : l’onglet « Publier » prépare la description, où il est cliquable.</Explication>
    <Champ nom="Lien vers la galerie 3D"><Texte type="url" invite="https://…" valeur={p.r.lien} onValide={(v) => { p.onRegler(p.r, { lien: v.trim() }); }} /></Champ><Cartons p={p} cle="fin" /></>],
  ['creer', '7. Créer', PageCreer],
  ['aide', '8. Publier', PageAide],
];

/** Déroulé de la vidéo : une case par plan, large comme sa durée */
const Frise = ({ p }: { readonly p: Props }): ReactNode => <div id="vd_frise" aria-label="Déroulé de la vidéo">{p.montage.plans.map((q, i) => {
  const o = q.type === 'arret' ? p.oeuvres.find((x) => x.id === q.id) : undefined, carton = q.type === 'carton' ? q.carton.titre ?? '' : '', nom = q.type === 'arret' ? q.nom?.titre || 'Tableau' : q.type === 'carton' ? `Carton : ${carton}` : 'Déplacement';
  return <i key={i} className={`v_${q.type}`} style={{ flexGrow: q.d }} title={`${nom} — ${Math.round(q.d)} s`} onClick={() => { p.onInstant(q.t0 + q.d / 2); }}>{o ? <img src={o.image} alt={nom} /> : q.type === 'carton' ? carton || 'Carton' : null}</i>;
})}</div>;

export const FenetreVideo = (p: Props): ReactNode => {
  const { montage: m, r, onglet, lecture } = p, d = DESTINATIONS[r.dest], Ouverte = PAGES.find(([cle]) => cle === onglet)?.[2] ?? PageFormat;
  const avecSons = r.sons && m.plans.some((q) => q.type === 'arret' && p.oeuvres.some((o) => o.id === q.id && o.audio));
  return <div className="vbx" role="dialog" aria-modal="true" aria-label="Exporter en vidéo">
    <header><b>Exporter en vidéo</b><span id="vd_total">{`Durée prévue : ${avecSons ? 'au moins ' : ''}${dureeDite(m.duree)} · environ ${d ? poidsVideo(m.duree, d) : 0} Mo`}</span><button type="button" id="vd_x" aria-label="Fermer" onClick={p.onFermer}>✕</button></header>
    <div className="vcorps">
      <section className="vapercu"><canvas id="vd_c" /><div className="vlect"><button type="button" id="vd_play" onClick={p.onLecture}>{lecture ? '❚❚ Pause' : '▶ Aperçu'}</button><input type="range" id="vd_t" min={0} max={1000} defaultValue={0} aria-label="Position dans la vidéo" onInput={(e) => { p.onInstant((Number(e.currentTarget.value) / 1000) * m.duree); }} /><span id="vd_h" /></div><Frise p={p} /></section>
      <section className="vreg"><nav>{PAGES.map(([cle, nom]) => <button key={cle} type="button" data-o={cle} className={cle === onglet ? 'on' : ''} onClick={() => { p.onOnglet(cle); }}>{nom}</button>)}</nav><div id="vd_p" key={onglet}><Ouverte {...p} /></div></section>
    </div></div>;
};
