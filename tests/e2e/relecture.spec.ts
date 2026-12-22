// Défauts trouvés par les deux relectures du 17 décembre 2026 : un parcours par défaut, pour qu'aucun ne revienne.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { accepterAvecMotif, reinitialiser } from './outils';

const MOTIF = 'Litige confirmé, commande bloquée.';
const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const ouvrir = (page: Page, client: string) => page.locator('table').getByRole('button', { name: client }).click();
const message = (page: Page, texte: string | RegExp) => page.getByRole('status').filter({ hasText: texte });
const entrees = (page: Page) => page.locator('[data-entrees] > li');
const debord = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const saisirMotif = async (page: Page, motif: string, confirmer: string) => {
  await page.getByLabel('Motif de votre décision').locator('visible=true').fill(motif);
  await page.getByRole('button', { name: confirmer }).locator('visible=true').click();
};
/** Écart entre le bas du message et le haut d'un élément : négatif si le message le recouvre. */
const sousLeMessage = async (page: Page, element: Locator) => {
  const m = (await page.locator('.message-app').boundingBox())!;
  return (await element.boundingBox())!.y - m.y - m.height;
};
const seuilRetard = (page: Page) => page.getByRole('combobox', { name: 'Seuil, condition 3' });

test.describe('message après une action', () => {
  test('la confirmation reste visible quand le panneau suivant prend le focus', async ({ page }) => {
    // Sans défilement doux, la position mesurée est la position finale.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await accepterAvecMotif(panneau(page));
    const confirmation = message(page, 'Commande de Groupe Orvelle acceptée');
    await expect(confirmation).toBeInViewport({ ratio: 1 });
    // Le message ne recouvre pas le titre qui a le focus.
    const titre = page.getByRole('heading', { name: 'Fonderie Brévanne' });
    await expect(titre).toBeFocused();
    expect(await sousLeMessage(page, titre)).toBeGreaterThanOrEqual(0);
    await expect(titre).toBeInViewport({ ratio: 1 });
  });

  test('un élément caché sous le message remonte à la vue quand il prend le focus', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: page.viewportSize()!.width, height: 500 });
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await accepterAvecMotif(panneau(page));
    const ligne = page.locator('table').getByRole('button', { name: 'Scierie du Haut-Lauzet' });
    // Le bouton est posé juste sous le haut de la fenêtre, là où se tient le message.
    await ligne.evaluate((b) => window.scrollTo(0, window.scrollY + b.getBoundingClientRect().top - 30));
    expect(await sousLeMessage(page, ligne)).toBeLessThan(0);
    await ligne.focus();
    expect(await sousLeMessage(page, ligne)).toBeGreaterThanOrEqual(0);
  });

  test('le message se ferme, et disparaît quand on passe à une autre demande', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await accepterAvecMotif(panneau(page));
    await page.getByRole('button', { name: 'Fermer le message' }).click();
    await expect(page.locator('.message-app')).toHaveText('');
    await expect(page.getByRole('button', { name: 'Fermer le message' })).toBeHidden();
    await reinitialiser(page);
    await expect(message(page, 'Démo réinitialisée')).toBeInViewport();
    await ouvrir(page, 'Scierie du Haut-Lauzet');
    await expect(page.locator('.message-app')).toHaveText('');
  });

  test('un brouillon enregistré est confirmé à l’écran', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '60 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(message(page, 'Brouillon enregistré dans ce navigateur')).toBeInViewport({ ratio: 1 });
  });
});

test.describe('une demande, une décision', () => {
  test('fiche client : la décision prise passe devant la recommandation', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await saisirMotif(page, MOTIF, 'Confirmer le renvoi dans la file');
    await expect(page.getByRole('heading', { name: /^La commande de 38\s000\s€ part dans la file des exceptions\.$/ })).toBeVisible();

    await page.goto('/exceptions?client=Valdorre');
    await panneau(page).getByRole('button', { name: 'Refuser' }).click();
    await saisirMotif(page, MOTIF, 'Confirmer le refus');
    await page.goto('/clients/valdorre');
    const decision = page.locator('[data-decision]');
    await expect(decision.getByRole('heading', { name: /^La commande de 38\s000\s€ est refusée\.$/ })).toBeVisible();
    await expect(decision.locator('.badge').first()).toHaveText('Refusée');
    await expect(decision).toContainText('Décision prise');
    await expect(decision).not.toContainText('passe.');
    await expect(decision.locator('[data-rappel]')).toHaveText(/Les règles recommandaient :\s*Acceptée/);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await reinitialiser(page);
    await expect(decision.getByRole('heading', { name: /passe\.$/ })).toBeVisible();
    await expect(decision.locator('.badge').first()).toHaveText('Acceptée');
    await expect(decision.locator('[data-rappel]')).toBeHidden();
  });

  test('deux onglets : une demande confirmée dans l’un ne peut plus être envoyée depuis l’autre', async ({ page, context }) => {
    const autre = await context.newPage();
    for (const p of [page, autre]) await p.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await page.getByLabel('Motif de votre décision').fill(MOTIF);
    await autre.getByRole('button', { name: 'Confirmer', exact: true }).click();

    await expect(page.getByLabel('Motif de votre décision')).toBeHidden();
    await expect(message(page, "La demande de Menuiseries Valdorre vient d'être décidée dans un autre onglet.")).toBeInViewport();
    await expect(page.getByText(/^Acceptée par Credit manager, le /)).toBeFocused();
    await page.goto('/journal');
    await expect(entrees(page)).toHaveCount(1);
  });

  test('deux onglets, dans la file : le message nomme la demande décidée, et le focus va au panneau suivant', async ({ page, context }) => {
    const autre = await context.newPage();
    for (const p of [page, autre]) {
      await p.goto('/exceptions');
      await ouvrir(p, 'Fonderie Brévanne');
      await panneau(p).getByRole('button', { name: 'Refuser' }).click();
    }
    await page.getByLabel('Motif de votre décision').locator('visible=true').fill(MOTIF);
    await saisirMotif(autre, MOTIF, 'Confirmer le refus');

    await expect(message(page, "La demande de Fonderie Brévanne vient d'être décidée dans un autre onglet.")).toBeInViewport();
    await expect(panneau(page).getByRole('heading', { name: 'Scierie du Haut-Lauzet' })).toBeFocused();
  });

  for (const [cas, viser, reste] of [
    ['le focus était sur un bouton du panneau', (p: Page) => panneau(p).getByRole('button', { name: 'Refuser' }), false],
    ['le focus était dans la recherche', (p: Page) => p.getByRole('combobox'), true],
  ] as const) {
    test(`deux onglets, rien en cours de saisie : la demande décidée ailleurs est annoncée, ${cas}`, async ({ page, context }) => {
      const autre = await context.newPage();
      for (const p of [page, autre]) {
        await p.goto('/exceptions');
        await ouvrir(p, 'Groupe Orvelle');
      }
      await viser(page).focus();
      await accepterAvecMotif(panneau(autre));

      await expect(message(page, "La demande de Groupe Orvelle vient d'être décidée dans un autre onglet.")).toBeInViewport();
      await expect(page.locator('[data-annonce]')).not.toContainText('Groupe Orvelle');
      const titre = panneau(page).getByRole('heading', { name: 'Fonderie Brévanne' });
      await expect(titre).toBeVisible();
      await expect(reste ? viser(page) : titre).toBeFocused();
      // Dans l'onglet qui a décidé, le message reste celui de la réussite.
      await expect(message(autre, 'Commande de Groupe Orvelle acceptée')).toBeVisible();
    });
  }

  test('deux onglets, file vide : un brouillon enregistré ailleurs n’annonce aucune décision', async ({ page, context }) => {
    await page.goto('/exceptions');
    for (const client of ['Fonderie Brévanne', 'Scierie du Haut-Lauzet', 'Groupe Orvelle']) {
      await ouvrir(page, client);
      await panneau(page).getByRole('button', { name: 'Refuser' }).click();
      await saisirMotif(page, MOTIF, 'Confirmer le refus');
    }
    await expect(page.getByRole('heading', { name: 'Plus aucune demande dans la file.' })).toBeVisible();

    const autre = await context.newPage();
    await autre.goto('/regles');
    await autre.getByRole('button', { name: 'Modifier' }).click();
    await autre.getByRole('combobox', { name: 'Seuil, condition 3' }).selectOption({ label: '60 jours' });
    await autre.getByRole('button', { name: 'Enregistrer' }).click();
    // Le brouillon est arrivé dans cet onglet quand son état le contient.
    await expect.poll(() => page.evaluate(() => localStorage.getItem('seuil-demo'))).toContain('Brouillon enregistré');
    await page.bringToFront();
    await expect(message(page, 'Commande de Groupe Orvelle refusée')).toBeVisible();
    await expect(message(page, 'dans un autre onglet')).toHaveCount(0);
  });

  test('deux onglets : une réinitialisation est annoncée, et la saisie refermée rend le focus', async ({ page, context }) => {
    const autre = await context.newPage();
    await autre.goto('/clients/trehault');
    await autre.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await page.goto('/exceptions');
    const refuser = panneau(page).getByRole('button', { name: 'Refuser' });
    await refuser.click();
    await page.getByLabel('Motif de votre décision').locator('visible=true').fill(MOTIF);
    await reinitialiser(autre);

    await expect(message(page, 'Démo réinitialisée dans un autre onglet')).toBeInViewport();
    await expect(refuser).toBeFocused();
    await expect(message(autre, 'effacés de ce navigateur')).toBeVisible();
  });

  test('deux activations d’affilée n’inscrivent qu’une décision', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).evaluate((b: HTMLButtonElement) => {
      b.click();
      b.click();
    });
    await page.goto('/journal');
    await expect(entrees(page)).toHaveCount(1);
  });

  test('un refus recommandé ne se lit pas comme un refus déjà décidé', async ({ page }) => {
    await page.goto('/clients/trehault');
    const decision = page.locator('[data-decision]');
    await expect(decision.getByRole('heading')).toHaveText(/^La commande de 12\s500\s€ ne passe pas\.$/);
    await decision.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await expect(decision.getByRole('heading')).toHaveText(/^La commande de 12\s500\s€ est refusée\.$/);
  });

  test('décider depuis une fiche mène à la demande suivante de la file', async ({ page }) => {
    await page.goto('/clients/brevanne');
    await page.getByRole('link', { name: 'Décider dans la file' }).click();
    // Page chargée, script compris : un clic plus tôt serait perdu.
    await page.waitForURL(/\/exceptions/);
    await panneau(page).getByRole('button', { name: 'Refuser' }).click();
    await saisirMotif(page, MOTIF, 'Confirmer le refus');

    await expect(message(page, 'Commande de Fonderie Brévanne refusée')).toBeVisible();
    await expect(panneau(page).getByRole('heading', { name: 'Scierie du Haut-Lauzet' })).toBeFocused();
    await expect(page.getByRole('combobox')).toHaveValue('');
    await page.reload();
    await expect(page.locator('table').getByRole('button')).toHaveCount(2);
  });

  test('réinitialiser pendant la saisie d’un motif referme le formulaire', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await reinitialiser(page);
    await expect(page.getByLabel('Motif de votre décision')).toBeHidden();
    await expect(page.locator('[data-decision] button:visible')).toHaveText(['Confirmer', 'Renvoyer dans la file']);
  });

  test('un motif sans espace passe à la ligne au lieu d’élargir la page', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await saisirMotif(page, `https://exemple.test/${'a'.repeat(300)}`, 'Confirmer le renvoi dans la file');
    expect(await debord(page)).toBeLessThanOrEqual(0);
    await page.goto('/exceptions?client=Valdorre');
    await expect(panneau(page)).toContainText('exemple.test');
    expect(await debord(page)).toBeLessThanOrEqual(0);
    await page.goto('/journal');
    expect(await debord(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('brouillon de règle', () => {
  const etiquette = (page: Page) => page.locator('[data-etat-brouillon]');

  test('les choix des listes sont lisibles sur le fond de la liste ouverte', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    // Le navigateur dessine la liste ouverte avec la couleur et le fond du select. Axe ne la voit pas.
    const contraste = await page.getByRole('combobox').first().evaluate((liste) => {
      const { color, backgroundColor } = getComputedStyle(liste);
      const luminance = (c: string) => {
        const [r, v, b] = c.match(/[\d.]+/g)!.map((x) => Number(x) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * v + 0.0722 * b;
      };
      const [clair, sombre] = [luminance(color), luminance(backgroundColor)].sort((a, b) => b - a);
      return (clair + 0.05) / (sombre + 0.05);
    });
    expect(contraste).toBeGreaterThanOrEqual(4.5);
  });

  test('le brouillon est testé sur chaque client de la liste', async ({ page }) => {
    await page.goto('/clients');
    const noms = await page.locator('tbody').getByRole('link').allTextContents();
    await page.goto('/regles');
    const test = page.getByRole('region', { name: 'Tester le brouillon' });
    const testes = async () => (await test.locator('.client').allTextContents()).sort();
    expect(await testes()).toEqual(noms.sort());
    await expect(test).toContainText(`${noms.length} clients`);

    // La première condition ne porte plus sur la limite : un client qui n'en a pas serait accepté.
    await page.getByRole('button', { name: 'Modifier' }).click();
    await page.getByRole('combobox').first().selectOption({ label: 'un retard en cours' });
    const scierie = test.getByRole('listitem').filter({ hasText: 'Scierie du Haut-Lauzet' });
    await expect(scierie.locator('.badge')).toHaveText('Acceptée');
    await expect(scierie).toContainText("Avec les règles en place : envoyée à l'analyste, règle 4.");
    expect(await testes()).toEqual(noms.sort());
  });

  test('sur mobile, « Demander la validation » occupe toute la largeur', async ({ page, viewport }) => {
    test.skip(viewport!.width !== 390, 'propre au mobile');
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '60 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    const largeur = async (l: Locator) => (await l.boundingBox())!.width;
    expect(await largeur(page.getByRole('button', { name: 'Demander la validation' }).first())).toBe(await largeur(page.locator('main')));
  });

  test('l’écran s’ouvre en lecture et « Brouillon à valider » n’apparaît qu’avec un brouillon', async ({ page }) => {
    await page.goto('/regles');
    await expect(page.getByText('Règle en place', { exact: true })).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(etiquette(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Demander la validation' }).first()).toBeHidden();

    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '60 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(etiquette(page)).toHaveText('Brouillon à valider');
    await expect(page.getByRole('button', { name: 'Demander la validation' }).first()).toBeVisible();
    await page.reload();
    await expect(etiquette(page)).toHaveText('Brouillon à valider');

    // Revenir à la règle en place supprime le brouillon, et le dit.
    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '30 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(message(page, 'Brouillon supprimé')).toBeVisible();
    await expect(etiquette(page)).toBeHidden();
    await page.goto('/journal');
    await expect(entrees(page).first()).toContainText('Brouillon supprimé');
  });

  test('« Demander la validation » n’est là que s’il peut aboutir : un brouillon enregistré, hors modification, pas encore envoyé', async ({ page }) => {
    const publier = page.getByRole('button', { name: 'Demander la validation' }).first();
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    await expect(publier).toBeHidden();
    await seuilRetard(page).selectOption({ label: '60 jours' });
    await expect(publier).toBeHidden();
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await publier.click();
    await expect(message(page, 'Validation demandée')).toBeVisible();
    // Le bouton a disparu sous le doigt : le focus ne tombe pas dans le vide.
    await expect(publier).toBeHidden();
    await expect(page.getByRole('button', { name: 'Modifier' })).toBeFocused();
    await expect(etiquette(page)).toHaveText('Validation demandée');
    await page.goto('/journal');
    await expect(entrees(page)).toHaveCount(2);
  });

  test('deux onglets : l’écran montre toujours le brouillon qui sera publié', async ({ page, context }) => {
    const autre = await context.newPage();
    for (const p of [page, autre]) await p.goto('/regles');
    await autre.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(autre).selectOption({ label: '60 jours' });
    await autre.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.locator('[data-blocs]')).toContainText(/60\sjours/);
    await expect(etiquette(page)).toHaveText('Brouillon à valider');
  });

  test('deux onglets : une modification en cours n’est pas écrasée, et l’écran prévient', async ({ page, context }) => {
    const autre = await context.newPage();
    for (const p of [page, autre]) {
      await p.goto('/regles');
      await p.getByRole('button', { name: 'Modifier' }).click();
    }
    await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
    await seuilRetard(autre).selectOption({ label: '60 jours' });
    await autre.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(message(page, 'Le brouillon a changé dans un autre onglet')).toBeInViewport();
    await expect(page.getByRole('combobox', { name: 'Seuil, condition 1' })).toHaveValue('limite_110');
  });
});

test.describe('clients', () => {
  test('la liste mène à la fiche de chaque client, l’état suit les décisions', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('navigation', { name: 'Produit' }).getByRole('link', { name: 'Clients' }).click();
    await expect(page).toHaveURL(/\/clients$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Clients' })).toBeVisible();
    const noms = ['Fonderie Brévanne', 'Groupe Orvelle', 'Menuiseries Valdorre', 'Négoce Tréhault', 'Scierie du Haut-Lauzet'];
    await expect(page.locator('tbody').getByRole('link')).toHaveText(noms);
    // Avant toute décision, le badge dit ce qui attend une action, et la ligne du dessous ce que disent les règles.
    const ligne = (nom: string) => page.getByRole('row').filter({ hasText: nom });
    await expect(ligne('Négoce Tréhault').locator('.badge')).toHaveText('À confirmer');
    await expect(ligne('Négoce Tréhault').locator('[data-origine]')).toHaveText(/^Recommandée\s:\sRefusée$/);
    await expect(ligne('Fonderie Brévanne').locator('.badge')).toHaveText('À vous de décider');
    await expect(ligne('Groupe Orvelle').locator('[data-origine]')).toHaveText('La règle 3 vous laisse décider');
    for (const nom of noms) {
      await page.goto('/clients');
      await page.getByRole('link', { name: nom }).click();
      await expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();
      expect(await debord(page)).toBeLessThanOrEqual(0);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    }

    await page.goto('/clients/trehault');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await page.getByRole('link', { name: 'Tous les clients' }).click();
    const trehault = page.getByRole('row').filter({ hasText: 'Négoce Tréhault' });
    await expect(trehault.locator('.badge')).toHaveText('Refusée');
    await expect(trehault).toContainText('Décision prise');
  });

  test('avant le chargement de app.css, la saisie du motif reste masquée et ses boutons ont un nom', async ({ page }) => {
    await page.goto('/clients');
    let liberer = () => {};
    const retenue = new Promise<void>((resolve) => (liberer = resolve));
    await page.route('**/*.css', async (route) => {
      await retenue;
      await route.continue();
    });
    await page.getByRole('link', { name: 'Négoce Tréhault' }).click({ noWaitAfter: true });
    const motif = page.locator('[data-motif]');
    await motif.waitFor({ state: 'attached' });
    await expect(motif).toHaveCSS('display', 'none');
    await expect(motif.locator('[data-motif-confirmer]')).toHaveText('Confirmer');
    liberer();
    await page.waitForLoadState('load');
    await expect(motif).toBeHidden();
  });

  test('Clients : une demande renvoyée dans la file attend encore une décision', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await saisirMotif(page, 'Règlement annoncé pour demain matin.', 'Confirmer le renvoi dans la file');
    await page.getByRole('link', { name: 'Tous les clients' }).click();
    const valdorre = page.getByRole('row').filter({ hasText: 'Menuiseries Valdorre' });
    await expect(valdorre.locator('.badge')).toHaveText('À vous de décider');
    await expect(valdorre.locator('[data-origine]')).toHaveText('Renvoyée dans la file');
  });

  test('de 768 à 1440, aucune valeur de la liste ne sort de sa cellule', async ({ page, viewport }) => {
    test.skip(viewport!.width !== 1440, 'propre au desktop');
    for (const width of [768, 900, 1023, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/clients');
      await page.evaluate(() => document.fonts.ready);
      // scrollWidth ne voit pas un débordement vers la gauche, or ces valeurs sont alignées à droite.
      const sorties = await page.locator('tbody td > *, tbody th > *').evaluateAll((l) =>
        l.filter((e) => [e, ...e.children].some((x) => x.checkVisibility() && x.getBoundingClientRect().left < e.parentElement!.getBoundingClientRect().left - 1)).map((e) => e.textContent),
      );
      expect(sorties, `${width}`).toEqual([]);
    }
  });

  test('la recherche trouve un client, sans tenir compte des accents', async ({ page }) => {
    await page.goto('/clients');
    await page.getByRole('combobox', { name: 'Rechercher un client' }).fill('trehault');
    await expect(page.locator('tbody').getByRole('link')).toHaveText(['Négoce Tréhault']);
    await page.getByRole('combobox').fill('inconnu');
    await expect(page.getByRole('heading', { name: 'Aucun client ne correspond à « inconnu ».' })).toBeVisible();
    await page.getByRole('button', { name: 'Voir tous les clients' }).click();
    await expect(page.locator('tbody').getByRole('link')).toHaveCount(5);
  });

  test('dans la file, un client sans demande en attente mène à sa fiche', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('combobox').fill('Tréhault');
    await expect(page.getByText('Aucune demande en attente pour « Tréhault ».')).toBeVisible();
    await page.getByRole('link', { name: 'Voir la fiche de Négoce Tréhault' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Négoce Tréhault' })).toBeVisible();
  });

  test('de la file à la fiche, et retour : une exception se décide dans la file', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Fonderie Brévanne');
    await panneau(page).getByRole('link', { name: 'Voir la fiche client' }).click();
    await expect(page.getByText(/^échue depuis 41\sjours$/)).toBeVisible();
    await expect(page.locator('[data-decision]')).toContainText("Les règles n'ont pas tranché");
    await expect(page.locator('[data-decision] button:visible')).toHaveCount(0);
    await page.getByRole('link', { name: 'Décider dans la file' }).click();
    await expect(panneau(page).getByRole('heading', { name: 'Fonderie Brévanne' })).toBeVisible();
  });

  test('un refus des règles renvoyé à l’analyste entre dans la file', async ({ page }) => {
    await page.goto('/clients/trehault');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await saisirMotif(page, 'Règlement annoncé pour demain matin.', 'Confirmer le renvoi dans la file');
    await page.getByRole('link', { name: 'Voir la demande dans la file' }).click();
    await expect(panneau(page).getByRole('heading', { name: 'Négoce Tréhault' })).toBeVisible();
    await expect(panneau(page)).toContainText('Règlement annoncé pour demain matin.');
  });

  test('une adresse inconnue donne une page 404 en français', async ({ page }) => {
    const reponse = await page.goto('/clients/inconnu');
    expect(reponse!.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: "Cette page n'existe pas" })).toBeVisible();
    await expect(page.locator('main').getByRole('link', { name: 'Voir tous les clients' })).toHaveAttribute('href', '/clients');
    await expect(page.locator('footer')).toContainText('Seuil est une entreprise fictive, conçue comme démonstration.');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});
