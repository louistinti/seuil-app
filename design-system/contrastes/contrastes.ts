// Contrastes WCAG 2.1 AA de toutes les paires déclarées dans paires.json, pour chaque thème de tokens.css.
// Sort en erreur dès qu'une paire passe sous son seuil. Ne corrige rien.
// Usage : npm run ds:contrastes (ajouter « -- --md » pour écrire contrastes.md).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lireTokens, resoudre } from '../inventaire/inventaire.ts';

export type RVBA = [number, number, number, number];
interface Couche { token: string; alpha?: number; theme?: string }
interface Paire { theme: string; type: 'texte' | 'graphique' | 'exempté'; avant: string; fonds: string[]; usage: string }
export interface Declaration { fonds: Record<string, Couche[]>; paires: Paire[] }
export interface Mesure { theme: string; type: Paire['type']; avant: string; fond: string; usage: string; couleurAvant: string; couleurFond: string; ratio: number; seuil: number; echec: boolean }

const SEUILS = { texte: 4.5, graphique: 3, exempté: 0 } as const;

/** #RGB, #RRGGBB, #RRGGBBAA ou rgb(r g b / a). Toute autre écriture est refusée plutôt que mal lue. */
export function lireCouleur(valeur: string): RVBA {
  const v = valeur.trim().toLowerCase();
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/)?.[1];
  if (hex) {
    const h = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
    const n = (i: number) => Number.parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  const rvb = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[/,]\s*([\d.]+)(%?)\s*)?\)$/);
  if (!rvb) throw new Error(`Couleur non reconnue : ${valeur}`);
  const alpha = rvb[4] === undefined ? 1 : Number(rvb[4]) / (rvb[5] ? 100 : 1);
  return [Number(rvb[1]), Number(rvb[2]), Number(rvb[3]), alpha];
}

/** Pose une couche sur un fond opaque. */
export const poser = (dessus: RVBA, dessous: RVBA): RVBA => {
  const a = dessus[3];
  return [0, 1, 2].map((i) => dessus[i] * a + dessous[i] * (1 - a)).concat(1) as RVBA;
};

function luminance([r, v, b]: RVBA): number {
  const [x, y, z] = [r, v, b].map((c) => c / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * x + 0.7152 * y + 0.0722 * z;
}

export function contraste(a: RVBA, b: RVBA): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

export const enHex = (c: RVBA) => `#${c.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

export function mesurer(css: string, declaration: Declaration): Mesure[] {
  const tokens = lireTokens(css);
  const couleur = (c: Couche, theme: string): RVBA => {
    const [r, v, b, a] = lireCouleur(resoudre(tokens, c.token, c.theme ?? theme));
    return [r, v, b, a * (c.alpha ?? 1)];
  };
  return declaration.paires.flatMap((p) =>
    p.fonds.map((nom) => {
      const pile = declaration.fonds[nom];
      if (!pile) throw new Error(`Fond non déclaré : ${nom}`);
      const couches = pile.map((c) => couleur(c, p.theme));
      if (couches.at(-1)![3] !== 1) throw new Error(`Fond « ${nom} » (${p.theme}) : la dernière couche doit être opaque`);
      const fond = couches.reduceRight((dessous, dessus) => poser(dessus, dessous));
      const avant = poser(couleur({ token: p.avant }, p.theme), fond);
      const ratio = contraste(avant, fond);
      return { theme: p.theme, type: p.type, avant: p.avant, fond: nom, usage: p.usage, couleurAvant: enHex(avant), couleurFond: enHex(fond), ratio, seuil: SEUILS[p.type], echec: ratio < SEUILS[p.type] };
    }),
  );
}

/** Tronqué, jamais arrondi vers le haut : 4,499 s'affiche 4,49. */
export const afficher = (ratio: number) => (Math.floor(ratio * 100) / 100).toFixed(2).replace('.', ',');

function enTableau(mesures: Mesure[]): string {
  const echecs = mesures.filter((m) => m.echec);
  const ligne = (m: Mesure) => `| ${m.echec ? 'Échec' : m.type === 'exempté' ? 'Exempté' : 'Conforme'} | ${m.type} | \`${m.avant}\` ${m.couleurAvant} | ${m.fond} ${m.couleurFond} | ${afficher(m.ratio)} | ${m.seuil ? String(m.seuil).replace('.', ',') : 'sans'} | ${m.usage} |`;
  return `# Contrastes des paires déclarées

Fichier généré par \`npm run ds:contrastes -- --md\` à partir de [paires.json](paires.json) et de \`src/styles/tokens.css\`. Seuils WCAG 2.1 AA : 4,5:1 pour tout texte (sans profiter de la tolérance du grand texte), 3:1 pour les éléments graphiques. Ratios tronqués, jamais arrondis vers le haut. Les couches transparentes sont composées avant la mesure. Les bordures \`--color-border-default\` et \`--color-border-glass\` sont décoratives et ne sont pas mesurées : contrôles et cartes restent identifiables par leur texte.

${mesures.length} mesures, ${echecs.length} échec${echecs.length > 1 ? 's' : ''}.

${[...new Set(mesures.map((m) => m.theme))]
  .map((t) => `## Thème ${t}\n\n| Résultat | Type | Avant-plan | Fond | Ratio | Seuil | Usage |\n|---|---|---|---|---|---|---|\n${mesures.filter((m) => m.theme === t).sort((a, b) => a.ratio / (a.seuil || 99) - b.ratio / (b.seuil || 99)).map(ligne).join('\n')}`)
  .join('\n\n')}
`;
}

if (import.meta.main) {
  const declaration = JSON.parse(readFileSync(join(import.meta.dirname, 'paires.json'), 'utf8')) as Declaration;
  const mesures = mesurer(readFileSync('src/styles/tokens.css', 'utf8'), declaration);
  if (process.argv.includes('--md')) writeFileSync(join(import.meta.dirname, 'contrastes.md'), enTableau(mesures));
  const echecs = mesures.filter((m) => m.echec);
  for (const m of echecs) console.error(`Échec : ${m.theme}, ${m.avant} ${m.couleurAvant} sur ${m.fond} ${m.couleurFond} : ${afficher(m.ratio)} pour ${m.seuil} (${m.usage})`);
  console.log(`${mesures.length} mesures, ${echecs.length} en échec.`);
  process.exit(echecs.length ? 1 : 0);
}
