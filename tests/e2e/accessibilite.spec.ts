// Accessibilité : axe (WCAG 2.1 AA), titres, défilement, cibles tactiles et mentions obligatoires sur chaque écran.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/exceptions', '/clients', '/clients/valdorre', '/clients/haut-lauzet', '/regles', '/journal'];

for (const chemin of PAGES) {
  test(`axe : aucune violation WCAG A/AA sur ${chemin}`, async ({ page }) => {
    await page.goto(chemin);
    const resultats = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const resume = resultats.violations.map((v) => `${v.id} (${v.nodes.length}) : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    expect(resume).toEqual([]);
  });

  test(`la mention de fiction est en pied de page sur ${chemin}`, async ({ page }) => {
    await page.goto(chemin);
    await expect(page.locator('footer')).toContainText('Seuil est une entreprise fictive, conçue comme démonstration.');
    await expect(page.locator('footer')).toContainText('© 2026 Louis Tintillier. Tous droits réservés.');
  });

  test(`hiérarchie des titres sans niveau sauté sur ${chemin}`, async ({ page }) => {
    await page.goto(chemin);
    const niveaux = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1])));
    expect(niveaux[0], 'le premier titre est le h1').toBe(1);
    const sauts = niveaux.flatMap((n, i) => (i > 0 && n > niveaux[i - 1] + 1 ? [`h${niveaux[i - 1]} puis h${n}`] : []));
    expect(sauts).toEqual([]);
  });

  test(`aucun défilement horizontal sur ${chemin}`, async ({ page }) => {
    await page.goto(chemin);
    const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(debord).toBeLessThanOrEqual(0);
  });

  test(`« Données fictives » est visible sur ${chemin}`, async ({ page }) => {
    await page.goto(chemin);
    await expect(page.getByText('Données fictives', { exact: true })).toBeInViewport();
  });

  test(`cibles tactiles d'au moins 44 px sur ${chemin}`, async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) > 500, 'propre au mobile');
    await page.goto(chemin);
    const petites = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button, input, select')]
        .filter((e) => e.offsetParent !== null && !e.closest('.sr-only, .lien-evitement'))
        .map((e) => ({ e, r: e.getBoundingClientRect() }))
        .filter(({ r }) => r.height < 44)
        .map(({ e, r }) => `${e.tagName} « ${e.textContent?.trim().slice(0, 30)} » ${Math.round(r.height)} px`),
    );
    expect(petites).toEqual([]);
  });
}

test("l'adresse de départ ouvre la file des exceptions", async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/exceptions$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
