// Sous un refus de la règle 1, la liste cochée parle de la règle 2 : sans titre, ses seuils contredisent la phrase du dessus.
import { expect, test } from '@playwright/test';

for (const client of ['trehault', 'valdorre', 'brevanne']) {
  test(`${client} : la liste dit que ce sont les conditions de la règle 2`, async ({ page }) => {
    await page.goto(`/clients/${client}`);
    const liste = page.getByRole('list', { name: 'Conditions pour accepter (règle 2)' });
    await expect(liste.getByRole('listitem')).toHaveCount(3);
    await expect(page.getByText('Conditions pour accepter (règle 2)')).toBeVisible();
  });
}

// La flèche annonce un changement d'écran : une décision ou un enregistrement restent sur place.
test('flèche réservée aux liens qui changent d’écran', async ({ page }) => {
  for (const chemin of ['/exceptions', '/clients/valdorre', '/regles']) {
    await page.goto(chemin);
    await expect(page.locator('main button:has(path[d="M3 8h10M9 4l4 4-4 4"])')).toHaveCount(0);
  }
  await page.goto('/clients/orvelle');
  await expect(page.getByRole('link', { name: 'Décider dans la file' }).locator('svg')).toHaveCount(1);
});
