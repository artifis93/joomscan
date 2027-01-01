/* Les mouvements suivent le temps, pas le nombre d'images : même allure sur un téléphone lent (20 images par seconde) et sur un écran rapide (120).
   Les réglages sont écrits pour 60 images par seconde. */

/** durée de la dernière image (ms), comptée en images de 1/60 s. Bornée : après une pause, le visiteur ne fait pas un bond */
export const images = (ms: number): number => Math.max(0.2, Math.min(3, ms * 0.06));
/** part du chemin à faire pour rejoindre peu à peu une valeur ; « part » : celle d'une image de 1/60 s */
export const approche = (part: number, n: number): number => 1 - (1 - part) ** n;
