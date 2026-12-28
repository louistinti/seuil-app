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

## Les deux interfaces

- `<html data-interface="nouvelle">` : la nouvelle interface, choisie avec le bouton de la barre du haut. Sans cet attribut, l'actuelle.
- Un seul HTML et un seul script pour les deux, seul le CSS diffère : `src/styles/interface-nouvelle.css` pour ce qui est commun, le `<style>` de l'écran sous `:global(:root[data-interface='nouvelle'])` pour le reste.
- Un élément propre à une interface porte `propre-actuelle` ou `propre-nouvelle`.
- Une modification d'un écran se vérifie dans les deux : `nouvelleInterface(page)` dans les tests.

## Tokens et fiches de composants

- Trouver un token : Grep sur son rôle dans `src/styles/tokens.css` (`--color-text`, `--space-`), sans lire les sources du design system.
- Contrôler le fichier modifié : `npm run -s ds:verifier -- src/components/Bouton.astro`.
- Un composant dont l'aspect ou le comportement change : mettre à jour sa fiche dans `composants.md`. « Carte de décision » y a deux fiches ; celle des écrans est sous « Écrans du produit ».
