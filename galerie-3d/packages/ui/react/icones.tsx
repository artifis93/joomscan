/* Dessins des boutons et des onglets, dans un carré de 24 × 24 */
import type { ReactNode } from 'react';
import { html } from './commun.tsx';

export const DESSINS = {
  fenetre: '<path d="M5 3h14v18H5zM12 3v18M5 12h14"/>',
  soleil: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
  oeuvres: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  murs: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M9 4v5M15 9v5M9 14v6"/>',
  plan: '<path d="M4 4h16v16H4zM4 11h8v9M12 11V4"/>',
  toit: '<path d="M3 12l9-8 9 8M6 10v9h12v-9M10 19v-5h4v5"/>',
  mob: '<path d="M7 11V6a2 2 0 012-2h6a2 2 0 012 2v5M5 11h14v5H5zM7 16v4M17 16v4"/>',
  fauteuil: '<path d="M5 11a2 2 0 012-2h10a2 2 0 012 2v6H5zM3 12v5h2M19 17h2v-5M7 17v3M17 17v3M8 9V6a2 2 0 012-2h4a2 2 0 012 2v3"/>',
  expo: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  poster: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  frame: '<rect x="3" y="3" width="18" height="18" rx="1"/><rect x="7" y="7" width="10" height="10"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  paste: '<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  unhook: '<path d="M12 3v10M8 9l4 4 4-4M5 21h14"/>',
  style: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><path d="M12 21c-1.5 0-2-1-1.5-2s1-1.5 1-3H16"/>',
  dim: '<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/>',
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
  reset: '<path d="M4 12a8 8 0 108-8M4 4v5h5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  door: '<path d="M6 21V4h12v17M3 21h18M14 12v.5"/>',
  light: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
  table: '<ellipse cx="12" cy="8" rx="9" ry="3.5"/><path d="M12 11.5V19M7 20h10"/>',
  floor: '<path d="M3 9l9-5 9 5-9 5zM3 14l9 5 9-5"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
} as const;
export type Dessin = keyof typeof DESSINS;
export const Icone = ({ nom }: { readonly nom: Dessin }): ReactNode => <svg className="ic" viewBox="0 0 24 24" aria-hidden="true" {...html(DESSINS[nom])} />;
