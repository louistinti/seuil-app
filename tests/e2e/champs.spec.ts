// Taille des champs sur mobile : sous 16 px, un téléphone peut agrandir la page quand on touche le champ.
import { expect, test } from '@playwright/test';

for (const chemin of ['/exceptions', '/clients']) {
  test(`recherche de ${chemin} : 16 px sur mobile, 14 px sur ordinateur`, async ({ page }) => {
    await page.goto(chemin);
    const mobile = page.viewportSize()!.width < 768;
    await expect(page.getByRole('searchbox')).toHaveCSS('font-size', mobile ? '16px' : '14px');
  });

  test(`recherche de ${chemin} : le texte d'aide tient en entier à 360 px`, async ({ page }) => {
    test.skip(page.viewportSize()!.width >= 768, 'propre au mobile');
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(chemin);
    const { texte, place } = await page.getByRole('searchbox').evaluate((champ: HTMLInputElement) => {
      const s = getComputedStyle(champ);
      const mesure = document.createElement('canvas').getContext('2d')!;
      mesure.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      return {
        texte: mesure.measureText(champ.placeholder).width,
        place: champ.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight),
      };
    });
    expect(texte).toBeGreaterThan(0);
    expect(texte).toBeLessThanOrEqual(place);
  });
}
