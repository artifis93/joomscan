/* Niveau de qualité : choisi par l'utilisateur, ou déduit de l'appareil et de sa carte graphique. */
import { OCCLUSION, type Niveau, type Occlusion } from './shadow-config.ts';

/** cartes graphiques intégrées ou anciennes, d'après le nom donné par le navigateur. Une carte inconnue n'est pas pénalisée */
const MODESTES = /\bintel\b.*\b(hd|uhd|gma)\b|\bmali-[4t]|\badreno[^\d]*[2-5]\d\d\b|\bpowervr\b|\bgeforce (gt )?[2-7]\d\dm?\b|\bradeon (hd|r[2-5])\b/i;

export function niveauAuto(appareil: string, carte: string): Niveau {
  if (appareil === 'phone') return 'low';
  if (appareil === 'tablet') return MODESTES.test(carte) ? 'low' : 'mid';
  return MODESTES.test(carte) ? 'mid' : 'high';
}

/** réglages de l'occlusion, ou null si ce niveau s'en passe. Au niveau élevé, seulement sur ordinateur : son coût n'a pas été mesuré sur une tablette */
export function occlusion(niveau: Niveau, renforce: boolean, appareil: string): Occlusion | null {
  if (niveau === 'high') return renforce ? OCCLUSION.ultra : OCCLUSION.simple;
  return niveau === 'mid' && renforce && appareil === 'desktop' ? OCCLUSION.eleve : null;
}
