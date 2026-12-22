// Données des écrans du produit (src/data/app.json), reliées aux clients du simulateur.
// Fonctions pures, sans DOM. Toute décision vient de decider().
import data from '../../data/app.json';
import { clients as clientsSimulateur, decider, type Client, type Decision } from '../simulateur';

export interface Entite {
  nom: string;
  encours: number;
}

export interface Demande {
  id: string;
  client: Client;
  montant: number;
  recue: string;
  echeance: string;
  /** Entités du groupe, vide pour un client seul. */
  entites: Entite[];
  /** Ce que les règles produisent pour cette demande. */
  decision: Decision;
}

export const mention = data.meta.mention;
export const droits = data.meta.droits;
export const gouvernance = data.gouvernance;

/** Utilisateur connecté, provisoire : défini dans app.json seulement. */
export const utilisateur = { nom: data.utilisateur.nom, initiales: data.utilisateur.initiales };

export const clients: Client[] = [...clientsSimulateur, ...(data.clients as Client[])];

const groupes = data.groupes as Record<string, Entite[]>;

function clientParId(id: string): Client {
  const client = clients.find((c) => c.id === id);
  if (!client) throw new Error(`Client inconnu dans app.json : ${id}`);
  return client;
}

export const demandes: Demande[] = data.demandes.map((d) => {
  const client = clientParId(d.client);
  return { ...d, client, entites: groupes[d.client] ?? [], decision: decider(client, d.montant) };
});

export function demandeParId(id: string): Demande {
  const demande = demandes.find((d) => d.id === id);
  if (!demande) throw new Error(`Demande inconnue : ${id}`);
  return demande;
}

export interface Fiche {
  demande: string;
  /** null : nouveau client. */
  client_depuis: number | null;
  conditions_paiement: string | null;
  /** Factures réglées. Vide pour un nouveau client. */
  retards_par_mois: { mois: string; jours: number }[];
  /** Échéance négative : facture échue depuis ce nombre de jours. */
  factures_ouvertes: { piece: string; echeance_jours: number; montant: number }[];
  assurance: { police: string };
  informations_legales: { procedure_collective: string; comptes_annuels: string };
}

/** Une fiche par client, par identifiant de client. */
export const fiches: Record<string, Fiche> = data.fiches;
