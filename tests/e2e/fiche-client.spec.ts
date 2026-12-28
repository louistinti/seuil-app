// Sous un refus de la règle 1, la liste cochée parle de la règle 2 : sans titre, ses seuils contredisent la phrase du dessus.
import { expect, test } from '@playwright/test';
import { nouvelleInterface, reinitialiser } from './outils';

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

test.describe('nouvelle interface', () => {
  test.beforeEach(({ page }) => nouvelleInterface(page));

  // Le montant à décider est le premier chiffre de l'écran. La règle et les conditions se lisent avant les boutons.
  test('la décision en tête : le montant, son effet sur la limite, le pourquoi, puis l’action', async ({ page }) => {
    await page.goto('/clients/valdorre');
    const carte = page.locator('[data-decision]');
    const montant = await carte.locator('.montant-phare').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const autres = await page.locator('main :is(h1, .valeur)').evaluateAll((l) => l.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(montant).toBeGreaterThan(Math.max(...autres));
    const ordre = await carte.evaluate((e) => {
      const suite = ['.montant-phare', '[data-effet]', '.verifications', '[data-choix]'].map((s) => e.querySelector(s)!);
      return suite.every((x, i) => i === 0 || Boolean(suite[i - 1].compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    expect(ordre).toBe(true);
    await expect(page.locator('main .carte-app').first()).toHaveAttribute('data-decision', /.+/);
  });

  test('au-delà de la limite, l’écart en euros et la jauge ; sans limite, pas de jauge', async ({ page }) => {
    await page.goto('/clients/orvelle');
    const effet = page.locator('[data-effet]');
    await expect(effet.locator('p')).toHaveText(/^\s*Dépasse la limite de 22\s000\s€\s*$/);
    await expect(effet.locator('p svg')).toHaveCount(1);
    await expect(effet).not.toContainText('%');
    await expect(effet.getByRole('list', { name: 'Encours, commande et limite' }).getByRole('listitem')).toHaveText([/^Encours 412\s000\s€$/, /^Commande 60\s000\s€$/, /^Limite 450\s000\s€$/]);

    await page.goto('/clients/haut-lauzet');
    await expect(effet).toHaveText(/^\s*Aucune limite fixée\s*$/);
  });

  // Une commande refusée ne s'ajoutera pas à l'encours : son effet n'a plus lieu d'être affiché.
  test('après un refus, l’effet de la commande disparaît, et revient à la réinitialisation', async ({ page }) => {
    await page.goto('/clients/trehault');
    await expect(page.locator('[data-effet]')).toBeVisible();
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await expect(page.getByRole('heading', { name: /est refusée\.$/ })).toBeVisible();
    await expect(page.locator('[data-effet]')).toBeHidden();
    await reinitialiser(page);
    await expect(page.locator('[data-effet]')).toBeVisible();
  });
});
