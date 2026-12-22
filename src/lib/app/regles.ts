// Éditeur de règles : les 4 règles en blocs et le test du brouillon de la règle 2.
// Vocabulaire, blocs et évaluation des conditions : ceux du rédacteur en langage naturel. Moteur : decider().
import data from '../../data/app.json';
import langage from '../../data/regles-langage-naturel.json';
import { clients, demandes } from './donnees';
import type { Entree, EntreeRegle } from './journal';
import { blocs, modifier, regleVraie, type Bloc, type Condition, type RegleBrouillon } from '../regle-langage-naturel';
import { euros, regles, seuils, type Decision, type NumeroRegle, type Resultat } from '../simulateur';

const INSECABLE = ' ';
export const ORDRE_BROUILLON = data.regle_en_modification.ordre as NumeroRegle;
/** 2 : le brouillon remplace la règle 2, à sa place. 1 : il passe avant les 4 règles publiées, comme dans le rédacteur de la page Produit. */
export type PositionTest = 1 | 2;
export const POSITION_TEST = data.regle_en_modification.position_test as PositionTest;

/** La règle 2 publiée, écrite avec le vocabulaire du rédacteur. Un test vérifie qu'elle décide comme le moteur. */
export const reglePubliee: RegleBrouillon = {
  resultat: data.regle_en_modification.resultat as Resultat,
  conditions: data.regle_en_modification.conditions as Condition[],
};
export const CONDITIONS_PUBLIEES = reglePubliee.conditions.length;

/** Condition proposée par « Ajouter une condition ». */
const CONDITION_AJOUTEE: Condition = { mesure: 'retard_en_cours', comparaison: 'au_plus', seuil: 'j30' };
export const CONDITIONS_MAX = CONDITIONS_PUBLIEES + 2;

export const ajouterCondition = (r: RegleBrouillon): RegleBrouillon =>
  r.conditions.length >= CONDITIONS_MAX ? r : { ...r, conditions: [...r.conditions, { ...CONDITION_AJOUTEE }] };

/** Seules les conditions ajoutées se retirent : celles de la règle publiée se modifient. */
export const retirerCondition = (r: RegleBrouillon, index: number): RegleBrouillon =>
  index < CONDITIONS_PUBLIEES ? r : { ...r, conditions: r.conditions.filter((_, i) => i !== index) };

export { modifier };
export const identiques = (a: RegleBrouillon, b: RegleBrouillon) => JSON.stringify(a) === JSON.stringify(b);

/** Blocs du rédacteur. Sur une durée, « reste inférieur ou égal à » se lit « ne dépasse pas », comme sur la maquette. */
export function blocsRegle(r: RegleBrouillon): Bloc[] {
  const libelle = (valeur: string, defaut: string) => (valeur === 'au_plus' ? 'ne dépasse pas' : defaut);
  return blocs(r)
    .filter((b, i, tous) => !(b.type === 'mot' && i === tous.length - 1)) // « alors » : le résultat est dans l'en-tête
    .map((b) => {
      if (b.type !== 'bloc' || b.role !== 'comparaison' || r.conditions[b.index].mesure === 'total') return b;
      return { ...b, libelle: libelle(b.valeur, b.libelle), options: b.options.map((o) => ({ ...o, libelle: libelle(o.valeur, o.libelle) })) };
    });
}

/** « Si encours + commande…, alors Acceptée. » */
export const texteConditions = (r: RegleBrouillon) =>
  `${blocsRegle(r).map((b) => (b.type === 'bloc' ? b.libelle : b.texte)).join(' ')}, alors ${r.resultat}.`;

/** La règle en toutes lettres, pour le journal. */
export const texteRegle = (r: RegleBrouillon) => `Règle ${ORDRE_BROUILLON} : ${texteConditions(r)}`;

type BlocCondition = Extract<Bloc, { type: 'bloc' }>;
const blocsCondition = (r: RegleBrouillon, index: number) => blocsRegle(r).filter((b): b is BlocCondition => b.type === 'bloc' && b.index === index);
/** Le même bloc dans la règle en place, ou undefined si la condition a été ajoutée. */
const blocEnPlace = (b: BlocCondition) => blocsCondition(reglePubliee, b.index).find((x) => x.role === b.role);

/** Ce bloc diffère de la règle en place, ou appartient à une condition ajoutée. */
export const blocModifie = (b: BlocCondition): boolean => blocEnPlace(b)?.valeur !== b.valeur;

/**
 * Ce qui change par rapport à la règle en place, une phrase par condition. Vide si rien ne change.
 * Un seul bloc changé : la mesure, puis l'avant et l'après. Au-delà, la condition entière.
 */
export function changements(r: RegleBrouillon): string[] {
  const texte = (liste: BlocCondition[]) => liste.map((b) => b.libelle).join(' ');
  return r.conditions.flatMap((_, index) => {
    const avant = blocsCondition(reglePubliee, index);
    const apres = blocsCondition(r, index);
    if (avant.length === 0) return [`Condition ajoutée : ${texte(apres)}`];
    const modifies = apres.filter(blocModifie);
    if (modifies.length === 0) return [];
    const [seul] = modifies;
    if (modifies.length > 1 || seul.role === 'mesure' || seul.role === 'condition') return [`« ${texte(avant)} » devient « ${texte(apres)} »`];
    const mesure = apres[0].libelle;
    return [`${mesure.charAt(0).toUpperCase()}${mesure.slice(1)} : « ${blocEnPlace(seul)!.libelle} » devient « ${seul.libelle} »`];
  });
}

export type EtatBrouillon = 'aucun' | 'non_publie' | 'validation_demandee';

/** La validation demandée vaut pour le texte exact du brouillon, et tant que rien n'a été enregistré après elle. */
export function etatBrouillon(brouillon: RegleBrouillon | null, journal: Entree[]): EtatBrouillon {
  if (!brouillon) return 'aucun';
  const derniere = journal.findLast((e): e is EntreeRegle => e.type === 'regle');
  return derniere?.action === 'Validation demandée' && derniere.texte === texteRegle(brouillon) ? 'validation_demandee' : 'non_publie';
}

export interface MotRegle {
  texte: string;
  bloc: boolean;
}

/** Règles 1, 3 et 4 en blocs, en lecture seule. Les seuils viennent de simulateur.json. */
export function blocsLecture(ordre: NumeroRegle): MotRegle[] {
  const mot = (texte: string): MotRegle => ({ texte, bloc: false });
  const bloc = (texte: string): MotRegle => ({ texte, bloc: true });
  // Une seule écriture du plafond, la même que dans les conditions en cause du moteur.
  const plafond = `la limite + ${seuils.depassement_max_pct}${INSECABLE}%`;
  if (ordre === 1) {
    return [
      mot('Si'), bloc('encours + commande'), bloc('dépasse'), bloc(plafond),
      mot('ou si'), bloc('un retard en cours'), bloc('dépasse'), bloc(`${seuils.retard_en_cours_refus_jours}${INSECABLE}jours`),
    ];
  }
  if (ordre === 3) {
    return [
      mot('Si'), bloc('encours + commande'), bloc('dépasse'), bloc('la limite'), mot('sans dépasser'), bloc(plafond),
      mot('et si'), bloc("l'assurance-crédit"), bloc('couvre'), bloc("l'encours après commande"),
      mot('et si'), bloc("aucun retard n'est en cours"),
    ];
  }
  if (ordre === 4) return [mot('Dans tous les autres cas, la demande part dans la file en'), bloc('priorité haute')];
  return blocsRegle(reglePubliee).map((b) => ({ texte: b.type === 'bloc' ? b.libelle : b.texte, bloc: b.type === 'bloc' }));
}

/**
 * Règle qui décide avec le brouillon, selon sa position.
 * En position 1, il tranche avant tout ; sinon, les règles publiées s'appliquent telles quelles.
 * En position 2, il remplace la règle 2. Un refus de la règle 1 passe avant. Si la règle 2 publiée acceptait et que le brouillon ne correspond plus,
 * la commande est dans la limite : la règle 3 (au-delà de la limite) ne peut pas correspondre, c'est donc la règle 4.
 */
export function regleAvecBrouillon(brouillon: RegleBrouillon, d: Decision, position: PositionTest = POSITION_TEST): NumeroRegle {
  const correspond = regleVraie(brouillon, d.client, d.total);
  if (position === 1) return correspond ? ORDRE_BROUILLON : d.regle;
  if (d.regle === 1) return 1;
  if (correspond) return ORDRE_BROUILLON;
  return d.regle === ORDRE_BROUILLON ? 4 : d.regle;
}

const resultatRegle = (n: NumeroRegle) => regles.find((r) => r.ordre === n)!.resultat;
export const libelleRegle = (n: NumeroRegle) => `règle ${n}`;

export interface LigneBrouillon {
  id: string;
  client: string;
  commande: string;
  resultat: Resultat;
  regle: string;
  change: boolean;
  avant: string;
}

/** Le brouillon face à la demande de chaque client, dans l'ordre de `clients`. */
export function testerBrouillon(brouillon: RegleBrouillon, position: PositionTest = POSITION_TEST): LigneBrouillon[] {
  return clients.map((client) => {
    const { decision: d } = demandes.find((x) => x.client.id === client.id)!;
    const n = regleAvecBrouillon(brouillon, d, position);
    return {
      id: client.id,
      client: client.nom,
      commande: euros(d.montant),
      resultat: resultatRegle(n),
      regle: libelleRegle(n),
      change: n !== d.regle,
      avant: `Avec les règles en place : ${d.resultat.toLowerCase()}, ${libelleRegle(d.regle)}.`,
    };
  });
}

const SEUIL_RELATIF: Record<string, number> = { limite: 100, limite_110: 110 };

/**
 * Deux conditions sur une même mesure qu'aucune commande ne peut remplir ensemble, par exemple « un retard en cours dépasse 30 jours »
 * et « aucun retard n'est en cours ». Le message à afficher, ou null si la règle est possible.
 * Les montants sont comparés en pourcentage de la limite, les retards en jours entiers.
 */
export function contradiction(r: RegleBrouillon): string | null {
  const bornes = new Map<string, { bas: number; haut: number }>();
  for (const c of r.conditions) {
    if (c.mesure === 'a_preciser') continue;
    const b = bornes.get(c.mesure) ?? { bas: -1, haut: Infinity };
    const seuil = c.comparaison === 'nul' ? 0 : (SEUIL_RELATIF[c.seuil!] ?? Number(c.seuil!.replace('j', '')));
    if (c.comparaison === 'depasse') b.bas = Math.max(b.bas, seuil);
    else b.haut = Math.min(b.haut, seuil);
    bornes.set(c.mesure, b);
    if (b.bas >= b.haut) {
      return `Deux conditions sur « ${langage.vocabulaire.mesures[c.mesure].libelle} » se contredisent : aucune commande ne peut remplir cette règle. Modifiez l'une d'elles.`;
    }
  }
  return null;
}

export function resumeTest(lignes: LigneBrouillon[]): string {
  const n = lignes.filter((l) => l.change).length;
  if (n === 0) return 'Aucune décision ne change par rapport aux règles en place.';
  return `${n} décision${n > 1 ? 's' : ''} sur ${lignes.length} change${n > 1 ? 'nt' : ''} par rapport aux règles en place.`;
}
