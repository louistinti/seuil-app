// Petites fonctions d'affichage partagées par les scripts des écrans du produit.
import { svgIcone, type NomIcone } from '../icones';
import type { Resultat } from '../simulateur';
import { typo } from '../typo';

const zoneMessage = () => document.querySelector<HTMLElement>('[data-message]');
const boutonFermer = () => document.querySelector<HTMLElement>('[data-message-fermer]');

/** Message de la zone role="status". Il reste en haut de la fenêtre pendant le défilement. */
export function annoncer(texte: string, icone: NomIcone = 'info') {
  const zone = zoneMessage();
  if (!zone) return;
  const contenu = Object.assign(document.createElement('span'), { textContent: typo(texte) });
  zone.innerHTML = svgIcone(icone);
  zone.append(contenu);
  boutonFermer()!.hidden = false;
}

/** Retire le message : à la demande, ou quand la personne passe à autre chose. */
export function effacerMessage() {
  zoneMessage()?.replaceChildren();
  boutonFermer()!.hidden = true;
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
