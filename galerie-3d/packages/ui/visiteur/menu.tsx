/* Menu ☰ du visiteur : une colonne d'icônes, puis le choix de la langue */
import type { ReactNode } from 'react';
import { IconeListe } from '../react/commun.tsx';

export type ActionMenu = 'fs' | 'help' | 'back' | 'tour' | 'list' | 'about';
export type Langue = 'fr' | 'en';
export interface Menu {
  readonly langue: Langue;
  /** visite guidée en cours : son bouton l'arrête */
  readonly visite: boolean;
  readonly mot: (cle: ActionMenu | 'stop') => string;
  readonly fermer: string;
  readonly onAction: (action: ActionMenu) => void;
  readonly onLangue: (langue: Langue) => void;
  readonly onFermer: () => void;
}
const Dessin = ({ children }: { readonly children: ReactNode }): ReactNode => <svg viewBox="0 0 24 24">{children}</svg>;
const ICONES: Readonly<Record<ActionMenu | 'stop', ReactNode>> = {
  fs: <Dessin><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></Dessin>,
  help: <Dessin><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.9.7c0 1.7-2.5 2.1-2.5 3.6" /><path d="M12 17.2v.1" /></Dessin>,
  back: <Dessin><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" /><path d="M3.5 4v5h5" /></Dessin>,
  tour: <Dessin><path d="M8 5.5v13l10.5-6.5z" /></Dessin>,
  stop: <Dessin><rect x="6.5" y="6.5" width="11" height="11" rx="1.8" style={{ fill: 'currentColor' }} /></Dessin>,
  list: <IconeListe />,
  about: <Dessin><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5" /><path d="M12 7.8v.1" /></Dessin>,
};
export const MenuVisiteur = (p: Menu): ReactNode => {
  const bouton = (a: ActionMenu): ReactNode => {
    const actif = a === 'tour' && p.visite, vue = actif ? 'stop' : a, nom = p.mot(vue);
    return <button key={a} data-a={a} className={actif ? 'on' : undefined} aria-label={nom} title={a === 'tour' ? nom : undefined} onClick={() => { p.onAction(a); }}><i>{ICONES[vue]}</i><span>{nom}</span></button>;
  };
  return (
    <>
      <div className="vmh"><b>Menu</b><button className="rb" id="vmx" aria-label={p.fermer} onClick={p.onFermer}><Dessin><path d="M6 6l12 12M18 6L6 18" /></Dessin></button></div>
      {(['fs', 'help', 'back'] as const).map(bouton)}
      <hr className="vmsep" />
      {(['tour', 'list', 'about'] as const).map(bouton)}
      <div className="lg">{(['en', 'fr'] as const).map((l) => <a key={l} data-l={l} className={l === p.langue ? 'on' : undefined} onClick={() => { p.onLangue(l); }}>{l.toUpperCase()}</a>)}</div>
    </>
  );
};
