// Inventaire des tokens tels que le code les utilise.
// Parcourt src/**/*.astro et src/**/*.css : usages de chaque var(--…), valeurs en dur (fichier et ligne), tokens jamais
// utilisés, variables déclarées hors de tokens.css. Les fichiers .ts sont lus à part, pour ne pas déclarer « jamais
// utilisé » un token qu'un script consomme.
// Usage : npm run ds:inventaire (écrit inventaire.json et inventaire.md à côté de ce fichier).
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss, { type ChildNode, type Container, type Declaration } from 'postcss';
import valueParser, { type Node as Noeud } from 'postcss-value-parser';

export interface Lieu { fichier: string; ligne: number; selecteur: string; propriete: string }
export interface Usage { nom: string; declare: 'tokens.css' | 'local' | 'non'; lieux: Lieu[] }
export interface ValeurEnDur extends Lieu { zone: 'css' | 'gabarit'; categorie: string; valeur: string; memeValeur: string[] }
export interface Derive { nom: string; origine: 'css' | 'attribut style' | 'script'; valeur: string; fichier: string; ligne: number; usages: number }
export interface Calcul extends Lieu { valeur: string }
export type Statut = 'utilisé' | 'par alias' | 'typescript' | 'dynamique possible' | 'jamais utilisé';
export interface Token { nom: string; famille: string; valeurs: Record<string, string>; statut: Statut; usages: number }
export interface Inventaire {
  tokens: Token[];
  usages: Usage[];
  valeursEnDur: ValeurEnDur[];
  derives: Derive[];
  nonDeclarees: Usage[];
  primitivesDirectes: (Lieu & { nom: string })[];
  calculs: Calcul[];
  typescript: { references: { nom: string; fichier: string; ligne: number }[]; dynamiques: { motif: string; fichier: string; ligne: number; noms: string[] }[] };
}

const TOKENS = 'src/styles/tokens.css';
// Les primitives de couleur : les échelles (--neutral-900) et les voiles (--alpha-white-60).
const FAMILLES_COULEUR = /^--(?:(?:neutral|cyan|green|red|amber)-\d+|alpha-[\w-]+)$/;
const COULEURS_NOMMEES = new Set(
  'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' '),
);
const FONCTIONS_COULEUR = new Set(['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color']);
const LONGUEUR = /^(px|rem|em|ch|ex|lh|rlh|vw|vh|vmin|vmax|svh|dvh|lvh|cqw|cqi|pt|cm|mm|in)$/i;
const COURBES = new Set(['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear']);
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;

const blanc = (s: string) => s.replace(/[^\n]/g, ' ');
const ligneDe = (texte: string, position: number) => texte.slice(0, position).split('\n').length;
const chemin = (p: string) => p.replaceAll('\\', '/');

/** Remplace les commentaires (HTML, bloc, ligne) par des espaces : positions et numéros de ligne inchangés. */
export function masquerCommentaires(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, blanc)
    .replace(/\/\*[\s\S]*?\*\//g, blanc)
    .replace(/(^|[^:"'`\w])\/\/[^\n]*/g, (tout, avant: string) => avant + ' '.repeat(tout.length - avant.length));
}

/** Découpe un fichier en zones CSS et en un gabarit (le reste, blocs <style> masqués). */
function decouper(fichier: string, source: string) {
  if (fichier.endsWith('.css')) return { styles: [{ css: source, depart: 0 }], gabarit: '' };
  const styles: { css: string; depart: number }[] = [];
  const gabarit = source.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/g, (_, ouvrante: string, css: string, fermante: string, position: number) => {
    styles.push({ css, depart: position + ouvrante.length });
    return ouvrante + blanc(css) + fermante;
  });
  return { styles, gabarit: masquerCommentaires(gabarit) };
}

function categorieLongueur(prop: string): string {
  if (prop.startsWith('--')) return 'dérivé';
  if (/radius/.test(prop)) return 'rayon';
  if (/^(font|line-height|letter-spacing|text-underline|text-indent)/.test(prop)) return 'typographie';
  if (/^(border|outline|stroke|text-decoration)/.test(prop)) return prop === 'outline-offset' ? 'espacement' : 'épaisseur';
  if (/shadow|filter/.test(prop)) return 'effet';
  if (/^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|scroll|transform|translate)/.test(prop)) return 'espacement';
  return 'dimension';
}

type Trouvaille = { valeur: string; categorie: string; position: number };

/** Valeurs littérales d'une déclaration. 0, pourcentages, fr et mots-clés neutres ne comptent pas. */
function litteraux(prop: string, valeur: string): Trouvaille[] {
  const trouves: Trouvaille[] = [];
  const visiter = (noeuds: Noeud[], dans: string) => {
    for (const n of noeuds) {
      const ajouter = (categorie: string, v = texteDe(n)) => trouves.push({ valeur: v, categorie, position: n.sourceIndex });
      if (n.type === 'function') {
        const nom = n.value.toLowerCase();
        if (nom === 'url') continue;
        if (FONCTIONS_COULEUR.has(nom) && !texteDe(n).includes('var(')) ajouter(prop.startsWith('--') ? 'dérivé' : 'couleur');
        else if (/^(cubic-bezier|steps)$/.test(nom)) ajouter('mouvement');
        else visiter(n.nodes, nom);
        continue;
      }
      if (n.type !== 'word') continue;
      const mot = n.value.toLowerCase();
      if (/^#[0-9a-f]{3,8}$/.test(mot)) ajouter(prop.startsWith('--') ? 'dérivé' : 'couleur');
      else if (COULEURS_NOMMEES.has(mot) && !/^(font|animation|transition|grid|view|content)/.test(prop)) ajouter('couleur');
      else if (COURBES.has(mot) && /^(transition|animation)/.test(prop)) ajouter('mouvement');
      else {
        const u = valueParser.unit(mot);
        if (!u || Number(u.number) === 0) continue;
        if (LONGUEUR.test(u.unit)) ajouter(categorieLongueur(prop));
        else if (/^m?s$/.test(u.unit)) ajouter('mouvement');
        else if (u.unit === '%' && dans === 'color-mix') ajouter('opacité');
        else if (u.unit === '' && dans === '') {
          if (prop === 'font-weight') ajouter('graisse');
          else if (prop === 'z-index') ajouter('plan');
          else if (prop === 'opacity' && Number(u.number) !== 1) ajouter('opacité');
          else if (prop === 'line-height') ajouter('typographie');
        }
      }
    }
  };
  visiter(valueParser(valeur).nodes, '');
  return trouves;
}
const texteDe = (n: Noeud) => valueParser.stringify(n).replace(/\s+/g, ' ');

/** Variables lues dans une valeur, y compris dans un repli var(--a, var(--b)). */
function variables(valeur: string): { nom: string; position: number }[] {
  const noms: { nom: string; position: number }[] = [];
  valueParser(valeur).walk((n) => {
    if (n.type === 'function' && n.value.toLowerCase() === 'var') {
      const premier = n.nodes.find((x) => x.type === 'word');
      if (premier) noms.push({ nom: premier.value, position: n.sourceIndex });
    }
  });
  return noms;
}

function selecteurDe(d: ChildNode): string {
  const parties: string[] = [];
  for (let p = d.parent as Container | undefined; p && p.type !== 'root'; p = p.parent as Container | undefined) {
    if (p.type === 'rule') parties.unshift((p as unknown as { selector: string }).selector.replace(/\s+/g, ' '));
    if (p.type === 'atrule') parties.unshift(`@${(p as unknown as { name: string }).name} ${(p as unknown as { params: string }).params}`);
  }
  return parties.join(' ');
}

/** Tokens déclarés, par bloc : « clair » pour :root, sinon la valeur de data-theme. */
export function lireTokens(css: string): Map<string, Record<string, string>> {
  const tokens = new Map<string, Record<string, string>>();
  postcss.parse(css).walkDecls(/^--/, (d) => {
    const selecteur = (d.parent as unknown as { selector: string }).selector;
    const theme = selecteur.match(/data-theme=["']?([\w-]+)/)?.[1] ?? 'clair';
    tokens.set(d.prop, { ...tokens.get(d.prop), [theme]: d.value });
  });
  return tokens;
}

/** Valeur finale d'un token dans un thème, var() résolus. Un thème hérite de « clair ». */
/** Une longueur en rem, ramenée en px (16 px par rem) : 1.5rem et 24px désignent la même taille. Toute autre valeur est rendue telle quelle. */
export const enPx = (v: string) => v.replace(/^(-?\d*\.?\d+)rem$/i, (_, n: string) => `${Number(n) * 16}px`);

export function resoudre(tokens: Map<string, Record<string, string>>, nom: string, theme: string, pile: string[] = []): string {
  if (pile.includes(nom)) throw new Error(`Référence circulaire : ${[...pile, nom].join(' > ')}`);
  const v = tokens.get(nom);
  if (!v) throw new Error(`Token inconnu : ${nom}`);
  return (v[theme] ?? v.clair).replace(/var\((--[\w-]+)\)/g, (_, n: string) => resoudre(tokens, n, theme, [...pile, nom]));
}

function famille(nom: string): string {
  if (FAMILLES_COULEUR.test(nom)) return 'primitive couleur';
  if (/^--(space|radius|shadow|blur|font|border|weight)-/.test(nom)) return 'primitive';
  if (nom.startsWith('--color-')) return 'sémantique couleur';
  if (/^--(display|title|text|figure)-/.test(nom)) return 'typographie';
  if (/^--(size|measure|layer)-/.test(nom)) return 'tailles et plans';
  return 'grille et cibles';
}

const normaliser = (v: string) => v.toLowerCase().replace(/\s+/g, ' ').replace(/^white$/, '#ffffff').replace(/^black$/, '#000000');
const COMPATIBLES: Record<string, RegExp> = {
  couleur: /^--(neutral|cyan|green|red|amber|alpha|color)-/,
  rayon: /^--radius-/,
  espacement: /^--space-/,
  dimension: /^--(space|target|grid|size|measure)-/,
  épaisseur: /^--border-/,
  plan: /^--layer-/,
  typographie: /-(size|line|tracking)$/,
  graisse: /-weight$|^--weight-/,
  'mot-clé': /./,
};

export function inventorier(racine: string): Inventaire {
  const lire = (f: string) => readFileSync(join(racine, f), 'utf8').replaceAll('\r\n', '\n');
  const lister = (motif: string) => globSync(motif, { cwd: racine }).map(chemin).sort();
  const declares = lireTokens(lire(TOKENS));
  const usages = new Map<string, Lieu[]>();
  const valeursEnDur: ValeurEnDur[] = [];
  const derives: Derive[] = [];
  const calculs: Calcul[] = [];

  const memeValeur = (categorie: string, valeur: string) =>
    COMPATIBLES[categorie]
      ? [...declares.keys()].filter((n) => COMPATIBLES[categorie].test(n) && normaliser(resoudre(declares, n, 'clair')) === normaliser(valeur))
      : [];
  // Mot-clé écrit en toutes lettres alors qu'un token le porte (tabular-nums et --figure-numeric).
  const motsCles = new Set([...declares].map(([, v]) => v.clair).filter((v): v is string => Boolean(v) && /^[a-z]+(-[a-z]+)+$/.test(v)));
  const noter = (nom: string, lieu: Lieu) => usages.set(nom, [...(usages.get(nom) ?? []), lieu]);

  for (const fichier of [...lister('src/**/*.astro'), ...lister('src/**/*.css')].sort()) {
    if (fichier === TOKENS) continue;
    const source = lire(fichier);
    const { styles, gabarit } = decouper(fichier, source);

    // 1. Gabarit : attributs style, scripts, frontmatter, attributs SVG.
    const lieu = (position: number, propriete: string): Lieu => ({ fichier, ligne: ligneDe(source, position), selecteur: '', propriete });
    for (const m of gabarit.matchAll(/var\(\s*(--[\w-]+)/g)) noter(m[1], lieu(m.index, 'gabarit'));
    for (const m of gabarit.matchAll(/setProperty\(\s*['"`](--[\w-]+)/g)) {
      derives.push({ nom: m[1], origine: 'script', valeur: 'posée par script', fichier, ligne: ligneDe(source, m.index), usages: 0 });
    }
    for (const m of gabarit.matchAll(/style=(?:\{`|["'])([^`"']*)/g)) {
      for (const d of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) {
        derives.push({ nom: d[1], origine: 'attribut style', valeur: d[2].trim(), fichier, ligne: ligneDe(source, m.index + m[0].indexOf(d[0])), usages: 0 });
      }
    }
    const brutes: Trouvaille[] = [];
    for (const m of gabarit.matchAll(HEX)) {
      const avant = gabarit.slice(Math.max(0, m.index - 7), m.index);
      if (!/(href|for|id)=["'`{]*$/.test(avant)) brutes.push({ valeur: m[0], categorie: 'couleur', position: m.index });
    }
    for (const m of gabarit.matchAll(/\b(?:rgba?|hsla?|oklch)\([^)]*\)/g)) brutes.push({ valeur: m[0], categorie: 'couleur', position: m.index });
    for (const m of gabarit.matchAll(/(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em)\b/g)) {
      if (Number.parseFloat(m[0]) !== 0) brutes.push({ valeur: m[0], categorie: 'gabarit', position: m.index });
    }
    for (const m of gabarit.matchAll(/(?:\b(?:taille|largeur|stroke-width)\s*=\s*["{]?|svgIcone\([^\n]*?,\s*)(\d+(?:\.\d+)?)/g)) {
      brutes.push({ valeur: m[1], categorie: 'attribut', position: m.index });
    }
    for (const b of brutes.sort((a, z) => a.position - z.position)) {
      valeursEnDur.push({ ...lieu(b.position, 'gabarit'), zone: 'gabarit', categorie: b.categorie, valeur: b.valeur, memeValeur: memeValeur(b.categorie, b.valeur) });
    }

    // 2. Styles.
    for (const { css, depart } of styles) {
      const racineCss = postcss.parse(css);
      racineCss.walkAtRules(/^(media|container)$/, (r) => {
        for (const m of r.params.matchAll(/\d*\.?\d+(?:px|rem|em)\b/g)) {
          valeursEnDur.push({ fichier, ligne: ligneDe(source, depart + r.source!.start!.offset), selecteur: `@${r.name} ${r.params}`, propriete: 'media', zone: 'css', categorie: 'rupture', valeur: m[0], memeValeur: [] });
        }
      });
      racineCss.walkDecls((d: Declaration) => {
        const valeur = (d.raws as { value?: { raw?: string } }).value?.raw ?? d.value;
        const debutValeur = depart + d.source!.start!.offset + d.prop.length + (d.raws.between?.length ?? 1);
        const ici = (position: number): Lieu => ({ fichier, ligne: ligneDe(source, debutValeur + position), selecteur: selecteurDe(d), propriete: d.prop });
        for (const v of variables(valeur)) noter(v.nom, ici(v.position));
        for (const l of litteraux(d.prop, valeur)) valeursEnDur.push({ ...ici(l.position), zone: 'css', categorie: l.categorie, valeur: l.valeur, memeValeur: memeValeur(l.categorie, l.valeur) });
        if (motsCles.has(d.value.trim())) valeursEnDur.push({ ...ici(0), zone: 'css', categorie: 'mot-clé', valeur: d.value.trim(), memeValeur: memeValeur('mot-clé', d.value.trim()) });
        if (/calc\(/.test(valeur) && !d.prop.startsWith('--')) calculs.push({ ...ici(0), valeur: d.value });
        if (d.prop.startsWith('--')) derives.push({ nom: d.prop, origine: 'css', valeur: d.value, fichier, ligne: ici(0).ligne, usages: 0 });
      });
    }
  }

  // 3. TypeScript : références directes ('--x') et dynamiques (`--${x}-size`), variables posées par objet de style.
  const references: Inventaire['typescript']['references'] = [];
  const dynamiques: Inventaire['typescript']['dynamiques'] = [];
  for (const fichier of lister('src/**/*.ts').filter((f) => !f.endsWith('.test.ts'))) {
    const source = masquerCommentaires(lire(fichier));
    for (const m of source.matchAll(/['"](--[a-z][\w-]*)['"]/g)) references.push({ nom: m[1], fichier, ligne: ligneDe(source, m.index) });
    // Nom construit : on essaie les chaînes du même fichier. Aucune ne donne un token déclaré : le doute reste (noms vide).
    const chaines = [...source.matchAll(/['"]([\w-]+)['"]/g)].map((c) => c[1]);
    for (const m of source.matchAll(/`(--[\w-]*\$\{[^}]+\}[\w-]*)`/g)) {
      const noms = [...new Set(chaines.map((c) => m[1].replace(/\$\{[^}]+\}/, () => c)))].filter((n) => declares.has(n));
      dynamiques.push({ motif: m[1], fichier, ligne: ligneDe(source, m.index), noms });
    }
    for (const m of source.matchAll(/(?<![\w-])(--[a-z][\w-]*)\s*:/g)) {
      derives.push({ nom: m[1], origine: 'attribut style', valeur: 'calculée en TypeScript', fichier, ligne: ligneDe(source, m.index), usages: 0 });
    }
  }

  // 4. Statut de chaque token : un alias ne compte que si le token qui le porte est lui-même utilisé.
  const atteindre = (departs: Iterable<string>) => {
    const vus = new Set<string>();
    const file = [...departs];
    while (file.length) {
      const nom = file.pop()!;
      if (vus.has(nom) || !declares.has(nom)) continue;
      vus.add(nom);
      for (const v of Object.values(declares.get(nom)!)) file.push(...variables(v).map((x) => x.nom));
    }
    return vus;
  };
  const parCss = atteindre([...usages.keys()]);
  const parTs = atteindre([...references.map((r) => r.nom), ...dynamiques.flatMap((d) => d.noms)]);
  const motifs = dynamiques.filter((d) => !d.noms.length).map((d) => new RegExp(`^${d.motif.replace(/\$\{[^}]+\}/g, '[\\w-]+')}$`));
  const tokens: Token[] = [...declares].map(([nom, valeurs]) => ({
    nom,
    famille: famille(nom),
    valeurs,
    statut: usages.has(nom) ? 'utilisé' : parCss.has(nom) ? 'par alias' : parTs.has(nom) ? 'typescript' : motifs.some((m) => m.test(nom)) ? 'dynamique possible' : 'jamais utilisé',
    usages: usages.get(nom)?.length ?? 0,
  }));

  derives.sort((a, b) => (a.fichier === b.fichier ? a.ligne - b.ligne : a.fichier < b.fichier ? -1 : 1));
  for (const d of derives) d.usages = usages.get(d.nom)?.length ?? 0;
  const locaux = new Set(derives.map((d) => d.nom));
  const liste: Usage[] = [...usages]
    .map(([nom, lieux]) => ({ nom, declare: declares.has(nom) ? ('tokens.css' as const) : locaux.has(nom) ? ('local' as const) : ('non' as const), lieux }))
    .sort((a, b) => (a.nom < b.nom ? -1 : 1));
  return {
    tokens,
    usages: liste,
    valeursEnDur: valeursEnDur.sort((a, b) => (a.fichier === b.fichier ? a.ligne - b.ligne : a.fichier < b.fichier ? -1 : 1)),
    derives,
    nonDeclarees: liste.filter((u) => u.declare === 'non'),
    primitivesDirectes: liste.filter((u) => FAMILLES_COULEUR.test(u.nom)).flatMap((u) => u.lieux.map((l) => ({ nom: u.nom, ...l }))),
    calculs,
    typescript: { references, dynamiques },
  };
}

/** Recompte les var(), longueurs et couleurs hex par simple expression régulière, sans l'analyseur CSS. Un écart = un oubli. */
export function controler(racine: string, inv: Inventaire): { fichier: string; mesure: string; brut: number; analyse: number }[] {
  const longueur = /(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em|vw|vh|ch)\b/gi;
  return [...globSync('src/**/*.astro', { cwd: racine }), ...globSync('src/**/*.css', { cwd: racine })]
    .map(chemin)
    .filter((f) => f !== TOKENS)
    .sort()
    .flatMap((fichier) => {
      // Chaînes de content: exclues (ce n'est pas une valeur), unités de vue exclues du gabarit (attribut sizes).
      const texte = masquerCommentaires(readFileSync(join(racine, fichier), 'utf8').replaceAll('\r\n', '\n')).replace(/content:\s*(['"]).*?\1/g, '');
      const css = fichier.endsWith('.css') ? texte : [...texte.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
      const reste = fichier.endsWith('.css') ? '' : texte.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, '');
      const nonNulles = (t: string, motif = longueur) => [...t.matchAll(motif)].filter((m) => Number.parseFloat(m[0]) !== 0).length;
      const ici = inv.valeursEnDur.filter((v) => v.fichier === fichier);
      return [
        { fichier, mesure: 'var()', brut: [...texte.matchAll(/var\(\s*--/g)].length, analyse: inv.usages.flatMap((u) => u.lieux).filter((l) => l.fichier === fichier).length },
        { fichier, mesure: 'longueurs', brut: nonNulles(css) + nonNulles(reste, /(?<![\w.#-])-?(?:\d+\.?\d*|\.\d+)(?:px|rem|em)\b/g), analyse: ici.filter((v) => /^-?[\d.]+(px|rem|em|vw|vh|ch)$/i.test(v.valeur)).length },
        { fichier, mesure: 'couleurs hex', brut: [...texte.replace(/href="#[^"]*"/g, '').matchAll(HEX)].length, analyse: ici.filter((v) => v.valeur.startsWith('#')).length },
      ];
    });
}

// ---------------------------------------------------------------------------------------------------------------------

const compter = <T>(liste: T[], cle: (x: T) => string) => {
  const c = new Map<string, number>();
  for (const x of liste) c.set(cle(x), (c.get(cle(x)) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
};
const table = (entetes: string[], lignes: (string | number)[][]) =>
  [`| ${entetes.join(' | ')} |`, `|${entetes.map(() => '---').join('|')}|`, ...lignes.map((l) => `| ${l.map((c) => String(c).replaceAll('|', '\\|')).join(' | ')} |`)].join('\n');
const code = (s: string) => `\`${s}\``;
const lieuCourt = (l: { fichier: string; ligne: number }) => `${l.fichier.replace('src/', '')}:${l.ligne}`;

export function enTableau(inv: Inventaire): string {
  const total = inv.usages.reduce((n, u) => n + u.lieux.length, 0);
  const statuts = compter(inv.tokens, (t) => t.statut);
  const parValeur = compter(inv.valeursEnDur.filter((v) => v.zone === 'css'), (v) => `${v.categorie}\u0000${v.valeur}`);
  return `# Inventaire des tokens dans le code de Seuil

Fichier généré par \`npm run ds:inventaire\`, à ne pas modifier à la main. Périmètre : \`src/**/*.astro\` et \`src/**/*.css\`, hors \`tokens.css\` qui est la source. Les fichiers \`.ts\` ne servent qu'au statut des tokens.

Ne sont pas des valeurs en dur : \`0\`, les pourcentages, \`fr\`, \`auto\`, \`transparent\`, \`currentColor\`. Limite connue : une longueur calculée en JavaScript (\`\${x}px\`) n'est pas comptée.

## Chiffres clés

${table(['Mesure', 'Nombre'], [
  ['Tokens déclarés dans `tokens.css`', inv.tokens.length],
  ...statuts.map(([s, n]) => [`Tokens, statut « ${s} »`, n]),
  ['Usages `var(--…)`', total],
  ['Variables distinctes utilisées', inv.usages.length],
  ['Variables utilisées sans être déclarées', inv.nonDeclarees.length],
  ['Usages directs d\'une primitive de couleur', inv.primitivesDirectes.length],
  ['Valeurs en dur dans les styles', inv.valeursEnDur.filter((v) => v.zone === 'css').length],
  ['Valeurs en dur dans le gabarit ou les scripts', inv.valeursEnDur.filter((v) => v.zone === 'gabarit').length],
  ['Variables déclarées hors de `tokens.css`', new Set(inv.derives.map((d) => d.nom)).size],
  ['Calculs locaux `calc()`', inv.calculs.length],
])}

## Valeurs en dur, par catégorie

${table(['Catégorie', 'Nombre'], compter(inv.valeursEnDur, (v) => v.categorie))}

## Valeurs en dur des styles, regroupées

${table(['Catégorie', 'Valeur', 'Nombre', 'Tokens de même valeur', 'Lieux'], parValeur.map(([cle, n]) => {
  const [categorie, valeur] = cle.split('\u0000');
  const ici = inv.valeursEnDur.filter((v) => v.zone === 'css' && v.categorie === categorie && v.valeur === valeur);
  return [categorie, code(valeur), n, ici[0].memeValeur.map(code).join(', ') || 'aucun', ici.map((v) => `${lieuCourt(v)} (${v.propriete})`).join(', ')];
}))}

## Valeurs en dur du gabarit et des scripts

${table(['Lieu', 'Catégorie', 'Valeur'], inv.valeursEnDur.filter((v) => v.zone === 'gabarit').map((v) => [lieuCourt(v), v.categorie, code(v.valeur)]))}

## Tokens déclarés jamais utilisés

${table(['Token', 'Famille', 'Valeur', 'Statut'], inv.tokens.filter((t) => t.statut === 'jamais utilisé' || t.statut === 'dynamique possible').map((t) => [code(t.nom), t.famille, code(t.valeurs.clair), t.statut]))}

Noms construits dans un fichier \`.ts\`, et ce qu'ils donnent : ${inv.typescript.dynamiques.map((d) => `${code(d.motif)} en ${lieuCourt(d)} (${d.noms.map(code).join(', ') || 'non résolu'})`).join(' ; ') || 'aucun'}.

## Tokens lus seulement par du TypeScript

${table(['Token', 'Lieux'], inv.tokens.filter((t) => t.statut === 'typescript').map((t) => [code(t.nom), [...inv.typescript.references.filter((r) => r.nom === t.nom), ...inv.typescript.dynamiques.filter((d) => d.noms.includes(t.nom))].map(lieuCourt).join(', ') || 'par alias']))}

## Variables déclarées hors de tokens.css

${table(['Variable', 'Posée par', 'Valeur', 'Déclarée en', 'Usages'], inv.derives.map((d) => [code(d.nom), d.origine, code(d.valeur), lieuCourt(d), d.usages]))}

## Primitives de couleur utilisées directement

${table(['Primitive', 'Lieu', 'Propriété', 'Sélecteur'], inv.primitivesDirectes.map((p) => [code(p.nom), lieuCourt(p), p.propriete, code(p.selecteur)]))}

## Calculs locaux

${table(['Lieu', 'Propriété', 'Calcul'], inv.calculs.map((c) => [lieuCourt(c), c.propriete, code(c.valeur)]))}

## Usages de chaque variable

${table(['Variable', 'Déclarée', 'Usages', 'Fichiers'], [...inv.usages].sort((a, b) => b.lieux.length - a.lieux.length || (a.nom < b.nom ? -1 : 1)).map((u) => [code(u.nom), u.declare, u.lieux.length, compter(u.lieux, (l) => l.fichier.replace('src/', '')).map(([f, n]) => `${f} (${n})`).join(', ')]))}
`;
}

if (import.meta.main) {
  const racine = process.cwd();
  const inv = inventorier(racine);
  const ecarts = controler(racine, inv).filter((b) => b.brut !== b.analyse);
  if (ecarts.length) {
    console.error('Contrôle croisé en échec, l\'inventaire a manqué ou compté en trop des valeurs :', ecarts);
    process.exit(1);
  }
  writeFileSync(join(import.meta.dirname, 'inventaire.json'), `${JSON.stringify(inv, null, 1)}\n`);
  writeFileSync(join(import.meta.dirname, 'inventaire.md'), enTableau(inv));
  console.table(Object.fromEntries(compter(inv.tokens, (t) => t.statut)));
  console.log(`${inv.usages.reduce((n, u) => n + u.lieux.length, 0)} usages, ${inv.valeursEnDur.length} valeurs en dur, contrôle croisé sans écart.`);
}
