---
paths:
  - "src/pages/**"
  - "src/layouts/**"
  - "src/components/**"
  - "src/styles/app.css"
  - "src/styles/base.css"
---

# Écrans et composants

## Accessibilité

- WCAG AA, focus visible partout (2 px `--color-focus-ring`, décalé de 2 px).
- Cibles de 44 px minimum sur mobile, 8 px entre deux cibles.
- Un état est porté par une icône et un libellé, jamais par la couleur seule.
- Montants et pourcentages en Geist, chiffres tabulaires, une décimale.
- Sur mobile, les tableaux deviennent des cartes, sans défilement horizontal.

## Fonctionnement d'un écran

- La page est rendue au build dans son état initial, puis son script la met à jour avec `suivre()` (`src/lib/app/stockage.ts`). Un changement d'affichage se fait donc souvent aux deux endroits.
- Le style propre à un composant est dans son `<style>`. Ce que plusieurs écrans partagent est dans `src/styles/app.css`.
- Un texte écrit par un script passe par `typo()` pour les espaces insécables.
- Un bouton déjà traité par le script commun de `App.astro` appelle `e.preventDefault()` : sinon, le clic retenu pendant le chargement est rejoué.
- `?etat=chargement` et `?etat=erreur` montrent les deux états de démonstration.

## Tokens et fiches de composants

- Trouver un token : Grep sur son rôle dans `src/styles/tokens.css` (`--color-text`, `--space-`), sans lire les sources du design system.
- Contrôler le fichier modifié : `npm run -s ds:verifier -- src/components/Bouton.astro`.
- Un composant dont l'aspect ou le comportement change : mettre à jour sa fiche dans `composants.md`. « Carte de décision » y a deux fiches ; celle des écrans est sous « Écrans du produit ».
