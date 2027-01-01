/* Liste des œuvres accrochées, pour le visiteur : un clic l'emmène devant */
import type { ReactNode } from 'react';
import { Croix } from '../react/commun.tsx';

export interface LigneOeuvre { readonly cle: string; readonly image: string; readonly titre: string; readonly h: string; readonly l: string; readonly audio: boolean }
export interface ListeOeuvres {
  readonly titre: string;
  readonly fermer: string;
  readonly oeuvres: readonly LigneOeuvre[];
  readonly onChoisir: (rang: number) => void;
  readonly onFermer: () => void;
}
export const FenetreListeOeuvres = (p: ListeOeuvres): ReactNode => (
  <>
    <Croix id="vlx" nom={p.fermer} onFermer={p.onFermer} />
    <h3>{p.titre}</h3>
    <div id="vll">
      {p.oeuvres.map((o, i) => (
        <div key={o.cle} className="ci" onClick={() => { p.onChoisir(i); }}>
          <img src={o.image} alt="" />
          <div><b>{`${i + 1}. ${o.titre}`}</b><br /><small>{`${o.h} x ${o.l} cm${o.audio ? ' · 🎧' : ''}`}</small></div>
          <span className="go">⌖</span>
        </div>
      ))}
    </div>
  </>
);
