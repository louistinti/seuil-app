// Contraste forcé de Windows : le navigateur remplace les couleurs de la page. Ce qui est choisi et les boutons doivent rester visibles.
import { expect, test, type Locator } from '@playwright/test';

test.beforeEach(async ({ page }) => page.emulateMedia({ forcedColors: 'active' }));

const style = (l: Locator, propriete: 'backgroundColor' | 'borderTopColor' | 'borderTopWidth') => l.evaluate((e, p) => getComputedStyle(e)[p], propriete);

/** Sans la transparence : le contraste forcé la garde, alors que la couleur est la même pour tous. */
const fond = async (l: Locator) => (await style(l, 'backgroundColor')).match(/[\d.]+/g)!.slice(0, 3).join();

test('le filtre actif et l’écran courant ont un autre fond que les autres', async ({ page }) => {
  await page.goto('/exceptions');
  const chip = (nom: string) => page.locator(`[data-filtre="${nom}"]`);
  expect(await fond(chip('toutes'))).not.toBe(await fond(chip('haute')));
  const lien = (nom: string) => page.getByRole('navigation').getByRole('link', { name: nom });
  expect(await fond(lien('Exceptions'))).not.toBe(await fond(lien('Journal')));
});

test('la demande sélectionnée a une bordure d’une autre couleur, et plus épaisse', async ({ page }) => {
  await page.goto('/exceptions');
  const ligne = (nom: string) => page.locator('[data-ligne]', { hasText: nom });
  expect(await style(ligne('Fonderie Brévanne'), 'borderTopColor')).not.toBe(await style(ligne('Groupe Orvelle'), 'borderTopColor'));
  // Sur certains thèmes, la couleur de sélection est proche de celle du texte : l'épaisseur le dit aussi.
  const epaisseur = async (nom: string) => parseFloat(await style(ligne(nom), 'borderTopWidth'));
  expect(await epaisseur('Fonderie Brévanne')).toBeGreaterThanOrEqual(3 * (await epaisseur('Groupe Orvelle')));
});

test('le bouton principal garde un contour', async ({ page }) => {
  await page.goto('/clients/valdorre');
  expect(parseFloat(await style(page.getByRole('button', { name: 'Confirmer', exact: true }), 'borderTopWidth'))).toBeGreaterThanOrEqual(1);
});

// Le curseur est un fond : sans exception, le système l'efface et rien ne dit si l'interrupteur est ouvert.
test('le curseur du bouton d’interface reste visible, et change de côté', async ({ page }) => {
  await page.goto('/exceptions');
  const piste = page.locator('.piste');
  const curseur = () => piste.evaluate((e) => ({ fond: getComputedStyle(e, '::before').backgroundColor, dessous: getComputedStyle(e).backgroundColor, cote: getComputedStyle(e).justifyContent }));
  const avant = await curseur();
  await page.getByRole('switch', { name: 'Nouvelle interface' }).click();
  const apres = await curseur();
  for (const c of [avant, apres]) expect(c.fond).not.toBe(c.dessous);
  expect(apres.cote).not.toBe(avant.cote);
});
