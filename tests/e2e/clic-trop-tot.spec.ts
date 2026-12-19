// Connexion lente : la page est affichée, son script n'est pas encore arrivé. Un bouton touché à ce moment-là doit répondre quand même.
import { expect, test, type Page } from '@playwright/test';

const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const motif = (page: Page) => page.locator('[data-motif]:visible');

/** Ouvre une page dont les scripts attendent. La fonction rendue les laisse arriver. */
async function ouvrirSansScript(page: Page, chemin: string) {
  let liberer!: () => void;
  const attente = new Promise<void>((ok) => (liberer = ok));
  await page.route('**/*.js', async (route) => {
    await attente;
    await route.continue();
  });
  await page.goto(chemin, { waitUntil: 'commit' });
  return async () => {
    liberer();
    await page.waitForLoadState('load');
  };
}

test('« Refuser » touché trop tôt ouvre la saisie du motif dès que la page est prête', async ({ page }) => {
  const arriver = await ouvrirSansScript(page, '/exceptions');
  await panneau(page).getByRole('button', { name: 'Refuser' }).click();
  await expect(motif(page)).toHaveCount(0);
  await arriver();
  await expect(panneau(page).getByLabel('Motif de votre décision')).toBeFocused();
});

test('plusieurs boutons touchés trop tôt : seul le dernier compte', async ({ page }) => {
  const arriver = await ouvrirSansScript(page, '/exceptions');
  await panneau(page).getByRole('button', { name: 'Refuser' }).click();
  await page.locator('table').getByRole('button', { name: 'Groupe Orvelle' }).click();
  await arriver();
  await expect(panneau(page).getByRole('heading', { name: 'Groupe Orvelle' })).toBeFocused();
  await expect(motif(page)).toHaveCount(0);
});

test('une décision touchée deux fois trop tôt est inscrite une fois', async ({ page }) => {
  const arriver = await ouvrirSansScript(page, '/clients/valdorre');
  const confirmer = page.getByRole('button', { name: 'Confirmer', exact: true });
  await confirmer.click();
  await confirmer.click();
  await arriver();
  await expect(page.getByRole('status')).toContainText('Décision inscrite au journal');
  await page.goto('/journal');
  await expect(page.locator('[data-entrees] > li')).toHaveCount(1);
});

test('un bouton que le script retire ne répond pas : la demande était déjà traitée', async ({ page }) => {
  await page.goto('/clients/brevanne');
  await page.getByRole('link', { name: 'Décider dans la file' }).click();
  await page.waitForURL(/\/exceptions/);
  await panneau(page).getByRole('button', { name: 'Refuser' }).click();
  await panneau(page).getByLabel('Motif de votre décision').fill('Virement reçu ce matin, retard soldé.');
  await panneau(page).getByRole('button', { name: 'Confirmer le refus' }).click();
  await expect(page.getByRole('status')).toContainText('refusée');

  // La page arrive avec Fonderie Brévanne affichée : seul le script sait qu'elle est décidée.
  const arriver = await ouvrirSansScript(page, '/exceptions');
  await expect(panneau(page).getByRole('heading', { name: 'Fonderie Brévanne' })).toBeVisible();
  await panneau(page).getByRole('button', { name: 'Refuser' }).click();
  await arriver();
  await expect(panneau(page).getByRole('heading', { name: 'Scierie du Haut-Lauzet' })).toBeVisible();
  await expect(motif(page)).toHaveCount(0);
  await expect(page.locator('[data-nombre="toutes"]')).toHaveText('2');
});
