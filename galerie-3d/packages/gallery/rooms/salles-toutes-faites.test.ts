import { expect, test } from "vitest";
import { formeSalle } from "./salles-toutes-faites.ts";

const coinsDe = (nom: string) => formeSalle(nom) ?? [];

test("le rectangle de base et un nom inconnu ne donnent pas de contour", () => {
  expect(formeSalle("rect")).toBeNull();
  expect(formeSalle("toString")).toBeNull();
});

test("chaque forme a son nombre de coins et tient dans 12 m", () => {
  const coins = { sq: 4, round: 36, half: 19, L: 6, T: 8, pil: 20 };
  for (const [nom, n] of Object.entries(coins)) {
    const f = coinsDe(nom);
    expect(f).toHaveLength(n);
    for (const [x, z] of f)
      expect(Math.max(Math.abs(x), Math.abs(z))).toBeLessThanOrEqual(6);
  }
});

test("modifier un contour ne change pas le suivant", () => {
  for (const p of coinsDe("sq")) p[0] = 99;
  expect(coinsDe("sq")[0]).toEqual([-4, -4]);
});
