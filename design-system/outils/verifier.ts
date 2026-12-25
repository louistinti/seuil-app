// Commande de vérification, à lancer par un agent ou une personne après avoir écrit du code.
// Refuse une valeur en dur, un token inconnu ou déprécié, une primitive de couleur dans un composant.
// Usage : npm run -s ds:verifier [-- chemins]   (sans chemin : tout src/)
// Sortie : JSON. Code de retour : 0 sans erreur, 1 avec erreurs, 2 si la vérification n'a pas pu se faire.
//
// Une suggestion (« utiliser ») n'est donnée que si la propriété et la valeur désignent toutes deux le token. Sinon la
// liste est vide et « note » dit pourquoi : un token de même valeur mais d'un autre usage serait une mauvaise réponse.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { type Inventaire, type Lieu, type ValeurEnDur, enPx, inventorier, resoudre } from '../inventaire/inventaire.ts';
import { genererTokens } from './build.ts';

export type Regle = 'valeur-en-dur' | 'token-inconnu' | 'token-deprecie' | 'primitive-couleur';
export interface Erreur { fichier: string; ligne: number; regle: Regle; trouve: string; utiliser: string[]; note?: string }
export interface Resultat { fichiers: number; rupturesAdmises: number; erreurs: Erreur[] }

// @media n'accepte pas var() : ces seuils sont les seuls admis en dur, avec leur borne haute (1 px de moins).
const RUPTURES = new Set([768, 1024, 1280].flatMap((s) => [`${s}px`, `${s - 1}px`]));

const SANS_TOKEN: Record<string, string> = {
  mouvement: 'Durées : --duration-fast, --duration-base, --duration-slow. Courbe : --easing-standard. À choisir selon le rôle.',
  opacité: 'Aucun token d\'opacité pour l\'instant.',
  attribut: 'Attribut ou script : var() n\'y est pas lisible partout, à juger au cas par cas (les icônes ont --size-icon-*).',
  gabarit: 'Gabarit ou script : var() n\'y est pas toujours lisible, à juger au cas par cas.',
  dérivé: 'Variable locale qui porte une valeur en dur : aucun token ne la remplace pour l\'instant.',
};
const CHOIX = 'Plusieurs tokens ont cette valeur : choisir selon le rôle.';

type Theme = 'clair' | 'produit';
type Suggestion = Pick<Erreur, 'utiliser' | 'note'>;
const aucune = (note: string): Suggestion => ({ utiliser: [], note });
const proposer = (noms: string[], sinon: string): Suggestion => (noms.length === 1 ? { utiliser: noms } : noms.length ? { utiliser: noms, note: CHOIX } : aucune(sinon));

/** Rôles de couleur qui conviennent à une propriété CSS. */
function rolePour(propriete: string): RegExp | undefined {
  if (/^(color|fill|stroke)$/.test(propriete)) return /^--color-(text-|accent-text|disabled-text|state-\w+-text)/;
  if (/^background/.test(propriete)) return /^--color-(bg-|accent-(default|hover)|disabled-bg|gauge-|state-\w+-bg)/;
  if (/^(border|outline)/.test(propriete)) return /^--color-(border-|focus-|accent-default|state-\w+-text)/;
}

/** Classes posées sur un élément qui porte data-theme="produit", par fichier. Un thème conditionnel ne compte pas. */
function classesProduit(source: string): Set<string> {
  const classes = new Set<string>();
  for (const [balise] of source.matchAll(/<[a-z][\w-]*\b[^<>]*>/g)) {
    if (!/data-theme="produit"/.test(balise)) continue;
    const texte = [...balise.matchAll(/class(?::list)?=("[^"]*"|\{[^\n]*?\}(?=\s|>))/g)].map((m) => m[1]).join(' ');
    for (const m of texte.matchAll(/[\w-]+/g)) classes.add(m[0]);
  }
  return classes;
}

/** Nombre de caractères à changer, ajouter ou retirer pour passer de a à b. */
function distance(a: string, b: string): number {
  let ligne = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const suivante = [i];
    for (let j = 1; j <= b.length; j++) suivante[j] = Math.min(ligne[j] + 1, suivante[j - 1] + 1, ligne[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    ligne = suivante;
  }
  return ligne[b.length];
}

/** Suggestions, à partir de l'inventaire d'un dossier. */
function conseiller(inv: Inventaire, racine: string, deprecies: Record<string, string>) {
  const tokens = new Map(inv.tokens.map((t) => [t.nom, t.valeurs]));
  const noms = inv.tokens.map((t) => t.nom).filter((n) => !(n in deprecies));
  // Les tailles de texte sont en rem dans tokens.css : une valeur en dur en px est comparée à leur équivalent en px.
  const valeur = (nom: string, theme: Theme) => enPx(resoudre(tokens, nom, theme).toLowerCase());
  const avecValeur = (motif: RegExp, v: string) => noms.filter((n) => motif.test(n) && valeur(n, 'clair') === enPx(v.toLowerCase()));

  const produits = new Map<string, Set<string>>();
  const estProduit = (l: Lieu) => {
    if (!produits.has(l.fichier)) produits.set(l.fichier, classesProduit(readFileSync(join(racine, l.fichier), 'utf8')));
    return [...l.selecteur.matchAll(/\.([\w-]+)/g)].some((m) => produits.get(l.fichier)!.has(m[1]));
  };

  /** Un rôle convient s'il a la bonne valeur dans le thème du conteneur, ou dans les deux thèmes si on ne le connaît pas. */
  function couleur(lieu: Lieu, propriete: string, cherchee: (theme: Theme) => string): Suggestion {
    const role = rolePour(propriete);
    if (!role) return aucune('Hors d\'une propriété de couleur CSS : à lire dans les tokens au build.');
    const candidats = noms.filter((n) => role.test(n));
    const dans = (theme: Theme) => candidats.filter((n) => valeur(n, theme) === cherchee(theme));
    if (estProduit(lieu)) return proposer(dans('produit'), 'Aucun rôle de couleur n\'a cette valeur dans le thème produit.');
    const [clair, produit] = [dans('clair'), dans('produit')];
    const partiels = [...clair.filter((n) => !produit.includes(n)).map((n) => `${n} (thème clair seulement)`), ...produit.filter((n) => !clair.includes(n)).map((n) => `${n} (thème produit seulement)`)];
    return proposer(
      clair.filter((n) => produit.includes(n)),
      partiels.length ? `Thème du conteneur inconnu. Même valeur : ${partiels.join(', ')}.` : 'Aucun rôle de couleur n\'a cette valeur pour cette propriété.',
    );
  }

  /** Rôle de texte dont la taille est déjà posée par un token dans la même règle CSS. */
  const roleDuTexte = (l: Lieu) => {
    const roles = inv.usages.flatMap((u) => {
      const role = u.nom.match(/^(--(?:display|title|text|figure)-\w+)-size$/)?.[1];
      return role && u.lieux.some((x) => x.fichier === l.fichier && x.selecteur === l.selecteur && x.propriete === 'font-size') ? [role] : [];
    });
    return roles.length === 1 ? roles[0] : undefined;
  };

  function valeurEnDur(v: ValeurEnDur): Suggestion {
    const { propriete: p, categorie, valeur: lue } = v;
    if (categorie === 'couleur') return couleur(v, p, () => lue.toLowerCase());
    if (categorie === 'mot-clé') return proposer(v.memeValeur, 'Aucun token de même valeur.');
    if (categorie === 'rupture') return aucune(`Rupture non documentée. Admises : ${[...RUPTURES].join(', ')}.`);
    if (categorie === 'rayon') return proposer(avecValeur(/^--radius-/, lue), 'Aucun rayon n\'a cette valeur.');
    if (categorie === 'épaisseur') return proposer(avecValeur(/^--border-/, lue), 'Aucune épaisseur n\'a cette valeur.');
    if (categorie === 'plan') {
      // Un plan nomme un usage (menu, lien d'évitement), pas un cran d'échelle : la valeur seule ne le désigne pas.
      const plans = avecValeur(/^--layer-/, lue);
      return aucune(plans.length ? ` ${plans.join(', ')} a la même valeur, mais nomme un usage précis : à prendre si c'est celui-là.` : 'Aucun plan (z-index) n\'a cette valeur.');
    }
    if (/^(padding|margin|gap|row-gap|column-gap)/.test(p)) return proposer(avecValeur(/^--space-/, lue), 'Aucun espacement n\'a cette valeur.');
    if (p === 'font-size') return proposer(avecValeur(/-size$/, lue), 'Aucune taille de texte n\'a cette valeur.');
    const suffixe = { 'font-weight': 'weight', 'line-height': 'line', 'letter-spacing': 'tracking' }[p];
    if (suffixe) {
      const role = roleDuTexte(v);
      // Les graisses ont aussi leur échelle (--weight-*), qu'un composant lit directement quand le rôle ne dit rien.
      const graisses = p === 'font-weight' ? avecValeur(/^--weight-/, lue) : [];
      if (!role) return proposer(graisses, 'Le rôle du texte n\'est pas connu : poser d\'abord font-size avec un token, puis reprendre les autres valeurs de ce rôle.');
      const nom = `${role}-${suffixe}`;
      const duRole = avecValeur(new RegExp(`^${nom}$`), lue);
      return proposer(duRole.length ? duRole : graisses, `${nom} vaut ${tokens.has(nom) ? valeur(nom, 'clair') : 'une valeur inconnue'}, pas ${lue}.`);
    }
    if (categorie === 'dimension') {
      const cible = /^min-(width|height)$/.test(p) ? avecValeur(/^--target-min$/, lue) : [];
      const memes = avecValeur(/^--space-/, lue);
      // La propriété seule ne dit pas si c'est un contrôle, une icône ou une mesure de texte : les candidats vont dans la note.
      const tailles = avecValeur(/^max-width$/.test(p) ? /^--measure-/ : /^--size-(control|icon|row)-/, lue);
      return proposer(
        cible,
        `Aucun token de taille ne se déduit de cette seule propriété : --size-row-* sert aux lignes de tableau, --size-control-* aux contrôles, --size-icon-* aux icônes, --measure-* aux largeurs de texte.${tailles.length ? ` Même valeur : ${tailles.join(', ')}, à prendre si l'usage correspond.` : ''}${memes.length ? ` ${memes.join(', ')} a la même valeur, mais sert aux espacements.` : ''}`,
      );
    }
    return aucune(SANS_TOKEN[categorie] ?? 'Aucun token pour cette propriété pour l\'instant.');
  }

  function inconnu(nom: string): Suggestion {
    const chiffres = (n: string) => n.replace(/\D/g, '');
    const proches = noms.filter((n) => chiffres(n) === chiffres(nom) && distance(n, nom) <= 2);
    return proches.length === 1 ? { utiliser: proches } : aucune('Ce nom n\'est pas dans tokens.css, et aucun nom n\'en est assez proche pour parler de faute de frappe.');
  }

  function deprecie(nom: string): Suggestion {
    const raison = deprecies[nom];
    const remplacants = [...raison.matchAll(/--[a-z][\w-]*/g)].map((m) => m[0]).filter((n) => noms.includes(n));
    return proposer(remplacants, raison);
  }

  return { valeurEnDur, inconnu, deprecie, primitive: (nom: string, l: Lieu) => couleur(l, l.propriete, (theme) => valeur(nom, theme)) };
}

export async function verifier(racine: string, chemins: string[] = []): Promise<Resultat> {
  const { deprecies } = await genererTokens();
  const perimetre = globSync('src/**/*.{astro,css,ts}', { cwd: racine })
    .map((f) => f.replaceAll('\\', '/'))
    .filter((f) => f !== 'src/styles/tokens.css' && !f.endsWith('.test.ts'));
  const cibles = chemins.map((c) => {
    const absolu = resolve(racine, c.replaceAll('\\', '/'));
    if (!existsSync(absolu)) throw new Error(`Chemin introuvable : ${c}`);
    const r = relative(racine, absolu).replaceAll('\\', '/');
    // Sans ce contrôle, un fichier que la commande ne lit pas passerait pour un fichier sans erreur.
    if (!perimetre.some((f) => f === r || r === '' || f.startsWith(`${r}/`))) throw new Error(`Rien à vérifier dans ${c} : la commande lit les .astro, .css et .ts de src/, hors tests et tokens.css`);
    return r;
  });
  const retenus = new Set(perimetre.filter((f) => !cibles.length || cibles.some((c) => c === '' || f === c || f.startsWith(`${c}/`))));
  const inv = inventorier(racine);
  const conseil = conseiller(inv, racine, deprecies);
  const erreurs: Erreur[] = [];
  const noter = (l: { fichier: string; ligne: number }, regle: Regle, trouve: string, s: Suggestion) => {
    if (retenus.has(l.fichier)) erreurs.push({ fichier: l.fichier, ligne: l.ligne, regle, trouve, ...s });
  };

  let rupturesAdmises = 0;
  for (const v of inv.valeursEnDur) {
    if (RUPTURES.has(v.valeur) && (v.categorie === 'rupture' || v.categorie === 'gabarit')) rupturesAdmises += retenus.has(v.fichier) ? 1 : 0;
    else noter(v, 'valeur-en-dur', v.zone === 'gabarit' ? v.valeur : `${v.propriete}: ${v.valeur}`, conseil.valeurEnDur(v));
  }
  const connus = new Set([...inv.tokens, ...inv.derives].map((t) => t.nom));
  const dansTs = [...inv.typescript.references, ...inv.typescript.dynamiques.flatMap((d) => d.noms.map((nom) => ({ ...d, nom })))];
  for (const u of [...inv.usages.flatMap((x) => x.lieux.map((l) => ({ ...l, nom: x.nom }))), ...dansTs]) {
    if (u.nom in deprecies) noter(u, 'token-deprecie', u.nom, conseil.deprecie(u.nom));
    else if (!connus.has(u.nom)) noter(u, 'token-inconnu', u.nom, conseil.inconnu(u.nom));
  }
  // Une primitive inexistante est déjà signalée comme token inconnu.
  for (const p of inv.primitivesDirectes.filter((x) => connus.has(x.nom))) noter(p, 'primitive-couleur', `${p.propriete}: var(${p.nom})`, conseil.primitive(p.nom, p));

  erreurs.sort((a, b) => (a.fichier === b.fichier ? a.ligne - b.ligne || (a.regle < b.regle ? -1 : a.regle > b.regle ? 1 : 0) : a.fichier < b.fichier ? -1 : 1));
  return { fichiers: retenus.size, rupturesAdmises, erreurs };
}

if (import.meta.main) {
  try {
    const { fichiers, rupturesAdmises, erreurs } = await verifier(process.cwd(), process.argv.slice(2));
    const parRegle: Partial<Record<Regle, number>> = {};
    for (const e of erreurs) parRegle[e.regle] = (parRegle[e.regle] ?? 0) + 1;
    console.log(JSON.stringify({ fichiers, total: erreurs.length, parRegle, rupturesAdmises, erreurs }, null, 1));
    process.exitCode = erreurs.length ? 1 : 0;
  } catch (e) {
    console.log(JSON.stringify({ erreurOutil: e instanceof Error ? e.message : String(e) }));
    process.exitCode = 2;
  }
}
