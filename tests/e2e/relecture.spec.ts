// Défauts trouvés par la relecture du 17 décembre 2026 : un parcours par défaut, pour qu'aucun ne revienne.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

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
const seuilRetard = (page: Page) => page.getByRole('combobox', { name: 'Seuil, condition 3' });

test.describe('message après une action', () => {
  test('la confirmation reste visible quand le panneau suivant prend le focus', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await panneau(page).getByRole('button', { name: 'Accepter la commande' }).click();
    const confirmation = message(page, 'Commande de Groupe Orvelle acceptée');
    await expect(confirmation).toBeInViewport({ ratio: 1 });
    // Le message ne recouvre pas le titre qui a le focus.
    const titre = page.getByRole('heading', { name: 'Fonderie Brévanne' });
    await expect(titre).toBeFocused();
    // Répété jusqu'à la fin du défilement doux.
    const ecart = async () => {
      const bas = (await page.locator('.message-app').boundingBox())!;
      return (await titre.boundingBox())!.y - bas.y - bas.height;
    };
    await expect.poll(ecart).toBeGreaterThanOrEqual(0);
    await expect(titre).toBeInViewport({ ratio: 1 });
  });

  test('le message se ferme, et disparaît quand on passe à une autre demande', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await panneau(page).getByRole('button', { name: 'Accepter la commande' }).click();
    await page.getByRole('button', { name: 'Fermer le message' }).click();
    await expect(page.locator('.message-app')).toHaveText('');
    await expect(page.getByRole('button', { name: 'Fermer le message' })).toBeHidden();
    await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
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
    await page.getByRole('button', { name: "Envoyer à l'analyste" }).click();
    await saisirMotif(page, MOTIF, "Confirmer l'envoi à l'analyste");
    await expect(page.getByRole('heading', { name: /^La commande de 38\s000\s€ part chez l'analyste\.$/ })).toBeVisible();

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

    await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
    await expect(decision.getByRole('heading', { name: /passe\.$/ })).toBeVisible();
    await expect(decision.locator('.badge').first()).toHaveText('Acceptée');
    await expect(decision.locator('[data-rappel]')).toBeHidden();
  });

  test('deux onglets : une demande confirmée dans l’un ne peut plus être envoyée depuis l’autre', async ({ page, context }) => {
    const autre = await context.newPage();
    for (const p of [page, autre]) await p.goto('/clients/valdorre');
    await page.getByRole('button', { name: "Envoyer à l'analyste" }).click();
    await page.getByLabel('Motif de votre décision').fill(MOTIF);
    await autre.getByRole('button', { name: 'Confirmer', exact: true }).click();

    await expect(page.getByLabel('Motif de votre décision')).toBeHidden();
    await expect(message(page, "Cette demande vient d'être décidée dans un autre onglet.")).toBeInViewport();
    await expect(page.getByText(/^Acceptée par Credit manager, le /)).toBeVisible();
    await page.goto('/journal');
    await expect(entrees(page)).toHaveCount(1);
  });

  test('réinitialiser pendant la saisie d’un motif referme le formulaire', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: "Envoyer à l'analyste" }).click();
    await page.getByRole('button', { name: 'Réinitialiser la démo' }).click();
    await expect(page.getByLabel('Motif de votre décision')).toBeHidden();
    await expect(page.locator('[data-decision] button:visible')).toHaveText(['Confirmer', "Envoyer à l'analyste"]);
  });

  test('un motif sans espace passe à la ligne au lieu d’élargir la page', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: "Envoyer à l'analyste" }).click();
    await saisirMotif(page, `https://exemple.test/${'a'.repeat(300)}`, "Confirmer l'envoi à l'analyste");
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

  test('l’écran s’ouvre en lecture et « Brouillon non publié » n’apparaît qu’avec un brouillon', async ({ page }) => {
    await page.goto('/regles');
    await expect(page.getByText('Règle publiée', { exact: true })).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(etiquette(page)).toBeHidden();
    await expect(page.getByRole('button', { name: 'Publier' })).toBeHidden();

    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '60 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(etiquette(page)).toHaveText('Brouillon non publié');
    await expect(page.getByRole('button', { name: 'Publier' })).toBeVisible();
    await page.reload();
    await expect(etiquette(page)).toHaveText('Brouillon non publié');

    // Revenir à la règle publiée supprime le brouillon, et le dit.
    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '30 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(message(page, 'Brouillon supprimé')).toBeVisible();
    await expect(etiquette(page)).toBeHidden();
    await page.goto('/journal');
    await expect(entrees(page).first()).toContainText('Brouillon supprimé');
  });

  test('« Publier » plusieurs fois : une seule validation demandée', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    await seuilRetard(page).selectOption({ label: '60 jours' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Publier' }).click();
    await expect(message(page, 'déjà demandée')).toBeVisible();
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
    await expect(etiquette(page)).toHaveText('Brouillon non publié');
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
    await expect(trehault).toContainText('Refusée');
    await expect(trehault).toContainText('Décision prise');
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

  test('la recherche trouve un client depuis tout écran, sans tenir compte des accents', async ({ page }) => {
    await page.goto('/journal');
    await page.getByRole('searchbox', { name: 'Rechercher un client' }).fill('trehault');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/clients\?client=trehault$/);
    await expect(page.locator('tbody').getByRole('link')).toHaveText(['Négoce Tréhault']);
    await page.getByRole('searchbox').fill('inconnu');
    await expect(page.getByRole('heading', { name: 'Aucun client ne correspond à « inconnu ».' })).toBeVisible();
    await page.getByRole('button', { name: 'Voir tous les clients' }).click();
    await expect(page.locator('tbody').getByRole('link')).toHaveCount(5);
  });

  test('dans la file, un client sans demande en attente mène à sa fiche', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('searchbox').fill('Tréhault');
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
    await page.getByRole('button', { name: "Envoyer à l'analyste" }).click();
    await saisirMotif(page, 'Règlement annoncé pour demain matin.', "Confirmer l'envoi à l'analyste");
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
