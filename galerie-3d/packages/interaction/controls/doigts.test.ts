import { describe, expect, it, vi } from 'vitest';
import { bornerChamp, creerDoigts } from './doigts.ts';

describe('doigts posés sur la vue', () => {
  it('reconnaît un double toucher, et repart de zéro ensuite', () => {
    const d = creerDoigts();
    expect([d.toucher(10, 10, 1000), d.toucher(20, 15, 1300), d.toucher(20, 15, 1400)]).toEqual([false, true, false]);
  });
  it('deux touchers trop éloignés, dans le temps ou à l’écran, restent deux clics', () => {
    const d = creerDoigts();
    expect([d.toucher(0, 0, 1000), d.toucher(0, 0, 1450), d.toucher(50, 0, 1500)]).toEqual([false, false, false]);
  });
  it('un second toucher annule l’action en attente, pas un toucher tardif', () => {
    vi.useFakeTimers();
    const d = creerDoigts(), fiche = vi.fn();
    d.toucher(0, 0, 1000);
    d.plusTard(fiche, 450);
    d.poser(1200);
    vi.runAllTimers();
    expect(fiche).not.toHaveBeenCalled();
    d.plusTard(fiche, 450);
    d.poser(9000);
    vi.runAllTimers();
    expect(fiche).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
  it('retient le dernier pincement et borne le zoom', () => {
    const d = creerDoigts();
    d.pincer(true, 500);
    d.pincer(false, 700);
    expect([d.pince, d.dernierPincement]).toEqual([false, 700]);
    expect([bornerChamp(0.1), bornerChamp(1), bornerChamp(9)]).toEqual([0.3, 1, 1.25]);
  });
});
