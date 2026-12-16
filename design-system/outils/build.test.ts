import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { lireTokens, resoudre } from '../inventaire/inventaire.ts';
import { genererTokens } from './build.ts';

const DS = join(import.meta.dirname, '..');
const lire = (...p: string[]) => readFileSync(join(...p), 'utf8').replaceAll('\r\n', '\n');
// Copie figée des fichiers écrits à la main, avant la génération (commit 304b87d).
const avant = lireTokens(lire(DS, 'outils/reference/tokens.css'));

const copies: string[] = [];
afterAll(() => copies.forEach((c) => rmSync(c, { recursive: true, force: true })));
/** Copie les sources dans un dossier temporaire et y remplace un texte, pour vérifier qu'une erreur arrête la génération. */
function sourcesModifiees(fichier: string, cherche: string, remplace: string): string {
  const copie = mkdtempSync(join(tmpdir(), 'ds-'));
  copies.push(copie);
  for (const d of ['coeur', 'themes']) cpSync(join(DS, d), join(copie, d), { recursive: true });
  const texte = readFileSync(join(copie, fichier), 'utf8');
  if (!texte.includes(cherche)) throw new Error(`${fichier} ne contient pas ${cherche}`);
  writeFileSync(join(copie, fichier), texte.replace(cherche, remplace));
  return copie;
}

describe('tokens.css généré', () => {
  it('déclare les mêmes 165 noms, dans le même ordre', async () => {
    const apres = lireTokens((await genererTokens()).css);
    expect(avant.size).toBe(165);
    expect([...apres.keys()]).toEqual([...avant.keys()]);
  });

  it.each(['clair', 'produit'])('donne la même valeur résolue à chaque token, thème %s', async (theme) => {
    const apres = lireTokens((await genererTokens()).css);
    const valeurs = (t: typeof avant) => Object.fromEntries([...t.keys()].map((n) => [n, resoudre(t, n, theme)]));
    expect(valeurs(apres)).toEqual(valeurs(avant));
  });

  it('redéclare les mêmes rôles dans le bloc produit, avec les mêmes alias', async () => {
    expect(Object.fromEntries(lireTokens((await genererTokens()).css))).toEqual(Object.fromEntries(avant));
  });

  it('garde un seul bloc :root et un seul bloc produit, que partage.ts retrouve par leur texte', async () => {
    const { css } = await genererTokens();
    expect(css.split('\n:root {\n')).toHaveLength(2);
    expect(css.split('\n[data-theme="produit"] {\n')).toHaveLength(2);
  });
});

describe('tokens.json généré', () => {
  it('garde la structure et les valeurs d\'avant, plus --figure-numeric qui manquait', async () => {
    const apres = JSON.parse((await genererTokens()).json);
    expect(apres.semantiques.chiffres).toEqual({ numeric: 'tabular-nums' });
    delete apres.semantiques.chiffres;
    delete apres.meta.genere;
    expect(apres).toEqual(JSON.parse(lire(DS, 'outils/reference/tokens.json')));
  });
});

it('les fichiers du site sont exactement ceux que donnent les sources', async () => {
  const { css, json } = await genererTokens();
  expect(lire(DS, '../src/styles/tokens.css')).toBe(css);
  expect(lire(DS, '../src/styles/tokens.json')).toBe(json);
});

it('liste les tokens dépréciés avec leur raison', async () => {
  const { deprecies } = await genererTokens();
  expect(Object.keys(deprecies).sort()).toEqual(['--blur-halo', '--color-halo', '--grid-desktop-columns', '--grid-desktop-container', '--grid-desktop-gutter', '--grid-mobile-columns', '--grid-mobile-gutter', '--grid-mobile-viewport']);
  expect(deprecies['--grid-desktop-gutter']).toContain('--space-300');
});

describe('une source fausse arrête la génération', () => {
  it('alias vers un token absent', async () => {
    await expect(genererTokens(sourcesModifiees('themes/seuil/clair.tokens.json', '{neutral.50}', '{neutral.55}'))).rejects.toThrow(/neutral\.55/);
  });
  it('hex et composantes différents', async () => {
    await expect(genererTokens(sourcesModifiees('themes/seuil/primitives.tokens.json', '#F3F4F4', '#F3F4F5'))).rejects.toThrow(/neutral-50.*#F3F4F5/s);
  });
  it('type inconnu', async () => {
    await expect(genererTokens(sourcesModifiees('themes/seuil/primitives.tokens.json', '"$type": "shadow"', '"$type": "ombre"'))).rejects.toThrow(/--shadow-sm : type ombre/);
  });
  it('rôle de couleur absent du thème sombre', async () => {
    await expect(genererTokens(sourcesModifiees('themes/seuil/sombre.tokens.json', '"ring"', '"anneau"'))).rejects.toThrow(/--color-focus-ring/);
  });
});
