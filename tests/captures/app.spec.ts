// Références du produit : les écrans et les états qu'ils ne montrent pas au repos.
// L'horloge est figée : une décision inscrit la date et l'heure au journal et sur la fiche client.
import { expect, test, type Page } from '@playwright/test';
import { clientsNombreux } from '../clients-nombreux';
import { accepterAvecMotif, nouvelleInterface } from '../e2e/outils';
import { animationsFinies, ouvrir } from './outils';

const MOTIF = 'Virement reçu ce matin, retard soldé.';
const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const choisir = (page: Page, client: string) => page.locator('table').getByRole('button', { name: client }).click();

/** Page entière, souris écartée : aucun survol ne dépend du dernier clic. */
async function capturer(page: Page, nom: string) {
  await page.mouse.move(0, 0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForFunction(() => window.scrollY === 0);
  await animationsFinies(page);
  await expect(page).toHaveScreenshot(`app-${nom}.png`, { fullPage: true });
}

async function refuser(page: Page, client: string) {
  await choisir(page, client);
  await panneau(page).getByRole('button', { name: 'Refuser' }).click();
  await panneau(page).getByLabel('Motif de votre décision').fill(MOTIF);
  await panneau(page).getByRole('button', { name: 'Confirmer le refus' }).click();
}

test.use({
  // Sans défilement doux : la barre du bas, fixe, serait capturée en chemin.
  contextOptions: { reducedMotion: 'reduce' },
  // Sans repeint partiel : sinon un bord arrondi dépend, à un niveau de couleur près, de ce qui a été dessiné avant.
  launchOptions: { args: ['--disable-partial-raster'] },
});

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-16T10:30:00+01:00'));
  // Le message part au bout de 4 s : ici il reste, sinon la capture dépend de la vitesse de la machine.
  await page.addInitScript(() => {
    const minuterie = window.setTimeout;
    window.setTimeout = ((f: TimerHandler, delai?: number, ...args: unknown[]) => (delai === 4000 ? 0 : minuterie(f, delai, ...args))) as typeof window.setTimeout;
  });
});

test.describe('file des exceptions', () => {
  test.beforeEach(({ page }) => ouvrir(page, '/exceptions'));

  test('au repos, puis chaque demande', async ({ page }) => {
    await capturer(page, 'exceptions');
    for (const [client, nom] of [['Groupe Orvelle', 'groupe'], ['Scierie du Haut-Lauzet', 'sans-limite']]) {
      await choisir(page, client);
      await capturer(page, `exceptions-${nom}`);
    }
  });

  test("survol et focus d'une ligne", async ({ page }) => {
    // La carte entière, pas le tableau : le contour de focus dépasse du tableau.
    const file = page.locator('[data-liste]');
    await file.getByRole('button', { name: 'Groupe Orvelle' }).hover();
    await animationsFinies(page);
    await expect(file).toHaveScreenshot('app-ligne-survol.png');
    await page.mouse.move(0, 0);
    // Au clavier jusqu'à la troisième ligne : le contour n'apparaît qu'avec :focus-visible.
    await page.getByRole('button', { name: /^Groupes/ }).focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
    await expect(file.getByRole('button', { name: 'Groupe Orvelle' })).toBeFocused();
    await animationsFinies(page);
    await expect(file).toHaveScreenshot('app-ligne-focus.png');
  });

  test('motif demandé, puis en erreur', async ({ page }) => {
    await choisir(page, 'Fonderie Brévanne');
    await panneau(page).getByRole('button', { name: 'Refuser' }).click();
    await panneau(page).getByRole('button', { name: 'Confirmer le refus' }).click();
    await capturer(page, 'exceptions-motif-erreur');
  });

  test('recherche sans résultat', async ({ page }) => {
    await page.getByRole('combobox', { name: 'Rechercher un client dans la file' }).fill('valdorre');
    await expect(page.getByText('Aucune demande en attente pour « valdorre ».')).toBeVisible();
    await capturer(page, 'exceptions-sans-resultat');
  });

  test('décision prise, file vide, journal rempli', async ({ page }) => {
    await refuser(page, 'Fonderie Brévanne');
    await capturer(page, 'exceptions-decision-prise');
    await refuser(page, 'Scierie du Haut-Lauzet');
    await accepterAvecMotif(panneau(page));
    await expect(page.getByRole('heading', { name: 'Plus aucune demande dans la file.' })).toBeVisible();
    await capturer(page, 'exceptions-vide');
    await ouvrir(page, '/journal');
    await capturer(page, 'journal');
  });
});

test.describe('fiche client', () => {
  test('au repos, puis confirmée', async ({ page }) => {
    await ouvrir(page, '/clients/valdorre');
    await capturer(page, 'client');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await expect(page.getByText(/^Acceptée par Credit manager, le /)).toBeVisible();
    await capturer(page, 'client-confirmee');
  });

  test("envoyée à l'analyste, puis dans la file", async ({ page }) => {
    await ouvrir(page, '/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await page.getByLabel('Motif de votre décision').fill('Changement de dirigeant à vérifier.');
    await capturer(page, 'client-motif');
    await page.getByRole('button', { name: 'Confirmer le renvoi dans la file' }).click();
    await page.getByRole('link', { name: 'Voir la demande dans la file' }).click();
    await expect(page.getByRole('heading', { name: 'Menuiseries Valdorre' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await capturer(page, 'exceptions-renvoyee');
  });

  // Décision contraire aux règles, factures échues, groupe, nouveau client sans historique.
  test('les autres fiches, et un refus confirmé', async ({ page }) => {
    for (const id of ['brevanne', 'orvelle', 'haut-lauzet', 'trehault']) {
      await ouvrir(page, `/clients/${id}`);
      await capturer(page, `client-${id}`);
    }
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await capturer(page, 'client-refusee');
  });
});

test('liste des clients et page 404', async ({ page }) => {
  await ouvrir(page, '/clients');
  await capturer(page, 'clients');
  await ouvrir(page, '/inconnue');
  await capturer(page, '404');
});

test('éditeur de règles : au repos, seuil modifié, brouillon enregistré, historique', async ({ page }) => {
  await ouvrir(page, '/regles');
  await capturer(page, 'regles');
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
  await expect(page.locator('[data-resume-test]').getByText('1 décision sur 5 change par rapport aux règles en place.')).toBeVisible();
  await capturer(page, 'regles-modifiees');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Brouillon enregistré', { exact: true })).toBeVisible();
  await capturer(page, 'regles-brouillon');
  await page.getByRole('link', { name: "Voir l'historique" }).click();
  await expect(page.locator('[data-entrees] > li')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
  await capturer(page, 'journal-regle');
});

test('confirmations : quitter une règle modifiée, réinitialiser', async ({ page }) => {
  // La fenêtre du navigateur, pas la page entière : c'est elle que le voile couvre.
  const capturerFenetre = async (nom: string) => {
    await page.mouse.move(0, 0);
    await animationsFinies(page);
    await expect(page).toHaveScreenshot(`app-${nom}.png`);
  };
  await ouvrir(page, '/regles');
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
  await page.getByRole('link', { name: "Voir l'historique" }).click();
  await capturerFenetre('confirmation-quitter');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
  await capturerFenetre('confirmation-reinitialiser');
});

test('journal vide', async ({ page }) => {
  await ouvrir(page, '/journal');
  await capturer(page, 'journal-vide');
});

for (const etat of ['chargement', 'erreur']) {
  test(`état ${etat}`, async ({ page }) => {
    await ouvrir(page, `/exceptions?etat=${etat}`);
    // Pas d'attente des animations : celle du squelette ne finit jamais, Playwright la remet à son début.
    await expect(page).toHaveScreenshot(`app-etat-${etat}.png`, { fullPage: true });
  });
}

test('suggestions de recherche : plusieurs clients, une option visée au clavier', async ({ page }) => {
  await clientsNombreux(page);
  await ouvrir(page, '/clients');
  await page.getByRole('combobox', { name: 'Rechercher un client' }).fill('gr');
  await page.keyboard.press('ArrowDown');
  await capturer(page, 'clients-suggestions');
});

// Les autres écrans ne changent que par le verre des cartes : la file et les fiches changent aussi de mise en page.
test('nouvelle interface : file, fiches et règles', async ({ page }) => {
  await nouvelleInterface(page);
  for (const [chemin, nom] of [['/exceptions', 'exceptions'], ['/clients', 'clients'], ['/clients/valdorre', 'client'], ['/clients/orvelle', 'client-orvelle'], ['/clients/haut-lauzet', 'client-haut-lauzet'], ['/regles', 'regles']]) {
    await ouvrir(page, chemin);
    await capturer(page, `nouvelle-${nom}`);
  }
});
