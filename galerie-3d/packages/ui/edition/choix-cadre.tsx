/* Onglet « Affichage 3D » d'un tableau : choix du cadre parmi les modèles, puis ses réglages */
import type { ReactNode } from 'react';
import { ChampDeFiche, type Champ } from '../react/champs.tsx';

export interface VignetteCadre { readonly cle: string; readonly nom: string; readonly image: string }
export interface ReglagesCadre {
  readonly choisi: string;
  readonly familles: readonly { readonly nom: string; readonly modeles: readonly VignetteCadre[] }[];
  /** réglages du cadre choisi ; aucun pour un cadre simple */
  readonly champs: readonly Champ[];
  readonly onChoisir: (cle: string) => void;
}
export const ChoixCadre = (p: ReglagesCadre): ReactNode => (
  <>
    <b>Modèle de cadre</b>
    <button type="button" className={p.choisi ? 'cdr' : 'cdr on'} data-cadre="" aria-pressed={!p.choisi} onClick={() => { p.onChoisir(''); }}>Cadre simple</button>
    {p.familles.map((f) => (
      <div key={f.nom} role="group" aria-label={f.nom}>
        <small>{f.nom}</small>
        <div className="cdg">{f.modeles.map((m) => (
          <button key={m.cle} type="button" className={m.cle === p.choisi ? 'cdr on' : 'cdr'} data-cadre={m.cle} aria-pressed={m.cle === p.choisi} onClick={() => { p.onChoisir(m.cle); }}>
            <img src={m.image} alt="" /><span>{m.nom}</span>
          </button>
        ))}</div>
      </div>
    ))}
    {p.champs.map((c) => <ChampDeFiche key={c.id} c={c} />)}
  </>
);
