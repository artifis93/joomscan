/* Fiche de réglages d'un objet posé dans la salle (cube, fauteuil, table, meuble) : un titre, des onglets, des champs */
import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ChampDeFiche, type Champ } from '../react/champs.tsx';
import { Icone, type Dessin } from '../react/icones.tsx';

export interface Onglet { readonly nom: string; readonly dessin: Dessin; readonly cache?: boolean; readonly champs: readonly Champ[] }
export interface FicheObjet { readonly titre: string; readonly idTitre?: string; readonly dessin: Dessin; readonly onglets: readonly Onglet[] }

/** onglet montré : le dernier choisi, ou le premier disponible si cet objet ne l'a pas */
export function ongletMontre(onglets: readonly Onglet[], choisi: number): number {
  const o = onglets[choisi];
  return o && !o.cache ? choisi : Math.max(0, onglets.findIndex((x) => !x.cache));
}

export const PanneauFicheObjet = (p: FicheObjet): ReactNode => {
  const [choisi, choisir] = useState(0), montre = ongletMontre(p.onglets, choisi);
  return (
    <>
      <b className="ph" id={p.idTitre}><Icone nom={p.dessin} />{p.titre}</b>
      <div className="ptabs">{p.onglets.map((o, i) => <button key={i} type="button" className={i === montre ? 'on' : undefined} hidden={o.cache} onClick={() => { /* affiché tout de suite : le reste de la page lit le volet montré */ flushSync(() => { choisir(i); }); }}><Icone nom={o.dessin} /><span>{o.nom}</span></button>)}</div>
      {p.onglets.map((o, i) => <div key={i} className="ppn" hidden={i !== montre}>{o.champs.map((c) => <ChampDeFiche key={c.id} c={c} />)}</div>)}
    </>
  );
};
