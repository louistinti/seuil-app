// Messages après une action : la couleur, l'icône et le titre disent si elle a réussi, échoué, ou si rien n'a changé.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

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
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
  await expect(titre(page)).toHaveText('Démo réinitialisée');
  await verifierTon(page, 'success');
});

test('échec : publier sans avoir enregistré est en rouge, et le titre le dit', async ({ page }) => {
  await page.goto('/regles');
  await page.getByRole('button', { name: 'Modifier' }).click();
  await seuilRetard(page).selectOption({ label: '60 jours' });
  await page.getByRole('button', { name: 'Publier' }).click();
  await expect(titre(page)).toHaveText('Publication impossible');
  await expect(detail(page)).toHaveText('Enregistrez ou annulez la modification avant de publier.');
  await verifierTon(page, 'danger');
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
  await autre.getByRole('button', { name: 'Réinitialiser la démo' }).click();
  await expect(titre(page)).toHaveText('Démo réinitialisée dans un autre onglet');
  await verifierTon(page, 'warning');
});

test('information : sans rien à faire, le message redevient neutre après une réussite', async ({ page }) => {
  await page.goto('/regles');
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
  await verifierTon(page, 'success');
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByRole('button', { name: 'Publier' }).click();
  await expect(titre(page)).toHaveText('Aucun brouillon à publier');
  await expect(message(page)).toHaveCSS('border-top-color', await couleur(page, '--color-border-strong'));
  await expect(titre(page)).toHaveCSS('color', await couleur(page, '--color-text-primary'));
});

test('le message se lit comme deux phrases : titre, puis précision', async ({ page }) => {
  await page.goto('/exceptions');
  await page.locator('table').getByRole('button', { name: 'Groupe Orvelle' }).click();
  await page.locator('[data-panneau]:visible').getByRole('button', { name: 'Accepter la commande' }).click();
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
