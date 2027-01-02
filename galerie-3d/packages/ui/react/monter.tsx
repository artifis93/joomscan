/* Pont entre l'ancien code et les panneaux React. L'élément d'accueil reste dans la page (son nom, son style et « hidden » ne changent pas) ; React écrit
   seulement dedans. Un panneau ne lit rien de lui-même : il reçoit ce qu'il montre et annonce ce que l'utilisateur fait. */
import type { ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';

export interface Panneau<P> {
  /** montre ces valeurs ; l'écran est à jour au retour de la fonction */
  afficher(valeurs: P): void;
  /** retire le panneau : ses attentes et ses écouteurs s'arrêtent */
  fermer(): void;
}
export function monter<P extends object>(hote: Element, Composant: ComponentType<P>): Panneau<P> {
  let racine: Root | undefined;
  return {
    afficher: (valeurs) => {
      racine ??= createRoot(hote);
      const r = racine;
      flushSync(() => { r.render(<Composant {...valeurs} />); });
    },
    fermer: () => {
      racine?.unmount();
      racine = undefined;
    },
  };
}
