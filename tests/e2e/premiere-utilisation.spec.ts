// Ce qu'une première utilisation a montré : savoir que c'est à soi de décider,
// trouver « Demander la validation » sur un téléphone, garder la file entière, distinguer les deux mesures de retard.
import { expect, test, type Page } from '@playwright/test';

const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const lignes = (page: Page) => page.locator('[data-ligne]').filter({ visible: true });

test.describe('à vous de décider', () => {
  test('la file et la fiche disent à qui revient la décision', async ({ page }) => {
    await page.goto('/exceptions');
    await expect(panneau(page).locator('.entete-carte .badge')).toHaveText('À vous de décider');
    for (const [id, montant] of [['brevanne', '24 300'], ['orvelle', '60 000']]) {
      await page.goto(`/clients/${id}`);
      const carte = page.locator('[data-decision]');
      await expect(carte.locator('.entete-carte .badge')).toHaveText('À vous de décider');
      await expect(carte.getByRole('heading', { level: 2 })).toHaveText(new RegExp(`^La commande de ${montant.replace(' ', '\\s')}\\s€ attend votre décision\\.$`));
    }
  });

  test('quand les règles ont tranché, la fiche garde leur résultat', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await expect(page.locator('[data-decision] .entete-carte .badge')).toHaveText('Acceptée');
  });
});

test('« Demander la validation » est à l’écran juste après « Enregistrer »', async ({ page, viewport }) => {
  // Téléphone peu haut, sans défilement doux : la position mesurée est la position finale.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  if (viewport!.width < 1024) await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/regles');
  await page.getByRole('button', { name: 'Modifier', exact: true }).click();
  await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  const publier = page.getByRole('button', { name: 'Demander la validation' });
  // Sur une colonne, il est aussi dans la carte : celui du haut est hors de vue.
  await expect(publier).toHaveCount(viewport!.width < 1024 ? 2 : 1);
  await expect(publier.last()).toBeInViewport({ ratio: 1 });
  // Le message qui vient d'apparaître ne le recouvre pas.
  const m = (await page.locator('.message-app').boundingBox())!;
  expect((await publier.last().boundingBox())!.y).toBeGreaterThanOrEqual(m.y + m.height);
  await publier.last().click();
  await expect(page.locator('[data-etat-brouillon]')).toHaveText('Validation demandée');
  await expect(publier).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Modifier', exact: true })).toBeFocused();
});

test('« Décider dans la file » ouvre la demande sans cacher les autres', async ({ page }) => {
  await page.goto('/clients/orvelle');
  await page.getByRole('link', { name: 'Décider dans la file' }).click();
  await expect(panneau(page).getByRole('heading', { name: 'Groupe Orvelle' })).toBeFocused();
  await expect(panneau(page).getByRole('heading', { name: 'Groupe Orvelle' })).toBeInViewport();
  await expect(lignes(page)).toHaveCount(3);
  await expect(page.getByRole('combobox', { name: 'Rechercher un client dans la file' })).toHaveValue('');
});

test('en modifiant le pire retard, la règle dit que le retard en cours n’y compte pas', async ({ page }) => {
  await page.goto('/regles');
  const aide = page.locator('[data-aide-retard]');
  await expect(aide).toBeHidden();
  await page.getByRole('button', { name: 'Modifier', exact: true }).click();
  await expect(aide).toBeVisible();
  await expect(aide).toHaveText(/^Le pire retard sur 12 mois ne compte que les factures réglées\. Une facture encore impayée est un retard en cours\.$/);
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(aide).toBeHidden();
});
