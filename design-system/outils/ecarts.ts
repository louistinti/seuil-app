// Écarts connus aux règles du design system. La commande ds:verifier les liste tous ; celle-ci n'échoue que sur un
// nouvel écart, pour qu'il ne se perde pas au milieu des anciens.
// Usage : npm run ds:ecarts            compare src/ à ecarts-connus.json, code 1 s'il y a un nouvel écart
//         npm run ds:ecarts -- --maj   réécrit la référence, à faire quand des écarts ont été corrigés
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Erreur, verifier } from './verifier.ts';

export type Ecarts = Record<string, number>;
const CHEMIN = join(import.meta.dirname, 'ecarts-connus.json');

/** Compte par fichier et par valeur, sans numéro de ligne : déplacer du code ne crée pas d'écart. */
export function compter(erreurs: Pick<Erreur, 'fichier' | 'regle' | 'trouve'>[]): Ecarts {
  const n: Ecarts = {};
  for (const e of erreurs) {
    const cle = `${e.fichier} | ${e.regle} | ${e.trouve}`;
    n[cle] = (n[cle] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(n).sort(([a], [b]) => (a < b ? -1 : 1)));
}

/** Écarts présents plus souvent dans `actuels` que dans `reference`. */
export const enPlus = (actuels: Ecarts, reference: Ecarts): string[] => Object.keys(actuels).filter((c) => actuels[c] > (reference[c] ?? 0));

if (import.meta.main) {
  const actuels = compter((await verifier(process.cwd())).erreurs);
  const total = (e: Ecarts) => Object.values(e).reduce((s, n) => s + n, 0);
  if (process.argv.includes('--maj')) {
    writeFileSync(CHEMIN, `${JSON.stringify(actuels, null, 1)}\n`);
    console.log(`Référence réécrite : ${total(actuels)} écarts connus.`);
  } else {
    const reference = JSON.parse(readFileSync(CHEMIN, 'utf8')) as Ecarts;
    const nouveaux = enPlus(actuels, reference);
    const corriges = enPlus(reference, actuels);
    console.log(`${total(actuels)} écarts, dont ${nouveaux.length} nouveau${nouveaux.length > 1 ? 'x' : ''}.`);
    for (const c of nouveaux) console.log(`  nouveau : ${c}`);
    if (corriges.length) console.log(`${corriges.length} corrigé${corriges.length > 1 ? 's' : ''} : lancer npm run ds:ecarts -- --maj.`);
    if (nouveaux.length) process.exitCode = 1;
  }
}
