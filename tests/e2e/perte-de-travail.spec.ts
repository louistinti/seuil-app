// Ce qui efface du travail demande d'abord : réinitialiser la démo, quitter une règle modifiée sans l'enregistrer.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const confirmation = (page: Page) => page.getByRole('dialog');
const bouton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const entrees = (page: Page) => page.locator('[data-entrees] > li');
const seuilRetard = (page: Page) => page.getByRole('combobox', { name: 'Seuil, condition 3' });
/** Un lien de la page, affiché à toutes les largeurs. */
const versHistorique = (page: Page) => page.getByRole('link', { name: "Voir l'historique" });

/** Demandes d'avertissement faites par le navigateur lui-même. Chacune est refusée : la page reste ouverte. */
function avertissements(page: Page) {
  const types: string[] = [];
  page.on('dialog', async (d) => {
    types.push(d.type());
    await d.dismiss();
  });
  return types;
}

async function uneDecision(page: Page) {
  await page.goto('/clients/trehault');
  await bouton(page, 'Confirmer').click();
  await page.goto('/journal');
  await expect(entrees(page)).toHaveCount(1);
}

async function modifierRegle(page: Page) {
  await page.goto('/regles');
  await bouton(page, 'Modifier').click();
  await seuilRetard(page).selectOption({ label: '60 jours' });
}

test.describe('réinitialiser la démo', () => {
  test('rien n’est effacé avant la confirmation', async ({ page }) => {
    await uneDecision(page);
    await bouton(page, 'Réinitialiser la démo').click();
    await expect(confirmation(page)).toBeVisible();
    await expect(confirmation(page)).toHaveAccessibleName(/^Réinitialiser la démo\s\?$/);
    await expect(entrees(page)).toHaveCount(1);

    await bouton(page, 'Réinitialiser').click();
    await expect(confirmation(page)).toBeHidden();
    await expect(page.getByRole('status')).toContainText('Démo réinitialisée');
    await expect(entrees(page)).toHaveCount(0);
  });

  for (const [geste, annuler] of [
    ['« Annuler »', (page: Page) => bouton(page, 'Annuler').click()],
    ['Échap', (page: Page) => page.keyboard.press('Escape')],
  ] as const) {
    test(`${geste} garde tout et rend le focus au bouton`, async ({ page }) => {
      await uneDecision(page);
      await bouton(page, 'Réinitialiser la démo').click();
      await annuler(page);
      await expect(confirmation(page)).toBeHidden();
      await expect(bouton(page, 'Réinitialiser la démo')).toBeFocused();
      await page.reload();
      await expect(entrees(page)).toHaveCount(1);
    });
  }

  test('le focus va au choix sans risque, les cibles et les contrastes sont conformes', async ({ page }) => {
    await page.goto('/exceptions');
    await bouton(page, 'Réinitialiser la démo').click();
    await expect(confirmation(page).getByRole('button', { name: 'Annuler' })).toBeFocused();
    for (const b of await confirmation(page).getByRole('button').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe('quitter une règle modifiée', () => {
  test('un lien demande d’abord, et « Rester sur la page » la garde', async ({ page }) => {
    await modifierRegle(page);
    await versHistorique(page).click();
    await expect(confirmation(page)).toHaveAccessibleName(/^Quitter sans enregistrer\s\?$/);
    await bouton(page, 'Rester sur la page').click();
    await expect(page).toHaveURL(/\/regles$/);
    await expect(seuilRetard(page).locator('option:checked')).toHaveText('60 jours');
    await expect(versHistorique(page)).toBeFocused();
  });

  test('« Quitter sans enregistrer » ouvre la page demandée, sans deuxième question', async ({ page }) => {
    const natifs = avertissements(page);
    await modifierRegle(page);
    await versHistorique(page).click();
    await bouton(page, 'Quitter sans enregistrer').click();
    await expect(page).toHaveURL(/\/journal\?filtre=regles$/);
    expect(natifs).toEqual([]);
  });

  test('fermer ou recharger la page : le navigateur avertit, tant que rien n’est enregistré', async ({ page }) => {
    const natifs = avertissements(page);
    await modifierRegle(page);
    await page.evaluate(() => location.reload());
    await expect.poll(() => natifs).toEqual(['beforeunload']);
    await expect(seuilRetard(page).locator('option:checked')).toHaveText('60 jours');

    await bouton(page, 'Enregistrer').click();
    await page.reload();
    await expect(page.getByText('Brouillon enregistré', { exact: true })).toBeVisible();
    expect(natifs).toEqual(['beforeunload']);
  });

  for (const [cas, agir] of [
    ['rien n’est changé', async (page: Page) => {
      await page.goto('/regles');
      await bouton(page, 'Modifier').click();
    }],
    ['la modification est annulée', async (page: Page) => {
      await modifierRegle(page);
      await bouton(page, 'Annuler').click();
    }],
    ['le brouillon est enregistré', async (page: Page) => {
      await modifierRegle(page);
      await bouton(page, 'Enregistrer').click();
    }],
  ] as const) {
    test(`aucune question quand ${cas}`, async ({ page }) => {
      const natifs = avertissements(page);
      await agir(page);
      await versHistorique(page).click();
      await expect(page).toHaveURL(/\/journal\?filtre=regles$/);
      expect(natifs).toEqual([]);
    });
  }

  test('un lien ouvert dans un autre onglet ne demande rien', async ({ page, context }) => {
    await modifierRegle(page);
    const [autre] = await Promise.all([context.waitForEvent('page'), versHistorique(page).click({ modifiers: ['ControlOrMeta'] })]);
    await expect(autre).toHaveURL(/\/journal/);
    await expect(confirmation(page)).toBeHidden();
    await expect(seuilRetard(page).locator('option:checked')).toHaveText('60 jours');
  });
});
