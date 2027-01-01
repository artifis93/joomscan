import { describe, expect, it, vi } from 'vitest';
import { creerEtapes } from './etapes.ts';

const banc = () => {
  const attente: (() => void)[] = [], signaler = vi.fn(), e = creerEtapes(signaler, (f) => { attente.push(f); });
  return { e, signaler, attente, finir: () => { attente.splice(0).forEach((f) => { f(); }); } };
};

describe('étapes ajoutées après une fonction centrale', () => {
  it('les exécute dans l’ordre d’ajout, avec les valeurs données', () => {
    const { e } = banc(), vu: unknown[] = [];
    e.suites.surface.push((k) => { vu.push(['a', k]); }, (k) => { vu.push(['b', k]); });
    e.jouer('surface', 3);
    expect(vu).toEqual([['a', 3], ['b', 3]]);
  });
  it('une étape en erreur est signalée et n’arrête pas les suivantes', () => {
    const { e, signaler } = banc(), suite = vi.fn(), erreur = new Error('raté');
    e.suites.salle.push(() => { throw erreur; }, suite);
    e.jouer('salle');
    expect(suite).toHaveBeenCalledOnce();
    expect(signaler).toHaveBeenCalledWith('étape « salle »', erreur);
  });
  it('plusieurs changements d’une même action ne donnent qu’un signal', () => {
    const { e, attente, finir } = banc(), ecran = vi.fn();
    e.suites.etat.push(ecran);
    e.jouer('salle');
    e.jouer('meubles');
    e.modifie();
    expect(attente).toHaveLength(1);
    expect(ecran).not.toHaveBeenCalled();
    finir();
    expect(ecran).toHaveBeenCalledOnce();
    expect(attente).toHaveLength(0);
  });
  it('le changement suivant donne un nouveau signal', () => {
    const { e, finir } = banc(), ecran = vi.fn();
    e.suites.etat.push(ecran);
    e.modifie();
    finir();
    e.modifie();
    finir();
    expect(ecran).toHaveBeenCalledTimes(2);
  });
});
