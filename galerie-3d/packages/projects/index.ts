/* Ce que le domaine « projects » donne aux autres : lire et écrire les fichiers de projet */
export { CUBE_NEUF, FORMAT, MIGRATIONS, TABLE_NEUVE, ecrireFormat, lireFormat, lirePlan, migrer, versionDe, verifierFormat } from './serialization/format.ts';
export { crc32, ecrireZip } from './persistence/zip.ts';
export type { FichierZip } from './persistence/zip.ts';
export type { PlanLu, ProjetVerifie } from './serialization/format.ts';
