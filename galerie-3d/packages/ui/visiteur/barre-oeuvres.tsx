/* Boutons du bord droit : œuvre précédente et suivante, commentaire audio, lien de l'œuvre regardée */
import type { ReactNode } from 'react';
import { Casque } from '../react/commun.tsx';

export interface BarreOeuvres {
  readonly mots: { readonly precedente: string; readonly suivante: string; readonly lien: string };
  /** null : l'œuvre regardée n'a pas de commentaire audio */
  readonly son: { readonly nom: string; readonly joue: boolean } | null;
  readonly lien: boolean;
  readonly onPas: (sens: -1 | 1) => void;
  readonly onSon: () => void;
  readonly onLien: () => void;
}
const Fleche = ({ d }: { readonly d: string }): ReactNode => <svg width="24" height="24" viewBox="0 0 24 24"><path d={d} /></svg>;
export const BoutonsOeuvres = (p: BarreOeuvres): ReactNode => (
  <>
    <button className="rb" id="wp" aria-label={p.mots.precedente} onClick={() => { p.onPas(-1); }}><Fleche d="M6 5h2v14H6zM20 5v14L9 12z" /></button>
    <button className="rb" id="wn" aria-label={p.mots.suivante} onClick={() => { p.onPas(1); }}><Fleche d="M16 5h2v14h-2zM4 5v14l11-7z" /></button>
    <div className="lk" id="wa" hidden={!p.son}><span id="was">{p.son?.nom}</span><button className={p.son?.joue ? 'rb joue' : 'rb'} id="wab" aria-label={p.son?.nom} onClick={p.onSon}><Casque /></button></div>
    <div className="lk" id="wl" hidden={!p.lien}><button className="rb" id="wlb" aria-label={p.mots.lien} onClick={p.onLien}><svg width="26" height="26" viewBox="0 0 24 24"><path d="M3.9 12a3.1 3.1 0 0 1 3.1-3.1h4V7H7a5 5 0 0 0 0 10h4v-1.9H7A3.1 3.1 0 0 1 3.9 12zM8 13h8v-2H8zm9-6h-4v1.9h4a3.1 3.1 0 0 1 0 6.2h-4V17h4a5 5 0 0 0 0-10z" /></svg></button></div>
  </>
);
