// Petites fonctions d'affichage partagées par les scripts des écrans du produit.
import { svgIcone, type NomIcone } from '../icones';
import type { Resultat } from '../simulateur';
import { typo } from '../typo';
import { dessinerTrait } from './mouvement';

const zoneMessage = () => document.querySelector<HTMLElement>('[data-message]');
const boutonFermer = () => document.querySelector<HTMLElement>('[data-message-fermer]');

/** Réussite (vert), échec (rouge), attention (orange : changement venu d'un autre onglet), info (neutre : rien n'a changé). */
export type Ton = 'reussite' | 'echec' | 'attention' | 'info';
const ICONES_TON: Record<Ton, NomIcone> = { reussite: 'coche', echec: 'exclamation', attention: 'exclamation', info: 'info' };

/** Le message est une information : il part seul. */
const DUREE_MESSAGE = 4000;
let minuterie: ReturnType<typeof setTimeout> | undefined;
let survole = false;

/** Lance le départ du message. Il attend tant que la souris ou le focus est dessus, et tant que l'onglet est caché. */
function programmerDepart() {
  clearTimeout(minuterie);
  const zone = zoneMessage();
  if (!zone?.hasChildNodes() || survole || document.hidden || zone.closest('.message-app')!.contains(document.activeElement)) return;
  minuterie = setTimeout(effacerMessage, DUREE_MESSAGE);
}

/** Branché une fois, par le cadre (App.astro). */
export function surveillerMessage() {
  const cadre = zoneMessage()!.closest('.message-app')!;
  cadre.addEventListener('pointerenter', () => {
    survole = true;
    programmerDepart();
  });
  cadre.addEventListener('pointerleave', () => {
    survole = false;
    programmerDepart();
  });
  // Au moment de focusout, le focus n'est encore nulle part : attendre de savoir où il va.
  for (const type of ['focusin', 'focusout']) cadre.addEventListener(type, () => queueMicrotask(programmerDepart));
  document.addEventListener('visibilitychange', programmerDepart);
}

/**
 * Message de la zone role="status". Il flotte en haut de la fenêtre, sans déplacer la page, et part au bout de 4 secondes.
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
  programmerDepart();
}

/** Retire le message : au bout de 4 secondes, à la demande, ou quand la personne passe à autre chose. */
export function effacerMessage() {
  clearTimeout(minuterie);
  survole = false;
  zoneMessage()?.replaceChildren();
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
/** `texte` remplace le libellé, par exemple « À vous de décider » : l'icône et la couleur restent celles du résultat. */
export function badge(resultat: Resultat, texte: string = resultat): HTMLElement {
  const b = document.createElement('span');
  b.className = 'badge';
  b.dataset.etat = ETATS[resultat].etat;
  b.innerHTML = svgIcone(ETATS[resultat].icone, 14);
  b.append(Object.assign(document.createElement('span'), { textContent: texte }));
  return b;
}
