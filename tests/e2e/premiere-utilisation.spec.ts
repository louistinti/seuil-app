// Ce qu'une première utilisation a montré : revenir sur une décision, savoir que c'est à soi de décider,
// trouver « Publier » sur un téléphone, garder la file entière, distinguer les deux mesures de retard.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const message = (page: Page) => page.locator('.message-app');
const annuler = (page: Page) => message(page).getByRole('button', { name: /^Annuler/ });
const lignes = (page: Page) => page.locator('[data-ligne]').filter({ visible: true });
const choisir = (page: Page, client: string) => page.locator('table').getByRole('button', { name: client }).click();

async function accepterOrvelle(page: Page) {
  await page.goto('/exceptions');
  await choisir(page, 'Groupe Orvelle');
  await panneau(page).getByRole('button', { name: 'Accepter la commande' }).click();
  await expect(lignes(page)).toHaveCount(2);
}

test.describe('annuler une décision', () => {
  test('depuis le message, la demande revient dans la file et le journal garde les deux actions', async ({ page }) => {
    await accepterOrvelle(page);
    expect((await annuler(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

    await annuler(page).click();
    await expect(lignes(page)).toHaveCount(3);
    await expect(message(page)).toContainText('Décision annulée');
    await expect(annuler(page)).toBeHidden();
    await expect(panneau(page).getByRole('heading', { name: 'Groupe Orvelle' })).toBeFocused();

    await page.goto('/journal');
    const entrees = page.locator('[data-entrees] > li');
    await expect(entrees).toHaveCount(2);
    await expect(entrees.first()).toContainText('Décision annulée');
    await expect(entrees.first()).toContainText(/Groupe Orvelle, commande de 60\s000\s€/);
    await expect(entrees.last()).toContainText('Annulée ensuite');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('la dernière demande de la file revient aussi, même avec un filtre', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('button', { name: /^Groupes/ }).click();
    await panneau(page).getByRole('button', { name: 'Accepter la commande' }).click();
    await annuler(page).click();
    await expect(panneau(page).getByRole('heading', { name: 'Groupe Orvelle' })).toBeVisible();
  });

  test('depuis la fiche client, les choix reviennent', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await expect(page.getByText(/^Acceptée par Credit manager, le /)).toBeVisible();
    await annuler(page).click();
    await expect(page.getByText(/^Acceptée par Credit manager, le /)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Confirmer', exact: true })).toBeFocused();
  });

  test('une décision déjà annulée dans un autre onglet ne s’annule pas deux fois', async ({ page, context }) => {
    await accepterOrvelle(page);
    const autre = await context.newPage();
    await autre.goto('/exceptions');
    await autre.evaluate(() => {
      const etat = JSON.parse(localStorage.getItem('seuil-demo')!);
      const d = etat.journal[0];
      etat.journal.push({ type: 'annulation', id: 'a', quand: d.quand, auteur: d.auteur, demande: d.demande, client: d.client, montant: d.montant, annule: d.id, decision: d.decision });
      localStorage.setItem('seuil-demo', JSON.stringify(etat));
    });
    await expect(lignes(page)).toHaveCount(3);
    await annuler(page).click();
    await expect(message(page)).toContainText('Décision non annulée');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('seuil-demo')!).journal.length)).toBe(2);
  });
});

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

test('« Publier » est à l’écran juste après « Enregistrer »', async ({ page, viewport }) => {
  await page.goto('/regles');
  await page.getByRole('button', { name: 'Modifier', exact: true }).click();
  await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  const publier = page.getByRole('button', { name: 'Publier' });
  // Sur une colonne, il est aussi dans la carte : celui du haut est hors de vue.
  await expect(publier).toHaveCount(viewport!.width < 1024 ? 2 : 1);
  await expect(publier.last()).toBeInViewport({ ratio: 1 });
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
