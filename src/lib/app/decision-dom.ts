// Choix d'une décision dans un panneau : boutons, motif demandé quand la politique l'exige, entrée au journal.
// Partagé par la file des exceptions et la fiche client.
import type { Resultat } from '../simulateur';
import { typo } from '../typo';
import { protegerDepart } from './confirmation';
import { demandeParId, utilisateur } from './donnees';
import { annoncer, effacerMessage, type ActionMessage } from './dom';
import { derniereDecision, entreeAnnulation, entreeDecision, lireMotif, motifRequis, peutDecider, type EntreeDecision } from './journal';
import { ajouter, estVide, lireEtat, suivre } from './stockage';

const CONFIRMER: Record<Resultat, string> = {
  Acceptée: "Confirmer l'acceptation",
  Refusée: 'Confirmer le refus',
  "Envoyée à l'analyste": "Confirmer l'envoi à l'analyste",
};

export const dejaDecidee = (id: string) => `La demande de ${demandeParId(id).client.nom} vient d'être décidée dans un autre onglet.`;

/** « Annuler », dans le message qui suit une décision. `apres` montre la demande, de nouveau à décider, et y met le focus. */
export const annulation = (entree: EntreeDecision, apres: () => void): ActionMessage => ({
  libelle: 'Annuler',
  nom: `Annuler la décision pour ${entree.client}`,
  faire: () => {
    if (derniereDecision(lireEtat().journal, entree.demande)?.id !== entree.id) {
      annoncer('echec', 'Décision non annulée', `La demande de ${entree.client} a changé dans un autre onglet.`);
      document.querySelector<HTMLElement>('#contenu')?.focus({ preventScroll: true });
      return;
    }
    ajouter(entreeAnnulation(entree, utilisateur.nom, new Date()));
    annoncer('reussite', 'Décision annulée', `La demande de ${entree.client} attend de nouveau une décision.`);
    apres();
  },
});

/** Pourquoi un motif est demandé : la phrase rappelle ce que la règle a établi, ou qu'aucune n'a tranché. */
function aide(id: string, choix: Resultat): string {
  const { decision: d } = demandeParId(id);
  const fin = "Votre motif sera inscrit au journal d'audit.";
  if (d.regle === 4) return `Les règles n'ont pas tranché. En cause : ${d.conditionsEchouees.join(', ').toLowerCase()}. ${fin}`;
  if (d.regle === 3) return `Vous refusez un dépassement couvert par l'assurance-crédit, sans retard en cours. ${fin}`;
  return `Vous contredisez la règle ${d.regle}, qui donne « ${d.resultat} » et non « ${choix} ». ${fin}`;
}

/** Motifs commencés dans une saisie ouverte, dans tous les panneaux de la page : la question de départ n'est posée qu'une fois. */
const motifsEnCours = () =>
  [...document.querySelectorAll<HTMLTextAreaElement>('[data-motif]:not([hidden]) textarea')].filter((champ) => champ.value.trim());
const actualiserDepart = protegerDepart({
  aPerdre: () => motifsEnCours().length > 0,
  question: {
    titre: 'Quitter sans décider ?',
    texte: "Votre motif n'est pas inscrit au journal. Si vous quittez cette page, il sera perdu.",
    confirmer: 'Quitter sans décider',
    annuler: 'Rester sur la page',
  },
  abandonner: () => motifsEnCours().forEach((champ) => (champ.value = '')),
});

/**
 * Branche les boutons `data-choix` d'un panneau. `apres` reçoit l'entrée une fois la décision inscrite au journal.
 * `viser` donne le focus à ce qui remplace le panneau, quand une décision prise ailleurs interrompt la saisie.
 */
export function brancherDecision(panneau: HTMLElement, id: string, apres: (entree: EntreeDecision) => void, viser: () => void) {
  const zone = panneau.querySelector<HTMLElement>('[data-choix-zone]')!;
  const form = panneau.querySelector<HTMLFormElement>('[data-motif]')!;
  const champ = form.querySelector('textarea')!;
  const erreur = form.querySelector<HTMLElement>('[data-motif-erreur]')!;
  let origine: HTMLButtonElement | null = null;
  const derniere = () => derniereDecision(lireEtat().journal, id)?.id;
  /** Dernière décision connue : quand elle change, le motif commencé n'a plus d'objet. */
  let decisionAvant = derniere();

  const signaler = (enErreur: boolean) => {
    erreur.hidden = !enErreur;
    champ.toggleAttribute('aria-invalid', enErreur);
    if (enErreur) champ.setAttribute('aria-invalid', 'true');
  };

  /** Le texte reste dans le champ : il revient si la personne rouvre la saisie. */
  const fermer = () => {
    form.hidden = true;
    zone.hidden = false;
    signaler(false);
    actualiserDepart();
  };

  const decider = (choix: Resultat, motif: string) => {
    if (!peutDecider(id, choix, lireEtat().journal)) {
      fermer();
      annoncer('echec', 'Décision non inscrite', dejaDecidee(id));
      return;
    }
    const entree = entreeDecision(demandeParId(id), choix, motif, utilisateur.nom, new Date());
    fermer();
    ajouter(entree);
    apres(entree);
  };

  zone.addEventListener('click', (e) => {
    const bouton = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-choix]');
    if (!bouton) return;
    const choix = bouton.dataset.choix as Resultat;
    if (!motifRequis(demandeParId(id).decision.regle, choix)) {
      decider(choix, '');
      return;
    }
    origine = bouton;
    effacerMessage();
    form.dataset.pour = choix;
    form.querySelector('[data-motif-aide]')!.textContent = typo(aide(id, choix));
    form.querySelector('[data-motif-confirmer]')!.textContent = CONFIRMER[choix];
    zone.hidden = true;
    form.hidden = false;
    champ.focus();
    actualiserDepart();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (lireMotif(champ.value) === null) {
      signaler(true);
      champ.focus();
      return;
    }
    decider(form.dataset.pour as Resultat, champ.value);
  });

  // Motif commencé, saisie ouverte ou refermée : il n'a plus d'objet si la démo est réinitialisée ou si la demande est décidée ailleurs.
  // La réinitialisation est annoncée par le cadre (App.astro), sur tous les écrans.
  let branche = false;
  suivre((etat) => {
    // Premier appel : rien ne vient de changer.
    if (!branche) return;
    const decidee = derniere() !== decisionAvant;
    if (!decidee && !estVide(etat)) return;
    decisionAvant = derniere();
    champ.value = '';
    if (form.hidden) return;
    const focusPerdu = form.contains(document.activeElement);
    fermer();
    if (decidee && !estVide(etat)) annoncer('attention', 'Saisie interrompue', `${dejaDecidee(id)} Votre saisie n'a pas été inscrite.`);
    if (!focusPerdu) return;
    // Une fois l'écran à jour : le bouton d'origine s'il est encore là, sinon ce qui a pris sa place.
    queueMicrotask(() => {
      if (origine?.checkVisibility()) origine.focus();
      else viser();
    });
  });

  branche = true;

  champ.addEventListener('input', () => {
    actualiserDepart();
    if (!erreur.hidden && lireMotif(champ.value) !== null) signaler(false);
  });

  const annuler = () => {
    fermer();
    origine?.focus();
  };
  form.querySelector('[data-motif-annuler]')!.addEventListener('click', annuler);
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') annuler();
  });
}
