/* Onglet « Affichage 3D » d'un tableau : choix du cadre parmi les modèles et ses réglages, puis épaisseur, passe-partout et valeurs 3D */
import { Fragment, type ReactNode } from 'react';
import { ChampDeFiche, type Champ } from '../react/champs.tsx';

export interface VignetteCadre { readonly cle: string; readonly nom: string; readonly image: string }
/** réglages communs à tous les cadres ; « raccourcis » : boutons d'épaisseur toute faite */
export interface GroupeAffichage { readonly titre: string; readonly raccourcis?: readonly { readonly nom: string; readonly valeur: number; readonly onClic: () => void }[]; readonly champs: readonly Champ[] }
export interface ReglagesCadre {
  /** tableau dont le contour est découpé : pas de modèle de cadre */
  readonly sansModele: boolean;
  readonly groupes: readonly GroupeAffichage[];
  readonly choisi: string;
  readonly familles: readonly { readonly nom: string; readonly modeles: readonly VignetteCadre[] }[];
  /** réglages du cadre choisi ; aucun pour un cadre simple */
  readonly champs: readonly Champ[];
  readonly onChoisir: (cle: string) => void;
}
const Modeles = (p: ReglagesCadre): ReactNode => (
  <div id="e_cd" hidden={p.sansModele}>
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
  </div>
);
export const AffichageTableau = (p: ReglagesCadre): ReactNode => (
  <>
    <Modeles {...p} />
    {p.groupes.map((g) => (
      <Fragment key={g.titre}>
        <b>{g.titre}</b>
        {g.raccourcis && <div className="chips">{g.raccourcis.map((r) => <button key={r.nom} type="button" data-f={r.valeur} onClick={r.onClic}>{r.nom}</button>)}</div>}
        {g.champs.map((c) => <ChampDeFiche key={c.id} c={c} />)}
      </Fragment>
    ))}
  </>
);
