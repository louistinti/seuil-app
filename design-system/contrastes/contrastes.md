# Contrastes des paires déclarées

Fichier généré par `npm run ds:contrastes -- --md` à partir de [paires.json](paires.json) et du `tokens.css` de chaque thème. Seuils WCAG 2.1 AA : 4,5:1 pour tout texte (sans profiter de la tolérance du grand texte), 3:1 pour les éléments graphiques. Ratios tronqués, jamais arrondis vers le haut. Les couches transparentes sont composées avant la mesure. Les bordures `--color-border-default` et `--color-border-glass` sont décoratives et ne sont pas mesurées : contrôles et cartes restent identifiables par leur texte.

168 mesures, 0 échec.

## Couleurs d'état et daltonisme

Écart entre les couleurs de texte de deux états, de 0 (identiques) à 100, simulé pour un daltonisme complet. À titre d'information : l'état est toujours porté par une icône et un libellé. Une simulation ne remplace pas un essai avec des personnes concernées.

| Thème | États | Vision courante | protanopie | deutéranopie | tritanopie |
|---|---|---|---|---|---|
| Seuil, clair | success et danger | 25,84 | 9,28 | 9,01 | 29,44 |
| Seuil, clair | success et warning | 15,04 | 6,19 | 9,63 | 18,46 |
| Seuil, clair | danger et warning | 12,67 | 7,73 | 0,72 | 11,13 |
| Seuil, produit | success et danger | 27,01 | 16,62 | 6,32 | 31,23 |
| Seuil, produit | success et warning | 17,61 | 9,66 | 11,37 | 22,57 |
| Seuil, produit | danger et warning | 16,41 | 15,81 | 10,76 | 12,83 |
| Neutre, clair | success et danger | 24,87 | 22,68 | 20,89 | 24,43 |
| Neutre, clair | success et warning | 24,39 | 21,41 | 25,29 | 16,93 |
| Neutre, clair | danger et warning | 16,73 | 18,24 | 13,27 | 15,36 |
| Neutre, produit | success et danger | 21,83 | 17,84 | 19,24 | 23,61 |
| Neutre, produit | success et warning | 25,46 | 24,32 | 26,22 | 18,64 |
| Neutre, produit | danger et warning | 14,17 | 13,32 | 9,09 | 11,01 |

## Seuil, thème clair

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
| Conforme | graphique | `--color-gauge-danger` #B3261E | piste de jauge #D9DCDD | 4,74 | 3 | Jauge au-delà de la limite (sans usage en clair aujourd'hui) |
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

## Seuil, thème produit

| Résultat | Type | Avant-plan | Fond | Ratio | Seuil | Usage |
|---|---|---|---|---|---|---|
| Exempté | exempté | `--color-disabled-text` #7A8285 | désactivé #2F3537 | 3,18 | sans | Bouton désactivé |
| Conforme | graphique | `--color-border-strong` #7A8285 | subtil #2F3537 | 3,18 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur verre #433535 | 5,07 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur simulateur #433534 | 5,13 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur surface #3C2F2F | 5,62 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-danger-text` #FF8A80 | échec sur surface #3C2F2F | 5,62 | 4,5 | Titre d'un message d'échec |
| Conforme | graphique | `--color-border-strong` #7A8285 | verre sur page #252829 | 3,80 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | graphique | `--color-border-strong` #7A8285 | simulateur #242728 | 3,84 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | refusée sur page #332525 | 6,39 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-danger-text` #FF8A80 | verre sur page #252829 | 6,52 | 4,5 | Erreur de saisie, données non chargées, condition non remplie |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur verre #2D423A | 6,54 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-refused-text` #FF8A80 | simulateur #242728 | 6,60 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur verre #423E2E | 6,60 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur simulateur #2C413A | 6,62 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur simulateur #413D2E | 6,68 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | graphique | `--color-border-strong` #7A8285 | page #121516 | 4,68 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-text-secondary` #BFC4C6 | subtil #2F3537 | 7,07 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur surface #253B35 | 7,24 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-success-text` #5FE0A8 | réussite sur surface #253B35 | 7,24 | 4,5 | Titre d'un message de réussite |
| Conforme | texte | `--color-state-warning-text` #F5C451 | attention sur surface #3A3729 | 7,33 | 4,5 | Titre d'un message d'attention |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur surface #3A3729 | 7,33 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-danger-text` #FF8A80 | page #121516 | 8,03 | 4,5 | Erreur de saisie, données non chargées, condition non remplie |
| Conforme | graphique | `--color-state-danger-text` #FF8A80 | subtil #2F3537 | 5,45 | 3 | Bordure d'un champ en erreur |
| Conforme | graphique | `--color-gauge-danger` #FF8A80 | piste de jauge #2F3537 | 5,45 | 3 | Jauge de la fiche client, encours au-delà de la limite |
| Conforme | texte | `--color-state-accepted-text` #5FE0A8 | acceptée sur page #1D312A | 8,29 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-pending-text` #F5C451 | attente sur page #322E1E | 8,39 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-accent-text` #45D3F5 | verre sur page #252829 | 8,43 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | texte | `--color-text-secondary` #BFC4C6 | verre sur page #252829 | 8,45 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-accent-text` #45D3F5 | simulateur #242728 | 8,53 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | texte | `--color-text-secondary` #BFC4C6 | simulateur #242728 | 8,55 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-state-warning-text` #F5C451 | verre sur page #252829 | 9,14 | 4,5 | Décision qui change avec le brouillon |
| Conforme | texte | `--color-accent-text` #45D3F5 | surface #1C2022 | 9,29 | 4,5 | Prévu : lien sur une surface du produit |
| Conforme | texte | `--color-text-secondary` #BFC4C6 | surface #1C2022 | 9,32 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-text-on-accent` #03212A | accent #45D3F5 | 9,47 | 4,5 | Bouton principal |
| Conforme | texte | `--color-accent-text` #45D3F5 | page #121516 | 10,38 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | texte | `--color-text-secondary` #BFC4C6 | page #121516 | 10,42 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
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

## Neutre, thème clair

| Résultat | Type | Avant-plan | Fond | Ratio | Seuil | Usage |
|---|---|---|---|---|---|---|
| Exempté | exempté | `--color-disabled-text` #767676 | désactivé #D9D9D9 | 3,21 | sans | Bouton désactivé |
| Conforme | texte | `--color-state-pending-text` #856300 | attente sur surface #FBF0C9 | 4,86 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-state-pending-text` #856300 | attente sur page #FBF0C9 | 4,86 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | graphique | `--color-border-strong` #767676 | page #F5F5F5 | 4,16 | 3 | Bordure de champ, bouton secondaire |
| Conforme | texte | `--color-state-accepted-text` #0B5394 | acceptée sur surface #DCEBFA | 6,45 | 4,5 | Badge Acceptée, confirmation du formulaire |
| Conforme | texte | `--color-state-accepted-text` #0B5394 | acceptée sur page #DCEBFA | 6,45 | 4,5 | Badge Acceptée, confirmation du formulaire |
| Conforme | texte | `--color-text-secondary` #525252 | subtil #EBEBEB | 6,55 | 4,5 | Prévu : texte secondaire sur une ligne survolée |
| Conforme | graphique | `--color-border-strong` #767676 | surface #FFFFFF | 4,54 | 3 | Bordure de champ, bouton secondaire |
| Conforme | texte | `--color-text-secondary` #525252 | page #F5F5F5 | 7,16 | 4,5 | Chapeaux, textes de carte, mentions |
| Conforme | texte | `--color-text-secondary` #525252 | surface #FFFFFF | 7,81 | 4,5 | Chapeaux, textes de carte, mentions |
| Conforme | texte | `--color-state-refused-text` #7A1F00 | refusée sur surface #FCE6DA | 8,63 | 4,5 | Badge Refusée, message d'erreur de champ |
| Conforme | texte | `--color-state-refused-text` #7A1F00 | refusée sur page #FCE6DA | 8,63 | 4,5 | Badge Refusée, message d'erreur de champ |
| Conforme | texte | `--color-state-refused-text` #7A1F00 | surface #FFFFFF | 10,37 | 4,5 | Badge Refusée, message d'erreur de champ |
| Conforme | graphique | `--color-text-primary` #141414 | verre clair sur produit #A1A1A1 | 7,13 | 3 | Icône du bouton « revenir en haut » au-dessus d'un panneau sombre |
| Conforme | graphique | `--color-gauge-danger` #7A1F00 | piste de jauge #D9D9D9 | 7,35 | 3 | Jauge au-delà de la limite (sans usage en clair aujourd'hui) |
| Conforme | texte | `--color-text-on-accent` #FFFFFF | accent survolé #303030 | 13,19 | 4,5 | Bouton principal |
| Conforme | graphique | `--color-gauge-fill` #303030 | piste de jauge #D9D9D9 | 9,35 | 3 | Jauge (fiche : deux thèmes ; sans usage en clair sur le site) |
| Conforme | texte | `--color-text-primary` #141414 | subtil #EBEBEB | 15,45 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-text-primary` #141414 | page #F5F5F5 | 16,89 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-accent-text` #141414 | page #F5F5F5 | 16,89 | 4,5 | Surtitres, liens fléchés, coches |
| Conforme | texte | `--color-bg-page` #F5F5F5 | texte inversé #141414 | 16,89 | 4,5 | Lien d'évitement |
| Conforme | texte | `--neutral-50` #F5F5F5 | navigation courante #141414 | 16,89 | 4,5 | Page courante dans la navigation |
| Conforme | texte | `--color-text-primary` #141414 | verre sur page #FBFBFB | 17,80 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-text-primary` #141414 | surface #FFFFFF | 18,42 | 4,5 | Texte courant, cartes, survol, champs |
| Conforme | texte | `--color-accent-text` #141414 | surface #FFFFFF | 18,42 | 4,5 | Surtitres, liens fléchés, coches |
| Conforme | texte | `--color-text-on-accent` #FFFFFF | accent #141414 | 18,42 | 4,5 | Bouton principal |
| Conforme | graphique | `--color-focus-ring` #141414 | page #F5F5F5 | 16,89 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #141414 | surface #FFFFFF | 18,42 | 3 | Contour de focus |

## Neutre, thème produit

| Résultat | Type | Avant-plan | Fond | Ratio | Seuil | Usage |
|---|---|---|---|---|---|---|
| Exempté | exempté | `--color-disabled-text` #767676 | désactivé #303030 | 2,90 | sans | Bouton désactivé |
| Conforme | texte | `--color-state-refused-text` #FFA27A | refusée sur verre #453832 | 5,73 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-refused-text` #FFA27A | refusée sur simulateur #443732 | 5,79 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-accepted-text` #8EC5FF | acceptée sur verre #353D45 | 6,07 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-accepted-text` #8EC5FF | acceptée sur simulateur #353C44 | 6,14 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-refused-text` #FFA27A | refusée sur surface #3E312C | 6,33 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-danger-text` #FFA27A | échec sur surface #3E312C | 6,33 | 4,5 | Titre d'un message d'échec |
| Conforme | texte | `--color-state-accepted-text` #8EC5FF | acceptée sur surface #2F363E | 6,72 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-state-success-text` #8EC5FF | réussite sur surface #2F363E | 6,72 | 4,5 | Titre d'un message de réussite |
| Conforme | texte | `--color-state-pending-text` #F2D24B | attente sur verre #433F2C | 7,11 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-text-secondary` #BFBFBF | subtil #303030 | 7,17 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-state-pending-text` #F2D24B | attente sur simulateur #433E2B | 7,18 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-state-refused-text` #FFA27A | refusée sur page #352822 | 7,24 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | texte | `--color-state-danger-text` #FFA27A | verre sur page #272727 | 7,63 | 4,5 | Erreur de saisie, données non chargées, condition non remplie |
| Conforme | texte | `--color-state-accepted-text` #8EC5FF | acceptée sur page #252D35 | 7,70 | 4,5 | Badge Acceptée |
| Conforme | texte | `--color-state-refused-text` #FFA27A | simulateur #262626 | 7,71 | 4,5 | Badge Refusée, phrase non comprise |
| Conforme | graphique | `--color-border-strong` #A3A3A3 | subtil #303030 | 5,23 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-state-warning-text` #F2D24B | attention sur surface #3D3825 | 7,87 | 4,5 | Titre d'un message d'attention |
| Conforme | texte | `--color-state-pending-text` #F2D24B | attente sur surface #3D3825 | 7,87 | 4,5 | Prévu : badge sur une surface du produit |
| Conforme | texte | `--color-text-secondary` #BFBFBF | verre sur page #272727 | 8,14 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-text-secondary` #BFBFBF | simulateur #262626 | 8,22 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | graphique | `--color-border-strong` #A3A3A3 | verre sur page #272727 | 5,93 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-text-secondary` #BFBFBF | surface #1F1F1F | 8,96 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | graphique | `--color-border-strong` #A3A3A3 | simulateur #262626 | 5,99 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-state-pending-text` #F2D24B | attente sur page #332F1C | 9,04 | 4,5 | Badge Envoyée à l'analyste |
| Conforme | texte | `--color-state-danger-text` #FFA27A | page #141414 | 9,38 | 4,5 | Erreur de saisie, données non chargées, condition non remplie |
| Conforme | texte | `--color-text-secondary` #BFBFBF | page #141414 | 10,01 | 4,5 | Libellés, texte indicatif des champs, étiquettes |
| Conforme | texte | `--color-text-on-accent` #141414 | accent survolé #BFBFBF | 10,01 | 4,5 | Bouton principal |
| Conforme | texte | `--color-state-warning-text` #F2D24B | verre sur page #272727 | 10,05 | 4,5 | Décision qui change avec le brouillon |
| Conforme | graphique | `--color-state-danger-text` #FFA27A | subtil #303030 | 6,72 | 3 | Bordure d'un champ en erreur |
| Conforme | graphique | `--color-gauge-danger` #FFA27A | piste de jauge #303030 | 6,72 | 3 | Jauge de la fiche client, encours au-delà de la limite |
| Conforme | texte | `--color-text-primary` #F5F5F5 | attention sur surface #3D3825 | 10,76 | 4,5 | Précision d'un message de réussite, d'échec ou d'attention |
| Conforme | texte | `--color-text-primary` #F5F5F5 | verre sur simulateur #373737 | 10,85 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | graphique | `--color-border-strong` #A3A3A3 | page #141414 | 7,30 | 3 | Bordure de champ et de bloc de règle, contre l'intérieur et contre le panneau |
| Conforme | texte | `--color-text-primary` #F5F5F5 | réussite sur surface #2F363E | 11,19 | 4,5 | Précision d'un message de réussite, d'échec ou d'attention |
| Conforme | texte | `--color-text-primary` #F5F5F5 | échec sur surface #3E312C | 11,40 | 4,5 | Précision d'un message de réussite, d'échec ou d'attention |
| Conforme | texte | `--color-text-primary` #F5F5F5 | subtil #303030 | 12,10 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | graphique | `--color-state-success-text` #8EC5FF | verre sur page #272727 | 8,25 | 3 | Coche d'une condition remplie |
| Conforme | texte | `--color-text-primary` #F5F5F5 | verre sur page #272727 | 13,73 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-text-primary` #F5F5F5 | simulateur #262626 | 13,88 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | graphique | `--color-bg-page` #141414 | pastille d'échec #FFA27A | 9,38 | 3 | Icône d'un message sur sa pastille |
| Conforme | texte | `--color-accent-text` #FFFFFF | verre sur page #272727 | 14,97 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | texte | `--color-text-primary` #F5F5F5 | surface #1F1F1F | 15,11 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-accent-text` #FFFFFF | simulateur #262626 | 15,13 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | graphique | `--color-bg-page` #141414 | pastille de réussite #8EC5FF | 10,15 | 3 | Icône d'un message sur sa pastille |
| Conforme | texte | `--color-accent-text` #FFFFFF | surface #1F1F1F | 16,48 | 4,5 | Prévu : lien sur une surface du produit |
| Conforme | texte | `--color-text-primary` #F5F5F5 | page #141414 | 16,89 | 4,5 | Panneaux, chips, champs, blocs de règle |
| Conforme | texte | `--color-text-on-accent` #141414 | accent #F5F5F5 | 16,89 | 4,5 | Bouton principal |
| Conforme | texte | `--color-bg-page` #141414 | texte inversé #F5F5F5 | 16,89 | 4,5 | Chip sélectionné, étape en cours, badge de priorité |
| Conforme | graphique | `--color-gauge-fill` #F5F5F5 | piste de jauge #303030 | 12,10 | 3 | Jauge du simulateur |
| Conforme | texte | `--color-accent-text` #FFFFFF | page #141414 | 18,42 | 4,5 | Numéro de règle, coches, lien d'action |
| Conforme | graphique | `--color-bg-page` #141414 | pastille d'attention #F2D24B | 12,36 | 3 | Icône d'un message sur sa pastille |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | verre sur page #272727 | 14,97 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | simulateur #262626 | 15,13 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | surface #1F1F1F | 16,48 | 3 | Contour de focus |
| Conforme | graphique | `--color-focus-ring` #FFFFFF | page #141414 | 18,42 | 3 | Contour de focus |
