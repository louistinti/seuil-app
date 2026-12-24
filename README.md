# Seuil, outil de décision de crédit

**Démo en ligne : [app-seuil.louistdesign.me](https://app-seuil.louistdesign.me)**

Outil de démonstration pour décider d'une commande en fonction du risque client : file des exceptions, fiche client, éditeur de règles et journal d'audit. Seuil est une entreprise fictive, conçue comme démonstration. Toutes les données sont fictives.

Le site qui présente le produit est un projet à part : [seuil.louistdesign.me](https://seuil.louistdesign.me).

## Ce que fait l'outil

| Écran | Adresse | Rôle |
|---|---|---|
| File des exceptions | `/exceptions` | Décider des demandes que les règles n'ont pas tranchées |
| Clients | `/clients` | Retrouver un client, son encours et l'état de sa demande |
| Fiche client | `/clients/valdorre` | Voir pourquoi une commande passe, confirmer ou renvoyer dans la file |
| Règles | `/regles` | Modifier la règle 2 et tester le brouillon sur les cinq clients |
| Journal | `/journal` | Retrouver chaque décision, sa règle et son motif |

## Limites

- Pas de compte ni de serveur : les décisions sont gardées dans le navigateur. « Réinitialiser la démo » les efface, après confirmation.
- Seule la règle 2 se modifie, et un brouillon ne change aucune décision.
- Cinq clients, une demande chacun.

## Arborescence

```
src/
  pages/             les écrans
  components/        composants partagés, et app/ pour ceux des écrans
  data/              app.json (demandes), simulateur.json (clients, règles, cas de test)
  lib/simulateur.ts  moteur de décision, fonction pure
  lib/app/           file, fiche, journal, règles, stockage
  styles/            tokens.css et tokens.json (générés), base.css, app.css
design-system/       sources des tokens, génération, contrôles, architecture
docs/                politique de crédit, protocole de test d'usage
maquettes/           maquettes des écrans
tests/               parcours (e2e/) et captures de référence (captures/)
```

## Commandes

```bash
npm install
npm run dev            # http://localhost:4321
npm test               # moteur de décision et logique des écrans
npm run test:e2e       # parcours, clavier, accessibilité, en 1440 et 390 px
npm run test:captures  # rendu au pixel près (références Windows, Chromium de Playwright)
npm run build

npm run ds:tokens      # génère tokens.css et tokens.json (Seuil) et design-system/genere/ (autres thèmes)
npm run ds:test        # tests des outils du design system
npm run ds:contrastes  # contrastes WCAG AA de chaque thème, et écart entre les états vu avec un daltonisme
npm run -s ds:verifier # valeurs en dur et tokens inconnus dans src/, en JSON
npm run ds:ecarts      # échoue seulement sur un nouvel écart ; les écarts admis ont leur raison dans exceptions.json
npm run ds:inventaire  # inventaire des valeurs en dur de src/
```

## Voir l'outil dans un autre thème

`THEME_DS=neutre npm run dev` affiche les mêmes écrans avec le thème neutre. Sous PowerShell : `$env:THEME_DS='neutre'; npm run dev`. Le site en ligne garde le thème Seuil.

## Tests automatiques

`.github/workflows/tests.yml` lance les contrôles ci-dessus à chaque PR et à chaque envoi sur `main`, sauf les captures de référence, propres à Windows.

## Mise en ligne

Importer le repo dans Vercel suffit : aucune variable n'est obligatoire. `SITE_URL` fixe l'adresse canonique si un domaine est ajouté. Toutes les pages sont en `noindex`.

## Droits

© 2026 Louis Tintillier. Tous droits réservés. Ce dépôt est public pour être consulté. Aucune réutilisation n'est permise sans autorisation écrite : voir [LICENSE](LICENSE).
