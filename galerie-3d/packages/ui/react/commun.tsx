/* Petits éléments partagés par les panneaux */
import type { ReactNode } from 'react';

/** texte mis en forme, déjà nettoyé par l'appelant (rtClean, rich) ou venu de nos propres textes : jamais un texte brut du projet */
export type HtmlSur = string;
export const html = (h: HtmlSur): { readonly dangerouslySetInnerHTML: { readonly __html: string } } => ({ dangerouslySetInnerHTML: { __html: h } });

/** croix ronde en haut d'une fenêtre */
export const Croix = ({ id, nom, onFermer }: { readonly id: string; readonly nom: string; readonly onFermer: () => void }): ReactNode => (
  <button className="rb x" id={id} aria-label={nom} onClick={onFermer}>✕</button>
);
/** quatre carrés : la liste des œuvres */
export const IconeListe = (p: { readonly fill?: string; readonly stroke?: string; readonly strokeWidth?: string }): ReactNode => (
  <svg viewBox="0 0 24 24" {...p}>{[[3.5, 3.5], [13.5, 3.5], [3.5, 13.5], [13.5, 13.5]].map(([x, y]) => <rect key={`${x ?? 0} ${y ?? 0}`} x={x} y={y} width="7" height="7" rx="1.6" />)}</svg>
);
