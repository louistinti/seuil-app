// Entrées de la navigation du produit. Accueil et Alertes, visibles sur les maquettes, n'ont pas d'écran : absents ici.
import type { NomIcone } from '../icones';

export type EcranApp = 'clients' | 'exceptions' | 'regles' | 'journal';

export const ENTREES: { cle: EcranApp; href: string; libelle: string; icone: NomIcone }[] = [
  { cle: 'clients', href: '/clients/valdorre', libelle: 'Clients', icone: 'clients' },
  { cle: 'exceptions', href: '/exceptions', libelle: 'Exceptions', icone: 'boite' },
  { cle: 'regles', href: '/regles', libelle: 'Règles', icone: 'reglages' },
  { cle: 'journal', href: '/journal', libelle: 'Journal', icone: 'journal' },
];
