/* Archive ZIP écrite sans compression : les images et les sons d'une exposition sont déjà compressés. Sert au dossier publié et aux feuilles Excel. */
export interface FichierZip { readonly name: string; readonly data: Uint8Array<ArrayBuffer> }

const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
/** Somme de contrôle CRC-32 : le logiciel qui ouvre l'archive vérifie ainsi que rien n'est abîmé */
export function crc32(octets: Uint8Array): number {
  let r = -1;
  for (const o of octets) r = (TABLE[(r ^ o) & 255] ?? 0) ^ (r >>> 8);
  return (r ^ -1) >>> 0;
}

export function ecrireZip(fichiers: readonly FichierZip[], d = new Date()): Blob {
  const texte = new TextEncoder(), corps: BlobPart[] = [], sommaire: (ArrayBuffer | Uint8Array<ArrayBuffer>)[] = [];
  const jour = ((d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate()) & 0xffff, heure = (d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1) & 0xffff;
  let place = 0;
  for (const f of fichiers) {
    const nom = texte.encode(f.name), somme = crc32(f.data), taille = f.data.length;
    /* en-tête du fichier (30 octets) et sa ligne dans le sommaire (46 octets) portent les mêmes valeurs, décalées de 2 */
    const entete = new DataView(new ArrayBuffer(30)), ligne = new DataView(new ArrayBuffer(46));
    entete.setUint32(0, 0x04034b50, true);
    ligne.setUint32(0, 0x02014b50, true);
    ligne.setUint16(4, 20, true);
    for (const [v, o] of [[entete, 4], [ligne, 6]] as const) {
      v.setUint16(o, 20, true);
      v.setUint16(o + 2, 0x0800, true); // noms en UTF-8
      v.setUint16(o + 6, heure, true);
      v.setUint16(o + 8, jour, true);
      v.setUint32(o + 10, somme, true);
      v.setUint32(o + 14, taille, true);
      v.setUint32(o + 18, taille, true);
      v.setUint16(o + 22, nom.length, true);
    }
    ligne.setUint32(42, place, true);
    corps.push(entete.buffer, nom, f.data);
    sommaire.push(ligne.buffer, nom);
    place += 30 + nom.length + taille;
  }
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true);
  fin.setUint16(8, fichiers.length, true);
  fin.setUint16(10, fichiers.length, true);
  fin.setUint32(12, sommaire.reduce((n, x) => n + x.byteLength, 0), true);
  fin.setUint32(16, place, true);
  return new Blob([...corps, ...sommaire, fin.buffer], { type: 'application/zip' });
}
