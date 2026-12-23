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
  ['--color-gauge-danger', 'composant', 'color', 'remplissage de la jauge au-delà de la limite'],
  ['--space-150', 'primitive', 'dimension', '12 px des maquettes, avant dérivé de base.css'],
  ['--space-250', 'primitive', 'dimension', '20 px des maquettes, avant dérivé de base.css'],
  ['--space-350', 'primitive', 'dimension', '28 px des maquettes, avant dérivé de base.css'],
  ['--weight-regular', 'primitive', 'fontWeight', '`font-weight: 400`'],
  ['--weight-medium', 'primitive', 'fontWeight', '`font-weight: 500`'],
  ['--weight-semibold', 'primitive', 'fontWeight', '`font-weight: 600`'],
  ['--border-thin', 'primitive', 'dimension', 'bordures et filets de 1 px'],
  ['--border-thick', 'primitive', 'dimension', 'focus, erreur, filet d\'étape'],
  ['--alpha-white-08', 'primitive', 'color', 'fond de verre, produit'],
  ['--alpha-white-14', 'primitive', 'color', 'bordure de verre, produit'],
  ['--alpha-white-60', 'primitive', 'color', 'fond de verre, clair'],
  ['--alpha-white-80', 'primitive', 'color', 'bordure de verre, clair'],
  ['--alpha-neutral-900-92', 'primitive', 'color', '`color-mix()` du simulateur'],
  ['--alpha-green-300-14', 'primitive', 'color', 'fond de badge, produit'],
  ['--alpha-red-300-14', 'primitive', 'color', 'fond de badge, produit'],
  ['--alpha-amber-300-14', 'primitive', 'color', 'fond de badge, produit'],
  ['--color-bg-inverse', 'sémantique', 'color', 'fond inversé, aucun composant ne le lit encore'],
  ['--color-text-inverse', 'sémantique', 'color', 'texte sur fond inversé, aucun composant ne le lit encore'],
  ['--size-control-2xs', 'sémantique', 'dimension', 'Étiquette, badge de priorité'],
  ['--size-control-xs', 'sémantique', 'dimension', 'badge d\'état'],
  ['--size-control-sm', 'sémantique', 'dimension', 'bloc de règle modifiable et son bouton de retrait'],
  ['--size-control-md', 'sémantique', 'dimension', 'bouton compact, sur desktop'],
  ['--size-control-lg', 'sémantique', 'dimension', 'bouton, champ de recherche, lien de navigation'],
  ['--size-control-xl', 'sémantique', 'dimension', 'grande commande, aucun composant ne le lit encore'],
  ['--size-icon-sm', 'sémantique', 'dimension', 'icône de badge'],
  ['--size-icon-md', 'sémantique', 'dimension', 'icône courante'],
  ['--size-icon-lg', 'sémantique', 'dimension', 'grande icône, aucun composant ne la lit encore'],
  ['--measure-title', 'sémantique', 'dimension', 'largeur maximale d\'un titre'],
  ['--measure-text', 'sémantique', 'dimension', 'largeur maximale d\'un texte courant'],
  ['--layer-menu', 'sémantique', 'number', '`z-index` du menu mobile'],
  ['--layer-floating', 'sémantique', 'number', '`z-index` du lien d\'évitement'],
];

// Tokens à ajouter : les valeurs en dur relevées par l'inventaire. Les durées, la courbe et l'interlettrage attendent que
// build.ts sache les écrire en CSS.
const nouveaux: [nom: string, couche: string, type: string, valeur: string, remplace: string][] = [
  ['--duration-fast', 'primitive', 'duration', '150ms', '`0.15s`'],
  ['--duration-base', 'primitive', 'duration', '200ms', '`0.2s`'],
  ['--duration-slow', 'primitive', 'duration', '250ms', '`0.25s`'],
  ['--easing-standard', 'primitive', 'cubicBezier', 'cubic-bezier(0.25, 0.1, 0.25, 1)', '`ease`, qui vaut exactement cette courbe'],
  ['--tracking-caps', 'sémantique', 'number', '0.08em', 'interlettrage des capitales'],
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
