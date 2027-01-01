/* Ce qui entoure la salle : le sol extérieur et le ciel. */

/** demi-côtés des carrés emboîtés du sol extérieur, en mètres */
const CARRES = [12, 40, 150, 500, 1500] as const;
/** couleur du ciel selon la hauteur du regard, en degrés : blanc à l'horizon, gris clair de plus en plus soutenu vers le haut */
const CIEL = [[0, 255, 255, 255], [8, 241, 241, 243], [18, 225, 226, 229], [28, 210, 212, 217], [90, 190, 193, 200]] as const;

/** Sol extérieur, 1 cm sous celui de la salle. En carrés emboîtés : avec deux triangles de 3 km, la profondeur calculée était si imprécise qu'il passait
    devant le sol de la salle près du visiteur, et y cachait les ombres douces */
export function creerSolExterieur(scene: BABYLON.Scene, matiere: BABYLON.Material): BABYLON.Mesh {
  const positions: number[] = [], uvs: number[] = [], indices = [0, 1, 2, 0, 2, 3];
  for (const r of CARRES) for (const [x, z] of [[-r, -r], [r, -r], [r, r], [-r, r]] as const) {
    positions.push(x, -0.01, z);
    uvs.push(x, z);
  }
  for (let k = 0; k < CARRES.length - 1; k++) for (let c = 0; c < 4; c++) {
    const a = 4 * k + c, b = 4 * k + ((c + 1) % 4);
    indices.push(a, b + 4, b, a, a + 4, b + 4);
  }
  const sol = new BABYLON.Mesh('gnd', scene), d = new BABYLON.VertexData();
  d.positions = positions;
  d.indices = indices;
  d.uvs = uvs;
  d.normals = positions.map((_, i) => (i % 3 === 1 ? 1 : 0));
  d.applyToMesh(sol);
  sol.material = matiere;
  sol.isPickable = false;
  sol.receiveShadows = true;
  return sol;
}

/** Couleur du ciel, de 0 à 1, pour un regard à cette hauteur en degrés */
export function couleurDuCiel(degres: number): [number, number, number] {
  let k = 0;
  while (k < CIEL.length - 2 && degres > (CIEL[k + 1]?.[0] ?? 90)) k++;
  const a = CIEL[k] ?? CIEL[0], b = CIEL[k + 1] ?? a, t = Math.min(1, (degres - a[0]) / (b[0] - a[0]));
  return [(a[1] + (b[1] - a[1]) * t) / 255, (a[2] + (b[2] - a[2]) * t) / 255, (a[3] + (b[3] - a[3]) * t) / 255];
}

/** Dôme coloré par ses sommets, sans texture */
export function creerCiel(scene: BABYLON.Scene): BABYLON.Mesh {
  const dome = BABYLON.MeshBuilder.CreateSphere('dome', { diameter: 1600, segments: 64, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene),
    matiere = new BABYLON.StandardMaterial('dm', scene), sommets = dome.getVerticesData(BABYLON.VertexBuffer.PositionKind) ?? [], couleurs: number[] = [];
  for (let i = 0; i < sommets.length; i += 3) {
    const [x = 0, y = 0, z = 0] = [sommets[i], sommets[i + 1], sommets[i + 2]];
    couleurs.push(...couleurDuCiel(Math.max(0, (Math.asin(y / Math.hypot(x, y, z)) * 180) / Math.PI)), 1);
  }
  dome.setVerticesData(BABYLON.VertexBuffer.ColorKind, couleurs);
  dome.material = matiere;
  matiere.emissiveColor = new BABYLON.Color3(1, 1, 1);
  matiere.diffuseColor = matiere.specularColor = BABYLON.Color3.Black();
  matiere.disableLighting = true;
  matiere.fogEnabled = false;
  matiere.backFaceCulling = false;
  dome.infiniteDistance = true;
  dome.isPickable = false;
  return dome;
}
