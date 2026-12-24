// Génère, à partir des sources DTCG (coeur/tokens, metier/tokens et themes/<nom>) :
// - src/styles/tokens.css et tokens.json, pour le thème Seuil, que lit l'outil ;
// - design-system/genere/<nom>/tokens.css, pour chaque autre thème.
// Style Dictionary fusionne les fichiers, résout les alias et transforme les valeurs ; ce script écrit les deux blocs CSS,
// un par thème, sous la forme que lit l'outil.
// Usage : npm run ds:tokens
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import StyleDictionary, { type TransformedToken } from 'style-dictionary';

const DS = join(import.meta.dirname, '..');
const SITE = join(DS, '..', 'src', 'styles');
const PRODUIT = '[data-theme="produit"]';
const COMMANDE = 'npm run ds:tokens';

interface Theme { nom: string; sombre: string; entete: string[] }
/** Un thème donne ses valeurs aux rôles. « sombre » est le sélecteur de son bloc sombre. */
export const THEMES = {
  seuil: {
    nom: 'Seuil',
    sombre: PRODUIT,
    entete: [
      `Seuil, tokens de design. Site clair par défaut, produit sombre avec ${PRODUIT}. Fichier généré par ${COMMANDE}, ne pas modifier.`,
      'Seuil est une entreprise fictive, conçue comme démonstration.',
    ],
  },
  neutre: {
    nom: 'Neutre',
    // « produit » en plus de « sombre » : les écrans de Seuil s'affichent dans ce thème sans changer une ligne.
    sombre: `${PRODUIT}, [data-theme="sombre"]`,
    entete: [`Thème neutre, tokens de design. Clair par défaut, sombre avec [data-theme="sombre"]. Fichier généré par ${COMMANDE}, ne pas modifier.`],
  },
} satisfies Record<string, Theme>;
export type NomTheme = keyof typeof THEMES;

// Ordre et titres des blocs de tokens.css. Un token hors de ces groupes arrête la génération.
const SECTIONS: [titre: string, groupes: string[]][] = [
  ['Primitives', ['neutral', 'cyan', 'green', 'red', 'amber', 'blue', 'orange', 'yellow', 'alpha']],
  ['Sémantiques, site clair', ['color']],
  ['Typographie', ['font', 'display', 'title', 'text', 'figure']],
  ['Espacements, base 8 avec demi-pas de 4', ['space']],
  ['Rayons', ['radius']],
  ['Ombres et verre', ['shadow', 'blur']],
  ['Traits, graisses et mouvement', ['border', 'weight', 'duration', 'easing']],
  ['Tailles : lignes, contrôles, icônes et mesures de texte', ['size', 'measure']],
  ['Interlettrage et plans', ['tracking', 'layer']],
  ['Grille', ['grid', 'target']],
];
// Aucun type DTCG ne décrit font-variant-numeric : ce token est ajouté ici, à la suite des chiffres.
const HORS_DTCG = { nom: '--figure-numeric', groupe: 'figure', valeur: 'tabular-nums' };

interface Couleur { colorSpace: string; components: number[]; alpha?: number; hex: string }
interface Dimension { value: number; unit: string }
interface Ombre { color: Couleur; offsetX: Dimension; offsetY: Dimension; blur: Dimension; spread: Dimension }

const canaux = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

function couleur(c: Couleur, nom: string): string {
  // Le format DTCG répète la couleur en composantes et en hex : les deux doivent dire la même chose.
  const composantes = c.components.map((x) => Math.round(x * 255));
  if (c.colorSpace !== 'srgb' || composantes.some((x, i) => x !== canaux(c.hex)[i])) {
    throw new Error(`--${nom} : les composantes (${composantes.join(' ')}) et l'hex (${c.hex}) donnent deux couleurs différentes`);
  }
  return c.alpha === undefined ? c.hex : `rgb(${composantes.join(' ')} / ${c.alpha.toFixed(2)})`;
}
// Tailles et interlignes du texte : en px dans les sources, comme dans la maquette ; en rem dans le CSS, pour suivre la
// taille de police choisie dans le navigateur. 16 px est la taille par défaut des navigateurs.
const PX_PAR_REM = 16;
const TEXTE = /^(display|title|text|figure)-[a-z]+-(size|line)$/;
const dimension = (d: Dimension, nom = '') =>
  d.value === 0 ? '0' : TEXTE.test(nom) && d.unit === 'px' ? `${d.value / PX_PAR_REM}rem` : `${d.value}${d.unit}`;

const EN_CSS: Record<string, (valeur: never, nom: string) => string> = {
  color: couleur,
  dimension,
  shadow: (o: Ombre, nom) => [o.offsetX, o.offsetY, o.blur, ...(o.spread.value ? [o.spread] : [])].map((d) => dimension(d)).concat(couleur(o.color, nom)).join(' '),
  fontFamily: (f: string[]) => f.map((x) => (x.includes(' ') ? `'${x}'` : x)).join(', '),
  fontWeight: String,
  duration: (d: Dimension) => `${d.value}${d.unit}`,
  cubicBezier: (c: number[]) => `cubic-bezier(${c.join(', ')})`,
  // Une dimension DTCG s'écrit en px ou en rem : l'interlettrage, en em, est donc un nombre auquel on rend son unité.
  number: (n: number, nom) => ((nom.endsWith('-tracking') || nom.startsWith('tracking-')) && n !== 0 ? `${n}em` : String(n)),
};

function enCss(type: string | undefined, valeur: unknown, nom: string): string {
  const ecrire = EN_CSS[type ?? ''];
  if (!ecrire) throw new Error(`--${nom} : type ${type ?? 'absent'} non pris en charge`);
  return ecrire(valeur as never, nom);
}

StyleDictionary.registerTransform({ name: 'ds/nom', type: 'name', transform: (t) => t.path.join('-') });
StyleDictionary.registerTransform({
  name: 'ds/css',
  type: 'value',
  transitive: true,
  // Un alias arrive ici déjà transformé, en texte.
  filter: (t) => typeof t.$value !== 'string',
  transform: (t) => enCss(t.$type, t.$value, t.path.join('-')),
});

async function lireTheme(racine: string, nom: NomTheme, theme: 'clair' | 'sombre'): Promise<TransformedToken[]> {
  const sd = new StyleDictionary({
    include: ['coeur/tokens/*.tokens.json', `themes/${nom}/primitives.tokens.json`].map((f) => join(racine, f).replaceAll('\\', '/')),
    // Le métier vient avec le thème : ses états sont des alias, écrits dans chaque bloc de thème. Déclarés dans :root seul, ils
    // y seraient résolus, et un conteneur sombre recevrait la couleur claire.
    source: [`themes/${nom}/${theme}.tokens.json`, 'metier/tokens/*.tokens.json'].map((f) => join(racine, f).replaceAll('\\', '/')),
    platforms: { css: { transforms: ['ds/nom', 'ds/css'] } },
    log: { verbosity: 'verbose' },
  });
  const { allTokens } = await sd.getPlatformTokens('css');
  // Style Dictionary ignore une erreur levée dans une transformation et garde la valeur brute (« [object Object] » dans le CSS).
  // La conversion est donc refaite ici, où l'erreur arrête la génération.
  for (const t of allTokens) if (typeof t.original.$value !== 'string') enCss(t.$type, t.original.$value, t.name);
  return allTokens;
}

/** Alias simple : « {neutral.50} » donne « var(--neutral-50) ». Toute autre valeur est écrite telle quelle. */
function valeurCss(t: TransformedToken): string {
  const alias = typeof t.original.$value === 'string' && t.original.$value.match(/^\{([^{}]+)\}$/);
  return alias ? `var(--${alias[1].replaceAll('.', '-')})` : String(t.$value);
}

/** Les clés entières d'un objet JavaScript passent devant les autres (« 100 » avant « 050 ») : on remet l'échelle en ordre. */
function enOrdre(tokens: TransformedToken[]): TransformedToken[] {
  const echelle = tokens.every((t) => /^\d+$/.test(t.path.at(-1)!));
  return echelle ? [...tokens].sort((a, b) => Number(a.path.at(-1)) - Number(b.path.at(-1))) : tokens;
}

const imbriquer = (entrees: [string[], unknown][]) => {
  const racine: Record<string, unknown> = {};
  for (const [chemin, valeur] of entrees) {
    let o = racine;
    for (const cle of chemin.slice(0, -1)) o = (o[cle] ??= {}) as Record<string, unknown>;
    o[chemin.at(-1)!] = valeur;
  }
  return racine;
};

export async function genererTokens(racine = DS, nomTheme: NomTheme = 'seuil'): Promise<{ css: string; json: string; deprecies: Record<string, string> }> {
  const theme = THEMES[nomTheme];
  const clair = await lireTheme(racine, nomTheme, 'clair');
  const sombre = (await lireTheme(racine, nomTheme, 'sombre')).filter((t) => t.path[0] === 'color');
  const groupe = (nom: string) => enOrdre(clair.filter((t) => t.path[0] === nom));
  const roles = groupe('color');

  // Chaque thème doit remplir les mêmes rôles : un rôle oublié garderait en silence la valeur de l'autre thème.
  const noms = (l: TransformedToken[]) => new Set(l.map((t) => t.name));
  const ecart = [...noms(roles).symmetricDifference(noms(sombre))].map((n) => `--${n}`);
  if (ecart.length) throw new Error(`Rôles présents dans un seul thème : ${ecart.join(', ')}`);
  const ranges = new Set(SECTIONS.flatMap(([, g]) => g));
  const egares = clair.filter((t) => !ranges.has(t.path[0]));
  if (egares.length) throw new Error(`Tokens sans section dans tokens.css : ${egares.map((t) => `--${t.name}`).join(', ')}`);

  const ligne = (t: TransformedToken) => `  --${t.name}: ${valeurCss(t)};`;
  const section = ([titre, groupes]: (typeof SECTIONS)[number]) =>
    [`  /* ${titre} */`, ...groupes.flatMap((g) => [...groupe(g).map(ligne), ...(g === HORS_DTCG.groupe ? [`  ${HORS_DTCG.nom}: ${HORS_DTCG.valeur};`] : [])])].join('\n');
  const css = `${theme.entete.map((l) => `/* ${l} */`).join('\n')}

:root {
${SECTIONS.map(section).join('\n\n')}
}

${theme.sombre} {
  /* Sémantiques, produit sombre */
${sombre.map(ligne).join('\n')}
}
`;

  // Export JSON : la structure d'avant la génération, plus les tailles.
  const brut = (t: TransformedToken) => (t.$type === 'dimension' ? (t.original.$value as Dimension).value : t.$type === 'fontWeight' || t.$type === 'number' ? t.original.$value : t.$value);
  const primitivesCouleur = SECTIONS[0][1].flatMap(groupe);
  // Les voiles (alpha) répètent l'hex d'une couleur opaque : « ref » désigne toujours cette dernière.
  const parHex = new Map(primitivesCouleur.filter((t) => (t.original.$value as Couleur).alpha === undefined).map((t) => [(t.original.$value as Couleur).hex, t]));
  // « ref » nomme la couleur opaque : un alias est suivi jusqu'à sa primitive, dans son thème.
  const role = (t: TransformedToken, theme: TransformedToken[]): { ref: string; hex: string; alpha?: number } => {
    const alias = valeurCss(t).match(/^var\(--(.+)\)$/);
    if (alias) return role([...theme, ...primitivesCouleur].find((x) => x.name === alias[1])!, theme);
    const c = t.original.$value as Couleur;
    const source = parHex.get(c.hex);
    if (!source) throw new Error(`--${t.name} : couleur absente des primitives`);
    return { ref: source.path.join('/'), hex: c.hex, ...(c.alpha === undefined ? {} : { alpha: c.alpha }) };
  };
  const feuille = (l: TransformedToken[], depuis = 0): [string[], unknown][] => l.map((t) => [t.path.slice(depuis), brut(t)]);
  const typographie = ['display', 'title', 'text', 'figure'].flatMap(groupe).map((t): [string[], unknown] => {
    const propriete = t.path[2];
    const valeur = propriete === 'family' ? valeurCss(t).match(/--font-(\w+)/)![1] : propriete === 'tracking' ? String(t.$value) : brut(t);
    return [[`${t.path[0]}/${t.path[1]}`, propriete], valeur];
  });
  const json = {
    meta: {
      nom: theme.nom,
      note: 'Seuil est une entreprise fictive, conçue comme démonstration.',
      genere: `Fichier généré par ${COMMANDE}, ne pas modifier.`,
      themes: { clair: ':root', sombre: theme.sombre },
      nommage_css: 'le nom du token avec les / remplacés par des -, préfixé par --',
    },
    primitives: {
      color: imbriquer(feuille(primitivesCouleur)),
      ...imbriquer(feuille(['space', 'radius', 'shadow', 'blur', 'font', 'border', 'weight', 'duration', 'easing'].flatMap(groupe))),
    },
    semantiques: {
      color: Object.fromEntries(roles.map((t) => [t.path.join('/'), { clair: role(t, roles), sombre: role(sombre.find((s) => s.name === t.name)!, sombre) }])),
      typographie: imbriquer(typographie),
      chiffres: { numeric: HORS_DTCG.valeur },
      grille: imbriquer(feuille(groupe('grid'), 1)),
      cible_tactile_min: brut(groupe('target')[0]),
      tailles: imbriquer(feuille(groupe('size'), 1)),
      ...imbriquer(feuille(['measure', 'tracking', 'layer'].flatMap(groupe))),
    },
  };

  const deprecies = Object.fromEntries(clair.filter((t) => t.original.$deprecated).map((t) => [`--${t.name}`, String(t.original.$deprecated)]));
  return { css, json: `${JSON.stringify(json, null, 2)}\n`, deprecies };
}

if (import.meta.main) {
  const { css, json } = await genererTokens();
  const fichiers = [[join(SITE, 'tokens.css'), css], [join(SITE, 'tokens.json'), json]];
  for (const nom of (Object.keys(THEMES) as NomTheme[]).filter((n) => n !== 'seuil')) {
    fichiers.push([join(DS, 'genere', nom, 'tokens.css'), (await genererTokens(DS, nom)).css]);
  }
  let changes = 0;
  for (const [chemin, contenu] of fichiers) {
    if (existsSync(chemin) && readFileSync(chemin, 'utf8').replaceAll('\r\n', '\n') === contenu) continue;
    mkdirSync(dirname(chemin), { recursive: true });
    writeFileSync(chemin, contenu);
    changes += 1;
  }
  console.log(changes ? `${changes} fichier(s) écrit(s).` : 'Tous les fichiers générés sont déjà à jour.');
}
