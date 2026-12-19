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
