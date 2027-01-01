/* Listes de vignettes, en édition : le catalogue des œuvres, et les deux listes de l'onglet « Superposer » (la pile, les tableaux à y ajouter) */
import type { ReactNode } from 'react';

interface Vignette { readonly cle: string; readonly image: string; readonly titre: string; readonly choisie: boolean }
const Titre = ({ titre }: { readonly titre: string }): ReactNode => <b>{titre || 'Sans titre'}</b>;

export interface OeuvreCatalogue extends Vignette { /** « 80 x 60 x 2 » */ readonly taille: string; /** numéro dans la visite ; null : pas accrochée */ readonly ordre: string | null }
export interface Catalogue { readonly oeuvres: readonly OeuvreCatalogue[]; readonly onChoisir: (cle: string) => void; readonly onAccrocher: (cle: string) => void; readonly onSupprimer: (cle: string) => void }
/** un clic choisit l'œuvre, on la glisse sur une croix de la vue 3D pour l'accrocher */
export const ListeCatalogue = (p: Catalogue): ReactNode => p.oeuvres.map((o) => (
  <div key={o.cle} className={o.choisie ? 'ci on' : 'ci'} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', o.cle); }} onClick={() => { p.onChoisir(o.cle); }}>
    <img src={o.image} alt="" />
    <div><Titre titre={o.titre} /><br /><small>{o.taille} cm (h x l x p)</small><br /><small>{o.ordre === null ? 'Dans le catalogue' : `N° d’ordre ${o.ordre}`}</small></div>
    <span>
      {o.ordre === null && <button onClick={(e) => { e.stopPropagation(); p.onAccrocher(o.cle); }}>Accrocher</button>}
      <button className="del" title="Supprimer du catalogue" onClick={(e) => { e.stopPropagation(); p.onSupprimer(o.cle); }}>✕</button>
    </span>
  </div>
));

/** data-s : repère de l'action */
export interface ActionVignette { readonly signe: string; readonly nom: string; readonly titre?: string; readonly inactif?: boolean; readonly onClic: () => void }
export interface VignetteActions extends Vignette { readonly detail: string; readonly onChoisir?: () => void; readonly actions: readonly ActionVignette[] }
export const ListeVignettes = (p: { readonly oeuvres: readonly VignetteActions[]; /** dit quand la liste est vide */ readonly vide?: string }): ReactNode => (p.oeuvres.length
  ? p.oeuvres.map((o) => (
    <div key={o.cle} className={o.choisie ? 'ci on' : 'ci'} data-id={o.cle} onClick={o.onChoisir}>
      <img src={o.image} alt="" />
      <div><Titre titre={o.titre} /><br /><small>{o.detail}</small></div>
      <span>{o.actions.map((a) => <button key={a.signe} data-s={a.signe} title={a.titre} aria-label={a.titre} disabled={a.inactif} onClick={(e) => { e.stopPropagation(); a.onClic(); }}>{a.nom}</button>)}</span>
    </div>
  ))
  : p.vide && <small>{p.vide}</small>);
