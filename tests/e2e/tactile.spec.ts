// Tablette et iPhone : au doigt, il n'y a pas de survol. Le menu montre ses libellés, les cibles font 44 px.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ECRANS = ['/exceptions', '/clients', '/clients/valdorre', '/regles', '/journal'];

for (const [nom, width, height] of [
  ['tablette, portrait', 820, 1180],
  ['tablette, paysage', 1024, 768],
  ['téléphone, paysage', 734, 343],
  ['grand téléphone, paysage', 814, 380],
  ['petit téléphone', 320, 568],
] as const) {
  test.describe(nom, () => {
    test.use({ viewport: { width, height }, hasTouch: true });

    test('menu en bas, libellés visibles et entiers, cibles de 44 px', async ({ page }) => {
      for (const ecran of ECRANS) {
        await page.goto(ecran);
        const liens = page.getByRole('navigation', { name: 'Produit' }).getByRole('link');
        await expect(liens).toHaveCount(4);
        for (const lien of await liens.all()) {
          const libelle = lien.locator('.nav-libelle');
          await expect(libelle).toHaveCSS('opacity', '1');
          const a = (await lien.boundingBox())!;
          const l = (await libelle.boundingBox())!;
          expect(l.x).toBeGreaterThanOrEqual(a.x + 2);
          expect(l.x + l.width).toBeLessThanOrEqual(a.x + a.width - 2);
          expect(a.y + a.height).toBeLessThanOrEqual(height);
          expect(a.y).toBeGreaterThan(height / 2);
        }
        const petites = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('main button, main .bouton, nav a')]
            .filter((x) => x.checkVisibility() && x.getBoundingClientRect().height < 44)
            .map((x) => x.textContent!.trim()),
        );
        expect(petites, ecran).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), ecran).toBeLessThanOrEqual(0);
      }
    });

    test('la recherche ne fait pas zoomer la page, et rien ne manque à axe', async ({ page }) => {
      await page.goto('/exceptions');
      const taille = await page.getByRole('combobox').first().evaluate((x) => parseFloat(getComputedStyle(x).fontSize));
      expect(taille).toBeGreaterThanOrEqual(16);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    });
  });
}

test.describe('iPhone à l’horizontale', () => {
  test.use({ viewport: { width: 734, height: 343 }, hasTouch: true });

  test('la barre du bas laisse les quatre cinquièmes de la hauteur au contenu', async ({ page }) => {
    await page.goto('/exceptions');
    const barre = (await page.getByRole('navigation', { name: 'Produit' }).boundingBox())!;
    expect(barre.height).toBeLessThanOrEqual(343 / 5);
  });

  test('l’encoche et la barre d’accueil ne recouvrent rien', async ({ page }) => {
    await page.goto('/exceptions');
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /viewport-fit=cover/);
    // Chromium n'a pas d'encoche : on pose les valeurs d'un iPhone à l'horizontale.
    await page.addStyleTag({ content: ':root:root { --encart-gauche: 59px; --encart-droit: 59px; --encart-bas: 21px; }' });
    expect((await page.getByRole('heading', { level: 1 }).boundingBox())!.x).toBeGreaterThanOrEqual(59);
    const liens = page.getByRole('navigation', { name: 'Produit' }).getByRole('link');
    const premier = (await liens.first().boundingBox())!;
    const dernier = (await liens.last().boundingBox())!;
    expect(premier.x).toBeGreaterThanOrEqual(59);
    expect(dernier.x + dernier.width).toBeLessThanOrEqual(734 - 59);
    expect(premier.y + premier.height).toBeLessThanOrEqual(343 - 21);
  });
});

test.describe('tablette, règle en modification', () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true });

  test('les listes et les boutons font 44 px', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier', exact: true }).click();
    for (const x of await page.locator('[data-blocs] select, [data-pied-edition] button').all()) {
      expect((await x.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
  });
});
