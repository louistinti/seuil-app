// Petites fonctions d'affichage partagées par les scripts des écrans du produit.
import { svgIcone, type NomIcone } from '../icones';
import type { Resultat } from '../simulateur';
import { typo } from '../typo';
import { dessinerTrait } from './mouvement';

const zoneMessage = () => document.querySelector<HTMLElement>('[data-message]');
const boutonFermer = () => document.querySelector<HTMLElement>('[data-message-fermer]');

/** Réussite (vert), échec (rouge), attention (orange : changement venu d'un autre onglet), info (neutre : rien n'a changé). */
export type Ton = 'reussite' | 'echec' | 'attention' | 'info';
const ICONES_TON: Record<Ton, NomIcone> = { reussite: 'coche', echec: 'alerte', attention: 'alerte', info: 'info' };

/**
 * Message de la zone role="status". Il reste en haut de la fenêtre pendant le défilement.
 * Le titre dit à lui seul si l'action a réussi ; il s'écrit sans point final.
 */
export function annoncer(ton: Ton, titre: string, detail?: string) {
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
  boutonFermer()!.hidden = false;
  if (ton === 'reussite') dessinerTrait(icone);
}

/** Retire le message : à la demande, ou quand la personne passe à autre chose. */
export function effacerMessage() {
  zoneMessage()?.replaceChildren();
  boutonFermer()!.hidden = true;
}

/** Retire de l'adresse le client cherché : sans quoi un rechargement filtrerait encore sur lui. */
export function oublierClientCherche() {
  const adresse = new URL(location.href);
  if (!adresse.searchParams.has('client')) return;
  adresse.searchParams.delete('client');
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
