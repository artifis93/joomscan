/* Fiche d'une œuvre, pour le visiteur */
import { Fragment, type ReactNode } from 'react';
import { Casque, Croix, html, type HtmlSur } from '../react/commun.tsx';

export interface FicheOeuvre {
  readonly image: string;
  readonly artiste: string;
  readonly titre: string;
  readonly annee: string;
  /** technique, dimensions et lieu, une ligne par morceau ; dimensions : la partie en gras */
  readonly lignes: readonly { readonly avant: string; readonly dimensions: string; readonly apres: string }[];
  /** paragraphes de la présentation, mis en forme */
  readonly texte: readonly HtmlSur[];
  /** nom vide : le prix est écrit seul, en gras (« Collection particulière ») */
  readonly prix: { readonly nom: string; readonly valeur: string } | null;
  readonly lien: { readonly adresse: string; readonly nom: string } | null;
  readonly courriel: { readonly adresse: string; readonly nom: string } | null;
  /** commentaire audio de l'œuvre ; null : aucun */
  readonly son: { readonly nom: string; readonly joue: boolean } | null;
  readonly fermer: string;
  readonly onSon: () => void;
  readonly onFermer: () => void;
}
export const PanneauFicheOeuvre = (p: FicheOeuvre): ReactNode => (
  <div>
    <img id="ci" src={p.image} alt="" />
    <section>
      <h3 id="ca" hidden={!p.artiste}>{p.artiste}</h3>
      <h2 id="ct"><b>{p.titre}{p.titre && p.annee && ','}</b>{p.annee && ` ${p.annee}`}</h2>
      <p id="cm">
        <span className="cl">{p.lignes.map((l, i) => <Fragment key={i}>{i > 0 && <br />}– {l.avant}{l.dimensions && <b>{l.dimensions}</b>}{l.apres}</Fragment>)}</span>
        {p.texte.map((t, i) => <span key={i} className="cl cj" {...html(t)} />)}
        {p.prix && <span className="cl">{p.prix.nom ? <><b>{p.prix.nom}</b> {p.prix.valeur}</> : <b>{p.prix.valeur}</b>}</span>}
      </p>
      <div className="ccb">
        <button type="button" id="ca_son" className={p.son?.joue ? 'joue' : ''} aria-label={p.son?.nom} hidden={!p.son} onClick={p.onSon}><Casque /><span>{p.son?.nom}</span></button>
        <a id="cu" target="_blank" rel="noopener noreferrer" hidden={!p.lien} href={p.lien?.adresse}>{p.lien?.nom}</a>
        <a id="cq" target="_blank" rel="noopener" hidden={!p.courriel} href={p.courriel?.adresse}>{p.courriel?.nom}</a>
      </div>
    </section>
    <Croix id="cx" nom={p.fermer} onFermer={p.onFermer} />
  </div>
);
