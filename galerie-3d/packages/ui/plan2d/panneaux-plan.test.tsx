import { renderToStaticMarkup as rendre } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ArrondisDesCoins, HistoriquePlan, ReglagesRenfoncement, type ReglagesArrondis } from './panneaux-plan.tsx';

const rien = (): void => undefined;
it('historique : instantanés d’abord, état courant, états à venir, noms jamais lus comme du code', () => {
  const e = (l: string): { l: string; t: string; im: string } => ({ l, t: '10:00', im: '' });
  const h = rendre(<HistoriquePlan instantanes={[e('Instantané 1')]} etats={[e('Ouverture du plan'), e('Fenêtre : <i>'), e('Déplacer')]} courant={1} onInstantane={rien} onEtat={rien} />);
  expect([...h.matchAll(/class="(hr[^"]*)"/g)].map((m) => m[1])).toEqual(['hr hs', 'hr', 'hr on', 'hr fu']);
  expect(h).toContain('⌂');
  expect(h).toContain('&lt;i&gt;');
});
it('arrondis : quatre coins rangés par place, liste numérotée sinon, message au-delà de douze', () => {
  const p = (n: number, places?: number[]): ReglagesArrondis => ({ coins: Array.from({ length: n }, () => ({ r: .5, sorte: 'a' as const })), places, lies: true, inactif: false, onLier: rien, onRayon: rien, onSorte: rien });
  expect([...rendre(<ArrondisDesCoins {...p(4, [3, 2, 0, 1])} />).matchAll(/data-ci="(\d)"/g)].map((m) => m[1])).toEqual(['3', '2', '0', '1']);
  expect(rendre(<ArrondisDesCoins {...p(6)} />)).toContain('Coin 6');
  expect(rendre(<ArrondisDesCoins {...p(13)} />)).toContain('Trop de coins pour un réglage un par un (13)');
});
it('renfoncement : décalage et suppression seulement pour un renfoncement choisi', () => {
  const p = { possible: true, outil: false, w: '2', d: '0,6', c: '0', sens: 1, onMesure: rien, onSens: rien, onOutil: rien, onSupprimer: rien };
  expect(rendre(<ReglagesRenfoncement {...p} choisi />).match(/hidden=""/g)).toBeNull();
  expect(rendre(<ReglagesRenfoncement {...p} choisi={false} />).match(/hidden=""/g)).toHaveLength(2);
});
