/* Onglet « Mobilier » : catalogue rangé par familles repliables, avec une recherche. Les familles ouvertes sont gardées d'une visite à l'autre. */
import { useState, type ReactNode } from 'react';
import { chercher } from '../../gallery/index.ts';

const html = (tracé: string): { dangerouslySetInnerHTML: { __html: string } } => ({ dangerouslySetInnerHTML: { __html: tracé } });
const Picto = ({ dessin }: { readonly dessin: string }): ReactNode => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...html(dessin)} />;

const PLUS = '<path d="M12 5v14M5 12h14"/>';
const CLE = 'g3dFam', DEPART: Readonly<Record<string, number>> = { assises: 1, canapes: 1 };
type Ouvertes = Readonly<Record<string, number>>;
function lire(): Ouvertes {
  try {
    const gardees = JSON.parse(localStorage.getItem(CLE) ?? '{}') as Ouvertes;
    return Object.keys(gardees).length ? gardees : DEPART;
  } catch { return DEPART; /* normal : stockage refusé ou illisible */ }
}
function garder(ouvertes: Ouvertes): void {
  try { localStorage.setItem(CLE, JSON.stringify(ouvertes)); } catch { /* normal : stockage refusé, les familles reprendront leur état de départ */ }
}

export const CatalogueMobilier = ({ onAjouter }: { readonly onAjouter: (cle: string) => void }): ReactNode => {
  const [mot, setMot] = useState(''), [ouvertes, setOuvertes] = useState(lire), cherche = !!mot.trim(), trouves = chercher(mot);
  const basculer = (cle: string): void => {
    const suite = { ...ouvertes, [cle]: ouvertes[cle] ? 0 : 1 };
    setOuvertes(suite);
    garder(suite);
  };
  return (
    <>
      <p className="ds">Ajoutez des objets dans la salle, puis déplacez-les à la souris ou au doigt.</p>
      <div className="cd2"><h4><Picto dessin={PLUS} />Ajouter un objet</h4>
        <div id="fams">
          <label id="fsrch" title="Rechercher un objet"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
            <input id="fsq" type="search" placeholder="Rechercher : chaise, canapé, plante…" aria-label="Rechercher un objet" onInput={(e) => { setMot(e.currentTarget.value); }} /></label>
          {trouves.map(({ famille: f, articles }) => {
            const ouverte = cherche || !!ouvertes[f.cle];
            return (
              <div key={f.cle} className={ouverte ? 'fam open' : 'fam'} data-f={f.cle}>
                <button type="button" className="fh" aria-expanded={ouverte} onClick={() => { basculer(f.cle); }}><Picto dessin={f.dessin} /><span>{f.nom}</span><small>{articles.length}</small><svg className="chv" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
                <div className="tiles">{articles.map((a) => <button key={a.cle} type="button" id={a.id} className="tile" title={`Ajouter : ${a.aide ?? a.nom}`} onClick={() => { onAjouter(a.cle); }}><Picto dessin={a.dessin} /><span>{a.nom}</span></button>)}</div>
              </div>
            );
          })}
          <div id="fnone" hidden={!!trouves.length}>Aucun objet ne correspond.</div>
        </div>
      </div>
    </>
  );
};
