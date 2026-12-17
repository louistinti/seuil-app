// Table de correspondance : chaque token d'avant la génération (outils/reference), sa couche, son chemin DTCG, son type et
// ce qu'il devient, puis les tokens ajoutés et ceux qui restent à ajouter. Le script échoue si tokens.css contient un nom
// absent de la table, s'il lui en manque un, ou si un nom ne se déduit pas de son chemin DTCG.
// Usage : npm run ds:correspondance
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inventorier, lireTokens, resoudre } from '../inventaire/inventaire.ts';
import { genererTokens } from '../outils/build.ts';

const inv = inventorier(process.cwd());
const declares = new Map(inv.tokens.map((t) => [t.nom, t.valeurs]));
const avant = lireTokens(readFileSync(join(import.meta.dirname, '../outils/reference/tokens.css'), 'utf8'));

const ETATS: Record<string, string> = { accepted: 'success', refused: 'danger', pending: 'warning' };
// Les raisons viennent des sources DTCG ($deprecated), écrites comme des phrases.
const DEPRECIES = Object.fromEntries(
  Object.entries((await genererTokens()).deprecies).map(([nom, raison]) => [nom, raison.replace(/^./, (l) => l.toLowerCase()).replace(/\.$/, '')]),
);

function chemin(nom: string): string {
  const n = nom.slice(2);
  const etat = n.match(/^color-state-(\w+)-(text|bg)$/);
  if (etat) return `color.state.${ETATS[etat[1]]}.${etat[2]}`;
  if (n.startsWith('color-')) return n.replace(/^color-(\w+)-(.+)$/, 'color.$1.$2').replace(/^color-/, 'color.');
  if (/^(display|title|text|figure)-/.test(n)) return n.replace(/^(\w+)-(\w+)-(\w+)$/, '$1.$2.$3').replace(/^figure-numeric$/, 'figure.numeric');
  if (n.startsWith('grid-')) return n.replaceAll('-', '.');
  return n.replace('-', '.');
}

function type(nom: string): string {
  if (/^--(neutral|cyan|green|red|amber|color)-/.test(nom)) return 'color';
  if (/^--font-|-family$/.test(nom)) return 'fontFamily';
  if (/-weight$/.test(nom)) return 'fontWeight';
  if (/-tracking$|-columns$/.test(nom)) return 'number';
  if (nom.startsWith('--shadow-')) return 'shadow';
  if (nom === '--figure-numeric') return 'hors DTCG';
  return 'dimension';
}

function couche(nom: string): string {
  if (nom === '--color-gauge-fill') return 'composant';
  if (/^--(neutral|cyan|green|red|amber|space|radius|shadow|blur|font)-/.test(nom)) return 'primitive';
  return 'sémantique';
}

const lignes = inv.tokens.filter((t) => avant.has(t.nom)).map((t) => {
  const c = chemin(t.nom);
  const propose = `--${c.replaceAll('.', '-')}`;
  const action = DEPRECIES[t.nom] ? `déprécié : ${DEPRECIES[t.nom]}` : propose === t.nom ? 'conservé' : 'alias, au niveau métier, du nom neutre du cœur';
  const valeur = (theme: string) => resoudre(declares, t.nom, theme);
  return { actuel: t.nom, clair: valeur('clair'), produit: t.valeurs.produit ? valeur('produit') : '', couche: couche(t.nom), chemin: c, type: type(t.nom), propose, action, usages: t.usages };
});

// Tokens déjà ajoutés, en plus des noms d'état neutres. Leur valeur vient de tokens.css.
const ajouts: [nom: string, couche: string, type: string, usage: string][] = [
  ['--size-row-header', 'sémantique', 'dimension', 'en-tête de tableau'],
  ['--size-row-static', 'sémantique', 'dimension', 'ligne de tableau qu\'on lit'],
  ['--size-row-interactive', 'sémantique', 'dimension', 'ligne de tableau qu\'on ouvre, en minimum'],
];

// Tokens à ajouter : les dérivés locaux et les valeurs en dur relevés par l'inventaire.
const nouveaux: [nom: string, couche: string, type: string, valeur: string, remplace: string][] = [
  ['--space-150', 'primitive', 'dimension', '12px', 'dérivé local de base.css, même nom'],
  ['--space-250', 'primitive', 'dimension', '20px', 'dérivé local de base.css, même nom'],
  ['--space-350', 'primitive', 'dimension', '28px', 'dérivé local de base.css, même nom'],
  ['--weight-regular', 'primitive', 'fontWeight', '400', '`font-weight: 400`'],
  ['--weight-medium', 'primitive', 'fontWeight', '500', '`font-weight: 500`'],
  ['--weight-semibold', 'primitive', 'fontWeight', '600', '`font-weight: 600`'],
  ['--border-thin', 'primitive', 'dimension', '1px', 'bordures et filets de 1 px'],
  ['--border-thick', 'primitive', 'dimension', '2px', 'focus, erreur, filet d\'étape'],
  ['--duration-fast', 'primitive', 'duration', '150ms', '`0.15s`'],
  ['--duration-base', 'primitive', 'duration', '200ms', '`0.2s`'],
  ['--duration-slow', 'primitive', 'duration', '250ms', '`0.25s`'],
  ['--easing-standard', 'primitive', 'cubicBezier', 'cubic-bezier(0.25, 0.1, 0.25, 1)', '`ease`, qui vaut exactement cette courbe'],
  ['--alpha-white-08', 'primitive', 'color', 'rgb(255 255 255 / 0.08)', 'fond de verre, produit'],
  ['--alpha-white-14', 'primitive', 'color', 'rgb(255 255 255 / 0.14)', 'bordure de verre, produit'],
  ['--alpha-white-60', 'primitive', 'color', 'rgb(255 255 255 / 0.60)', 'fond de verre, clair'],
  ['--alpha-white-80', 'primitive', 'color', 'rgb(255 255 255 / 0.80)', 'bordure de verre, clair'],
  ['--alpha-neutral-900-92', 'primitive', 'color', 'rgb(18 21 22 / 0.92)', '`color-mix()` du simulateur'],
  ['--alpha-green-300-14', 'primitive', 'color', 'rgb(95 224 168 / 0.14)', 'fond de badge, produit'],
  ['--alpha-red-300-14', 'primitive', 'color', 'rgb(255 138 128 / 0.14)', 'fond de badge, produit'],
  ['--alpha-amber-300-14', 'primitive', 'color', 'rgb(245 196 81 / 0.14)', 'fond de badge, produit'],
  ['--color-bg-inverse', 'sémantique', 'color', 'clair `{neutral.900}`, produit `{neutral.50}`', '`--neutral-900` de la navigation, fond des chips choisis'],
  ['--color-text-inverse', 'sémantique', 'color', 'clair `{neutral.50}`, produit `{neutral.900}`', '`--neutral-50` de la navigation, texte des chips choisis'],
  ['--size-control-2xs', 'sémantique', 'dimension', '24px', 'Étiquette, pastille d\'étape'],
  ['--size-control-xs', 'sémantique', 'dimension', '28px', 'Badge'],
  ['--size-control-sm', 'sémantique', 'dimension', '32px', 'Badge et bloc de règle du rédacteur'],
  ['--size-control-md', 'sémantique', 'dimension', '40px', 'lien de navigation, bouton compact'],
  ['--size-control-lg', 'sémantique', 'dimension', '48px', 'Bouton, Champ'],
  ['--size-control-xl', 'sémantique', 'dimension', '56px', 'pilule de navigation'],
  ['--size-icon-sm', 'sémantique', 'dimension', '14px', 'icône de badge et d\'erreur'],
  ['--size-icon-md', 'sémantique', 'dimension', '16px', 'icône courante'],
  ['--size-icon-lg', 'sémantique', 'dimension', '20px', 'icône de bouton rond'],
  ['--measure-title', 'sémantique', 'dimension', '880px', '`--mesure-titre` de base.css, gardé en alias'],
  ['--measure-text', 'sémantique', 'dimension', '640px', '`--mesure-texte` de base.css, gardé en alias'],
  ['--tracking-caps', 'sémantique', 'number', '0.08em', '`--tracking-capitales` de base.css, gardé en alias'],
  ['--layer-menu', 'sémantique', 'number', '5', '`z-index` du menu mobile'],
  ['--layer-floating', 'sémantique', 'number', '10', '`z-index` du lien d\'évitement et du bouton « revenir en haut »'],
];

const erreurs: string[] = [];
const neutres = lignes.filter((l) => l.propose !== l.actuel).map((l) => l.propose);
const attendus = new Set([...avant.keys(), ...neutres, ...ajouts.map(([n]) => n)]);
if (attendus.size !== avant.size + neutres.length + ajouts.length) erreurs.push('Un nom figure deux fois');
for (const n of attendus.symmetricDifference(new Set(declares.keys()))) erreurs.push(`${n} : ${declares.has(n) ? 'absent de la correspondance' : 'absent de tokens.css'}`);
for (const l of lignes) if (l.propose !== l.actuel && !l.actuel.startsWith('--color-state-')) erreurs.push(`${l.actuel} : le chemin ${l.chemin} donne ${l.propose}`);
for (const [n] of nouveaux) if (declares.has(n)) erreurs.push(`${n} existe déjà`);
if (erreurs.length) {
  console.error(erreurs.join('\n'));
  process.exit(1);
}

const compte = (f: (l: (typeof lignes)[number]) => boolean) => lignes.filter(f).length;
const c = (s: string) => `\`${s}\``;
const section = (nom: string) => `## Couche ${nom}

| Nom | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom dans le cœur | Décision | Usages |
|---|---|---|---|---|---|---|---|
${lignes.filter((l) => l.couche === nom).map((l) => `| ${c(l.actuel)} | ${c(l.clair)} | ${l.produit ? c(l.produit) : ''} | ${c(l.chemin)} | ${l.type} | ${l.propose === l.actuel ? 'le même' : c(l.propose)} | ${l.action} | ${l.usages} |`).join('\n')}`;

writeFileSync(
  join(import.meta.dirname, 'correspondance.md'),
  `# Correspondance des tokens

Fichier généré par \`npm run ds:correspondance\` à partir de \`src/styles/tokens.css\`. Le raisonnement est dans [proposition.md](proposition.md). Le script vérifie que \`tokens.css\` contient ces noms et aucun autre.

- ${lignes.length} tokens d'origine, tous présents ci-dessous, avec la même valeur.
- ${compte((l) => l.action === 'conservé')} gardent leur nom.
- ${compte((l) => l.propose !== l.actuel)} sont devenus l'alias, au niveau métier, d'un nom neutre du cœur (\`success\`, \`danger\`, \`warning\`).
- ${compte((l) => l.action.startsWith('déprécié'))} sont marqués dépréciés, et restent en place.
- ${ajouts.length} tokens ont été ajoutés, en plus de ces ${neutres.length} noms neutres : ${declares.size} en tout.
- ${nouveaux.length} tokens restent à ajouter.

Les valeurs sont résolues. La colonne Usages compte les \`var()\` de \`src/\`.

${['primitive', 'sémantique', 'composant'].map(section).join('\n\n')}

## Tokens ajoutés

| Nom | Couche | Type | Valeur | Usage |
|---|---|---|---|---|
${ajouts.map(([n, co, ty, u]) => `| ${c(n)} | ${co} | ${ty} | ${c(resoudre(declares, n, 'clair'))} | ${u} |`).join('\n')}

## Tokens à ajouter

| Nom | Couche | Type | Valeur | Remplace |
|---|---|---|---|---|
${nouveaux.map(([n, co, ty, v, r]) => `| ${c(n)} | ${co} | ${ty} | ${v.includes('`') ? v : c(v)} | ${r} |`).join('\n')}
`,
);
console.log(`${declares.size} tokens, dont ${lignes.length} d'origine : ${compte((l) => l.action === 'conservé')} conservés, ${compte((l) => l.propose !== l.actuel)} devenus alias, ${compte((l) => l.action.startsWith('déprécié'))} dépréciés, ${ajouts.length} ajouts, ${nouveaux.length} à venir.`);
