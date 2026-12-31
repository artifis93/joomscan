import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CUBE_NEUF, FORMAT, TABLE_NEUVE, ecrireFormat, lireFormat, migrer, verifierFormat } from '../index.ts';
import type { Exposition } from '../../core/types/projet.ts';

const DOSSIER = join(import.meta.dirname, '../../../tests/projets-anciens');
const DEPART = { S: { plan: null, planW: 12, door: { e: 1, a: 0, w: 3.5 }, fc: '#141414' }, SF: { f: { c: '#aaaaaa' } }, chairs: [] } as const;
const ouvrir = (texte: string): Exposition => {
  const j = migrer(JSON.parse(texte));
  verifierFormat(j);
  return lireFormat(j, DEPART);
};
const enregistrer = (e: Exposition): string => JSON.stringify(ecrireFormat(e));

describe('vrais projets enregistrés par les anciennes versions', () => {
  const fichiers = readdirSync(DOSSIER).filter((f) => f.endsWith('.json'));
  it('la collection est présente', () => { expect(fichiers.length).toBeGreaterThanOrEqual(5); });
  it.each(fichiers)('%s : ouvert puis réenregistré, rien ne se perd et rien ne bouge ensuite', (f) => {
    const texte = readFileSync(join(DOSSIER, f), 'utf8'), origine = migrer(JSON.parse(texte)) as Exposition, lu = ouvrir(texte);
    for (const k of ['works', 'texts', 'blocks', 'chairs'] as const) {
      expect(lu[k]).toHaveLength(origine[k].length);
      lu[k].forEach((o, i) => { expect(o).toMatchObject(origine[k][i] ?? {}); });
    }
    expect(lu.S).toMatchObject(origine.S);
    expect(lu.SF).toEqual(origine.SF);
    const une = enregistrer(lu);
    expect(enregistrer(ouvrir(une))).toBe(une);
  });
});

describe('lecture', () => {
  it('un champ nommé comme une fonction du langage reste une donnée ordinaire', () => {
    const lu = ouvrir('{"works":[{"id":"a","constructor":"x","toString":5}]}');
    expect(Object.entries(lu.works[0] ?? {})).toEqual(expect.arrayContaining([['constructor', 'x'], ['toString', 5]]));
  });
  it('un cube et une table sans réglages prennent ceux d’un objet neuf', () => {
    const lu = ouvrir('{"works":[],"blocks":[{"id":"b"}],"chairs":[{"id":"t","k":"t"}]}');
    expect(lu.blocks[0]).toEqual({ id: 'b', ...CUBE_NEUF });
    expect(lu.chairs[0]).toMatchObject(TABLE_NEUVE);
  });
});

describe('écriture', () => {
  it('ni objets 3D, ni adresse temporaire de vidéo ; le numéro du format est écrit', () => {
    const lu = ouvrir('{"works":[{"id":"a","video":1,"vsrc":"blob:x","_r":1}],"chairs":[{"id":"c","_n":1}],"blocks":[{"id":"b","_n":1,"_s":1}],"texts":[{"id":"t","_r":1}]}');
    const texte = enregistrer(lu);
    expect(texte).not.toMatch(/"_[nrs]"|blob:/);
    expect(JSON.parse(texte)).toHaveProperty('v', FORMAT);
  });
});
