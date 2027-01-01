/* Fenêtre « Aide » du visiteur : souris, doigts et raccourcis du clavier */
import type { ReactNode } from 'react';
import { Croix, html, type HtmlSur } from '../react/commun.tsx';

export interface Aide {
  /** texte d'une ligne dans la langue du visiteur (nos propres textes, mis en forme) */
  readonly mot: (cle: string) => HtmlSur;
  readonly fermer: string;
  readonly onFermer: () => void;
}
const TOUCHES = [['Tab', 'k2'], ['Espace', 'k3'], ['Entrée', 'k4'], ['K', 'k5'], ['F', 'k6']] as const;
export const FenetreAide = ({ mot, fermer, onFermer }: Aide): ReactNode => (
  <>
    <Croix id="hpx" nom={fermer} onFermer={onFermer} />
    <h3 {...html(mot('how'))} />
    {['h1', 'h2', 'h3', 'h4'].map((c) => <div key={c} className={c === 'h4' ? 'hr tch' : 'hr'} {...html(mot(c))} />)}
    <details>
      <summary {...html(mot('kb'))} />
      <p {...html(mot('k1'))} />
      {TOUCHES.map(([touche, c]) => <p key={c}><kbd>{touche}</kbd> <span {...html(mot(c))} /></p>)}
    </details>
  </>
);
