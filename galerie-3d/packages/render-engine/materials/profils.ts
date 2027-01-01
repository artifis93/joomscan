/* Profils de matières, avec « Réalisme renforcé » seulement : métaux et surfaces lisses renvoient davantage la salle. Bois, textiles, murs et verres ne
   changent pas. Les valeurs d'origine sont gardées, et rendues quand la case est décochée. */

const METAL = { rugosite: 0.85, reflets: 1.35 }, LISSE = { rugosite: 0.9, reflets: 1.2, limite: 0.4 };
interface Profil { readonly r0: number; readonly r1: number; readonly e0: number; readonly e1: number }

export interface Profils {
  /** applique ou retire les profils de toutes les matières */
  revoir(): void;
  /** rend à cette matière ses reflets d'origine : ses réglages vont être réécrits. Son profil revient à l'image suivante */
  oublier(m: BABYLON.Material): void;
  /** cette matière a-t-elle un profil en ce moment ? */
  a(m: BABYLON.Material): boolean;
}
/** sauf : matière réglée à part (le sol, qui a son miroir) */
export function suivreProfils(scene: BABYLON.Scene, sauf: BABYLON.Material, actif: () => boolean): Profils {
  const profils = new WeakMap<BABYLON.Material, Profil>();
  let derniere = 0;
  const appliquer = (m: BABYLON.PBRMaterial): void => {
    if (m.roughness === null) return;
    const metal = (m.metallic ?? 0) >= 0.5;
    if (!metal && m.roughness > LISSE.limite) return;
    const q = metal ? METAL : LISSE, p = { r0: m.roughness, r1: m.roughness * q.rugosite, e0: m.environmentIntensity, e1: m.environmentIntensity * q.reflets };
    m.roughness = p.r1;
    m.environmentIntensity = p.e1;
    profils.set(m, p);
  };
  const retirer = (m: BABYLON.PBRMaterial, p: Profil): void => {
    /* une valeur changée entre-temps par l'utilisateur est gardée */
    if (m.roughness === p.r1) m.roughness = p.r0;
    if (m.environmentIntensity === p.e1) m.environmentIntensity = p.e0;
    profils.delete(m);
  };
  const revoir = (): void => {
    const on = actif();
    for (const m of scene.materials) {
      if (!(m instanceof BABYLON.PBRMaterial) || m === sauf || m.alpha < 1 || m.name.startsWith('wgl')) continue;
      const p = profils.get(m);
      if (p && !on) retirer(m, p);
      else if (!p && on) appliquer(m);
    }
  };
  /* une matière créée après coup (meuble ajouté, toit changé) reçoit son profil à l'image suivante, une fois ses réglages écrits */
  scene.onBeforeRenderObservable.add(() => {
    if (!actif()) return;
    const d = scene.materials.at(-1)?.uniqueId ?? 0;
    if (d === derniere) return;
    derniere = d;
    revoir();
  });
  return {
    revoir,
    a: (m) => profils.has(m),
    oublier(m) {
      const p = profils.get(m);
      if (!p || !(m instanceof BABYLON.PBRMaterial)) return;
      m.environmentIntensity = p.e0;
      profils.delete(m);
      derniere = 0;
    },
  };
}
