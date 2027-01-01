/* Catalogue des œuvres, en édition : un clic choisit l'œuvre, on la glisse sur une croix de la vue 3D pour l'accrocher */
import type { ReactNode } from 'react';

export interface OeuvreCatalogue { readonly cle: string; readonly image: string; readonly titre: string; /** « 80 x 60 x 2 » */ readonly taille: string; /** numéro dans la visite ; null : pas accrochée */ readonly ordre: string | null; readonly choisie: boolean }
export interface Catalogue { readonly oeuvres: readonly OeuvreCatalogue[]; readonly onChoisir: (cle: string) => void; readonly onAccrocher: (cle: string) => void; readonly onSupprimer: (cle: string) => void }
export const ListeCatalogue = (p: Catalogue): ReactNode => p.oeuvres.map((o) => (
  <div key={o.cle} className={o.choisie ? 'ci on' : 'ci'} draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', o.cle); }} onClick={() => { p.onChoisir(o.cle); }}>
    <img src={o.image} alt="" />
    <div><b>{o.titre || 'Sans titre'}</b><br /><small>{o.taille} cm (h x l x p)</small><br /><small>{o.ordre === null ? 'Dans le catalogue' : `N° d’ordre ${o.ordre}`}</small></div>
    <span>
      {o.ordre === null && <button onClick={(e) => { e.stopPropagation(); p.onAccrocher(o.cle); }}>Accrocher</button>}
      <button className="del" title="Supprimer du catalogue" onClick={(e) => { e.stopPropagation(); p.onSupprimer(o.cle); }}>✕</button>
    </span>
  </div>
));
