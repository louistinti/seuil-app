import type { Locator, Page } from '@playwright/test';

/** Réinitialise la démo et confirme. La question elle-même est testée dans perte-de-travail.spec.ts. */
export async function reinitialiser(page: Page) {
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
  await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click();
}

/** Accepte la demande ouverte dans ce panneau en écrivant un motif (règles 3 et 4). */
export async function accepterAvecMotif(panneau: Locator, motif = 'Dépassement couvert par l’assurance-crédit.') {
  await panneau.getByRole('button', { name: 'Accepter la commande' }).click();
  await panneau.getByLabel('Motif de votre décision').fill(motif);
  await panneau.getByRole('button', { name: "Confirmer l'acceptation" }).click();
}
