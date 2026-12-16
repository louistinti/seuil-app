// Préparation commune aux captures.
import type { Page } from '@playwright/test';

export async function ouvrir(page: Page, chemin: string) {
  await page.goto(chemin);
  // Images différées chargées et décodées, polices prêtes : sinon la capture dépend de la vitesse de la machine.
  await page.evaluate(async () => {
    const images = [...document.images].filter((i) => i.offsetParent !== null);
    for (const i of images) i.loading = 'eager';
    await Promise.all(images.map((i) => i.decode()));
    await document.fonts.ready;
  });
}

/** Attend la fin des transitions : une capture prise pendant un changement de couleur varie de quelques pixels. */
export const animationsFinies = (page: Page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
