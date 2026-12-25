import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { enPx, lireTokens, resoudre } from '../inventaire/inventaire.ts';
import { genererTokens, type NomTheme, THEMES } from './build.ts';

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
  for (const d of ['coeur', 'metier', 'themes']) cpSync(join(DS, d), join(copie, d), { recursive: true });
  const texte = readFileSync(join(copie, fichier), 'utf8');
  if (!texte.includes(cherche)) throw new Error(`${fichier} ne contient pas ${cherche}`);
  writeFileSync(join(copie, fichier), texte.replace(cherche, remplace));
  return copie;
}

// Les tokens ajoutés depuis, avec leur valeur claire écrite à la main. Les états du cœur reprennent les valeurs des états de décision.
const AJOUTS: Record<string, string> = {
  '--color-state-success-text': '#0B6B4A', '--color-state-success-bg': '#DFF3EA',
  '--color-state-danger-text': '#B3261E', '--color-state-danger-bg': '#FBE7E4',
  '--color-state-warning-text': '#8A5A00', '--color-state-warning-bg': '#FAEFD6',
  '--size-row-header': '40px', '--size-row-static': '48px', '--size-row-interactive': '56px',
  '--color-gauge-danger': '#B3261E',
  '--space-150': '12px', '--space-250': '20px', '--space-350': '28px',
  '--weight-regular': '400', '--weight-medium': '500', '--weight-semibold': '600',
  '--border-thin': '1px', '--border-thick': '2px',
  '--alpha-white-08': 'rgb(255 255 255 / 0.08)', '--alpha-white-14': 'rgb(255 255 255 / 0.14)',
  '--alpha-white-60': 'rgb(255 255 255 / 0.60)', '--alpha-white-80': 'rgb(255 255 255 / 0.80)',
  '--alpha-neutral-900-92': 'rgb(18 21 22 / 0.92)', '--alpha-green-300-14': 'rgb(95 224 168 / 0.14)',
  '--alpha-red-300-14': 'rgb(255 138 128 / 0.14)', '--alpha-amber-300-14': 'rgb(245 196 81 / 0.14)',
  '--color-bg-inverse': '#121516', '--color-text-inverse': '#F3F4F4',
  '--size-control-2xs': '24px', '--size-control-xs': '28px', '--size-control-sm': '32px',
  '--size-control-md': '40px', '--size-control-lg': '48px', '--size-control-xl': '56px',
  '--size-icon-sm': '14px', '--size-icon-md': '16px', '--size-icon-lg': '20px',
  '--measure-title': '880px', '--measure-text': '640px',
  '--layer-menu': '5', '--layer-floating': '10',
  '--duration-fast': '150ms', '--duration-base': '200ms', '--duration-slow': '250ms',
  '--easing-standard': 'cubic-bezier(0.25, 0.1, 0.25, 1)', '--tracking-caps': '0.08em',
};
// Rôles d'avant écrits depuis en alias d'un voile : même valeur, clair puis produit.
const ALIAS: Record<string, [string, string]> = {
  '--color-bg-glass': ['var(--alpha-white-60)', 'var(--alpha-white-08)'],
  '--color-border-glass': ['var(--alpha-white-80)', 'var(--alpha-white-14)'],
};

// Valeurs changées depuis, exprès : la référence est corrigée avant la comparaison.
// 21/12/2026 : texte secondaire du thème produit en neutral-300 (6:1 se lisait mal en 14 px sur le verre).
const MODIFIES: Record<string, Partial<Record<'clair' | 'produit', string>>> = {
  '--color-text-secondary': { produit: 'var(--neutral-300)' },
};
for (const [nom, valeurs] of Object.entries(MODIFIES)) avant.set(nom, { ...avant.get(nom)!, ...valeurs });

describe('tokens.css généré', () => {
  it('garde les 165 noms d\'avant, et n\'ajoute que les noms prévus, avec leur valeur', async () => {
    const apres = lireTokens((await genererTokens()).css);
    expect(avant.size).toBe(165);
    expect([...avant.keys()].filter((n) => !apres.has(n))).toEqual([]);
    const ajoutes = [...apres.keys()].filter((n) => !avant.has(n));
    expect(Object.fromEntries(ajoutes.map((n) => [n, resoudre(apres, n, 'clair')]))).toEqual(AJOUTS);
  });

  it.each(['clair', 'produit'])('donne la même valeur résolue à chaque token d\'avant, thème %s', async (theme) => {
    const apres = lireTokens((await genererTokens()).css);
    // Une taille de texte passée en rem garde sa valeur : 1.5rem vaut 24px.
    const valeurs = (t: typeof avant) => Object.fromEntries([...avant.keys()].map((n) => [n, enPx(resoudre(t, n, theme))]));
    expect(valeurs(apres)).toEqual(valeurs(avant));
  });

  it('écrit les états de décision en alias des états du cœur, dans chaque bloc de thème', async () => {
    const apres = lireTokens((await genererTokens()).css);
    for (const [metier, coeur] of [['accepted', 'success'], ['refused', 'danger'], ['pending', 'warning']]) {
      for (const partie of ['text', 'bg']) {
        const alias = `var(--color-state-${coeur}-${partie})`;
        expect(apres.get(`--color-state-${metier}-${partie}`)).toEqual({ clair: alias, produit: alias });
      }
    }
  });

  it('garde tels quels les autres tokens d\'avant, alias compris', async () => {
    const apres = lireTokens((await genererTokens()).css);
    const enPxPartout = (v: Record<string, string> | undefined) => v && Object.fromEntries(Object.entries(v).map(([theme, x]) => [theme, enPx(x)]));
    const sansEtats = (t: typeof avant) => Object.fromEntries([...avant.keys()].filter((n) => !n.startsWith('--color-state-') && !(n in ALIAS)).map((n) => [n, enPxPartout(t.get(n))]));
    expect(sansEtats(apres)).toEqual(sansEtats(avant));
    for (const [nom, [clair, produit]] of Object.entries(ALIAS)) expect(apres.get(nom)).toEqual({ clair, produit });
  });

  it('écrit les tailles et interlignes du texte en rem, et rien d\'autre', async () => {
    const apres = lireTokens((await genererTokens()).css);
    const enRem = [...apres].filter(([, v]) => /rem$/.test(v.clair)).map(([n]) => n);
    expect(enRem).toEqual([...apres.keys()].filter((n) => /^--(display|title|text|figure)-[a-z]+-(size|line)$/.test(n)));
    expect(enRem).toHaveLength(28);
    expect(apres.get('--text-md-size')?.clair).toBe('1rem');
    expect(apres.get('--display-xl-line')?.clair).toBe('5.5rem');
    expect(apres.get('--text-xs-size')?.clair).toBe('0.75rem');
  });

  it('garde un seul bloc :root et un seul bloc produit, que partage.ts retrouve par leur texte', async () => {
    const { css } = await genererTokens();
    expect(css.split('\n:root {\n')).toHaveLength(2);
    expect(css.split('\n[data-theme="produit"] {\n')).toHaveLength(2);
  });
});

describe('tokens.json généré', () => {
  it('garde la structure et les valeurs d\'avant', async () => {
    const reference = JSON.parse(lire(DS, 'outils/reference/tokens.json'));
    reference.semantiques.color['color/text/secondary'].sombre = { ref: 'neutral/300', hex: '#BFC4C6' };
    expect(JSON.parse((await genererTokens()).json)).toMatchObject(reference);
  });

  it('contient aussi chaque ajout', async () => {
    const { semantiques } = JSON.parse((await genererTokens()).json);
    expect(semantiques.chiffres).toEqual({ numeric: 'tabular-nums' });
    expect(semantiques.color['color/state/danger/bg']).toEqual({ clair: { ref: 'red/100', hex: '#FBE7E4' }, sombre: { ref: 'red/300', hex: '#FF8A80', alpha: 0.14 } });
    expect(semantiques.color['color/state/refused/bg']).toEqual(semantiques.color['color/state/danger/bg']);
    expect(semantiques.tailles.row).toEqual({ header: 40, static: 48, interactive: 56 });
    expect(semantiques.tailles.icon).toEqual({ sm: 14, md: 16, lg: 20 });
    expect([semantiques.measure, semantiques.layer]).toEqual([{ title: 880, text: 640 }, { menu: 5, floating: 10 }]);
    expect(semantiques.color['color/bg/inverse']).toEqual({ clair: { ref: 'neutral/900', hex: '#121516' }, sombre: { ref: 'neutral/50', hex: '#F3F4F4' } });
  });
});

it('les fichiers du site sont exactement ceux que donnent les sources', async () => {
  const { css, json } = await genererTokens();
  expect(lire(DS, '../src/styles/tokens.css')).toBe(css);
  expect(lire(DS, '../src/styles/tokens.json')).toBe(json);
});

describe('thème neutre', () => {
  it('le fichier généré est exactement celui que donnent les sources', async () => {
    expect(lire(DS, 'genere/neutre/tokens.css')).toBe((await genererTokens(DS, 'neutre')).css);
  });

  it('remplit les mêmes rôles que Seuil, en clair et en sombre', async () => {
    // Les couleurs brutes sont propres à chaque thème ; tout le reste doit porter le même nom.
    const roles = async (theme: NomTheme) => {
      const tokens = [...lireTokens((await genererTokens(DS, theme)).css)].filter(([n]) => !/^--(neutral|cyan|green|red|amber|blue|orange|yellow|alpha)-/.test(n));
      return Object.fromEntries(tokens.map(([n, v]) => [n, Object.keys(v).sort()]));
    };
    expect(await roles('neutre')).toEqual(await roles('seuil'));
  });

  it('ne reprend aucune couleur de marque de Seuil', async () => {
    expect((await genererTokens(DS, 'neutre')).css).not.toMatch(/cyan|Urbanist|Geist/);
    expect(Object.keys(THEMES)).toEqual(['seuil', 'neutre']);
  });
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
  it('état de décision vers un état du cœur absent', async () => {
    await expect(genererTokens(sourcesModifiees('metier/tokens/decision.tokens.json', '{color.state.danger.text}', '{color.state.error.text}'))).rejects.toThrow(/error\.text/);
  });
  it('rôle de couleur absent du thème sombre', async () => {
    await expect(genererTokens(sourcesModifiees('themes/seuil/sombre.tokens.json', '"ring"', '"anneau"'))).rejects.toThrow(/--color-focus-ring/);
  });
});
