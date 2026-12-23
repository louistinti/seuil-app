import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { type Exception, compter, enPlus, partager } from './ecarts.ts';

const ecart = (fichier: string, trouve: string) => ({ fichier, trouve, regle: 'valeur-en-dur' as const });

it('un écart déplacé dans son fichier n\'est pas nouveau, un écart de plus l\'est', () => {
  const reference = compter([ecart('a.astro', 'height: 24px')]);
  expect(enPlus(compter([ecart('a.astro', 'height: 24px')]), reference)).toEqual([]);
  expect(enPlus(compter([ecart('a.astro', 'height: 24px'), ecart('a.astro', 'height: 24px')]), reference)).toEqual(['a.astro | valeur-en-dur | height: 24px']);
  expect(enPlus(compter([ecart('b.astro', 'height: 24px')]), reference)).toEqual(['b.astro | valeur-en-dur | height: 24px']);
});

it('chaque exception a une raison, et désigne une seule fois un écart connu', () => {
  const lire = (f: string) => JSON.parse(readFileSync(join(import.meta.dirname, f), 'utf8'));
  const exceptions: Exception[] = lire('exceptions.json');
  const connus = lire('ecarts-connus.json');
  const cles = exceptions.flatMap((e) => e.ecarts);
  for (const e of exceptions) expect(e.raison.trim()).not.toBe('');
  expect(cles.filter((c) => !(c in connus))).toEqual([]);
  expect(cles.filter((c, i) => cles.indexOf(c) !== i)).toEqual([]);
});

it('partage les écarts entre admis et à reprendre', () => {
  const actuels = compter([ecart('a.astro', 'width: 1px'), ecart('a.astro', 'width: 1px'), ecart('a.astro', 'opacity: 0.8')]);
  const exceptions = [{ raison: 'masquage', ecarts: ['a.astro | valeur-en-dur | width: 1px'] }];
  expect(partager(actuels, exceptions)).toEqual({ admis: 2, aReprendre: ['a.astro | valeur-en-dur | opacity: 0.8'] });
});

it('un écart corrigé se voit en comparant dans l\'autre sens', () => {
  expect(enPlus(compter([ecart('a.astro', 'height: 24px')]), compter([]))).toHaveLength(1);
});
