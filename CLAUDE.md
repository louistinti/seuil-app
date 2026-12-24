# Seuil, outil de décision de crédit

Outil B2B fictif, réalisé pour un portfolio de Product Designer. Le site marketing est un autre projet (`louistinti/seuil`) : ne rien y modifier depuis ici.

## Stack

- Astro (pages statiques) et TypeScript, sans framework côté client
- CSS natif avec les variables de `tokens.css`, sans Tailwind
- Données fictives en JSON, décisions gardées dans le navigateur. Pas de CMS, pas de serveur
- Vitest pour le moteur et la logique ; Playwright et axe pour les parcours, en 1440 et 390 px
- Polices auto-hébergées via @fontsource (Urbanist, Geist)
- npm, Node 22.18 ou plus récent, Vercel

Si un de ces choix pose problème, le signaler avant d'écrire du code.

## Sources de vérité

- Tokens : `design-system/coeur/` et `design-system/themes/`. `src/styles/tokens.css`, `tokens.json` et `design-system/genere/` sont **générés** par `npm run ds:tokens`, ne jamais les modifier à la main. Aucune valeur en dur dans un composant.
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

## Accessibilité

- WCAG AA, focus visible partout (2 px `--color-focus-ring`, décalé de 2 px).
- Cibles de 44 px minimum sur mobile, 8 px entre deux cibles.
- Un état est porté par une icône et un libellé, jamais par la couleur seule.
- Montants et pourcentages en Geist, chiffres tabulaires, une décimale.
- Sur mobile, les tableaux deviennent des cartes, sans défilement horizontal.

## Commandes

Voir `README.md`. Avant de proposer une modification : `npm test`, `npm run ds:test`, `npm run ds:ecarts`, `npm run test:e2e`, `npm run build`. GitHub les relance à chaque PR.
