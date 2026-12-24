import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FICHIERS } from './contrastes.ts';
import { ecart, mesurerEtats, type Vision, VISIONS } from './daltonisme.ts';

const racine = join(import.meta.dirname, '..', '..');
const VUES = Object.keys(VISIONS) as Vision[];

describe('simulation', () => {
  it('garde le blanc et les gris neutres dans chaque vision', () => {
    for (const vision of VUES) expect(ecart('#FFFFFF', '#000000', vision)).toBeCloseTo(100, 0);
  });

  it('rapproche le rouge et le vert pour une deutéranopie, pas le bleu et l\'orange', () => {
    expect(ecart('#C00000', '#4F7A00', 'deutéranopie')).toBeLessThan(ecart('#C00000', '#4F7A00', 'courante') / 2);
    expect(ecart('#0B5394', '#7A1F00', 'deutéranopie')).toBeGreaterThan(15);
  });
});

it('le thème neutre garde ses trois états distincts, en clair et en sombre, dans chaque vision', () => {
  const etats = mesurerEtats(readFileSync(join(racine, FICHIERS.Neutre), 'utf8'));
  expect(etats).toHaveLength(24);
  // 9 : juste sous le plus petit écart obtenu. Ce n'est pas un seuil de norme, il empêche seulement de reculer.
  expect(etats.filter((e) => e.ecart < 9)).toEqual([]);
});
