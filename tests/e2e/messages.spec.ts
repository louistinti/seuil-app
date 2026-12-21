// Messages après une action : la couleur, l'icône et le titre disent si elle a réussi, échoué, ou si rien n'a changé.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { reinitialiser } from './outils';

/** Règle 3 : accepter demande un motif. */
const accepterOrvelle = async (page: Page) => {
  const panneau = page.locator('[data-panneau]:visible');
  await panneau.getByRole('button', { name: 'Accepter la commande' }).click();
  await panneau.getByLabel('Motif de votre décision').fill('Dépassement couvert par l’assurance.');
  await panneau.getByRole('button', { name: "Confirmer l'acceptation" }).click();
};

const message = (page: Page) => page.locator('.message-app');
const titre = (page: Page) => message(page).locator('[data-message-titre]');
const detail = (page: Page) => message(page).locator('[data-message-detail]');
const seuilRetard = (page: Page) => page.getByRole('combobox', { name: 'Seuil, condition 3' });

/** Couleur calculée d'un token, dans le thème de l'écran. */
const couleur = (page: Page, token: string) =>
  page.evaluate((t) => {
    const e = document.body.appendChild(document.createElement('i'));
    e.style.color = `var(${t})`;
    const c = getComputedStyle(e).color;
    e.remove();
    return c;
  }, token);

/** Bordure, titre et pastille portent la couleur du ton ; l'icône se détache sur la pastille. */
async function verifierTon(page: Page, ton: 'success' | 'danger' | 'warning') {
  // Survolé, le message attend : il ne part pas pendant les vérifications.
  await message(page).hover();
  const attendue = await couleur(page, `--color-state-${ton}-text`);
  await expect(message(page)).toHaveCSS('border-top-color', attendue);
  await expect(message(page)).toHaveCSS('border-top-width', '2px');
  await expect(titre(page)).toHaveCSS('color', attendue);
  await expect(titre(page)).toHaveCSS('font-weight', '600');
  const pastille = message(page).locator('[data-message-icone]');
  await expect(pastille).toHaveCSS('background-color', attendue);
  await expect(pastille).toHaveCSS('color', await couleur(page, '--color-bg-page'));
  await expect(pastille.locator('svg')).toBeVisible();
  expect((await new AxeBuilder({ page }).include('.message-app').analyze()).violations).toEqual([]);
}

test('réussite : une décision inscrite est en vert, même quand elle refuse la commande', async ({ page }) => {
  await page.goto('/clients/trehault');
  await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
  await expect(titre(page)).toHaveText('Décision inscrite au journal');
  await expect(detail(page)).toHaveText(/^Démonstration\s: rien n'est envoyé\.$/);
  await verifierTon(page, 'success');
});

test('réussite : la démo réinitialisée est en vert', async ({ page }) => {
  await page.goto('/journal');
  await reinitialiser(page);
  await expect(titre(page)).toHaveText('Démo réinitialisée');
  await verifierTon(page, 'success');
});

test('échec : une demande déjà décidée ne l’est pas deux fois', async ({ page }) => {
  await page.goto('/clients/trehault');
  const confirmer = page.locator('button[data-choix="Refusée"]');
  await confirmer.click();
  await expect(confirmer).toBeHidden();
  // Le bouton est masqué : clic envoyé par script, comme si l'écran n'était pas encore à jour.
  await confirmer.evaluate((b: HTMLButtonElement) => b.click());
  await expect(titre(page)).toHaveText('Décision non inscrite');
  await verifierTon(page, 'danger');
});

test('attention : un changement fait dans un autre onglet est en orange', async ({ page, context }) => {
  const autre = await context.newPage();
  await autre.goto('/clients/trehault');
  await autre.getByRole('button', { name: 'Confirmer', exact: true }).click();
  await page.goto('/journal');
  await reinitialiser(autre);
  await expect(titre(page)).toHaveText('Démo réinitialisée dans un autre onglet');
  await verifierTon(page, 'warning');
});

test('information : sans rien à faire, le message redevient neutre après une réussite', async ({ page }) => {
  await page.goto('/regles');
  await reinitialiser(page);
  await verifierTon(page, 'success');
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(titre(page)).toHaveText('Aucune modification à enregistrer');
  await expect(message(page)).toHaveCSS('border-top-color', await couleur(page, '--color-border-strong'));
  await expect(titre(page)).toHaveCSS('color', await couleur(page, '--color-text-primary'));
});

test('le message se lit comme deux phrases : titre, puis précision', async ({ page }) => {
  await page.goto('/exceptions');
  await page.locator('table').getByRole('button', { name: 'Groupe Orvelle' }).click();
  await accepterOrvelle(page);
  await expect(page.getByRole('status')).toHaveText(/^Commande de Groupe Orvelle acceptée\. Décision inscrite au journal\. Démonstration\s: rien n'est envoyé\.$/);
});

test('sur un petit téléphone, le message le plus haut ne recouvre pas ce qui prend le focus', async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) > 500, 'propre au mobile');
  // Sans défilement doux, la position mesurée est la position finale.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/exceptions');
  await page.locator('table').getByRole('button', { name: 'Scierie du Haut-Lauzet' }).click();
  const panneau = page.locator('[data-panneau]:visible');
  await panneau.getByRole('button', { name: 'Refuser' }).click();
  await page.getByLabel('Motif de votre décision').locator('visible=true').fill('Dossier trop incomplet.');
  await panneau.getByRole('button', { name: 'Confirmer le refus' }).click();
  await expect(titre(page)).toHaveText('Commande de Scierie du Haut-Lauzet refusée');
  // Le bouton est posé juste au-dessus du bas du message : le navigateur doit le savoir caché, et le remonter à la vue.
  const ligne = page.locator('table').getByRole('button', { name: 'Fonderie Brévanne' });
  await ligne.evaluate((b) => window.scrollTo(0, window.scrollY + b.getBoundingClientRect().top - 135));
  const m = (await message(page).boundingBox())!;
  expect((await ligne.boundingBox())!.y).toBeLessThan(m.y + m.height);
  await ligne.focus();
  expect((await ligne.boundingBox())!.y).toBeGreaterThanOrEqual(m.y + m.height);
});

test.describe('le message part seul au bout de 4 secondes', () => {
  const accepter = async (page: Page) => {
    await page.clock.install();
    await page.goto('/exceptions');
    await page.locator('table').getByRole('button', { name: 'Groupe Orvelle' }).click();
    await accepterOrvelle(page);
    await expect(titre(page)).toHaveText('Commande de Groupe Orvelle acceptée');
  };

  test('c’est une information : un seul bouton, pour le fermer, et rien ne bouge quand il part', async ({ page }) => {
    await accepter(page);
    await expect(message(page).getByRole('button')).toHaveCount(1);
    await expect(message(page).getByRole('button')).toHaveAccessibleName('Fermer le message');
    const haut = () => page.locator('table').evaluate((t) => t.getBoundingClientRect().top + window.scrollY);
    const avant = await haut();
    await page.clock.runFor(4000);
    await expect(titre(page)).toHaveCount(0);
    expect(await haut()).toBe(avant);
  });

  test('il attend tant que la souris est dessus', async ({ page }) => {
    await accepter(page);
    await message(page).hover();
    await page.clock.runFor(10000);
    await expect(titre(page)).toBeVisible();
    await page.mouse.move(0, 700);
    await page.clock.runFor(4000);
    await expect(titre(page)).toHaveCount(0);
  });

  test('il attend tant que l’onglet est caché : on ne manque pas ce qu’on n’a pas pu voir', async ({ page }) => {
    const cacher = (cache: boolean) =>
      page.evaluate((c) => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => c });
        document.dispatchEvent(new Event('visibilitychange'));
      }, cache);
    await accepter(page);
    await cacher(true);
    await page.clock.runFor(10000);
    await expect(titre(page)).toBeVisible();
    await cacher(false);
    await page.clock.runFor(4000);
    await expect(titre(page)).toHaveCount(0);
  });
});
