// Fiche client : chiffres déduits des données et vérifications de la règle 2. Fonctions pures, sans DOM.
import { affichageUsage, decider, euros, pourcentage, seuils, type Client, type Decision, type Resultat } from '../simulateur';

const INSECABLE = ' ';
const jours = (n: number) => `${n}${INSECABLE}jour${n > 1 ? 's' : ''}`;

/** Nouveau client : ni limite, ni facture réglée. Un retard de 0 jour ne veut alors rien dire. */
export const sansHistorique = (client: Client) => client.limite === null && client.pire_retard_12_mois_jours === 0;

export interface Verification {
  ok: boolean;
  texte: string;
}

/** Les trois conditions de la règle 2, chiffrées. Toutes vraies si et seulement si le moteur accepte (vérifié par propriété). */
export function verifications(d: Decision): Verification[] {
  const { client } = d;
  const { pire_retard_12_mois_max_jours: max } = seuils;
  const retard = client.retard_en_cours_jours;
  const pire = client.pire_retard_12_mois_jours;
  const dansLaLimite = d.usageDixiemes !== null;
  return [
    {
      ok: dansLaLimite,
      texte:
        client.limite === null
          ? 'Encours après commande : aucune limite fixée'
          : `Encours après commande : ${euros(d.total)} ${dansLaLimite ? '≤' : '>'} ${euros(client.limite)}`,
    },
    { ok: retard === 0, texte: retard === 0 ? 'Aucun retard en cours' : `Retard en cours : ${jours(retard)}` },
    sansHistorique(client)
      ? { ok: false, texte: 'Pire retard sur 12 mois : sans historique' }
      : { ok: pire <= max, texte: `Pire retard sur 12 mois : ${jours(pire)} ${pire <= max ? '≤' : '>'} ${jours(max)}` },
  ];
}

/** Verdict de la carte « Décision recommandée », en trois morceaux : le montant s'affiche en Geist, pas en Urbanist. */
export function verdict(d: Decision): { avant: string; montant: string; apres: string } {
  const fin: Record<Resultat, string> = {
    Acceptée: ' passe.',
    Refusée: ' ne passe pas.',
    "Envoyée à l'analyste": ' part dans la file des exceptions.',
  };
  return { avant: 'La commande de ', montant: euros(d.montant), apres: fin[d.resultat] };
}

/** Ce que la commande ferait de l'encours, en une phrase. Au-delà de la limite : l'écart en euros, jamais un pourcentage. */
export function effetCommande(decision: Decision): { texte: string; depasse: boolean } {
  const { limite } = decision.client;
  if (limite === null) return { texte: 'Aucune limite fixée', depasse: false };
  const depasse = decision.usageDixiemes === null;
  return { texte: depasse ? affichageUsage(decision) : `Après commande : ${euros(decision.total)} sur ${euros(limite)}`, depasse };
}

/** Parts de la jauge d'exposition, en % de sa largeur. Un vingtième reste libre au bout, pour voir le repère. null sans limite. */
export function exposition(decision: Decision): { encours: number; commande: number; limite: number } | null {
  const { encours, limite } = decision.client;
  if (limite === null) return null;
  const part = (n: number) => (n * 95) / Math.max(decision.total, limite);
  return { encours: part(encours), commande: part(decision.montant), limite: part(limite) };
}

/** Fin du verdict une fois la décision prise par une personne : « La commande de 38 000 € est refusée. » */
export const suiteVerdict = (choix: Resultat): string =>
  ({ Acceptée: ' est acceptée.', Refusée: ' est refusée.', "Envoyée à l'analyste": " part dans la file des exceptions." })[choix];

/** Encours d'aujourd'hui : le moteur, sans commande. */
export function chiffresClient(client: Client) {
  const aujourdhui = decider(client, 0);
  const { encours, limite, couverture_assurance_credit: couverture } = client;
  return {
    usage: affichageUsage(aujourdhui),
    dansLaLimite: aujourdhui.usageDixiemes !== null,
    jauge: aujourdhui.usageDixiemes === null ? 100 : aujourdhui.usageDixiemes / 10,
    disponible: limite === null ? 'Limite à fixer' : euros(Math.max(0, limite - encours)),
    encoursCouvert: encours === 0 ? 'Sans objet' : pourcentage(Math.round((Math.min(encours, couverture) * 1000) / encours)),
  };
}

/**
 * Après un accord : l'encours reste celui des factures, la commande acceptée s'affiche à part.
 * Le disponible en tient compte ; au-delà de la limite, pas de pourcentage, l'écart en euros.
 */
export const acceptesNonFactures = (montant: number) => `+ ${euros(montant)} acceptés, non facturés`;

export function apresAccord(client: Client, montant: number): { encours: string; limite: string; depasse: boolean } {
  const encours = acceptesNonFactures(montant);
  if (client.limite === null) return { encours, limite: 'Aucune limite fixée', depasse: false };
  const reste = client.limite - client.encours - montant;
  return { encours, limite: reste < 0 ? `Dépasse la limite de ${euros(-reste)}` : `Disponible : ${euros(reste)}`, depasse: reste < 0 };
}
