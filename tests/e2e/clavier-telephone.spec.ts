// Test d'usage simulé, défauts A9, A11 et A13 : bulle du menu, ordre des boutons, focus après une action.
import { expect, test } from '@playwright/test';

test('après « Réinitialiser la démo » en bas de page, le focus remonte avec la page', async ({ page }) => {
  await page.goto('/clients/orvelle');
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Réinitialiser', exact: true }).click();
  await expect(page.locator('#contenu')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('au clavier, le titre de la demande ouverte porte le contour de focus', async ({ page }) => {
  await page.goto('/exceptions');
  await page.locator('table').getByRole('button', { name: 'Groupe Orvelle' }).focus();
  await page.keyboard.press('Enter');
  const titre = page.locator('[data-panneau]:visible').getByRole('heading', { name: 'Groupe Orvelle' });
  await expect(titre).toBeFocused();
  await expect(titre).toHaveCSS('outline-style', 'solid');
  await expect(titre).toHaveCSS('outline-width', '2px');
});

test('le bouton principal vient avant « Annuler », pour un motif comme pour une règle', async ({ page }) => {
  const avant = async (principal: string, annuler: string) => {
    const a = (await page.getByRole('button', { name: principal, exact: true }).boundingBox())!;
    const b = (await page.getByRole('button', { name: annuler, exact: true }).boundingBox())!;
    // Côte à côte sur ordinateur, empilés sur téléphone : le principal est à gauche, ou au-dessus.
    expect(a.y < b.y || (a.y === b.y && a.x < b.x)).toBe(true);
  };
  await page.goto('/regles');
  await page.getByRole('button', { name: 'Modifier', exact: true }).click();
  await avant('Enregistrer', 'Annuler');

  await page.goto('/exceptions?demande=D-1040');
  await page.locator('[data-panneau]:visible').getByRole('button', { name: 'Refuser' }).click();
  await avant('Confirmer le refus', 'Annuler');
});

test('menu d’ordinateur : la bulle « Règles » passe devant la liste, page descendue', async ({ page, viewport }) => {
  test.skip(viewport!.width < 768, 'Sur téléphone, le libellé est toujours écrit sous l’icône.');
  await page.setViewportSize({ width: viewport!.width, height: 600 });
  await page.goto('/exceptions');
  await page.mouse.wheel(0, 260);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  const lien = page.getByRole('navigation', { name: 'Produit' }).getByRole('link', { name: 'Règles' });
  await lien.hover();
  const bulle = lien.locator('.nav-libelle');
  await expect(bulle).toHaveCSS('opacity', '1');
  const devant = await bulle.evaluate((el) => {
    // La bulle ignore la souris (pointer-events: none) : le temps de la mesure, elle doit pouvoir être trouvée.
    el.style.pointerEvents = 'auto';
    const r = el.getBoundingClientRect();
    return document.elementFromPoint(r.right - 4, r.top + r.height / 2)?.closest('.nav-libelle') === el;
  });
  expect(devant).toBe(true);
});
