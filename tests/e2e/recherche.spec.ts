// La recherche n'est là que si elle filtre la liste affichée. Ailleurs, elle ne réagissait pas à la frappe et faisait quitter l'écran.
import { expect, test } from '@playwright/test';

for (const [chemin, nom] of [['/exceptions', 'Rechercher un client dans la file'], ['/clients', 'Rechercher un client']]) {
  test(`${chemin} : la recherche filtre la liste à la frappe`, async ({ page }) => {
    await page.goto(chemin);
    const noms = page.locator('main').getByText('Fonderie Brévanne').filter({ visible: true });
    await expect(noms.first()).toBeVisible();
    await page.getByRole('searchbox', { name: nom, exact: true }).fill('inconnu');
    await expect(noms).toHaveCount(0);
  });
}

for (const chemin of ['/clients/trehault', '/regles', '/journal', '/page-absente']) {
  test(`${chemin} : pas de recherche, rien à filtrer`, async ({ page }) => {
    await page.goto(chemin);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner').getByText('Données fictives')).toBeVisible();
    await expect(page.getByRole('searchbox')).toHaveCount(0);
  });
}
