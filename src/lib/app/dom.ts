// Petites fonctions d'affichage partagées par les scripts des écrans du produit.
import { svgIcone, type NomIcone } from '../icones';
import type { Resultat } from '../simulateur';
import { typo } from '../typo';
import { dessinerTrait } from './mouvement';

const zoneMessage = () => document.querySelector<HTMLElement>('[data-message]');
const boutonAction = () => document.querySelector<HTMLButtonElement>('[data-message-action]');
const boutonFermer = () => document.querySelector<HTMLElement>('[data-message-fermer]');

/** Réussite (vert), échec (rouge), attention (orange : changement venu d'un autre onglet), info (neutre : rien n'a changé). */
export type Ton = 'reussite' | 'echec' | 'attention' | 'info';
const ICONES_TON: Record<Ton, NomIcone> = { reussite: 'coche', echec: 'alerte', attention: 'alerte', info: 'info' };

/** Ce que le message permet de faire tout de suite. `nom` est lu par les lecteurs d'écran et commence par le libellé. */
export interface ActionMessage {
  libelle: string;
  nom: string;
  faire: () => void;
}

/**
 * Message de la zone role="status". Il reste en haut de la fenêtre pendant le défilement.
 * Le titre dit à lui seul si l'action a réussi ; il s'écrit sans point final.
 */
export function annoncer(ton: Ton, titre: string, detail?: string, action?: ActionMessage) {
  const zone = zoneMessage();
  if (!zone) return;
  const icone = document.createElement('span');
  icone.dataset.messageIcone = '';
  icone.innerHTML = svgIcone(ICONES_TON[ton]);
  const textes = document.createElement('span');
  const ligne = (cle: 'messageTitre' | 'messageDetail', texte: string) => {
    const l = Object.assign(document.createElement('span'), { textContent: typo(texte) });
    l.dataset[cle] = '';
    textes.append(l);
  };
  ligne('messageTitre', titre);
  if (detail) {
    // Le point sépare les deux phrases à l'oreille ; à l'écran, le retour à la ligne suffit.
    textes.append(Object.assign(document.createElement('span'), { className: 'sr-only', textContent: '. ' }));
    ligne('messageDetail', detail);
  }
  zone.closest<HTMLElement>('.message-app')!.dataset.ton = ton;
  zone.replaceChildren(icone, textes);
  const bouton = boutonAction()!;
  bouton.hidden = !action;
  bouton.textContent = action?.libelle ?? '';
  bouton.setAttribute('aria-label', action?.nom ?? '');
  bouton.onclick = action?.faire ?? null;
  boutonFermer()!.hidden = false;
  if (ton === 'reussite') dessinerTrait(icone);
}

/** Retire le message : à la demande, ou quand la personne passe à autre chose. */
export function effacerMessage() {
  zoneMessage()?.replaceChildren();
  const bouton = boutonAction()!;
  bouton.hidden = true;
  bouton.textContent = '';
  boutonFermer()!.hidden = true;
}

/** Retire de l'adresse le client cherché, ou la demande à ouvrir : sans quoi un rechargement y reviendrait. */
export function oublierDansAdresse(cle: 'client' | 'demande') {
  const adresse = new URL(location.href);
  if (!adresse.searchParams.has(cle)) return;
  adresse.searchParams.delete(cle);
  history.replaceState(null, '', adresse);
}

const ETATS: Record<Resultat, { etat: string; icone: NomIcone }> = {
  Acceptée: { etat: 'accepted', icone: 'coche' },
  Refusée: { etat: 'refused', icone: 'croix' },
  "Envoyée à l'analyste": { etat: 'pending', icone: 'horloge' },
};

/** Badge d'état, identique à Badge.astro. */
export function badge(resultat: Resultat): HTMLElement {
  const b = document.createElement('span');
  b.className = 'badge';
  b.dataset.etat = ETATS[resultat].etat;
  b.innerHTML = svgIcone(ETATS[resultat].icone, 14);
  b.append(Object.assign(document.createElement('span'), { textContent: resultat }));
  return b;
}
