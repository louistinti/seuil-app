// Liste de suggestions sous la recherche (motif « combobox ») : elle s'ouvre à la frappe, se parcourt aux flèches,
// au doigt ou à la souris. L'écran dit quoi proposer et quoi faire du choix.

export interface Suggestion {
  nom: string;
  /** Ce qui aide à choisir, à droite du nom. */
  detail?: string;
  choisir: () => void;
}

/** `chercher` rend les suggestions dans l'ordre d'affichage ; aucune : la liste reste fermée. */
export function brancherSuggestions(champ: HTMLInputElement, chercher: () => Suggestion[]) {
  const liste = document.getElementById(champ.getAttribute('aria-controls')!)!;
  let trouvees: Suggestion[] = [];
  let active = -1;

  const activer = (i: number) => {
    active = i;
    [...liste.children].forEach((e, rang) => e.setAttribute('aria-selected', String(rang === i)));
    const option = liste.children[i];
    if (!option) {
      champ.removeAttribute('aria-activedescendant');
      return;
    }
    champ.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  const fermer = () => {
    liste.hidden = true;
    champ.setAttribute('aria-expanded', 'false');
    activer(-1);
  };

  const ouvrir = () => {
    trouvees = chercher();
    // textContent partout : les noms sont des données.
    liste.replaceChildren(
      ...trouvees.map(({ nom, detail }, i) => {
        const option = document.createElement('li');
        option.id = `${liste.id}-${i}`;
        option.setAttribute('role', 'option');
        const texte = document.createElement('span');
        texte.dataset.nom = '';
        texte.textContent = nom;
        option.append(texte);
        if (detail) {
          const precision = document.createElement('span');
          precision.className = 'chiffres detail';
          precision.textContent = detail;
          option.append(' ', precision);
        }
        return option;
      }),
    );
    if (trouvees.length === 0) {
      fermer();
      return;
    }
    liste.hidden = false;
    liste.scrollTop = 0;
    champ.setAttribute('aria-expanded', 'true');
    activer(-1);
  };

  const choisir = (i: number) => {
    const { choisir: suite } = trouvees[i];
    fermer();
    suite();
  };

  champ.addEventListener('input', ouvrir);
  champ.addEventListener('blur', fermer);
  champ.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (liste.hidden) ouvrir();
      if (liste.hidden) return;
      e.preventDefault();
      const n = trouvees.length;
      activer(e.key === 'ArrowDown' ? (active + 1) % n : (active <= 0 ? n : active) - 1);
    } else if (e.key === 'Escape' && !liste.hidden) {
      // Sans quoi le navigateur efface aussi la saisie.
      e.preventDefault();
      fermer();
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choisir(active);
    }
  });
  // Entrée sans choix : l'écran traite l'envoi du formulaire, la liste s'efface.
  champ.form!.addEventListener('submit', fermer);

  // Le champ garde le focus pendant le clic : sinon la liste se fermerait avant le choix.
  liste.addEventListener('mousedown', (e) => e.preventDefault());
  liste.addEventListener('click', (e) => {
    const i = [...liste.children].indexOf((e.target as HTMLElement).closest('[role="option"]')!);
    if (i >= 0) choisir(i);
  });
}
