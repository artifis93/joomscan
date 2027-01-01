/* Formes de salle proposées toutes faites, en mètres, centrées sur l'origine. Liste « Forme » et fenêtre « Choisir un espace » s'en servent. */
type Point = [number, number];

const arc = (n: number, fin: number, r: number): Point[] =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const a = (fin * i) / n;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

const FORMES = new Map<string, () => Point[]>(
  Object.entries({
    sq: (): Point[] => [
      [-4, -4],
      [4, -4],
      [4, 4],
      [-4, 4],
    ],
    round: (): Point[] => arc(36, 2 * Math.PI, 6).slice(0, 36),
    half: (): Point[] => arc(18, Math.PI, 6),
    L: (): Point[] => [
      [-6, -4],
      [2, -4],
      [2, 0],
      [6, 0],
      [6, 4],
      [-6, 4],
    ],
    T: (): Point[] => [
      [-6, -4],
      [6, -4],
      [6, 0],
      [2, 0],
      [2, 4],
      [-2, 4],
      [-2, 0],
      [-6, 0],
    ],
    pil: (): Point[] => [
      [-6, -4],
      [-3.4, -4],
      [-3.4, -3.4],
      [-2.6, -3.4],
      [-2.6, -4],
      [2.6, -4],
      [2.6, -3.4],
      [3.4, -3.4],
      [3.4, -4],
      [6, -4],
      [6, 4],
      [3.4, 4],
      [3.4, 3.4],
      [2.6, 3.4],
      [2.6, 4],
      [-2.6, 4],
      [-2.6, 3.4],
      [-3.4, 3.4],
      [-3.4, 4],
      [-6, 4],
    ],
  }),
);

/** Contour neuf de la forme demandée ; null pour le rectangle de base ou un nom inconnu. */
export function formeSalle(nom: string): Point[] | null {
  return FORMES.get(nom)?.() ?? null;
}
