import type { Page } from '@playwright/test';

/** Réinitialise la démo et confirme. La question elle-même est testée dans perte-de-travail.spec.ts. */
export async function reinitialiser(page: Page) {
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
  await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click();
}
