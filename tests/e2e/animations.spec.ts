// Deux mouvements, pour dire ce qui vient de se passer : la coche du message vert se dessine, la ligne traitée se referme.
// Les animations sont mises en pause au même appel que le clic : rien ne dépend de la vitesse de la machine.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const MOTIF = 'Virement reçu ce matin, retard soldé.';

/** Choisit une demande de la file, la première par défaut, et saisit son motif. Il ne reste qu'à confirmer. */
async function preparerRefus(page: Page, client = 'Fonderie Brévanne') {
  await page.goto('/exceptions');
  await page.locator('table').getByRole('button', { name: client }).click();
  const panneau = page.locator('[data-panneau]:visible');
  await panneau.getByRole('button', { name: 'Refuser' }).click();
  await panneau.getByLabel('Motif de votre décision').fill(MOTIF);
}

/** Position de la ligne suivante et hauteur de la carte, vues dans la carte : le message qui s'affiche au-dessus ne compte pas. */
const mesurer = (page: Page) =>
  page.evaluate(() => {
    const carte = document.querySelector('[data-liste]')!.getBoundingClientRect();
    const suivante = [...document.querySelectorAll('[data-ligne]')].find((l) => l.textContent!.includes('Haut-Lauzet'))!.getBoundingClientRect();
    return { suivante: Math.round(suivante.top - carte.top), carte: Math.round(carte.height) };
  });

/** Clique, puis arrête à leur début les animations lancées par le clic. Les transitions de couleur ne comptent pas. */
const cliquerEtArreter = (page: Page, selecteur: string) =>
  page.evaluate((s) => {
    [...document.querySelectorAll<HTMLElement>(s)].find((b) => b.checkVisibility())!.click();
    const lancees = document.getAnimations().filter((a) => !(a instanceof CSSTransition));
    for (const a of lancees) {
      a.pause();
      a.currentTime = 0;
    }
    return lancees.length;
  }, selecteur);
const terminer = (page: Page) => page.evaluate(() => document.getAnimations().forEach((a) => a.finish()));

const CONFIRMER = '[data-motif-confirmer]';
const trait = (page: Page) =>
  page.locator('[data-message-icone] path').evaluate((p: SVGPathElement) => {
    const { strokeDasharray, strokeDashoffset } = getComputedStyle(p);
    return strokeDasharray === 'none' ? 1 : 1 - parseFloat(strokeDashoffset) / p.getTotalLength();
  });

test.describe('ligne traitée', () => {
  test('la suivante part de sa place et prend celle de la ligne refermée', async ({ page, viewport }) => {
    await preparerRefus(page);
    const avant = await mesurer(page);
    const premiere = await page.evaluate(() => {
      const haut = (e: Element) => e.getBoundingClientRect().top;
      return Math.round(haut(document.querySelector('[data-ligne]:not([hidden])')!) - haut(document.querySelector('[data-liste]')!));
    });
    expect(await cliquerEtArreter(page, CONFIRMER)).toBeGreaterThan(0);

    const debut = await mesurer(page);
    expect(debut.suivante).toBe(avant.suivante);
    // Sur deux colonnes, le bas de la carte suit les lignes au lieu de sauter.
    if (viewport!.width >= 1024) expect(debut.carte).toBe(avant.carte);

    await terminer(page);
    const fin = await mesurer(page);
    expect(fin.suivante).toBe(premiere);
    expect(fin.carte).toBeLessThan(avant.carte);
    await expect(page.locator('tbody [inert]')).toHaveCount(0);
  });

  for (const width of [390, 800]) {
    test(`sur une colonne de ${width} px, aucune ligne ne passe sur le panneau`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await preparerRefus(page);
      expect(await cliquerEtArreter(page, CONFIRMER)).toBeGreaterThan(0);
      // Au départ du mouvement, les lignes sont au plus bas. Ce qui est peint à un endroit est ce qu'un clic y trouverait.
      const couvert = await page.evaluate(() => {
        const panneau = [...document.querySelectorAll<HTMLElement>('[data-panneau]')].find((p) => p.checkVisibility())!;
        panneau.scrollIntoView({ block: 'center', behavior: 'instant' });
        const { top, left, width } = panneau.getBoundingClientRect();
        const points = Array.from({ length: 15 }, (_, i) => top + 5 + i * 10);
        return points.filter((y) => document.elementsFromPoint(left + width / 4, y).some((e) => e.closest('[data-ligne]'))).length;
      });
      expect(couvert).toBe(0);
    });
  }

  test('une ligne du milieu se referme à sa place, sur toute sa largeur', async ({ page }) => {
    await preparerRefus(page, 'Scierie du Haut-Lauzet');
    const boite = (selecteur: string) =>
      page.evaluate((s) => {
        const carte = document.querySelector('[data-liste]')!.getBoundingClientRect();
        const r = [...document.querySelectorAll(s)].find((l) => l.textContent!.includes('Haut-Lauzet'))!.getBoundingClientRect();
        return [r.left - carte.left, r.top - carte.top, r.width, r.height].map(Math.round);
      }, selecteur);
    const ligne = await boite('[data-ligne]');
    await cliquerEtArreter(page, CONFIRMER);
    expect(await boite('tbody [inert]')).toEqual(ligne);
  });

  test('pendant le mouvement, la ligne n’existe déjà plus au clavier ni au lecteur d’écran', async ({ page }) => {
    await preparerRefus(page);
    await cliquerEtArreter(page, CONFIRMER);
    await expect(page.locator('tbody [inert]')).toHaveCount(1);
    await expect(page.locator('table').getByRole('button')).toHaveText(['Scierie du Haut-Lauzet', 'Groupe Orvelle']);
    await expect(page.locator('[data-panneau]:visible').getByRole('heading', { name: 'Scierie du Haut-Lauzet' })).toBeFocused();
    expect((await new AxeBuilder({ page }).include('table').analyze()).violations).toEqual([]);
  });

  test('la demande suivante reste visible, sous le message', async ({ page }) => {
    await preparerRefus(page);
    await page.locator(`${CONFIRMER}:visible`).click();
    const titre = page.locator('[data-panneau]:visible').getByRole('heading', { name: 'Scierie du Haut-Lauzet' });
    await expect(titre).toBeInViewport({ ratio: 1 });
    const bas = async () => ((m) => m!.y + m!.height)(await page.locator('.message-app').boundingBox());
    await expect.poll(async () => (await titre.boundingBox())!.y - (await bas())).toBeGreaterThanOrEqual(0);
  });

  test('revenir sur la file ne rejoue rien : la demande est traitée depuis longtemps', async ({ page }) => {
    await preparerRefus(page);
    await page.locator(`${CONFIRMER}:visible`).click();
    await expect(page.getByRole('status')).toContainText('refusée');
    // Compte les mouvements dès le premier script de la page : après le chargement, ils seraient déjà finis.
    await page.addInitScript(() => {
      const compte = window as unknown as { mouvements: number };
      compte.mouvements = 0;
      const animer = Element.prototype.animate;
      Element.prototype.animate = function (...a) {
        compte.mouvements++;
        return animer.apply(this, a);
      };
    });
    await page.reload();
    await expect(page.locator('table').getByRole('button')).toHaveText(['Scierie du Haut-Lauzet', 'Groupe Orvelle']);
    expect(await page.evaluate(() => (window as unknown as { mouvements: number }).mouvements)).toBe(0);
  });

  test('filtrer la file ne lance aucun mouvement', async ({ page }) => {
    await page.goto('/exceptions');
    expect(await cliquerEtArreter(page, '[data-filtre="groupes"]')).toBe(0);
  });
});

test.describe('coche du message', () => {
  test('une réussite dessine la coche, du début à la fin', async ({ page }) => {
    await page.goto('/clients/trehault');
    expect(await cliquerEtArreter(page, 'button[data-choix="Refusée"]')).toBe(1);
    expect(await trait(page)).toBeCloseTo(0);
    await terminer(page);
    expect(await trait(page)).toBe(1);
  });

  test('un échec ne dessine rien : seule une réussite a ce signe', async ({ page }) => {
    await page.goto('/clients/trehault');
    await page.locator('button[data-choix="Refusée"]').click();
    await terminer(page);
    // Déjà décidée : le bouton est masqué, le clic est envoyé par script, comme si l'écran n'était pas encore à jour.
    const lancees = await page.evaluate(() => {
      document.querySelector<HTMLElement>('button[data-choix="Refusée"]')!.click();
      return document.getAnimations().filter((a) => !(a instanceof CSSTransition)).length;
    });
    await expect(page.getByRole('status')).toContainText('Décision non inscrite');
    expect(lancees).toBe(0);
    expect(await trait(page)).toBe(1);
  });
});

test('animations réduites sur l’appareil : aucun mouvement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await preparerRefus(page);
  expect(await cliquerEtArreter(page, CONFIRMER)).toBe(0);
  await expect(page.getByRole('status')).toContainText('Commande de Fonderie Brévanne refusée');
  expect(await trait(page)).toBe(1);
});
