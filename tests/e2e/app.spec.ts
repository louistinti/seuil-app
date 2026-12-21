// Parcours du produit : décider au clavier, motif obligatoire, journal, états vides, chargement et erreur.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { accepterAvecMotif, reinitialiser } from './outils';

const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
};
const compteurs = (page: Page) => page.locator('[data-nombre]').allTextContents();
const panneau = (page: Page) => page.locator('[data-panneau]:visible');
const ouvrir = (page: Page, client: string) => page.locator('table').getByRole('button', { name: client }).click();
const MOTIF = 'Virement reçu ce matin, retard soldé.';

test.describe('file des exceptions', () => {
  test('au clavier : sélectionner Orvelle, accepter ; compteurs, journal et focus suivent', async ({ page }) => {
    await page.goto('/exceptions');
    expect(await compteurs(page)).toEqual(['3', '2', '1']);

    await page.locator('table').getByRole('button', { name: 'Groupe Orvelle' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Groupe Orvelle' })).toBeFocused();
    await expect(page.locator('[data-annonce]')).toHaveText(/^Demande sélectionnée : Groupe Orvelle, commande de 60\s000\s€, règle 3\.$/);
    await expect(page.locator('table').getByRole('button', { name: 'Groupe Orvelle' })).toHaveAttribute('aria-current', 'true');
    await expect(panneau(page)).toContainText(/Dépasse la limite de 22\s000\s€/);
    await expect(panneau(page)).not.toContainText(/4,9|104,9/);
    await expect(panneau(page)).toContainText('Orvelle Logistique');

    await page.keyboard.press('Tab');
    await expect(panneau(page).getByRole('link', { name: 'Voir la fiche client' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Accepter la commande' })).toBeFocused();
    await page.keyboard.press('Enter');
    // Règle 3 : accepter un dépassement demande un motif, comme le refuser.
    await expect(panneau(page).getByLabel('Motif de votre décision')).toBeFocused();
    expect(await compteurs(page)).toEqual(['3', '2', '1']);
    await page.keyboard.type(MOTIF);
    await page.keyboard.press('Tab');
    await expect(panneau(page).getByRole('button', { name: "Confirmer l'acceptation" })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page.getByRole('status').filter({ hasText: "rien n'est envoyé" })).toContainText('Commande de Groupe Orvelle acceptée');
    expect(await compteurs(page)).toEqual(['2', '2', '0']);
    await expect(page.locator('[data-resume]')).toHaveText("2 demandes que les règles n'ont pas tranchées");
    await expect(page.locator('table').getByRole('button', { name: 'Groupe Orvelle' })).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Fonderie Brévanne' })).toBeFocused();

    await page.getByRole('link', { name: 'Journal' }).click();
    const entree = page.getByRole('listitem').filter({ hasText: 'Groupe Orvelle' });
    await expect(entree).toContainText('Credit manager');
    await expect(entree).toContainText('Règle 3');
    await expect(entree).toContainText('Aucune, la règle 3 laisse décider');
    await expect(entree).toContainText('Acceptée');
    await expect(entree).toContainText(MOTIF);
    expect(await axe(page)).toEqual([]);
  });

  for (const { bouton, confirmer, decision } of [
    { bouton: 'Accepter la commande', confirmer: "Confirmer l'acceptation", decision: 'Acceptée' },
    { bouton: 'Refuser', confirmer: 'Confirmer le refus', decision: 'Refusée' },
  ]) {
    test(`règle 4, « ${bouton} » : motif annoncé, exigé, puis gardé au journal sans recommandation`, async ({ page }) => {
      await page.goto('/exceptions');
      await ouvrir(page, 'Fonderie Brévanne');
      // Aucun des deux choix n'est mis en avant, et le motif est annoncé avant le clic.
      await expect(panneau(page).locator('[data-choix-zone] .bouton--principal')).toHaveCount(0);
      const choix = panneau(page).getByRole('button', { name: bouton });
      await expect(choix).toHaveAccessibleDescription("Les règles n'ont pas tranché. Un motif écrit sera demandé, que vous acceptiez ou refusiez.");
      await choix.click();
      const champ = panneau(page).getByLabel('Motif de votre décision');
      await expect(champ).toBeFocused();
      await expect(panneau(page)).toContainText('retard en cours de 41 jours');
      expect(await axe(page)).toEqual([]);

      // Sans motif, rien n'est décidé ; l'erreur est reliée au champ.
      await panneau(page).getByRole('button', { name: confirmer }).click();
      await expect(panneau(page).getByRole('alert')).toContainText("Écrivez un motif d'au moins 10 lettres ou chiffres.");
      await expect(champ).toHaveAttribute('aria-invalid', 'true');
      await expect(champ).toHaveAccessibleDescription(/Écrivez un motif d'au moins 10 lettres ou chiffres\./);
      await expect(champ).toBeFocused();
      expect(await compteurs(page)).toEqual(['3', '2', '1']);

      await champ.fill(MOTIF);
      await expect(champ).not.toHaveAttribute('aria-invalid');
      await panneau(page).getByRole('button', { name: confirmer }).click();
      expect(await compteurs(page)).toEqual(['2', '1', '1']);

      await page.goto('/journal');
      const entree = page.getByRole('listitem').filter({ hasText: 'Fonderie Brévanne' });
      await expect(entree).toContainText(MOTIF);
      await expect(entree).toContainText("Aucune, les règles n'ont pas tranché");
      await expect(entree).toContainText(decision);
      await page.getByRole('button', { name: /^Contre la règle/ }).click();
      await expect(entree).toHaveCount(0);
    });
  }

  test('une règle impossible n’est pas enregistrée, et la modification reste ouverte', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    await page.getByRole('combobox', { name: 'Mesure, condition 1' }).selectOption({ label: 'un retard en cours' });
    await page.getByRole('combobox', { name: 'Comparaison, condition 1' }).selectOption({ label: 'dépasse' });
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.getByRole('status')).toContainText("Règle impossible : rien n'est enregistré");
    await expect(page.getByRole('status')).toContainText('Deux conditions sur « un retard en cours » se contredisent');
    await expect(page.getByRole('button', { name: 'Enregistrer' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Demander la validation' })).toHaveCount(0);
  });

  test('règle 3 : un double clic sur « Accepter la commande » ne décide rien, il ouvre le motif', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await panneau(page).getByRole('button', { name: 'Accepter la commande' }).dblclick();
    await expect(panneau(page).getByRole('heading', { name: 'Groupe Orvelle' })).toBeVisible();
    await expect(panneau(page).getByLabel('Motif de votre décision')).toBeVisible();
    await expect(panneau(page).getByRole('button', { name: "Confirmer l'acceptation" })).toBeVisible();
    expect(await compteurs(page)).toEqual(['3', '2', '1']);
  });

  test('règle 3 : accepter demande aussi un motif, gardé au journal hors « Contre la règle »', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await panneau(page).getByRole('button', { name: 'Accepter la commande' }).click();
    await expect(panneau(page)).toContainText("Vous acceptez un dépassement de limite couvert par l'assurance-crédit, sans retard en cours.");
    await panneau(page).getByRole('button', { name: "Confirmer l'acceptation" }).click();
    await expect(panneau(page)).toContainText("Écrivez un motif d'au moins 10 lettres ou chiffres.");
    expect(await compteurs(page)).toEqual(['3', '2', '1']);
    await panneau(page).getByLabel('Motif de votre décision').fill(MOTIF);
    await panneau(page).getByRole('button', { name: "Confirmer l'acceptation" }).click();
    await page.goto('/journal');
    await expect(page.getByRole('listitem').filter({ hasText: 'Groupe Orvelle' })).toContainText(MOTIF);
    await page.getByRole('button', { name: /^Contre la règle/ }).click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Groupe Orvelle' })).toHaveCount(0);
  });

  test('règle 3 : motif annoncé et exigé pour accepter et pour refuser, refus filtré « Contre la règle »', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await expect(panneau(page)).toContainText('La règle 3 vous laisse décider : le dépassement est couvert, sans retard en cours. Un motif écrit sera demandé, que vous acceptiez ou refusiez.');
    await panneau(page).getByRole('button', { name: 'Refuser' }).click();
    await panneau(page).getByLabel('Motif de votre décision').fill(MOTIF);
    await panneau(page).getByRole('button', { name: 'Confirmer le refus' }).click();
    await page.goto('/journal');
    await page.getByRole('button', { name: /^Contre la règle/ }).click();
    await expect(page.getByRole('listitem').filter({ hasText: 'Groupe Orvelle' })).toContainText(MOTIF);
  });

  test('Échap abandonne le motif et rend le focus au bouton', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    const refuser = panneau(page).getByRole('button', { name: 'Refuser' });
    await refuser.click();
    await page.keyboard.press('Escape');
    await expect(refuser).toBeFocused();
    expect(await compteurs(page)).toEqual(['3', '2', '1']);
  });

  test('un motif qui contient du HTML est affiché comme du texte', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await panneau(page).getByRole('button', { name: 'Refuser' }).click();
    await panneau(page).getByLabel('Motif de votre décision').fill('<img src=x onerror=alert(1)> plafond interne');
    await panneau(page).getByRole('button', { name: 'Confirmer le refus' }).click();
    await page.goto('/journal');
    await expect(page.getByText('<img src=x onerror=alert(1)> plafond interne')).toBeVisible();
    await expect(page.locator('main img')).toHaveCount(0);
  });

  test('nouveau client sans limite : limite à fixer, aucun pourcentage', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Scierie du Haut-Lauzet');
    await expect(panneau(page)).toContainText('Limite à fixer');
    await expect(panneau(page)).toContainText('nouveau client, sans historique');
    await expect(panneau(page)).not.toContainText('%');
  });

  test('file vide : phrase, lien vers le journal, puis réinitialisation de la démo', async ({ page }) => {
    await page.goto('/exceptions');
    for (const client of ['Fonderie Brévanne', 'Scierie du Haut-Lauzet']) {
      await ouvrir(page, client);
      await panneau(page).getByRole('button', { name: 'Refuser' }).click();
      await panneau(page).getByLabel('Motif de votre décision').fill(MOTIF);
      await panneau(page).getByRole('button', { name: 'Confirmer le refus' }).click();
    }
    await accepterAvecMotif(panneau(page), MOTIF);
    await expect(page.getByRole('heading', { name: 'Plus aucune demande dans la file.' })).toBeFocused();
    await expect(page.getByRole('link', { name: 'Voir le journal' })).toHaveAttribute('href', '/journal');
    // Valdorre et Tréhault, tranchées par les règles, attendent encore une confirmation sur leur fiche.
    await expect(page.locator('[data-a-confirmer]')).toContainText('Les règles ont tranché 2 autres demandes.');
    await expect(page.getByRole('link', { name: 'Négoce Tréhault, refusée par la règle 1' })).toHaveAttribute('href', '/clients/trehault');
    await expect(page.getByRole('link', { name: 'Menuiseries Valdorre, acceptée par la règle 2' })).toBeVisible();
    expect(await compteurs(page)).toEqual(['0', '0', '0']);
    expect(await axe(page)).toEqual([]);

    // Les décisions survivent à un rechargement, jusqu'à la réinitialisation.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Plus aucune demande dans la file.' })).toBeVisible();
    await reinitialiser(page);
    await expect(page.getByRole('status').filter({ hasText: 'Démo réinitialisée' })).toBeVisible();
    expect(await compteurs(page)).toEqual(['3', '2', '1']);
  });

  test('en 1440, nom, badge et motif sur une ligne : les trois lignes ont la même hauteur', async ({ page, viewport }) => {
    test.skip(viewport!.width !== 1440, 'propre au desktop');
    await page.goto('/exceptions');
    await page.evaluate(() => document.fonts.ready);
    const lignes = await page.locator('[data-ligne]:visible').evaluateAll((tous) =>
      tous.map((l) => {
        const centre = (e: Element) => {
          const r = e.getBoundingClientRect();
          return r.top + r.height / 2;
        };
        const [bouton, badge] = l.querySelector('.nom')!.children;
        const motif = l.querySelector('.motif-ligne')!;
        return {
          hauteur: Math.round(l.getBoundingClientRect().height),
          badgeACote: !badge || Math.abs(centre(bouton) - centre(badge)) < 2,
          lignesDeMotif: Math.round(motif.getBoundingClientRect().height / parseFloat(getComputedStyle(motif).lineHeight)),
        };
      }),
    );
    expect(lignes).toHaveLength(3);
    expect(new Set(lignes.map((l) => l.hauteur)).size).toBe(1);
    expect(lignes.every((l) => l.badgeACote && l.lignesDeMotif === 1)).toBe(true);
  });

  test('entre 768 et 1280, l’icône d’échéance garde sa taille et aucune cellule ne déborde', async ({ page, viewport }) => {
    test.skip(viewport!.width !== 1440, 'propre au desktop');
    for (const width of [1280, 1024, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/exceptions');
      await page.evaluate(() => document.fonts.ready);
      const icones = await page.locator('[data-ligne]:visible .echeance svg').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width));
      expect(icones, `${width}`).toEqual([icones[0], icones[0], icones[0]]);
      expect(icones[0]).toBeGreaterThan(10);
      const debord = await page.locator('[data-ligne]:visible > *').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
      expect(debord, `${width}`).toBe(0);
    }
  });

  test('filtres et recherche, avec et sans résultat', async ({ page }) => {
    await page.goto('/exceptions');
    await page.getByRole('button', { name: /^Groupes/ }).click();
    await expect(page.locator('[data-ligne]:visible')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Groupe Orvelle' })).toBeVisible();
    await page.getByRole('button', { name: /^Toutes/ }).click();

    const recherche = page.getByRole('combobox', { name: 'Rechercher un client dans la file' });
    await recherche.fill('brevanne');
    await expect(page.locator('[data-ligne]:visible')).toHaveCount(1);
    await recherche.fill('valdorre');
    await expect(page.getByText('Aucune demande en attente pour « valdorre ».')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Voir la fiche de Menuiseries Valdorre' })).toBeVisible();
    await page.getByRole('button', { name: 'Voir toute la file' }).click();
    await expect(page.locator('[data-ligne]:visible')).toHaveCount(3);
  });

  test('traitement de bout en bout : le taux, sa formule et « fictif »', async ({ page }) => {
    await page.goto('/exceptions');
    await expect(page.locator('[data-taux]')).toHaveText(/^40,0\s%$/);
    await expect(page.locator('.taux')).toContainText('Demandes décidées par les règles 1 et 2 ÷ demandes reçues : 2 ÷ 5. Chiffre fictif.');
  });

  test('stockage refusé par le navigateur : la décision est prise quand même', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('refusé');
        },
      });
    });
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    await panneau(page).getByRole('button', { name: 'Accepter la commande' }).click();
    await panneau(page).getByLabel('Motif de votre décision').fill(MOTIF);
    await panneau(page).getByRole('button', { name: "Confirmer l'acceptation" }).click();
    expect(await compteurs(page)).toEqual(['2', '2', '0']);
  });
});

test.describe('fiche client', () => {
  test('confirmer la recommandation : inscrite au journal, rien n’est envoyé', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await expect(page.getByRole('heading', { name: /^La commande de 38\s000\s€ passe\.$/ })).toBeVisible();
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: "rien n'est envoyé" })).toBeVisible();
    await expect(page.getByText(/^Acceptée par Credit manager, le /)).toBeFocused();
    await expect(page.getByRole('button', { name: 'Confirmer', exact: true })).toBeHidden();
  });

  test('envoyer à l’analyste demande un motif et ajoute la demande à la file', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Renvoyer dans la file' }).click();
    await page.getByLabel('Motif de votre décision').fill('Changement de dirigeant à vérifier.');
    await page.getByRole('button', { name: 'Confirmer le renvoi dans la file' }).click();
    await page.getByRole('link', { name: 'Voir la demande dans la file' }).click();
    await expect(page.getByRole('heading', { name: 'Menuiseries Valdorre' })).toBeVisible();
    await expect(panneau(page)).toContainText('Changement de dirigeant à vérifier.');
    expect(await compteurs(page)).toEqual(['4', '2', '1']);
    await expect(page.locator('[data-taux]')).toHaveText(/^20,0\s%$/);
    expect(await axe(page)).toEqual([]);
  });

  test('après un accord, la commande acceptée s’affiche à part de l’encours et réduit le disponible', async ({ page }) => {
    await page.goto('/clients/orvelle');
    const precision = (cle: string) => page.locator(`[data-precision="${cle}"]`);
    await expect(precision('encours')).toHaveText(/^91,6\s%\sde la limite$/);
    await expect(precision('limite')).toHaveText(/^Disponible : 38\s000\s€$/);

    await page.goto('/exceptions?demande=D-1040');
    await accepterAvecMotif(panneau(page));
    await expect(page.getByRole('status').filter({ hasText: "rien n'est envoyé" })).toBeVisible();

    await page.goto('/clients/orvelle');
    await expect(page.locator('.carte-chiffre').first()).toContainText(/412\s000\s€/);
    await expect(precision('encours')).toHaveText(/^91,6\s%\sde la limite$/);
    await expect(page.locator('[data-ajout]')).toHaveText(/^\+ 60\s000\s€ acceptés, non facturés$/);
    await expect(precision('limite')).toHaveText(/^Dépasse la limite de 22\s000\s€$/);
    await expect(page.locator('[data-rappel]')).toHaveText('La règle 3 vous laissait décider.');
    expect(await axe(page)).toEqual([]);

    await page.goto('/clients');
    const orvelle = page.getByRole('row').filter({ hasText: 'Groupe Orvelle' });
    await expect(orvelle.locator('[data-ajout]')).toHaveText(/^\+ 60\s000\s€ acceptés, non facturés$/);
    await expect(orvelle.locator('[data-usage]')).toHaveText(/^Dépasse la limite de 22\s000\s€$/);
    await expect(orvelle.locator('.usage svg')).toBeVisible();
    expect(await axe(page)).toEqual([]);

    await page.goto('/clients/orvelle');
    await reinitialiser(page);
    await expect(precision('limite')).toHaveText(/^Disponible : 38\s000\s€$/);
    await expect(page.locator('[data-ajout]')).toBeHidden();
  });

  test('une seule icône d’alerte par carte de chiffre', async ({ page }) => {
    await page.goto('/clients/trehault');
    const cartes = page.locator('.carte-chiffre');
    await expect(cartes.nth(0).locator('svg:visible')).toHaveCount(1);
    await expect(cartes.nth(1).locator('svg:visible')).toHaveCount(0);
    await expect(cartes.nth(2).locator('.valeur svg:visible')).toHaveCount(1);
    await expect(cartes.nth(2).locator('.precision svg')).toHaveCount(0);
  });

  test('après un accord dans la limite, la liste garde le pourcentage et ajoute la commande', async ({ page }) => {
    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await page.goto('/clients');
    const valdorre = page.getByRole('row').filter({ hasText: 'Menuiseries Valdorre' });
    await expect(valdorre.locator('[data-usage]')).toHaveText(/^73,0\s%$/);
    await expect(valdorre.locator('.usage svg')).toBeHidden();
    await expect(valdorre.locator('[data-ajout]')).toHaveText(/^\+ 38\s000\s€ acceptés, non facturés$/);
  });
});

test.describe('journal : recommandation et états vides', () => {
  test('règle 3 : aucune recommandation, sans badge', async ({ page }) => {
    await page.goto('/exceptions?demande=D-1040');
    await accepterAvecMotif(panneau(page));
    await page.goto('/journal');
    await expect(page.locator('[data-champ="recommandation"]')).toHaveText('Aucune, la règle 3 laisse décider');
    await expect(page.locator('[data-champ="recommandation"] .badge')).toHaveCount(0);
  });

  test('« Voir l’historique » sans modification de règle : l’état vide parle des règles', async ({ page }) => {
    await page.goto('/journal?filtre=regles');
    await expect(page.getByRole('heading', { name: 'Aucune modification de règle.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ouvrir les règles' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Voir tout le journal' })).toBeHidden();
    expect(await axe(page)).toEqual([]);

    await page.goto('/clients/valdorre');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    await page.goto('/journal?filtre=regles');
    await page.getByRole('button', { name: 'Voir tout le journal' }).click();
    await expect(page.locator('[data-entrees] > li')).toHaveCount(1);
    await expect(page.locator('[data-filtre="toutes"]')).toBeFocused();
    await page.locator('[data-filtre="contredites"]').click();
    await expect(page.getByRole('heading', { name: 'Aucune décision contre la règle.' })).toBeVisible();
  });
});

test.describe('éditeur de règles', () => {
  test('un bloc modifié change le test ; enregistré, il va à l’historique sans changer la file', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    const orvelle = page.locator('[data-lignes] li', { hasText: 'Groupe Orvelle' });
    await expect(orvelle).toContainText("Envoyée à l'analyste");
    await page.getByRole('combobox', { name: 'Seuil, condition 1' }).selectOption('limite_110');
    await expect(page.getByRole('combobox', { name: 'Seuil, condition 1' })).toBeFocused();
    await expect(orvelle).toContainText('Acceptée');
    await expect(orvelle).toContainText("Avec les règles en place : envoyée à l'analyste, règle 3.");
    await expect(page.locator('[data-lignes] li', { hasText: 'Négoce Tréhault' })).toContainText('Refusée');
    await expect(page.locator('[data-resume-test]').getByText('1 décision sur 5 change par rapport aux règles en place.')).toBeVisible();
    expect(await axe(page)).toEqual([]);

    await expect(page.getByRole('button', { name: 'Demander la validation' }).first()).toBeHidden();
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.getByRole('button', { name: 'Modifier' })).toBeFocused();
    await expect(page.getByText('Brouillon enregistré', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Demander la validation' }).first().click();
    await expect(page.getByRole('status').filter({ hasText: "la règle en place ne change pas" })).toBeVisible();

    await page.getByRole('link', { name: "Voir l'historique" }).click();
    await expect(page.locator('[data-entrees] > li')).toHaveCount(2);
    await expect(page.locator('[data-entrees]')).toContainText(/la limite \+ 10\s%/);
    await page.goto('/exceptions');
    expect(await compteurs(page)).toEqual(['3', '2', '1']);
  });

  test('ajouter puis retirer une condition, annuler rend la règle en place', async ({ page }) => {
    await page.goto('/regles');
    await page.getByRole('button', { name: 'Modifier' }).click();
    await page.getByRole('button', { name: 'Ajouter une condition' }).click();
    await expect(page.getByRole('combobox', { name: 'Mesure, condition 4' })).toBeFocused();
    expect(await axe(page)).toEqual([]);
    await page.getByRole('button', { name: 'Retirer la condition 4' }).click();
    await expect(page.getByRole('button', { name: 'Ajouter une condition' })).toBeFocused();
    await page.getByRole('combobox', { name: 'Condition, condition 2' }).selectOption('pire_retard_12_mois');
    await expect(page.locator('[data-lignes] li', { hasText: 'Menuiseries Valdorre' })).toContainText("Envoyée à l'analyste");
    await page.getByRole('button', { name: 'Annuler' }).click();
    await expect(page.locator('[data-lignes] li', { hasText: 'Menuiseries Valdorre' })).toContainText('Acceptée');
    await expect(page.getByText('Règle en place', { exact: true })).toBeVisible();
  });
});

test('hauteur des tableaux : en-tête de 40 px, ligne de 48 px, ligne cliquable de 56 px au minimum', async ({ page, viewport }) => {
  test.skip(viewport!.width !== 1440, 'en mobile, les lignes sont des cartes');
  const hauteurs = (selecteur: string) => page.locator(selecteur).evaluateAll((l) => l.filter((e) => e.checkVisibility()).map((e) => Math.round(e.getBoundingClientRect().height)));
  await page.goto('/clients/valdorre');
  expect(await hauteurs('.factures thead tr')).toEqual([40]);
  expect(await hauteurs('.factures tbody tr')).toEqual([48, 48, 48, 48]);

  await page.goto('/exceptions');
  expect(await hauteurs('thead tr')).toEqual([40]);
  // 56 px est un minimum : ici, deux niveaux de texte font des lignes plus hautes.
  expect(await page.locator('[data-ligne]').first().evaluate((e) => getComputedStyle(e).minHeight)).toBe('56px');
});

test.describe('états de démonstration', () => {
  for (const chemin of ['/exceptions', '/clients', '/clients/valdorre', '/regles', '/journal']) {
    test(`chargement et erreur sur ${chemin}`, async ({ page }) => {
      await page.goto(`${chemin}?etat=chargement`);
      await expect(page.getByText('Chargement des données.')).toBeAttached();
      await expect(page.locator('.zone-etat--chargement')).toBeVisible();
      await expect(page.locator('main button:visible')).toHaveCount(0);
      expect(await axe(page)).toEqual([]);

      await page.goto(`${chemin}?etat=erreur`);
      await expect(page.getByRole('alert').filter({ hasText: "Les données n'ont pas pu être chargées." })).toBeVisible();
      expect(await axe(page)).toEqual([]);
      await page.getByRole('link', { name: 'Réessayer' }).click();
      await expect(page.locator('.zone-etat--erreur')).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`${chemin}$`));
    });
  }
});

test.describe('navigation du produit', () => {
  test('l’écran courant est marqué et le focus est visible sur toute la ligne', async ({ page }) => {
    // Sur une fiche, « Clients » est la rubrique courante, pas la page courante.
    for (const [chemin, nom, etat] of [['/exceptions', 'Exceptions', 'page'], ['/clients', 'Clients', 'page'], ['/clients/valdorre', 'Clients', 'true'], ['/regles', 'Règles', 'page'], ['/journal', 'Journal', 'page']]) {
      await page.goto(chemin);
      const courants = page.getByRole('navigation', { name: 'Produit' }).locator('[aria-current]');
      await expect(courants).toHaveCount(1);
      await expect(courants).toHaveAccessibleName(nom);
      await expect(courants).toHaveAttribute('aria-current', etat);
    }
    await page.goto('/exceptions');
    await page.getByRole('button', { name: /^Groupes/ }).focus();
    await page.keyboard.press('Tab');
    const contour = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement!, '::after');
      return [s.outlineWidth, s.outlineOffset, s.outlineStyle];
    });
    expect(contour).toEqual(['2px', '2px', 'solid']);
  });
});

test.describe('mobile', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 500, 'propre au mobile');

  test('les deux choix en pleine largeur, le panneau sous la liste, le pied de page au-dessus de la barre', async ({ page }) => {
    await page.goto('/exceptions');
    await ouvrir(page, 'Groupe Orvelle');
    // Mesurés ensemble : la page défile vers le panneau quand il prend le focus.
    const [finListe, debutDetail] = await page.evaluate(() => [
      document.querySelector('[data-liste]')!.getBoundingClientRect().bottom,
      document.querySelector('[data-panneau]:not([hidden])')!.getBoundingClientRect().top,
    ]);
    expect(debutDetail).toBeGreaterThanOrEqual(finListe);
    for (const nom of ['Accepter la commande', 'Refuser']) {
      const b = (await panneau(page).getByRole('button', { name: nom }).boundingBox())!;
      expect(b.width).toBeGreaterThan(300);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    const pied = (await page.locator('footer').boundingBox())!;
    const barre = (await page.getByRole('navigation', { name: 'Produit' }).boundingBox())!;
    expect(pied.y + pied.height).toBeLessThanOrEqual(barre.y);
  });
});
