import { expect, it } from 'vitest';
import { compter, enPlus } from './ecarts.ts';

const ecart = (fichier: string, trouve: string) => ({ fichier, trouve, regle: 'valeur-en-dur' as const });

it('un écart déplacé dans son fichier n\'est pas nouveau, un écart de plus l\'est', () => {
  const reference = compter([ecart('a.astro', 'height: 24px')]);
  expect(enPlus(compter([ecart('a.astro', 'height: 24px')]), reference)).toEqual([]);
  expect(enPlus(compter([ecart('a.astro', 'height: 24px'), ecart('a.astro', 'height: 24px')]), reference)).toEqual(['a.astro | valeur-en-dur | height: 24px']);
  expect(enPlus(compter([ecart('b.astro', 'height: 24px')]), reference)).toEqual(['b.astro | valeur-en-dur | height: 24px']);
});

it('un écart corrigé se voit en comparant dans l\'autre sens', () => {
  expect(enPlus(compter([ecart('a.astro', 'height: 24px')]), compter([]))).toHaveLength(1);
});
