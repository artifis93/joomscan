/* Ce que le domaine « projects » donne aux autres : lire et écrire les fichiers de projet */
export { CUBE_NEUF, FORMAT, MIGRATIONS, TABLE_NEUVE, ecrireFormat, lireFormat, lirePlan, migrer, versionDe, verifierFormat } from './serialization/format.ts';
export type { PlanLu, ProjetVerifie } from './serialization/format.ts';
