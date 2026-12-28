// L'interface affichée, gardée dans le navigateur à part des décisions : réinitialiser la démo ne la change pas.
// Posée sur <html> avant l'affichage par App.astro, puis lue par le CSS seul : aucun écran n'a de logique propre à une interface.
export const CLE_INTERFACE = 'seuil-interface';
export type Interface = 'actuelle' | 'nouvelle';

export const interfaceAffichee = (): Interface => (document.documentElement.dataset.interface === 'nouvelle' ? 'nouvelle' : 'actuelle');

export function afficherInterface(choix: Interface) {
  if (choix === 'nouvelle') document.documentElement.dataset.interface = choix;
  else delete document.documentElement.dataset.interface;
}

export function garderInterface(choix: Interface) {
  try {
    localStorage.setItem(CLE_INTERFACE, choix);
  } catch {
    // Stockage refusé par le navigateur : le choix vaut jusqu'au prochain écran.
  }
}

export function relireInterface(): Interface | null {
  try {
    return localStorage.getItem(CLE_INTERFACE) === 'nouvelle' ? 'nouvelle' : 'actuelle';
  } catch {
    return null;
  }
}
