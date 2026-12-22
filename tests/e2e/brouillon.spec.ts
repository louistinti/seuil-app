// Un brouillon enregistré ne cache pas la règle en place : elle reste écrite, et un bouton y ramène.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const bouton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const publiee = (page: Page) => page.locator('[data-publiee]');
const revenir = (page: Page) => bouton(page, 'Revenir à la règle en place');

async function enregistrerBrouillon(page: Page) {
  await page.goto('/regles');
  await bouton(page, 'Modifier').click();
  await page.getByRole('combobox', { name: 'Seuil, condition 3' }).selectOption({ label: '60 jours' });
  await bouton(page, 'Enregistrer').click();
  await page.reload();
}

test('sans brouillon, la carte montre la règle en place : rien à rappeler', async ({ page }) => {
  await page.goto('/regles');
  await expect(bouton(page, 'Modifier')).toBeVisible();
  await expect(publiee(page)).toBeHidden();
  await expect(revenir(page)).toBeHidden();
});

test('avec un brouillon, la règle qui décide reste écrite, en lecture comme en modification', async ({ page }) => {
  await enregistrerBrouillon(page);
  await expect(page.locator('[data-blocs]')).toContainText('60 jours');
  await expect(publiee(page)).toContainText(/Règle en place, celle qui décide\s: si .*30\sjours, alors Acceptée\./);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  if (page.viewportSize()!.width < 768) expect((await revenir(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);

  await bouton(page, 'Modifier').click();
  await expect(publiee(page)).toBeVisible();
  await expect(revenir(page)).toBeHidden();
});

test('revenir à la règle en place demande d’abord : « Garder le brouillon » ne change rien', async ({ page }) => {
  await enregistrerBrouillon(page);
  await revenir(page).click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName(/^Revenir à la règle en place\s\?$/);
  await bouton(page, 'Garder le brouillon').click();
  await expect(revenir(page)).toBeFocused();
  await expect(page.locator('[data-blocs]')).toContainText('60 jours');
});

test('le brouillon supprimé, la règle en place reprend sa place et le journal le dit', async ({ page }) => {
  await enregistrerBrouillon(page);
  await revenir(page).click();
  await bouton(page, 'Supprimer le brouillon').click();
  await expect(page.getByRole('status')).toContainText('Brouillon supprimé');
  await expect(page.locator('[data-blocs]')).toContainText(/30\sjours/);
  await expect(publiee(page)).toBeHidden();
  await expect(bouton(page, 'Modifier')).toBeFocused();
  await page.goto('/journal?filtre=regles');
  await expect(page.locator('[data-entrees] > li')).toHaveCount(2);
  await expect(page.locator('[data-entrees] > li').first()).toContainText('Brouillon supprimé');
  // L'entrée garde le texte du brouillon supprimé, pas celui de la règle en place.
  await expect(page.locator('[data-entrees] > li').first()).toContainText(/60\sjours/);
});

test('en modification, sur une colonne, l’effet se lit dans la carte, sans défiler jusqu’au test', async ({ page, viewport }) => {
  await page.goto('/regles');
  const resume = page.locator('[data-resume-edition]');
  await expect(resume).toBeHidden();
  await bouton(page, 'Modifier').click();
  if (viewport!.width >= 1024) {
    // Sur deux colonnes, le test est déjà à côté.
    await expect(resume).toBeHidden();
    return;
  }
  await expect(resume).toHaveText('Aucune décision ne change par rapport aux règles en place.');
  await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
  await expect(resume).toHaveText('1 décision sur 5 change par rapport aux règles en place.');
  await expect(resume).toBeInViewport({ ratio: 1 });
  await bouton(page, 'Annuler').click();
  await expect(resume).toBeHidden();
});

test('la phrase qui annonce un changement passe en orange, et redevient neutre sans changement', async ({ page, viewport }) => {
  await page.goto('/regles');
  await bouton(page, 'Modifier').click();
  const phrase = page.locator(viewport!.width >= 1024 ? '[data-resume-test]' : '[data-resume-edition]');
  const orange = await page.evaluate(() => {
    const temoin = document.body.appendChild(document.createElement('span'));
    temoin.style.color = 'var(--color-state-warning-text)';
    const { color } = getComputedStyle(temoin);
    temoin.remove();
    return color;
  });
  await expect(phrase).not.toHaveCSS('color', orange);
  const seuil = page.getByRole('combobox', { name: 'Seuil, condition 1' });
  const publie = await seuil.inputValue();
  await seuil.selectOption('limite_110');
  await expect(phrase).toHaveText('1 décision sur 5 change par rapport aux règles en place.');
  await expect(phrase).toHaveCSS('color', orange);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await seuil.selectOption(publie);
  await expect(phrase).not.toHaveCSS('color', orange);
});

test('en lecture, les blocs de règle ne ressemblent pas à des boutons', async ({ page }) => {
  const transparent = 'rgba(0, 0, 0, 0)';
  await page.goto('/regles');
  for (const bloc of await page.locator('.bloc').all()) {
    await expect(bloc).toHaveCSS('background-color', transparent);
    await expect(bloc).toHaveCSS('border-top-width', '0px');
  }
  await bouton(page, 'Modifier').click();
  await expect(page.locator('.bloc--modifiable').first()).not.toHaveCSS('background-color', transparent);
});

test('ce qui change est marqué dans les blocs et écrit, sur la règle puis au journal', async ({ page }) => {
  const change = page.locator('[data-changements]');
  const marques = page.locator('.bloc--change');
  await page.goto('/regles');
  await expect(change).toBeHidden();
  await expect(marques).toHaveCount(0);
  await bouton(page, 'Modifier').click();
  await page.getByRole('combobox', { name: 'Seuil, condition 3' }).selectOption({ label: '60 jours' });
  await expect(change.getByRole('listitem')).toHaveText([/^Le pire retard sur 12 mois\s: «\s30\sjours\s» devient «\s60\sjours\s»$/]);
  await expect(marques).toHaveCount(1);
  await bouton(page, 'Ajouter une condition').click();
  await expect(change.getByRole('listitem')).toHaveCount(2);
  await expect(change.getByRole('listitem').last()).toHaveText(/^Condition ajoutée\s: un retard en cours ne dépasse pas 30\sjours$/);
  await expect(marques).toHaveCount(4);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await bouton(page, 'Enregistrer').click();
  await page.reload();
  await expect(change.getByRole('listitem')).toHaveCount(2);
  await expect(marques).toHaveCount(4);
  await revenir(page).click();
  await bouton(page, 'Supprimer le brouillon').click();
  await expect(change).toBeHidden();
  await expect(marques).toHaveCount(0);

  await page.goto('/journal?filtre=regles');
  const entrees = page.locator('[data-entrees] > li');
  await expect(entrees.first()).toContainText('Ce qui changeait');
  await expect(entrees.last()).toContainText('Ce qui change');
  for (const entree of [entrees.first(), entrees.last()]) await expect(entree.locator('[data-champ="changements"] > li')).toHaveCount(2);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test('une entrée de règle enregistrée avant cet ajout s’affiche encore, sans « Ce qui change »', async ({ page }) => {
  await enregistrerBrouillon(page);
  await page.evaluate(() => {
    for (const cle of Object.keys(localStorage)) {
      const etat = JSON.parse(localStorage.getItem(cle)!);
      if (!Array.isArray(etat?.journal)) continue;
      for (const e of etat.journal) delete e.changements;
      localStorage.setItem(cle, JSON.stringify(etat));
    }
  });
  await page.goto('/journal?filtre=regles');
  await expect(page.locator('[data-entrees] > li')).toHaveCount(1);
  await expect(page.locator('[data-entrees]')).toContainText(/60\sjours/);
  await expect(page.locator('[data-champ="bloc-changements"]')).toBeHidden();
});
