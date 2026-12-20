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
