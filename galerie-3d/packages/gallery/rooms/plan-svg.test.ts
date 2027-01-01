import { describe, expect, it } from 'vitest';
import { planDepuisSvg, redresser } from './plan-svg.ts';

const CARRE = [[0, 0], [10, 0], [10, 5], [0, 5]] as const, d = { outer: CARRE, holes: [], solids: [CARRE] };
describe('plan tiré d’un dessin SVG', () => {
  it('un tracé à main levée prend des angles droits', () => { expect(redresser([[0, 0], [10, 0.3], [9.8, 5], [0.2, 5.1]])).toEqual([[0, 0], [10, 0], [10, 5], [0, 5]]); });
  it('un point au milieu d’un mur droit disparaît', () => { expect(redresser([[0, 0], [5, 0], [10, 0], [10, 5], [0, 5]])).toHaveLength(4); });
  it('un tracé trop simple reste tel quel', () => { expect(redresser([[0, 0], [1, 0]])).toEqual([[0, 0], [1, 0]]); });
  it('en salle : le contour devient les murs', () => { expect(planDepuisSvg(d, { droits: true, pleins: false, largeur: 12 })).toEqual({ plan: CARRE, holes: [], solid: false, planW: 12 }); });
  it('en volumes : une salle plus grande les entoure, à la même échelle', () => {
    const p = planDepuisSvg(d, { droits: false, pleins: true, largeur: 10 });
    expect(p.holes).toEqual([CARRE]);
    expect(p.plan[0]).toEqual([-0.6, -0.6]);
    expect(p.planW).toBeCloseTo(11.2);
  });
});
