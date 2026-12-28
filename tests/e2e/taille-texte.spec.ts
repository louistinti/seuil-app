// Test d'usage simulé, défaut A12 : le texte suit la taille de police choisie dans le navigateur.
// Une taille de police racine à 200 % équivaut au réglage « Taille de police : 32 » du navigateur.
import { expect, test } from '@playwright/test';
import { nouvelleInterface } from './outils';

const PAGES = ['/exceptions', '/clients', '/clients/valdorre', '/clients/haut-lauzet', '/regles', '/journal'];

// La nouvelle interface ne change la mise en page que de la file et des fiches.
const NOUVELLE = ['/exceptions', '/clients/valdorre', '/clients/haut-lauzet'];

for (const [chemin, nouvelle] of [...PAGES.map((p) => [p, false] as const), ...NOUVELLE.map((p) => [p, true] as const)]) {
  test(`texte agrandi à 200 % sur ${chemin}${nouvelle ? ', nouvelle interface' : ''} : le texte double, et rien ne sort de l'écran ni de sa case`, async ({ page }) => {
    if (nouvelle) await nouvelleInterface(page);
    await page.goto(chemin);
    await expect(page.locator('body')).toHaveCSS('font-size', '16px');
    await page.addStyleTag({ content: 'html { font-size: 200%; }' });
    await expect(page.locator('body')).toHaveCSS('font-size', '32px');

    const mesure = await page.evaluate(() => {
      const libelles = [...document.querySelectorAll('nav[aria-label="Produit"] .nav-libelle')].map((e) => e.getBoundingClientRect());
      return {
        defilementHorizontal: document.documentElement.scrollWidth - window.innerWidth,
        // Sur téléphone, les libellés du menu du bas sont côte à côte : aucun ne doit empiéter sur le suivant de la même ligne.
      // Sur ordinateur, ce sont des bulles empilées en colonne : aucune n'est sur la ligne d'une autre.
        libellesQuiSeChevauchent: libelles.filter((r, i) => i > 0 && r.width > 0 && Math.abs(r.top - libelles[i - 1].top) < r.height / 2 && r.left < libelles[i - 1].right - 0.5).length,
        // Le texte lui-même, pas sa boîte : une boîte garde sa largeur quand le texte en sort. Les panneaux masqués n'ont pas de place à l'écran.
        montantsHorsCarte: [...document.querySelectorAll('.carte-chiffre .valeur, .montant-phare')]
          .filter((v) => v.getClientRects().length > 0)
          .filter((v) => {
            const texte = document.createRange();
            texte.selectNodeContents(v);
            return texte.getBoundingClientRect().right > v.closest('.carte-app')!.getBoundingClientRect().right - 1;
          }).length,
      };
    });
    expect(mesure).toEqual({ defilementHorizontal: 0, libellesQuiSeChevauchent: 0, montantsHorsCarte: 0 });
  });
}
