// Question posée avant une action qui efface du travail. Composant : Confirmation.astro, présent sur tous les écrans.
import { typo } from '../typo';

interface Question {
  titre: string;
  texte: string;
  /** L'action, nommée : « Réinitialiser », jamais « Oui ». */
  confirmer: string;
  annuler: string;
}

/** Vrai si la personne confirme. Échap vaut « annuler ». Le focus va d'abord au choix qui ne perd rien. */
export function demanderConfirmation({ titre, texte, confirmer, annuler }: Question): Promise<boolean> {
  const dialogue = document.querySelector<HTMLDialogElement>('[data-confirmation]')!;
  const ecrire = (partie: string, contenu: string) => {
    dialogue.querySelector(`[data-confirmation-${partie}]`)!.textContent = typo(contenu);
  };
  ecrire('titre', titre);
  ecrire('texte', texte);
  ecrire('oui', confirmer);
  ecrire('non', annuler);
  // Échap ne change pas returnValue : sans cette ligne, il garderait la réponse précédente.
  dialogue.returnValue = '';
  dialogue.showModal();
  return new Promise((repondre) => dialogue.addEventListener('close', () => repondre(dialogue.returnValue === 'oui'), { once: true }));
}

interface Depart {
  /** Y a-t-il quelque chose à perdre en ce moment ? */
  aPerdre: () => boolean;
  question: Question;
  /** Ce qui n'est pas enregistré est effacé avant de partir : le navigateur ne repose pas la question. */
  abandonner: () => void;
}

/** Demande avant de quitter la page avec du travail non enregistré. La fonction rendue est à appeler dès que `aPerdre` a pu changer. */
export function protegerDepart({ aPerdre, question, abandonner }: Depart): () => void {
  /** Fermeture, rechargement, bouton Retour : la question est celle du navigateur, son texte ne se choisit pas. */
  const retenir = (e: BeforeUnloadEvent) => e.preventDefault();
  // Posé seulement quand il y a quelque chose à perdre : sinon, il empêche le navigateur de garder la page pour un retour immédiat.
  const actualiser = () => {
    if (aPerdre()) window.addEventListener('beforeunload', retenir);
    else window.removeEventListener('beforeunload', retenir);
  };

  // Lien suivi : la question dit ce qui serait perdu.
  document.addEventListener('click', async (e) => {
    const lien = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
    if (!lien || !aPerdre() || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    // « Aller au contenu » reste sur la page.
    if (lien.getAttribute('href')!.startsWith('#')) return;
    e.preventDefault();
    if (!(await demanderConfirmation(question))) return;
    abandonner();
    actualiser();
    location.assign(lien.href);
  });
  return actualiser;
}
