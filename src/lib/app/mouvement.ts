// Les deux mouvements du produit. Chacun montre ce qui vient de se passer : aucun n'est décoratif, aucun ne retarde l'écran.
// Rien ne bouge si l'appareil demande moins d'animations.

/** --duration-slow et --easing-standard, lus dans la page. Le CSS publié peut écrire 250ms ou .25s. */
function mouvement() {
  const style = getComputedStyle(document.documentElement);
  const duree = style.getPropertyValue('--duration-slow').trim();
  return { duration: Number.parseFloat(duree) * (duree.endsWith('ms') ? 1 : 1000), easing: style.getPropertyValue('--easing-standard').trim() };
}
/** Le temps que l'œil arrive au message. */
const ATTENTE_COCHE = 150;

const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Dessine le trait d'une icône, du début à la fin. */
export function dessinerTrait(icone: Element) {
  const trait = icone.querySelector('path');
  if (!trait || reduit()) return;
  const longueur = trait.getTotalLength();
  trait.animate(
    [
      { strokeDasharray: `${longueur}`, strokeDashoffset: longueur },
      { strokeDasharray: `${longueur}`, strokeDashoffset: 0 },
    ],
    { ...mouvement(), delay: ATTENTE_COCHE, fill: 'backwards' },
  );
}

/**
 * Prépare la fermeture de `sorties`, parmi les `lignes` de `cadre`. À appeler avant de changer l'écran ; la fonction rendue, après.
 * La mise en page prend tout de suite sa place finale, seul le rendu glisse : le focus et le défilement visent juste.
 * La ligne qui se referme est une copie, hors du clavier et des lecteurs d'écran.
 */
export function refermer(cadre: HTMLElement, lignes: HTMLElement[], sorties: HTMLElement[]): () => void {
  if (sorties.length === 0 || reduit()) return () => {};
  const hauteur = cadre.getBoundingClientRect().height;
  const place = (e: HTMLElement) => e.getBoundingClientRect().top - cadre.getBoundingClientRect().top;
  const avant = new Map(lignes.filter((l) => !l.hidden).map((l) => [l, place(l)]));
  const haut = Math.min(...avant.values());
  const copies = sorties.map((ligne) => {
    const copie = ligne.cloneNode(true) as HTMLElement;
    copie.removeAttribute('data-ligne');
    copie.querySelector('[aria-current]')?.removeAttribute('aria-current');
    copie.setAttribute('aria-hidden', 'true');
    copie.inert = true;
    // Sans top ni left, une copie en position absolue part du haut de la liste : la marge l'amène à la place de la ligne.
    Object.assign(copie.style, { position: 'absolute', marginTop: `${avant.get(ligne)! - haut}px`, width: `${ligne.getBoundingClientRect().width}px` });
    return { copie, parent: ligne.parentElement! };
  });

  return () => {
    const reglage = mouvement();
    // Plus de liste à l'écran : l'état vide a pris la place.
    if (!cadre.checkVisibility()) return;
    for (const [ligne, depart] of avant) {
      const ecart = ligne.hidden ? 0 : depart - place(ligne);
      if (ecart) ligne.animate([{ transform: `translateY(${ecart}px)` }, { transform: 'none' }], reglage);
    }
    // Sur deux colonnes, le bas de la carte suit les lignes. Sur une seule, il déplacerait le panneau placé dessous :
    // la carte prend sa hauteur finale, et coupe ce qui dépasse pour que les lignes ne passent pas sur le panneau.
    const deuxColonnes = matchMedia('(min-width: 1024px)').matches;
    cadre.animate(
      deuxColonnes
        ? [{ height: `${hauteur}px` }, { height: `${cadre.getBoundingClientRect().height}px` }]
        : [{ clipPath: 'inset(0)' }, { clipPath: 'inset(0)' }],
      reglage,
    );
    for (const { copie, parent } of copies) {
      // En premier : les lignes qui remontent passent devant.
      parent.prepend(copie);
      copie.animate([{ clipPath: 'inset(0)', opacity: 1 }, { clipPath: 'inset(0 0 100% 0)', opacity: 0 }], reglage).onfinish = () => copie.remove();
    }
  };
}
