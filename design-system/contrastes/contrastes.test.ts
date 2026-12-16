import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { inventorier } from '../inventaire/inventaire.ts';
import { afficher, contraste, enHex, lireCouleur, mesurer, poser, type Declaration } from './contrastes.ts';

const racine = join(import.meta.dirname, '..', '..');
const declaration = JSON.parse(readFileSync(join(import.meta.dirname, 'paires.json'), 'utf8')) as Declaration;
const r = (a: string, b: string) => contraste(lireCouleur(a), lireCouleur(b));

describe('calcul du contraste', () => {
  it('retrouve des valeurs de référence connues', () => {
    expect(r('#000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(r('#FFFFFF', '#FFFFFF')).toBe(1);
    // Le couple classique : #767676 est le gris le plus clair conforme sur blanc, #777777 ne l'est plus.
    expect(afficher(r('#767676', '#FFFFFF'))).toBe('4,54');
    expect(afficher(r('#777777', '#FFFFFF'))).toBe('4,47');
  });

  it('compose les transparences avant de mesurer', () => {
    expect(enHex(poser(lireCouleur('rgb(255 255 255 / 0.5)'), lireCouleur('#000000')))).toBe('#808080');
    expect(() => lireCouleur('oklch(0.7 0.1 200)')).toThrow(/non reconnue/);
  });

  it('ne laisse pas passer une valeur juste sous le seuil', () => {
    const css = ':root { --t: #777777; --f: #FFFFFF; }';
    const [m] = mesurer(css, { fonds: { f: [{ token: '--f' }] }, paires: [{ theme: 'clair', type: 'texte', avant: '--t', fonds: ['f'], usage: '' }] });
    expect(m.ratio).toBeGreaterThan(4.47);
    expect(m.echec).toBe(true);
  });

  it('refuse un fond dont la dernière couche est transparente', () => {
    const css = ':root { --t: #000000; --f: rgb(255 255 255 / 0.6); }';
    expect(() => mesurer(css, { fonds: { f: [{ token: '--f' }] }, paires: [{ theme: 'clair', type: 'texte', avant: '--t', fonds: ['f'], usage: '' }] })).toThrow(/opaque/);
  });
});

describe('couverture : aucune couleur du site hors des paires', () => {
  const inv = inventorier(racine);
  const couleurs = (propriete: RegExp) =>
    [...new Set(inv.usages.filter((u) => /^--(color|neutral|cyan|green|red|amber)-/.test(u.nom) && u.lieux.some((l) => propriete.test(l.propriete))).map((u) => u.nom))].sort();

  it('chaque couleur de texte est mesurée', () => {
    const mesurees = new Set(declaration.paires.map((p) => p.avant));
    expect(couleurs(/^color$/).filter((n) => !mesurees.has(n))).toEqual([]);
  });

  it('chaque couleur de fond est mesurée', () => {
    const mesures = new Set([...Object.values(declaration.fonds).flat().map((c) => c.token), ...declaration.paires.map((p) => p.avant)]);
    expect(couleurs(/^background/).filter((n) => !mesures.has(n))).toEqual([]);
  });

  it('chaque fond déclaré sert à une paire', () => {
    const servis = new Set(declaration.paires.flatMap((p) => p.fonds));
    expect(Object.keys(declaration.fonds).filter((f) => !servis.has(f))).toEqual([]);
  });
});
