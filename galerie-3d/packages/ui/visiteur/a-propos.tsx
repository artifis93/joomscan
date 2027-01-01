/* Fenêtre « À propos » de l'exposition */
import type { ReactNode } from 'react';
import { Croix, html, IconeListe, type HtmlSur } from '../react/commun.tsx';

export interface APropos {
  readonly titre: string;
  readonly artiste: string;
  readonly annee: string;
  /** présentation mise en forme ; vide : pas de présentation */
  readonly texte: HtmlSur;
  /** « 12 œuvres » */
  readonly compte: string;
  /** sans œuvre accrochée, pas de boutons */
  readonly visitable: boolean;
  readonly mots: { readonly fermer: string; readonly liste: string; readonly visite: string };
  readonly onFermer: () => void;
  readonly onListe: () => void;
  readonly onVisite: () => void;
}
export const FenetreAPropos = (p: APropos): ReactNode => (
  <div>
    <Croix id="ab2x" nom={p.mots.fermer} onFermer={p.onFermer} />
    <h2 id="ab2t">{p.titre}</h2>
    <div id="ab2p">
      {(p.artiste || p.annee) && <div className="who">{p.artiste && <b>{p.artiste}</b>}{p.artiste && p.annee && ' · '}{p.annee}</div>}
      {p.texte && <div className="txt" {...html(p.texte)} />}
      <div className="ft">
        <span className="n">{p.compte}</span>
        {p.visitable && <button type="button" data-g="list" onClick={p.onListe}><IconeListe fill="none" stroke="currentColor" strokeWidth="2" />{p.mots.liste}</button>}
        {p.visitable && <button type="button" className="pr" data-g="tour" onClick={p.onVisite}><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z" /></svg>{p.mots.visite}</button>}
      </div>
    </div>
  </div>
);
