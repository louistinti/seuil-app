// Le bouton « Nouvelle interface » de la barre du haut, et ce que la nouvelle interface doit garder : lisible, sans débordement, sans perte de saisie.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { nouvelleInterface, reinitialiser } from './outils';

const bouton = (page: Page) => page.getByRole('switch', { name: 'Nouvelle interface' });
const grandMontant = (page: Page) => page.locator('[data-effet]');

test('l’interface actuelle par défaut, la nouvelle au clic, gardée d’un écran à l’autre', async ({ page }) => {
  await page.goto('/clients/orvelle');
  await expect(bouton(page)).not.toBeChecked();
  await expect(grandMontant(page)).toBeHidden();

  await bouton(page).click();
  await expect(bouton(page)).toBeChecked();
  await expect(grandMontant(page)).toBeVisible();

  await page.reload();
  await expect(bouton(page)).toBeChecked();
  await page.goto('/exceptions');
  await expect(bouton(page)).toBeChecked();

  // Changée ici, puis retour à l'écran d'avant : il suit.
  await bouton(page).click();
  await page.goBack();
  await expect(bouton(page)).not.toBeChecked();
  await expect(grandMontant(page)).toBeHidden();
});

test('au clavier, le focus reste sur le bouton', async ({ page }) => {
  await page.goto('/clients/orvelle');
  await bouton(page).focus();
  await page.keyboard.press('Space');
  await expect(bouton(page)).toBeChecked();
  await expect(bouton(page)).toBeFocused();
});

test('changer d’interface garde le motif en cours, et réinitialiser la démo garde l’interface', async ({ page }) => {
  await page.goto('/clients/valdorre');
  await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
  const motif = page.getByLabel('Motif de votre décision');
  await motif.fill('Changement de dirigeant à vérifier.');
  await bouton(page).click();
  await expect(motif).toHaveValue('Changement de dirigeant à vérifier.');
  await reinitialiser(page);
  await expect(bouton(page)).toBeChecked();
});

test('stockage refusé par le navigateur : le bouton répond quand même', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get: () => { throw new DOMException('refusé', 'SecurityError'); } });
  });
  await page.goto('/clients/orvelle');
  await bouton(page).click();
  await expect(grandMontant(page)).toBeVisible();
});

/** Contraste le plus bas de l'écran : la couleur de chaque texte contre les pixels peints dessous. axe ne sait pas lire un fond de verre. */
async function contrasteLePlusBas(page: Page) {
  const textes = await page.evaluate(() => {
    const marche = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    const trouves: { texte: string; couleur: string; grand: boolean; x: number; y: number; l: number; h: number }[] = [];
    while (marche.nextNode()) {
      const parent = marche.currentNode.parentElement!;
      const zone = document.createRange();
      zone.selectNodeContents(marche.currentNode);
      const r = zone.getBoundingClientRect();
      if (!marche.currentNode.textContent!.trim() || r.width < 2 || r.height < 2 || !parent.checkVisibility() || parent.closest('.sr-only')) continue;
      const style = getComputedStyle(parent);
      const taille = parseFloat(style.fontSize);
      trouves.push({ texte: marche.currentNode.textContent!.trim(), couleur: style.color, grand: taille >= 24 || (taille >= 18.66 && Number(style.fontWeight) >= 700), x: r.x + scrollX, y: r.y + scrollY, l: r.width, h: r.height });
    }
    return trouves;
  });
  const sansTexte = await page.addStyleTag({ content: 'main * { color: transparent !important; transition: none !important; }' });
  const image = (await page.screenshot({ fullPage: true, scale: 'css' })).toString('base64');
  await sansTexte.evaluate((e) => (e as Element).remove());
  return page.evaluate(async ({ textes, image }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${image}`;
    await img.decode();
    const toile = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d')!;
    toile.drawImage(img, 0, 0);
    const luminance = (c: ArrayLike<number>) => [0.2126, 0.7152, 0.0722].reduce((s, p, i) => { const v = c[i] / 255; return s + p * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);
    const barre = document.querySelector('nav')!.getBoundingClientRect();
    return textes
      .filter((t) => t.y + t.h < img.height && !(barre.width > 200 && t.y + t.h > barre.top && t.y < barre.bottom))
      .map((t) => {
        const texte = luminance(t.couleur.match(/[\d.]+/g)!.map(Number));
        // Trois points au bord de la ligne, là où aucune icône ni bordure ne passe.
        const rapports = [0.1, 0.5, 0.9].map((p) => {
          const fond = luminance(toile.getImageData(Math.round(t.x + t.l * p), Math.round(t.y + 1), 1, 1).data);
          return (Math.max(texte, fond) + 0.05) / (Math.min(texte, fond) + 0.05);
        });
        return { texte: t.texte.slice(0, 40), rapport: Math.min(...rapports), seuil: t.grand ? 3 : 4.5 };
      })
      .sort((a, b) => a.rapport / a.seuil - b.rapport / b.seuil)[0];
  }, { textes, image });
}

test.describe('nouvelle interface', () => {
  test.beforeEach(({ page }) => nouvelleInterface(page));

  for (const chemin of ['/exceptions', '/clients', '/clients/orvelle', '/clients/trehault', '/regles', '/journal']) {
    test(`${chemin} : axe, contraste sur le verre et largeur`, async ({ page }) => {
      await page.goto(chemin);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);

      const pire = await contrasteLePlusBas(page);
      expect(pire.rapport, `« ${pire.texte} »`).toBeGreaterThanOrEqual(pire.seuil);

      for (const width of [320, 360, 768, 1024]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} px`).toBeLessThanOrEqual(0);
      }
    });
  }
});
