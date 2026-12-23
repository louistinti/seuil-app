import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { inventorier } from '../inventaire/inventaire.ts';
import { verifier } from './verifier.ts';

const ECHANTILLON = join(import.meta.dirname, 'echantillon');
const RACINE = join(import.meta.dirname, '..', '..');
const lancer = (cwd: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(import.meta.dirname, 'verifier.ts'), ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, sortie: JSON.parse(r.stdout) };
};

describe('échantillon dont la réponse est connue', () => {
  it('trouve chaque faute, à sa ligne, et ne suggère que ce qui est fondé', async () => {
    const { erreurs } = await verifier(ECHANTILLON, ['src/components/Fautes.astro']);
    expect(erreurs.map((e) => [e.ligne, e.regle, e.trouve, e.utiliser])).toEqual([
      // .panneau porte data-theme="produit" : le fond de page y vaut neutral-900.
      [10, 'primitive-couleur', 'background: var(--neutral-900)', ['--color-bg-page']],
      [11, 'valeur-en-dur', 'padding: 24px', ['--space-300']],
      [12, 'valeur-en-dur', 'border-radius: 8px', ['--radius-sm']],
      // --space-600 a la même valeur, mais c'est un espacement.
      [13, 'valeur-en-dur', 'height: 48px', []],
      [14, 'token-inconnu', '--color-text-primry', ['--color-text-primary']],
      [14, 'valeur-en-dur', 'border: 1px', []],
      // Thème du conteneur inconnu : --color-bg-page ne vaut neutral-900 que dans le thème produit.
      [18, 'primitive-couleur', 'background: var(--neutral-900)', []],
      [19, 'valeur-en-dur', 'color: #00667F', ['--color-accent-text']],
      [20, 'token-deprecie', '--grid-desktop-gutter', ['--space-300']],
      [21, 'valeur-en-dur', 'margin-top: -16px', []],
      [22, 'valeur-en-dur', 'min-height: 44px', ['--target-min']],
      // Un chiffre de différence n'est pas une faute de frappe : --cyan-800 serait une autre couleur.
      [23, 'token-inconnu', '--cyan-850', []],
      [27, 'valeur-en-dur', 'font-size: 24px', ['--title-sm-size', '--figure-md-size']],
      // La taille n'est pas un token : rien ne dit que cette graisse est celle d'un titre.
      [28, 'valeur-en-dur', 'font-weight: 600', []],
      [33, 'valeur-en-dur', 'font-weight: 400', ['--text-md-weight']],
      // --text-md-line vaut 24px, pas 20px.
      [34, 'valeur-en-dur', 'line-height: 20px', []],
      [35, 'valeur-en-dur', 'transition: 0.2s', []],
      [40, 'valeur-en-dur', 'gap: 20px', []],
      [44, 'valeur-en-dur', 'media: 600px', []],
    ]);
  });

  it('explique chaque absence de suggestion', async () => {
    const { erreurs } = await verifier(ECHANTILLON, ['src/components/Fautes.astro']);
    for (const e of erreurs) expect(Boolean(e.note), `ligne ${e.ligne}`).toBe(e.utiliser.length !== 1);
    expect(erreurs.find((e) => e.ligne === 13)!.note).toContain('--space-600');
    expect(erreurs.find((e) => e.ligne === 18)!.note).toMatch(/--color-bg-page.*produit/);
  });

  it('propose les traits et graisses quand le thème les déclare, et cite les plans et tailles sans les imposer', async () => {
    const copie = mkdtempSync(join(tmpdir(), 'ds-'));
    try {
      cpSync(ECHANTILLON, copie, { recursive: true });
      const tokens = join(copie, 'src/styles/tokens.css');
      writeFileSync(tokens, readFileSync(tokens, 'utf8').replace(':root {', ':root {\n  --border-thin: 1px;\n  --layer-floating: 10;\n  --weight-semibold: 600;\n  --size-control-lg: 48px;'));
      writeFileSync(join(copie, 'src/components/Nouveaux.astro'), '<style>\n  .a { border-top: 1px solid var(--color-text-primary); }\n  .b { z-index: 10; }\n  .c { font-weight: 600; }\n  .d { height: 48px; }\n</style>\n');
      const { erreurs } = await verifier(copie, ['src/components/Nouveaux.astro']);
      expect(erreurs.map((e) => [e.trouve, e.utiliser])).toEqual([
        ['border-top: 1px', ['--border-thin']],
        ['z-index: 10', []],
        ['font-weight: 600', ['--weight-semibold']],
        ['height: 48px', []],
      ]);
      expect(erreurs[1].note).toContain('--layer-floating');
      expect(erreurs.at(-1)!.note).toContain('--size-control-lg');
    } finally {
      rmSync(copie, { recursive: true, force: true });
    }
  });

  it('admet les ruptures documentées et les compte', async () => {
    expect((await verifier(ECHANTILLON, ['src/components'])).rupturesAdmises).toBe(3);
  });

  it('contrôle les noms lus par un script', async () => {
    const { erreurs } = await verifier(ECHANTILLON, ['src/lib']);
    expect(erreurs.map((e) => [e.ligne, e.regle, e.trouve, e.utiliser])).toEqual([
      [2, 'token-deprecie', '--grid-desktop-gutter', ['--space-300']],
      [2, 'token-inconnu', '--color-bg-pge', ['--color-bg-page']],
      // Le nom proche existe, mais il est déprécié.
      [2, 'token-inconnu', '--grid-desktop-guter', []],
    ]);
  });
});

describe('ligne de commande', () => {
  const copies: string[] = [];
  afterAll(() => copies.forEach((c) => rmSync(c, { recursive: true, force: true })));

  it('rend 0 sur un fichier propre', () => {
    const { code, sortie } = lancer(ECHANTILLON, 'src/components/Propre.astro');
    expect([code, sortie.total, sortie.erreurs]).toEqual([0, 0, []]);
  });
  it('rend 1 avec des erreurs, et compte par règle', () => {
    const { code, sortie } = lancer(ECHANTILLON, '.\\src\\components\\Fautes.astro');
    expect(code).toBe(1);
    expect(sortie.total).toBe(19);
    expect(sortie.parRegle).toEqual({ 'valeur-en-dur': 14, 'token-inconnu': 2, 'token-deprecie': 1, 'primitive-couleur': 2 });
  });
  it.each([
    ['chemin absent', 'src/components/Absent.astro'],
    ['fichier hors du périmètre', 'src/styles/tokens.css'],
  ])('rend 2 : %s', (_, chemin) => {
    const { code, sortie } = lancer(ECHANTILLON, chemin);
    expect(code).toBe(2);
    expect(sortie.erreurOutil).toContain(chemin);
  });
  it('rend 2 quand un style ne se lit pas', () => {
    const copie = mkdtempSync(join(tmpdir(), 'ds-'));
    copies.push(copie);
    cpSync(ECHANTILLON, copie, { recursive: true });
    writeFileSync(join(copie, 'src/styles/casse.css'), '.a { color: red');
    const { code, sortie } = lancer(copie);
    expect(code).toBe(2);
    expect(sortie.erreurOutil).toMatch(/Unclosed block/);
  });
});

it('rapporte toutes les valeurs en dur et primitives de l\'inventaire du site, ruptures admises à part', async () => {
  const inv = inventorier(RACINE);
  const { erreurs, rupturesAdmises } = await verifier(RACINE);
  const nombre = (regle: string) => erreurs.filter((e) => e.regle === regle).length;
  expect(nombre('valeur-en-dur') + rupturesAdmises).toBe(inv.valeursEnDur.length);
  expect(nombre('primitive-couleur')).toBe(inv.primitivesDirectes.length);
  // Aucune suggestion ne renvoie vers un nom absent, déprécié ou vers une primitive de couleur.
  const declares = new Set(inv.tokens.map((t) => t.nom));
  for (const nom of erreurs.flatMap((e) => e.utiliser)) {
    expect(declares.has(nom), nom).toBe(true);
    expect(nom).not.toMatch(/^--(neutral|cyan|green|red|amber|alpha|grid|halo)-/);
  }
});
