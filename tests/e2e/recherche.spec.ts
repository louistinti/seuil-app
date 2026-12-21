// La recherche n'est là que si elle filtre la liste affichée. Ailleurs, elle ne réagissait pas à la frappe et faisait quitter l'écran.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

for (const [chemin, nom] of [['/exceptions', 'Rechercher un client dans la file'], ['/clients', 'Rechercher un client']]) {
  test(`${chemin} : la recherche filtre la liste à la frappe`, async ({ page }) => {
    await page.goto(chemin);
    const noms = page.locator('main').getByText('Fonderie Brévanne').filter({ visible: true });
    await expect(noms.first()).toBeVisible();
    await page.getByRole('combobox', { name: nom, exact: true }).fill('inconnu');
    await expect(noms).toHaveCount(0);
  });
}

for (const chemin of ['/clients/trehault', '/regles', '/journal', '/page-absente']) {
  test(`${chemin} : pas de recherche, rien à filtrer`, async ({ page }) => {
    await page.goto(chemin);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner').getByText('Données fictives')).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
  });
}

test.describe('un client cherché est dans la file, mais hors du filtre', () => {
  test('l’écran le dit et ouvre sa demande', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('button', { name: 'Priorité haute' }).click();
    await page.getByRole('combobox').fill('orvelle');
    await expect(page.getByRole('heading', { name: 'Aucune demande pour « orvelle » avec le filtre « Priorité haute ».' })).toBeVisible();
    await expect(page.getByText('Aucune demande dans la file', { exact: true })).toHaveCount(0);
    await expect(page.locator('[data-annonce]')).toContainText('avec le filtre « Priorité haute »');
    const ouvrir = page.getByRole('button', { name: /^Ouvrir la demande/ });
    await expect(ouvrir).toHaveText(['Ouvrir la demande de Groupe Orvelle']);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await ouvrir.click();
    await expect(page.locator('[data-panneau]:visible').getByRole('heading', { name: 'Groupe Orvelle' })).toBeFocused();
    await expect(page.getByRole('button', { name: /^Toutes/ })).toHaveAttribute('aria-pressed', 'true');
  });

  test('un client sans demande : la phrase ne change pas, rien à ouvrir', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('button', { name: 'Priorité haute' }).click();
    await page.getByRole('combobox').fill('valdorre');
    await expect(page.getByRole('heading', { name: 'Aucune demande en attente pour « valdorre ».' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Ouvrir la demande/ })).toHaveCount(0);
  });
});

for (const [chemin, lignes, bouton, total] of [
  ['/exceptions', '[data-ligne]', 'Voir toute la file', 3],
  ['/clients', '[data-client]', 'Voir tous les clients', 5],
] as const) {
  for (const [geste, agir] of [
    [`« ${bouton} »`, (page: Page) => page.getByRole('button', { name: bouton }).click()],
    ['vider le champ', (page: Page) => page.getByRole('combobox').fill('')],
  ] as const) {
    test(`${chemin} : ${geste} tient après un rechargement`, async ({ page }) => {
      const visibles = page.locator(lignes).filter({ visible: true });
      await page.goto(`${chemin}?client=Zorro`);
      await expect(visibles).toHaveCount(0);
      await agir(page);
      await expect(visibles).toHaveCount(total);
      await page.reload();
      await expect(visibles).toHaveCount(total);
    });
  }
}
