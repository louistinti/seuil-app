// Liste de suggestions sous la recherche : les clients trouvés, par ordre alphabétique.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { clientsNombreux } from '../clients-nombreux';

const champ = (page: Page) => page.getByRole('combobox', { name: /^Rechercher un client/ });
const liste = (page: Page) => page.getByRole('listbox', { name: 'Clients trouvés' });
const noms = (page: Page) => liste(page).locator('[data-nom]');
const EN_GR = ['Gralin Matériaux', 'Grellic Frères', 'Grémont Bois', 'Grisel Emballages', 'Grospré Outillage', 'Groupe Aubrelle', 'Groupe Naudel', 'Groupe Orvelle', 'Négoce Grandval'];

test('« gr » propose les clients dont un mot commence ainsi, par ordre alphabétique', async ({ page }) => {
  await clientsNombreux(page);
  await page.goto('/clients');
  await expect(liste(page)).toBeHidden();
  await champ(page).fill('gr');
  await expect(noms(page)).toHaveText(EN_GR);
  await expect(champ(page)).toHaveAttribute('aria-expanded', 'true');
  // Le tableau, derrière, montre les mêmes clients.
  await expect(page.locator('tbody tr:visible')).toHaveCount(EN_GR.length);
  await champ(page).fill('gro');
  await expect(noms(page)).toHaveText(['Grospré Outillage', 'Groupe Aubrelle', 'Groupe Naudel', 'Groupe Orvelle']);
  await champ(page).fill('');
  await expect(liste(page)).toBeHidden();
});

test('au clavier : flèches, Échap, puis Entrée ouvre la fiche', async ({ page }) => {
  await clientsNombreux(page);
  await page.goto('/clients');
  await champ(page).fill('gr');
  const actif = liste(page).locator('[aria-selected="true"]');
  await expect(actif).toHaveCount(0);
  await page.keyboard.press('ArrowUp');
  await expect(actif).toContainText('Négoce Grandval');
  await expect(actif).toBeInViewport();
  await page.keyboard.press('ArrowDown');
  await expect(actif).toContainText('Gralin Matériaux');
  await expect(champ(page)).toHaveAttribute('aria-activedescendant', (await actif.getAttribute('id'))!);
  await page.keyboard.press('Escape');
  await expect(liste(page)).toBeHidden();
  await expect(champ(page)).toHaveValue('gr');
  await expect(champ(page)).not.toHaveAttribute('aria-activedescendant');
  await page.keyboard.press('ArrowDown');
  await expect(liste(page)).toBeVisible();
  await champ(page).fill('tre');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/clients\/trehault$/);
});

test('au doigt ou à la souris : choisir un client ouvre sa fiche', async ({ page }) => {
  await page.goto('/clients');
  await champ(page).fill('val');
  await liste(page).getByRole('option', { name: /Menuiseries Valdorre/ }).click();
  await expect(page).toHaveURL(/\/clients\/valdorre$/);
});

test('dans la file : choisir un client ouvre sa demande', async ({ page }) => {
  await page.goto('/exceptions');
  await champ(page).fill('sci');
  await liste(page).getByRole('option', { name: /Scierie du Haut-Lauzet/ }).click();
  await expect(page.getByRole('heading', { name: 'Scierie du Haut-Lauzet' })).toBeFocused();
  await expect(liste(page)).toBeHidden();
  await expect(champ(page)).toHaveValue('Scierie du Haut-Lauzet');
});

test('la liste se ferme quand on quitte le champ ou que rien ne correspond', async ({ page }) => {
  await page.goto('/clients');
  await champ(page).fill('gr');
  await expect(liste(page)).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(liste(page)).toBeHidden();
  await champ(page).fill('inconnu');
  await expect(liste(page)).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Aucun client ne correspond à « inconnu ».' })).toBeVisible();
});

test('la longue liste défile sur place, sans passer sous le clavier du téléphone', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 500, 'propre au mobile');
  // 420 px : ce qui reste d'un téléphone de 740 px, clavier ouvert.
  await page.setViewportSize({ width: 360, height: 420 });
  await clientsNombreux(page);
  await page.goto('/clients');
  await champ(page).fill('gr');
  const boite = (await liste(page).boundingBox())!;
  expect(boite.y + boite.height).toBeLessThanOrEqual(420);
  expect(await liste(page).evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  for (const b of await liste(page).getByRole('option').all()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('axe : aucune violation avec la liste ouverte', async ({ page }) => {
  await clientsNombreux(page);
  await page.goto('/clients');
  await champ(page).fill('gr');
  await page.keyboard.press('ArrowDown');
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
});
