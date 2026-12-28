# Seuil, outil de décision de crédit

Outil B2B fictif, réalisé pour un portfolio de Product Designer. Ce repo contient l'app, et elle seule. Le site marketing est un autre projet (`louistinti/seuil`) : ne rien y modifier depuis ici.

## Lire seulement ce que la demande touche

1. Trouver la ligne de la demande dans la table et lire ses fichiers. Deux lignes concernées : les deux. Aucune : chercher dans `src/` le texte visible à l'écran.
2. Suivre un import seulement si la modification en dépend. Ne pas parcourir le repo pour se faire une idée d'ensemble.
3. Modifier, puis lancer les tests de la ligne.
4. Après chaque modification, relire la ligne de la table et la corriger dans le même commit si elle n'est plus exacte : fichier ajouté, déplacé, renommé ou supprimé, nouvel écran, test ajouté ou déplacé. Même chose pour la règle de la partie, dans `.claude/rules/`.
5. À la fin, une seule fois : tous les contrôles (voir Commandes).

Un nom seul (`LigneDemande`) est dans `src/components/app/`, `lib/` est `src/lib/`. Les tests sont des filtres à ajouter à `npm run test:e2e --`, sauf commande écrite en entier.

| La demande porte sur | Lire | Tests |
|---|---|---|
| File des exceptions | `src/pages/exceptions.astro`, `LigneDemande`, `PanneauDemande`, `lib/app/file.ts` | `recherche animations`, puis `app.spec -g "file des exceptions"` |
| Liste des clients | `src/pages/clients/index.astro` | `recherche suggestions`, puis `relecture -g "clients"` |
| Fiche client | `src/pages/clients/[id].astro`, `CarteChiffre`, `JaugeExposition`, `lib/app/fiche.ts` | `fiche-client`, puis `app.spec -g "fiche client"` |
| Accepter, refuser, motif | `lib/app/decision-dom.ts`, `SaisieMotif`, `ChoixDecision`, `lib/app/journal.ts` | `perte-de-travail clic-trop-tot`, puis `relecture -g "une décision"` |
| Éditeur de règles, brouillon | `src/pages/regles.astro`, `CarteRegle`, `lib/app/regles.ts` | `brouillon`, puis `app.spec -g "éditeur de règles"` |
| Journal | `src/pages/journal.astro`, `EntreeJournal`, `lib/app/journal.ts` | `app.spec -g "journal"` |
| Recherche | `BarreApp`, `lib/app/suggestions.ts` | `recherche suggestions champs` |
| Menu, barre du haut, pied de page | `src/layouts/App.astro`, `BarreApp`, `NavigationApp` | `tactile clavier-telephone` |
| Changer d'interface, nouvelle interface, verre | `BoutonInterface`, `lib/app/interface.ts`, `src/styles/interface-nouvelle.css` | `interface contraste-force`, puis `npm run test:captures` |
| Messages, confirmations | `lib/app/dom.ts`, `lib/app/confirmation.ts`, `Confirmation` | `messages perte-de-travail` |
| Chargement, erreur, 404 | `Squelette`, `EtatErreur`, `src/pages/404.astro` | `app.spec -g "états de démonstration"` |
| Animations | `lib/app/mouvement.ts` | `animations` |
| Moteur, seuils, clients | `lib/simulateur.ts`, `src/data/simulateur.json`, `docs/politique-credit.md` | `npm test` |
| Demandes, fiches, libellés | `src/data/app.json`, `lib/app/donnees.ts` | `npm test` |
| Données gardées dans le navigateur | `lib/app/stockage.ts` | `npm test` |
| Couleurs, tailles, design system | La table de `.claude/rules/design-system.md` | `npm run ds:test` |

**Ne pas lire, sauf si la demande en parle :**

- Le site : ni son repo, ni son dossier, ni sa version en ligne. L'app a ses propres copies du moteur et des données.
- `composants.md` en entier. Une seule fiche : Grep sur `^### Ligne de file` avec 9 lignes de contexte après.
- `design-system/`, `maquettes/`, `tests/captures/` et `docs/protocole-test-usage.md`.
- `package-lock.json` et `design-system/inventaire/inventaire.json` : bloqués dans `.claude/settings.json`.

Les règles propres à une partie sont dans `.claude/rules/` et se chargent à l'ouverture d'un de ses fichiers.

## Stack

- Astro (pages statiques) et TypeScript, sans framework côté client
- CSS natif avec les variables de `tokens.css`, sans Tailwind
- Données fictives en JSON, décisions gardées dans le navigateur. Pas de CMS, pas de serveur
- Vitest pour le moteur et la logique ; Playwright et axe pour les parcours, en 1440 et 390 px
- Polices auto-hébergées via @fontsource (Urbanist, Geist)
- npm, Node 22.18 ou plus récent, Vercel

Si un de ces choix pose problème, le signaler avant d'écrire du code.

## Sources de vérité

- Tokens : `design-system/coeur/` et `design-system/themes/`. `src/styles/tokens.css` et `tokens.json` sont **générés** par `npm run ds:tokens`, ne jamais les modifier à la main. Aucune valeur en dur dans un composant.
- Règles, seuils, clients et cas attendus : `src/data/simulateur.json`. Demandes et motifs exigés : `src/data/app.json`.
- Politique : `docs/politique-credit.md`. Composants : `composants.md`.

## Moteur de décision

- Fonction pure, séparée de l'interface. Aucun écran ne décide ni n'écrit un résultat en dur.
- Comparer en entiers : `total × 100 > limite × 110`.
- Les règles s'appliquent dans l'ordre, la première qui correspond décide.
- Libellés de résultat, sans variante : Acceptée, Refusée, Envoyée à l'analyste.
- Au-delà de la limite, aucun pourcentage : « Dépasse la limite de X € ».
- Règle 4 : motif écrit exigé pour accepter et pour refuser, sans recommandation.

## Contenu

- Textes en français. Jamais de tiret cadratin, y compris dans le code et les commits.
- Aucun chiffre de marché, témoignage ou client inventé. Aucun nom d'entreprise réelle dans les données.
- « Données fictives » visible sur chaque écran. Pied de page : « Seuil est une entreprise fictive, conçue comme démonstration. »
- Le repo est public : rien de personnel ni de commercial dans le code, la documentation et les commits.

## Commandes

Voir `README.md`. Avant de proposer une modification : `npm test`, `npm run ds:test`, `npm run ds:ecarts`, `npm run test:e2e`, `npm run build`. GitHub les relance à chaque PR.
