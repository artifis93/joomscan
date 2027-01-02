import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { crc32, ecrireZip } from './zip.ts';

const octets = (t: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(t);
describe('archive ZIP', () => {
  it('somme de contrôle : valeur de référence de la norme', () => { expect(crc32(octets('123456789'))).toBe(0xCBF43926); });
  it('une archive vide reste une archive', async () => { expect(new Uint8Array(await ecrireZip([]).arrayBuffer())).toHaveLength(22); });
  it('un vrai lecteur de ZIP l’ouvre, accents et octets compris', async () => {
    const dossier = mkdtempSync(join(tmpdir(), 'zip-')), chemin = join(dossier, 'a.zip');
    try {
      writeFileSync(chemin, new Uint8Array(await ecrireZip([{ name: 'été/é.txt', data: octets('« à »') }, { name: 'b.bin', data: Uint8Array.from([0, 255, 7]) }]).arrayBuffer()));
      const lu = execFileSync('python3', ['-I', '-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print([(n.encode().hex(),z.read(n).hex()) for n in z.namelist()])', chemin], { encoding: 'utf8' });
      const hex = (t: string): string => Buffer.from(t).toString('hex');
      expect(lu.trim()).toBe(`[('${hex('été/é.txt')}', '${hex('« à »')}'), ('${hex('b.bin')}', '00ff07')]`);
    } finally { rmSync(dossier, { recursive: true }); }
  });
});
