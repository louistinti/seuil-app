// Connexion lente : la page est affichée, son script n'est pas encore arrivé. Un bouton touché à ce moment-là doit répondre quand même.
import { expect, test, type Page } from '@playwright/test';

const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const motif = (page: Page) => page.locator('[data-motif]:visible');

/** Ouvre une page dont les scripts attendent, tous par défaut. La fonction rendue les laisse arriver. */
async function ouvrirSansScript(page: Page, chemin: string, scripts = '**/*.js') {
  let liberer!: () => void;
  const attente = new Promise<void>((ok) => (liberer = ok));
  await page.route(scripts, async (route) => {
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

for (const [chemin, lignes] of [['/exceptions', '[data-ligne]'], ['/clients', '[data-client]']]) {
  test(`${chemin} : une recherche tapée trop tôt est gardée, et filtre la liste`, async ({ page }) => {
    const arriver = await ouvrirSansScript(page, chemin);
    await page.getByRole('combobox').fill('orvelle');
    await arriver();
    await expect(page.locator(lignes).filter({ visible: true })).toHaveCount(1);
    await expect(page.getByRole('combobox')).toHaveValue('orvelle');
  });
}

test.describe('le script commun est arrivé, pas celui de l’écran', () => {
  const reinitialiser = (page: Page) => page.getByRole('button', { name: 'Réinitialiser la démo' });

  /** Le script commun est là quand le bouton ouvre sa question. */
  async function ouvrirLaQuestion(page: Page) {
    await expect(async () => {
      // Déjà ouverte, elle couvre le bouton : ne pas cliquer une deuxième fois.
      if (!(await page.getByRole('dialog').isVisible())) await reinitialiser(page).click({ timeout: 500 });
      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 500 });
    }).toPass();
  }

  test('une question à laquelle on a répondu ne se rouvre pas', async ({ page }) => {
    const arriver = await ouvrirSansScript(page, '/regles', '**/regles.astro*.js');
    await ouvrirLaQuestion(page);
    await page.getByRole('button', { name: 'Annuler' }).click();
    await arriver();
    await page.getByRole('button', { name: 'Modifier', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Enregistrer', exact: true })).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('un bouton de l’écran touché à ce moment-là répond toujours', async ({ page }) => {
    const arriver = await ouvrirSansScript(page, '/regles', '**/regles.astro*.js');
    await ouvrirLaQuestion(page);
    await page.getByRole('button', { name: 'Annuler' }).click();
    await page.getByRole('button', { name: 'Modifier', exact: true }).click();
    await arriver();
    await expect(page.getByRole('button', { name: 'Enregistrer', exact: true })).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
