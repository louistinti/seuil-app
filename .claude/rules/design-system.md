---
paths:
  - "design-system/**"
  - "src/styles/tokens.css"
  - "src/styles/tokens.json"
---

# Design system

## Lire seulement la bonne partie

Les chemins partent de `design-system/`.

| La demande porte sur | Lire |
|---|---|
| Couleur d'un thème | `themes/seuil/` : `primitives`, puis le rôle dans `clair` ou `sombre` (l'app est en sombre) |
| Taille, texte, espacement, grille | `coeur/tokens/` |
| Couleur d'une décision | `metier/tokens/` |
| Forme de `tokens.css` et `tokens.json` | `outils/build.ts` : `genererTokens`, `lireTheme` |
| Contrôle des valeurs en dur, suggestions | `outils/verifier.ts` : `verifier`, `conseiller` |
| Écart admis | `outils/exceptions.json` (toujours avec sa raison), `outils/ecarts.ts` |
| Contraste | `contrastes/paires.json`, puis `contrastes/contrastes.ts` : `mesurer` |
| Inventaire du code | `inventaire/inventaire.ts` : `inventorier`, `enTableau` |
| Nom ou statut d'un token | Grep sur son nom dans `architecture/correspondance.md` |
| Raisonnement, suite prévue | `architecture/` : Grep sur `^## `, puis la section |

- Les scripts font jusqu'à 420 lignes. Grep sur `function ` pour situer la fonction, puis lire ses lignes seulement.
- `inventaire.ts` est importé par tous les autres scripts pour `lireTokens`, `resoudre`, `enPx` et `inventorier`. S'en servir ne demande pas de le lire.
- Ne pas rouvrir un fichier déjà lu et inchangé.

## Changer un token, dans l'ordre

1. Modifier la source dans `themes/`, `coeur/` ou `metier/`.
2. `npm run ds:tokens` pour régénérer `tokens.css` et `tokens.json`.
3. `npm run ds:contrastes` pour une couleur.
4. `npm run ds:test` et `npm run ds:ecarts`.

Générés aussi, à ne pas modifier à la main : `correspondance.md` (`npm run ds:correspondance`), `contrastes.md` (`npm run ds:contrastes -- --md`), `inventaire.md` et `inventaire.json` (`npm run ds:inventaire`). `outils/reference/` est l'état d'avant la génération : ne pas y toucher.
