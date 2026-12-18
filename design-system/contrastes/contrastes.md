# Contrastes des paires déclarées

Fichier généré par `npm run ds:contrastes -- --md` à partir de [paires.json](paires.json) et de `src/styles/tokens.css`. Seuils WCAG 2.1 AA : 4,5:1 pour tout texte (sans profiter de la tolérance du grand texte), 3:1 pour les éléments graphiques. Ratios tronqués, jamais arrondis vers le haut. Les couches transparentes sont composées avant la mesure. Les bordures `--color-border-default` et `--color-border-glass` sont décoratives et ne sont pas mesurées : contrôles et cartes restent identifiables par leur texte.

82 mesures, 0 échec.

## Thème clair

| Résultat | Type | Avant-plan | Fond | Ratio | Seuil | Usage |
|---|---|---|---|---|---|---|
| Exempté | exempté | `--color-disabled-text` #7A8285 | désactivé #D9DCDD | 2,84 | sans | Bouton désactivé |
| Conforme | graphique | `--color-gauge-fill` #00819F | piste de jauge #D9DCDD | 3,28 | 3 | Jauge (fiche : deux thèmes ; sans usage en clair sur le site) |
| Conforme | texte | `--color-state-pending-text` #8A5A00 | attente sur surface #FAEFD6 | 5,18 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-state-pending-text` #8A5A00 | attente sur page #FAEFD6 | 5,18 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | graphique | `--color-border-strong` #7A8285 | page #F3F4F4 | 3,55 | 3 | Bordure de champ, bouton secondaire |
| Conforme | texte | `--color-state-refused-text` #B3261E | refusée sur surface #FBE7E4 | 5,49 | 4,5 | Badge Refusée, message d'erreur de champ |
| Conforme | texte | `--color-state-refused-text` #B3261E | refusée sur page #FBE7E4 | 5,49 | 4,5 | Badge Refusée, message d'erreur de champ |
| Conforme | texte | `--color-text-secondary` #565D60 | subtil #E8EAEA | 5,55 | 4,5 | Prévu : texte secondaire sur une ligne survolée |
| Conforme | texte | `--color-state-accepted-text` #0B6B4A | acceptée sur surface #DFF3EA | 5,64 | 4,5 | Badge Acceptée, confirmation du formulaire |
| Conforme | texte | `--color-state-accepted-text` #0B6B4A | acceptée sur page #DFF3EA | 5,64 | 4,5 | Badge Acceptée, confirmation du formulaire |
| Conforme | texte | `--color-text-on-accent` #03212A | accent survolé #00A3CC | 5,66 | 4,5 | Bouton principal |
| Conforme | graphique | `--color-border-strong` #7A8285 | surface #FFFFFF | 3,91 | 3 | Bordure de champ, bouton secondaire |
| Conforme | texte | `--color-accent-text` #00667F | page #F3F4F4 | 5,94 | 4,5 | Surtitres, liens fléchés, coches |
| Conforme | texte | `--color-text-secondary` #565D60 | page #F3F4F4 | 6,08 | 4,5 | Chapeaux, textes de carte, mentions |
| Conforme | texte | `--color-state-refused-text` #B3261E | surface #FFFFFF | 6,53 | 4,5 | Badge Refusée, message d'erreur de champ |
| Conforme | texte | `--color-accent-text` #00667F | surface #FFFFFF | 6,54 | 4,5 | Surtitres, liens fléchés, coches |
| Conforme | texte | `--color-text-secondary` #565D60 | surface #FFFFFF | 6,70 | 4,5 | Chapeaux, textes de carte, mentions |
| Conforme | texte | `--color-text-on-accent` #03212A | accent #00B8E6 | 7,17 | 4,5 | Bouton principal |
| Conforme | graphique | `--color-text-primary` #121516 | verre clair sur produit #A0A1A2 | 7,11 | 3 | Icône du bouton « revenir en haut » au-dessus d'un panneau sombre |
| Conforme | texte | `--color-text-primary` #121516 | subtil #E8EAEA | 15,19 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-text-primary` #121516 | page #F3F4F4 | 16,65 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-bg-page` #F3F4F4 | texte inversé #121516 | 16,65 | 4,5 | Lien d'évitement |
| Conforme | texte | `--neutral-50` #F3F4F4 | navigation courante #121516 | 16,65 | 4,5 | Page courante dans la navigation |
| Conforme | texte | `--color-text-primary` #121516 | verre sur page #FAFBFB | 17,65 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-text-primary` #121516 | surface #FFFFFF | 18,34 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | graphique | `--color-focus-ring` #121516 | page #F3F4F4 | 16,65 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #121516 | surface #FFFFFF | 18,34 | 3 | Contour de focus |

## Thème produit

| Résultat | Type | Avant-plan | Fond | Ratio | Seuil | Usage |
|---|---|---|---|---|---|---|
| Exempté | exempté | `--color-disabled-text` #7A8285 | désactivé #2F3537 | 3,18 | sans | Bouton désactivé |
| Conforme | graphique | `--color-border-strong` #7A8285 | subtil #2F3537 | 3,18 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur verre #433535 | 5,07 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-text-secondary` #A0A7AA | subtil #2F3537 | 5,10 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur simulateur #433534 | 5,13 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur surface #3C2F2F | 5,62 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-danger-text` #FF8A80 | échec sur surface #3C2F2F | 5,62 | 4,5 | Titre d'un message d'échec |
| Conforme | graphique | `--color-border-strong` #7A8285 | verre sur page #252829 | 3,80 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | graphique | `--color-border-strong` #7A8285 | simulateur #242728 | 3,84 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-text-secondary` #A0A7AA | verre sur page #252829 | 6,10 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-text-secondary` #A0A7AA | simulateur #242728 | 6,17 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur page #332525 | 6,39 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-danger-text` #FF8A80 | verre sur page #252829 | 6,52 | 4,5 | Erreur de saisie, données non chargées, condition non remplie |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur verre #2D423A | 6,54 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | simulateur #242728 | 6,60 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur verre #423E2E | 6,60 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur simulateur #2C413A | 6,62 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur simulateur #413D2E | 6,68 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-text-secondary` #A0A7AA | surface #1C2022 | 6,72 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | graphique | `--color-border-strong` #7A8285 | page #121516 | 4,68 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur surface #253B35 | 7,24 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-success-text` #5FE0A8 | réussite sur surface #253B35 | 7,24 | 4,5 | Titre d'un message de réussite |
| Conforme | texte | `--color-state-warning-text` #F5C451 | attention sur surface #3A3729 | 7,33 | 4,5 | Titre d'un message d'attention |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur surface #3A3729 | 7,33 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-text-secondary` #A0A7AA | page #121516 | 7,51 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-state-danger-text` #FF8A80 | page #121516 | 8,03 | 4,5 | Erreur de saisie, données non chargées, condition non remplie |
| Conforme | graphique | `--color-state-danger-text` #FF8A80 | subtil #2F3537 | 5,45 | 3 | Bordure d'un champ en erreur |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur page #1D312A | 8,29 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur page #322E1E | 8,39 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-accent-text` #45D3F5 | verre sur page #252829 | 8,43 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | texte | `--color-accent-text` #45D3F5 | simulateur #242728 | 8,53 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | texte | `--color-state-warning-text` #F5C451 | verre sur page #252829 | 9,14 | 4,5 | Décision qui change avec le brouillon |
| Conforme | texte | `--color-accent-text` #45D3F5 | surface #1C2022 | 9,29 | 4,5 | Prévu : lien sur une surface du produit |
| Conforme | texte | `--color-text-on-accent` #03212A | accent #45D3F5 | 9,47 | 4,5 | Bouton principal |
| Conforme | texte | `--color-accent-text` #45D3F5 | page #121516 | 10,38 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | graphique | `--color-gauge-fill` #45D3F5 | piste de jauge #2F3537 | 7,05 | 3 | Jauge du simulateur |
| Conforme | texte | `--color-text-primary` #F3F4F4 | verre sur simulateur #363839 | 10,69 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-text-primary` #F3F4F4 | attention sur surface #3A3729 | 10,83 | 4,5 | Précision d'un message de réussite, d'échec ou d'attention |
| Conforme | texte | `--color-text-primary` #F3F4F4 | réussite sur surface #253B35 | 10,86 | 4,5 | Précision d'un message de réussite, d'échec ou d'attention |
| Conforme | texte | `--color-text-primary` #F3F4F4 | subtil #2F3537 | 11,30 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-text-on-accent` #03212A | accent survolé #8DE2F7 | 11,43 | 4,5 | Bouton principal |
| Conforme | texte | `--color-text-primary` #F3F4F4 | échec sur surface #3C2F2F | 11,64 | 4,5 | Précision d'un message de réussite, d'échec ou d'attention |
| Conforme | graphique | `--color-bg-page` #121516 | pastille d'échec #FF8A80 | 8,03 | 3 | Icône d'un message sur sa pastille |
| Conforme | texte | `--color-text-primary` #F3F4F4 | verre sur page #252829 | 13,51 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | graphique | `--color-state-success-text` #5FE0A8 | verre sur page #252829 | 9,01 | 3 | Coche d'une condition remplie |
| Conforme | texte | `--color-text-primary` #F3F4F4 | simulateur #242728 | 13,67 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-text-primary` #F3F4F4 | surface #1C2022 | 14,89 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-text-primary` #F3F4F4 | page #121516 | 16,65 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-bg-page` #121516 | texte inversé #F3F4F4 | 16,65 | 4,5 | Chip sélectionné, étape en cours, badge de priorité |
| Conforme | graphique | `--color-bg-page` #121516 | pastille de réussite #5FE0A8 | 11,10 | 3 | Icône d'un message sur sa pastille |
| Conforme | graphique | `--color-bg-page` #121516 | pastille d'attention #F5C451 | 11,26 | 3 | Icône d'un message sur sa pastille |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | verre sur page #252829 | 14,89 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | simulateur #242728 | 15,07 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | surface #1C2022 | 16,41 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | page #121516 | 18,34 | 3 | Contour de focus |
