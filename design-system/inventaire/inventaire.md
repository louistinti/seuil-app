# Inventaire des tokens dans le code de Seuil

Fichier généré par `npm run ds:inventaire`, à ne pas modifier à la main. Périmètre : `src/**/*.astro` et `src/**/*.css`, hors `tokens.css` qui est la source. Les fichiers `.ts` ne servent qu'au statut des tokens.

Ne sont pas des valeurs en dur : `0`, les pourcentages, `fr`, `auto`, `transparent`, `currentColor`. Limite connue : une longueur calculée en JavaScript (`${x}px`) n'est pas comptée.

## Chiffres clés

| Mesure | Nombre |
|---|---|
| Tokens déclarés dans `tokens.css` | 206 |
| Tokens, statut « utilisé » | 104 |
| Tokens, statut « jamais utilisé » | 68 |
| Tokens, statut « par alias » | 34 |
| Usages `var(--…)` | 792 |
| Variables distinctes utilisées | 113 |
| Variables utilisées sans être déclarées | 0 |
| Usages directs d'une primitive de couleur | 0 |
| Valeurs en dur dans les styles | 63 |
| Valeurs en dur dans le gabarit ou les scripts | 5 |
| Variables déclarées hors de `tokens.css` | 9 |
| Calculs locaux `calc()` | 29 |

## Valeurs en dur, par catégorie

| Catégorie | Nombre |
|---|---|
| rupture | 25 |
| dimension | 16 |
| espacement | 6 |
| typographie | 5 |
| attribut | 4 |
| mouvement | 4 |
| plan | 4 |
| opacité | 3 |
| couleur | 1 |

## Valeurs en dur des styles, regroupées

| Catégorie | Valeur | Nombre | Tokens de même valeur | Lieux |
|---|---|---|---|---|
| rupture | `767px` | 15 | aucun | components/Bouton.astro:86 (media), components/app/BarreApp.astro:213 (media), components/app/BarreApp.astro:221 (media), components/app/BoutonInterface.astro:91 (media), components/app/CarteChiffre.astro:117 (media), components/app/CarteRegle.astro:145 (media), components/app/LigneDemande.astro:171 (media), components/app/NavigationApp.astro:106 (media), layouts/App.astro:239 (media), layouts/App.astro:265 (media), pages/clients/[id].astro:579 (media), pages/exceptions.astro:430 (media), pages/regles.astro:440 (media), styles/app.css:332 (media), styles/interface-nouvelle.css:59 (media) |
| dimension | `1px` | 10 | aucun | components/app/BarreApp.astro:228 (width), components/app/BarreApp.astro:229 (height), pages/clients/[id].astro:601 (width), pages/clients/[id].astro:602 (height), pages/clients/index.astro:320 (width), pages/clients/index.astro:321 (height), pages/exceptions.astro:449 (width), pages/exceptions.astro:450 (height), styles/base.css:65 (width), styles/base.css:66 (height) |
| rupture | `1023px` | 5 | aucun | components/app/BarreApp.astro:200 (media), components/app/EntreeJournal.astro:122 (media), pages/clients/[id].astro:545 (media), pages/clients/index.astro:310 (media), styles/app.css:326 (media) |
| espacement | `2px` | 4 | aucun | components/app/CarteRegle.astro:125 (outline-offset), components/app/LigneDemande.astro:128 (outline-offset), pages/clients/index.astro:271 (outline-offset), styles/base.css:60 (outline-offset) |
| dimension | `100dvh` | 2 | aucun | layouts/App.astro:165 (min-height), styles/app.css:21 (min-height) |
| typographie | `18cqi` | 2 | aucun | components/app/CarteChiffre.astro:120 (font-size), styles/interface-nouvelle.css:15 (font-size) |
| dimension | `160px` | 1 | aucun | pages/regles.astro:403 (flex) |
| dimension | `200px` | 1 | aucun | components/app/BlocRegle.astro:53 (flex) |
| dimension | `36ch` | 1 | aucun | pages/exceptions.astro:352 (max-width) |
| dimension | `400px` | 1 | aucun | components/app/BarreApp.astro:77 (flex) |
| espacement | `-100px` | 1 | aucun | styles/base.css:78 (top) |
| espacement | `-1px` | 1 | aucun | styles/base.css:68 (margin) |
| mouvement | `0.15s` | 1 | aucun | components/Bouton.astro:42 (transition) |
| mouvement | `1.6s` | 1 | aucun | components/app/Squelette.astro:47 (animation) |
| mouvement | `ease` | 1 | aucun | components/Bouton.astro:42 (transition) |
| mouvement | `ease-in-out` | 1 | aucun | components/app/Squelette.astro:47 (animation) |
| opacité | `0.5` | 1 | aucun | components/app/Squelette.astro:67 (opacity) |
| opacité | `0.8` | 1 | aucun | pages/exceptions.astro:371 (opacity) |
| opacité | `10%` | 1 | aucun | styles/interface-nouvelle.css:23 (--lumiere) |
| plan | `-1` | 1 | aucun | styles/interface-nouvelle.css:27 (z-index) |
| plan | `2` | 1 | aucun | components/app/NavigationApp.astro:85 (z-index) |
| plan | `3` | 1 | aucun | styles/app.css:178 (z-index) |
| plan | `4` | 1 | aucun | components/app/BarreApp.astro:119 (z-index) |
| rupture | `1024px` | 1 | aucun | pages/regles.astro:433 (media) |
| rupture | `359px` | 1 | aucun | components/app/NavigationApp.astro:144 (media) |
| rupture | `500px` | 1 | aucun | components/app/NavigationApp.astro:155 (media) |
| rupture | `700px` | 1 | aucun | pages/exceptions.astro:388 (media) |
| rupture | `768px` | 1 | aucun | components/app/NavigationApp.astro:80 (media) |
| typographie | `14px` | 1 | aucun | components/app/NavigationApp.astro:138 (font-size) |
| typographie | `18px` | 1 | aucun | components/app/NavigationApp.astro:139 (line-height) |
| typographie | `2.6vw` | 1 | aucun | components/app/CarteChiffre.astro:65 (font-size) |

## Valeurs en dur du gabarit et des scripts

| Lieu | Catégorie | Valeur |
|---|---|---|
| components/Badge.astro:17 | attribut | `14` |
| components/Icone.astro:10 | attribut | `16` |
| components/app/CarteChiffre.astro:28 | attribut | `24` |
| components/app/NavigationApp.astro:21 | attribut | `18` |
| layouts/App.astro:45 | couleur | `#121516` |

## Tokens déclarés jamais utilisés

| Token | Famille | Valeur | Statut |
|---|---|---|---|
| `--neutral-400` | primitive couleur | `#A0A7AA` | jamais utilisé |
| `--neutral-950` | primitive couleur | `#0A0C0D` | jamais utilisé |
| `--cyan-50` | primitive couleur | `#E5F8FD` | jamais utilisé |
| `--cyan-100` | primitive couleur | `#C2EEFA` | jamais utilisé |
| `--cyan-400` | primitive couleur | `#1AC4EE` | jamais utilisé |
| `--cyan-900` | primitive couleur | `#064150` | jamais utilisé |
| `--green-500` | primitive couleur | `#1F9D6E` | jamais utilisé |
| `--red-500` | primitive couleur | `#D9443A` | jamais utilisé |
| `--amber-500` | primitive couleur | `#C98A0A` | jamais utilisé |
| `--alpha-neutral-900-92` | primitive couleur | `rgb(18 21 22 / 0.92)` | jamais utilisé |
| `--color-bg-inverse` | sémantique couleur | `var(--neutral-900)` | jamais utilisé |
| `--color-text-inverse` | sémantique couleur | `var(--neutral-50)` | jamais utilisé |
| `--color-halo` | sémantique couleur | `rgb(0 184 230 / 0.45)` | jamais utilisé |
| `--font-mono` | primitive | `'Geist Mono', ui-monospace, Menlo, monospace` | jamais utilisé |
| `--display-xl-size` | typographie | `5rem` | jamais utilisé |
| `--display-xl-line` | typographie | `5.5rem` | jamais utilisé |
| `--display-xl-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--display-xl-weight` | typographie | `500` | jamais utilisé |
| `--display-xl-tracking` | typographie | `-0.02em` | jamais utilisé |
| `--display-lg-size` | typographie | `4.5rem` | jamais utilisé |
| `--display-lg-line` | typographie | `5rem` | jamais utilisé |
| `--display-lg-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--display-lg-weight` | typographie | `500` | jamais utilisé |
| `--display-lg-tracking` | typographie | `-0.02em` | jamais utilisé |
| `--display-md-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--display-md-weight` | typographie | `500` | jamais utilisé |
| `--display-md-tracking` | typographie | `-0.02em` | jamais utilisé |
| `--title-xl-size` | typographie | `3rem` | jamais utilisé |
| `--title-xl-line` | typographie | `3.5rem` | jamais utilisé |
| `--title-xl-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--title-xl-weight` | typographie | `500` | jamais utilisé |
| `--title-xl-tracking` | typographie | `-0.01em` | jamais utilisé |
| `--title-md-tracking` | typographie | `0` | jamais utilisé |
| `--text-lg-size` | typographie | `1.25rem` | jamais utilisé |
| `--text-lg-line` | typographie | `1.75rem` | jamais utilisé |
| `--text-lg-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--text-lg-weight` | typographie | `400` | jamais utilisé |
| `--text-lg-tracking` | typographie | `0` | jamais utilisé |
| `--text-md-weight` | typographie | `400` | jamais utilisé |
| `--text-md-tracking` | typographie | `0` | jamais utilisé |
| `--text-sm-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--text-sm-tracking` | typographie | `0` | jamais utilisé |
| `--text-xs-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--text-xs-tracking` | typographie | `0` | jamais utilisé |
| `--figure-md-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--figure-md-tracking` | typographie | `0` | jamais utilisé |
| `--figure-sm-size` | typographie | `0.875rem` | jamais utilisé |
| `--figure-sm-line` | typographie | `1.25rem` | jamais utilisé |
| `--figure-sm-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--figure-sm-tracking` | typographie | `0` | jamais utilisé |
| `--space-350` | primitive | `28px` | jamais utilisé |
| `--radius-2xl` | primitive | `32px` | jamais utilisé |
| `--shadow-sm` | primitive | `0 2px 8px rgb(18 21 22 / 0.06)` | jamais utilisé |
| `--shadow-md` | primitive | `0 8px 24px rgb(18 21 22 / 0.08)` | jamais utilisé |
| `--blur-halo` | primitive | `40px` | jamais utilisé |
| `--size-control-xl` | tailles et plans | `56px` | jamais utilisé |
| `--size-icon-sm` | tailles et plans | `14px` | jamais utilisé |
| `--size-icon-md` | tailles et plans | `16px` | jamais utilisé |
| `--size-icon-lg` | tailles et plans | `20px` | jamais utilisé |
| `--measure-title` | tailles et plans | `880px` | jamais utilisé |
| `--measure-text` | tailles et plans | `640px` | jamais utilisé |
| `--grid-desktop-columns` | grille et cibles | `12` | jamais utilisé |
| `--grid-desktop-gutter` | grille et cibles | `24px` | jamais utilisé |
| `--grid-desktop-margin` | grille et cibles | `64px` | jamais utilisé |
| `--grid-desktop-container` | grille et cibles | `1312px` | jamais utilisé |
| `--grid-mobile-viewport` | grille et cibles | `390px` | jamais utilisé |
| `--grid-mobile-columns` | grille et cibles | `4` | jamais utilisé |
| `--grid-mobile-gutter` | grille et cibles | `16px` | jamais utilisé |

Noms construits dans un fichier `.ts`, et ce qu'ils donnent : aucun.

## Tokens lus seulement par du TypeScript

| Token | Lieux |
|---|---|

## Variables déclarées hors de tokens.css

| Variable | Posée par | Valeur | Déclarée en | Usages |
|---|---|---|---|---|
| `--part` | attribut style | `${m.jours / maximum}` | pages/clients/[id].astro:143 | 1 |
| `--colonnes-clients` | css | `minmax(0, 1.4fr) minmax(0, 1.3fr) minmax(0, 0.8fr) minmax(0, 0.7fr) calc(var(--space-1600) + var(--space-800))` | pages/clients/index.astro:175 | 1 |
| `--col-commande` | css | `calc(var(--space-800) + var(--space-100))` | pages/exceptions.astro:381 | 2 |
| `--col-echeance` | css | `calc(var(--space-1600) + var(--space-100))` | pages/exceptions.astro:382 | 2 |
| `--colonnes-file` | css | `minmax(0, 1.3fr) var(--col-commande) minmax(calc(var(--space-1600) + var(--space-300)), 1fr) var(--col-echeance)` | pages/exceptions.astro:384 | 2 |
| `--colonnes-file` | css | `minmax(0, 1fr) var(--col-commande) calc(var(--space-1600) + var(--space-500)) var(--col-echeance)` | pages/exceptions.astro:390 | 2 |
| `--encart-bas` | css | `env(safe-area-inset-bottom, 0px)` | styles/app.css:10 | 4 |
| `--encart-gauche` | css | `env(safe-area-inset-left, 0px)` | styles/app.css:11 | 4 |
| `--encart-droit` | css | `env(safe-area-inset-right, 0px)` | styles/app.css:12 | 4 |
| `--lumiere` | css | `color-mix(in srgb, var(--color-accent-default) 10%, transparent)` | styles/interface-nouvelle.css:23 | 3 |

## Primitives de couleur utilisées directement

| Primitive | Lieu | Propriété | Sélecteur |
|---|---|---|---|

## Calculs locaux

| Lieu | Propriété | Calcul |
|---|---|---|
| components/Bouton.astro:66 | border | `calc(var(--space-050) / 4) solid ButtonBorder` |
| components/app/BarreApp.astro:116 | top | `calc(100% + var(--space-100))` |
| components/app/BarreApp.astro:120 | max-height | `calc(var(--size-row-static) * 5.5)` |
| components/app/BarreApp.astro:152 | outline | `calc(var(--space-050) / 2) solid var(--color-focus-ring)` |
| components/app/BarreApp.astro:153 | outline-offset | `calc(var(--space-050) / -2)` |
| components/app/BoutonInterface.astro:63 | padding | `calc(var(--space-050) / 2)` |
| components/app/BoutonInterface.astro:94 | margin-right | `calc(-1 * var(--space-050))` |
| components/app/CarteRegle.astro:148 | min-height | `calc(var(--target-min) + 2 * var(--border-thin))` |
| components/app/Confirmation.astro:20 | width | `calc(100% - 2 * var(--grid-mobile-margin))` |
| components/app/Confirmation.astro:21 | max-width | `calc(4 * var(--space-1600))` |
| components/app/Confirmation.astro:25 | border | `calc(var(--space-050) / 4) solid var(--color-border-strong)` |
| components/app/JaugeExposition.astro:70 | top | `calc(-1 * var(--space-050))` |
| components/app/JaugeExposition.astro:71 | bottom | `calc(-1 * var(--space-050))` |
| components/app/JaugeExposition.astro:73 | margin-left | `calc(var(--space-050) / -2)` |
| components/app/LigneDemande.astro:77 | border | `calc(var(--space-050) * 3 / 4) solid Highlight` |
| components/app/NavigationApp.astro:90 | left | `calc(100% + var(--space-100))` |
| components/app/NavigationApp.astro:111 | padding | `var(--space-100) max(var(--grid-mobile-margin), var(--encart-droit)) calc(var(--space-100) + var(--encart-bas)) max(var(--grid-mobile-margin), var(--encart-gauche))` |
| components/app/NavigationApp.astro:121 | max-width | `calc(4 * var(--space-1600))` |
| components/app/NavigationApp.astro:129 | height | `calc(var(--space-600) + var(--space-100))` |
| components/app/NavigationApp.astro:158 | padding-bottom | `calc(var(--space-050) + var(--encart-bas))` |
| layouts/App.astro:216 | margin-top | `calc(-1 * var(--space-300))` |
| layouts/App.astro:260 | margin-top | `calc(-1 * var(--space-200))` |
| layouts/App.astro:270 | padding-bottom | `calc(var(--space-1000) + var(--space-200) + var(--encart-bas))` |
| layouts/App.astro:280 | scroll-padding-bottom | `calc(var(--space-1200) + var(--encart-bas))` |
| pages/clients/[id].astro:331 | height | `calc(var(--space-800) * var(--part) + var(--space-050))` |
| pages/clients/[id].astro:484 | margin-bottom | `calc(-1 * var(--space-100))` |
| pages/clients/[id].astro:504 | margin-top | `calc(var(--space-050) / 2)` |
| styles/app.css:182 | max-width | `calc(4 * var(--space-1600))` |
| styles/app.css:290 | scroll-padding-top | `calc(var(--space-1600) + var(--space-400))` |

## Usages de chaque variable

| Variable | Déclarée | Usages | Fichiers |
|---|---|---|---|
| `--space-100` | tokens.css | 63 | components/app/NavigationApp.astro (8), pages/exceptions.astro (7), styles/app.css (7), pages/clients/[id].astro (6), components/app/JaugeExposition.astro (5), components/app/CarteChiffre.astro (4), components/app/BarreApp.astro (2), components/app/BoutonInterface.astro (2), components/app/CarteRegle.astro (2), components/app/LigneDemande.astro (2), components/app/PanneauDemande.astro (2), components/app/SaisieMotif.astro (2), pages/clients/index.astro (2), pages/regles.astro (2), styles/base.css (2), components/Bouton.astro (1), components/Etiquette.astro (1), components/app/BadgePriorite.astro (1), components/app/BlocRegle.astro (1), components/app/Confirmation.astro (1), components/app/EtatErreur.astro (1), components/app/ListeFaits.astro (1), layouts/App.astro (1) |
| `--space-050` | tokens.css | 52 | components/app/JaugeExposition.astro (13), pages/clients/[id].astro (7), components/app/BarreApp.astro (5), components/app/LigneDemande.astro (4), components/app/NavigationApp.astro (4), components/app/BlocRegle.astro (2), components/app/BoutonInterface.astro (2), components/app/CarteRegle.astro (2), components/app/EntreeJournal.astro (2), pages/clients/index.astro (2), pages/regles.astro (2), styles/app.css (2), components/Bouton.astro (1), components/app/CarteChiffre.astro (1), components/app/Confirmation.astro (1), components/app/PanneauDemande.astro (1), components/app/SaisieMotif.astro (1) |
| `--space-200` | tokens.css | 51 | layouts/App.astro (8), styles/app.css (8), pages/clients/[id].astro (6), components/app/BarreApp.astro (5), pages/clients/index.astro (4), components/app/JaugeExposition.astro (3), pages/exceptions.astro (3), styles/base.css (3), components/app/EntreeJournal.astro (2), components/app/LigneDemande.astro (2), components/app/BlocRegle.astro (1), components/app/BoutonInterface.astro (1), components/app/Confirmation.astro (1), components/app/ListeFaits.astro (1), components/app/SaisieMotif.astro (1), components/app/Squelette.astro (1), pages/regles.astro (1) |
| `--space-300` | tokens.css | 35 | layouts/App.astro (10), styles/app.css (5), pages/exceptions.astro (4), pages/clients/[id].astro (3), components/app/EntreeJournal.astro (2), components/app/JaugeExposition.astro (2), pages/journal.astro (2), components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--border-thin` | tokens.css | 30 | styles/app.css (5), components/app/NavigationApp.astro (3), pages/clients/[id].astro (3), components/app/BarreApp.astro (2), components/app/BoutonInterface.astro (2), components/app/CarteRegle.astro (2), pages/clients/index.astro (2), components/Bouton.astro (1), components/Etiquette.astro (1), components/app/BlocRegle.astro (1), components/app/JaugeExposition.astro (1), components/app/LigneDemande.astro (1), components/app/ListeFaits.astro (1), components/app/SaisieMotif.astro (1), layouts/App.astro (1), pages/exceptions.astro (1), pages/regles.astro (1), styles/interface-nouvelle.css (1) |
| `--text-sm-size` | tokens.css | 29 | styles/app.css (5), components/app/BarreApp.astro (3), pages/clients/[id].astro (3), pages/clients/index.astro (3), components/app/EntreeJournal.astro (2), components/app/LigneDemande.astro (2), components/app/SaisieMotif.astro (2), components/app/BlocRegle.astro (1), components/app/BoutonInterface.astro (1), components/app/CarteChiffre.astro (1), components/app/CarteRegle.astro (1), components/app/JaugeExposition.astro (1), components/app/ListeFaits.astro (1), layouts/App.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--text-sm-line` | tokens.css | 28 | styles/app.css (5), components/app/BarreApp.astro (3), pages/clients/[id].astro (3), pages/clients/index.astro (3), components/app/LigneDemande.astro (2), components/app/SaisieMotif.astro (2), components/app/BlocRegle.astro (1), components/app/BoutonInterface.astro (1), components/app/CarteChiffre.astro (1), components/app/CarteRegle.astro (1), components/app/EntreeJournal.astro (1), components/app/JaugeExposition.astro (1), components/app/ListeFaits.astro (1), layouts/App.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--space-150` | tokens.css | 25 | components/app/BarreApp.astro (3), styles/app.css (3), components/app/BlocRegle.astro (2), components/app/BoutonInterface.astro (2), components/app/CarteRegle.astro (2), components/app/LigneDemande.astro (2), components/app/NavigationApp.astro (2), components/app/ChoixDecision.astro (1), components/app/EntreeJournal.astro (1), components/app/SaisieMotif.astro (1), layouts/App.astro (1), pages/clients/[id].astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--color-text-secondary` | tokens.css | 23 | components/app/BarreApp.astro (3), pages/clients/index.astro (3), components/app/BoutonInterface.astro (2), components/app/LigneDemande.astro (2), pages/clients/[id].astro (2), pages/exceptions.astro (2), components/Etiquette.astro (1), components/app/BlocRegle.astro (1), components/app/CarteChiffre.astro (1), components/app/CarteRegle.astro (1), components/app/EntreeJournal.astro (1), components/app/ListeFaits.astro (1), components/app/PanneauDemande.astro (1), layouts/App.astro (1), styles/base.css (1) |
| `--color-text-primary` | tokens.css | 22 | styles/app.css (4), components/app/NavigationApp.astro (3), components/app/JaugeExposition.astro (2), components/app/SaisieMotif.astro (2), styles/base.css (2), components/Bouton.astro (1), components/app/BadgePriorite.astro (1), components/app/BarreApp.astro (1), components/app/BlocRegle.astro (1), components/app/CarteRegle.astro (1), components/app/Confirmation.astro (1), components/app/LigneDemande.astro (1), pages/clients/index.astro (1), pages/regles.astro (1) |
| `--radius-full` | tokens.css | 21 | components/app/BarreApp.astro (4), components/app/BoutonInterface.astro (3), styles/app.css (3), components/app/CarteChiffre.astro (2), components/app/CarteRegle.astro (2), styles/base.css (2), components/Bouton.astro (1), components/app/BadgePriorite.astro (1), components/app/JaugeExposition.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1) |
| `--color-bg-subtle` | tokens.css | 16 | components/app/BarreApp.astro (3), components/app/CarteRegle.astro (3), styles/app.css (3), components/Bouton.astro (1), components/app/BoutonInterface.astro (1), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), components/app/SaisieMotif.astro (1), components/app/Squelette.astro (1), pages/clients/index.astro (1) |
| `--weight-medium` | tokens.css | 16 | styles/app.css (3), components/app/LigneDemande.astro (2), pages/regles.astro (2), components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/BoutonInterface.astro (1), components/app/CarteRegle.astro (1), components/app/EntreeJournal.astro (1), components/app/SaisieMotif.astro (1), pages/clients/[id].astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--weight-semibold` | tokens.css | 15 | pages/clients/[id].astro (2), components/Bouton.astro (1), components/app/BadgePriorite.astro (1), components/app/BarreApp.astro (1), components/app/BlocRegle.astro (1), components/app/CarteRegle.astro (1), components/app/EntreeJournal.astro (1), components/app/EtatErreur.astro (1), components/app/NavigationApp.astro (1), components/app/PanneauDemande.astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1), styles/app.css (1), styles/base.css (1) |
| `--color-bg-glass` | tokens.css | 13 | styles/app.css (3), components/app/BarreApp.astro (2), components/app/LigneDemande.astro (2), styles/interface-nouvelle.css (2), components/app/BoutonInterface.astro (1), components/app/Confirmation.astro (1), components/app/NavigationApp.astro (1), pages/clients/index.astro (1) |
| `--color-border-default` | tokens.css | 13 | pages/clients/[id].astro (4), components/Etiquette.astro (1), components/app/CarteChiffre.astro (1), components/app/JaugeExposition.astro (1), components/app/ListeFaits.astro (1), components/app/NavigationApp.astro (1), layouts/App.astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1), pages/regles.astro (1) |
| `--color-state-danger-text` | tokens.css | 12 | pages/clients/[id].astro (3), styles/app.css (3), components/app/CarteChiffre.astro (2), components/app/SaisieMotif.astro (2), components/app/EtatErreur.astro (1), pages/clients/index.astro (1) |
| `--target-min` | tokens.css | 11 | styles/app.css (4), components/app/CarteRegle.astro (3), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1) |
| `--text-md-line` | tokens.css | 11 | styles/app.css (3), components/app/BarreApp.astro (2), components/app/LigneDemande.astro (2), components/Bouton.astro (1), components/app/EntreeJournal.astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--text-xs-line` | tokens.css | 11 | components/app/NavigationApp.astro (2), pages/exceptions.astro (2), components/Etiquette.astro (1), components/app/BadgePriorite.astro (1), components/app/EntreeJournal.astro (1), components/app/LigneDemande.astro (1), components/app/PanneauDemande.astro (1), pages/clients/[id].astro (1), pages/regles.astro (1) |
| `--text-xs-size` | tokens.css | 11 | components/app/NavigationApp.astro (2), pages/exceptions.astro (2), components/Etiquette.astro (1), components/app/BadgePriorite.astro (1), components/app/EntreeJournal.astro (1), components/app/LigneDemande.astro (1), components/app/PanneauDemande.astro (1), pages/clients/[id].astro (1), pages/regles.astro (1) |
| `--color-bg-surface` | tokens.css | 10 | styles/app.css (4), styles/interface-nouvelle.css (3), components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), components/app/NavigationApp.astro (1) |
| `--text-md-size` | tokens.css | 10 | styles/app.css (3), components/app/BarreApp.astro (2), components/app/LigneDemande.astro (2), components/Bouton.astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--color-border-glass` | tokens.css | 9 | styles/app.css (3), components/app/BarreApp.astro (1), components/app/BoutonInterface.astro (1), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), pages/clients/index.astro (1), styles/interface-nouvelle.css (1) |
| `--color-border-strong` | tokens.css | 9 | styles/app.css (2), components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/BlocRegle.astro (1), components/app/CarteRegle.astro (1), components/app/Confirmation.astro (1), components/app/NavigationApp.astro (1), components/app/SaisieMotif.astro (1) |
| `--space-1600` | tokens.css | 9 | pages/exceptions.astro (3), styles/app.css (2), components/app/Confirmation.astro (1), components/app/NavigationApp.astro (1), pages/clients/[id].astro (1), pages/clients/index.astro (1) |
| `--space-600` | tokens.css | 9 | components/app/BarreApp.astro (4), components/app/BoutonInterface.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1), layouts/App.astro (1), pages/clients/[id].astro (1) |
| `--color-bg-page` | tokens.css | 8 | components/app/NavigationApp.astro (2), styles/app.css (2), styles/base.css (2), components/app/BadgePriorite.astro (1), components/app/JaugeExposition.astro (1) |
| `--radius-sm` | tokens.css | 8 | components/app/JaugeExposition.astro (3), components/Etiquette.astro (1), components/app/BarreApp.astro (1), components/app/CarteRegle.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1) |
| `--border-thick` | tokens.css | 7 | components/app/CarteRegle.astro (1), components/app/JaugeExposition.astro (1), components/app/LigneDemande.astro (1), components/app/SaisieMotif.astro (1), pages/clients/index.astro (1), styles/app.css (1), styles/base.css (1) |
| `--color-accent-default` | tokens.css | 7 | components/app/BoutonInterface.astro (2), components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/CarteRegle.astro (1), components/app/LigneDemande.astro (1), styles/interface-nouvelle.css (1) |
| `--color-state-warning-text` | tokens.css | 7 | styles/app.css (3), components/app/CarteRegle.astro (2), pages/regles.astro (2) |
| `--grid-mobile-margin` | tokens.css | 7 | components/app/NavigationApp.astro (2), layouts/App.astro (2), styles/app.css (2), components/app/Confirmation.astro (1) |
| `--radius-lg` | tokens.css | 6 | components/app/LigneDemande.astro (2), pages/clients/index.astro (2), components/app/NavigationApp.astro (1), styles/app.css (1) |
| `--size-control-lg` | tokens.css | 6 | components/app/NavigationApp.astro (2), styles/app.css (2), components/Bouton.astro (1), components/app/BarreApp.astro (1) |
| `--space-400` | tokens.css | 6 | components/app/CarteRegle.astro (2), components/app/BoutonInterface.astro (1), components/app/Squelette.astro (1), pages/clients/[id].astro (1), styles/app.css (1) |
| `--color-focus-ring` | tokens.css | 5 | components/app/BarreApp.astro (1), components/app/CarteRegle.astro (1), components/app/LigneDemande.astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--space-500` | tokens.css | 5 | components/app/BarreApp.astro (2), styles/app.css (2), pages/exceptions.astro (1) |
| `--weight-regular` | tokens.css | 5 | components/app/LigneDemande.astro (3), pages/clients/[id].astro (1), pages/exceptions.astro (1) |
| `--color-gauge-fill` | tokens.css | 4 | components/app/JaugeExposition.astro (2), components/app/CarteChiffre.astro (1), pages/clients/[id].astro (1) |
| `--color-state-success-text` | tokens.css | 4 | styles/app.css (3), pages/clients/[id].astro (1) |
| `--encart-bas` | local | 4 | components/app/NavigationApp.astro (2), layouts/App.astro (2) |
| `--encart-droit` | local | 4 | layouts/App.astro (2), components/app/NavigationApp.astro (1), styles/app.css (1) |
| `--encart-gauche` | local | 4 | layouts/App.astro (2), components/app/NavigationApp.astro (1), styles/app.css (1) |
| `--figure-sm-weight` | tokens.css | 4 | components/app/LigneDemande.astro (2), components/app/ListeFaits.astro (1), pages/clients/index.astro (1) |
| `--radius-md` | tokens.css | 4 | components/app/BarreApp.astro (1), components/app/BlocRegle.astro (1), components/app/SaisieMotif.astro (1), styles/app.css (1) |
| `--shadow-lg` | tokens.css | 4 | components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), styles/app.css (1), styles/interface-nouvelle.css (1) |
| `--space-800` | tokens.css | 4 | components/app/Squelette.astro (1), pages/clients/[id].astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1) |
| `--title-sm-weight` | tokens.css | 4 | components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), pages/clients/[id].astro (1), styles/app.css (1) |
| `--blur-glass` | tokens.css | 3 | styles/interface-nouvelle.css (2), components/app/Confirmation.astro (1) |
| `--color-state-accepted-bg` | tokens.css | 3 | styles/interface-nouvelle.css (2), styles/base.css (1) |
| `--color-state-pending-bg` | tokens.css | 3 | styles/interface-nouvelle.css (2), styles/base.css (1) |
| `--color-state-refused-bg` | tokens.css | 3 | styles/interface-nouvelle.css (2), styles/base.css (1) |
| `--color-text-on-accent` | tokens.css | 3 | components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/BoutonInterface.astro (1) |
| `--lumiere` | local | 3 | styles/interface-nouvelle.css (3) |
| `--size-control-sm` | tokens.css | 3 | components/app/CarteRegle.astro (3) |
| `--size-row-header` | tokens.css | 3 | pages/clients/[id].astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1) |
| `--size-row-static` | tokens.css | 3 | components/app/BarreApp.astro (2), pages/clients/[id].astro (1) |
| `--text-sm-weight` | tokens.css | 3 | pages/clients/index.astro (3) |
| `--title-sm-family` | tokens.css | 3 | components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), pages/clients/[id].astro (1) |
| `--title-sm-line` | tokens.css | 3 | components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), pages/clients/[id].astro (1) |
| `--title-sm-size` | tokens.css | 3 | components/app/BarreApp.astro (1), components/app/Confirmation.astro (1), pages/clients/[id].astro (1) |
| `--col-commande` | local | 2 | pages/exceptions.astro (2) |
| `--col-echeance` | local | 2 | pages/exceptions.astro (2) |
| `--colonnes-file` | local | 2 | components/app/LigneDemande.astro (1), pages/exceptions.astro (1) |
| `--color-accent-text` | tokens.css | 2 | components/app/BlocRegle.astro (1), styles/app.css (1) |
| `--color-gauge-danger` | tokens.css | 2 | components/app/CarteChiffre.astro (1), components/app/JaugeExposition.astro (1) |
| `--color-state-danger-bg` | tokens.css | 2 | styles/app.css (2) |
| `--color-state-success-bg` | tokens.css | 2 | styles/app.css (2) |
| `--color-state-warning-bg` | tokens.css | 2 | styles/app.css (2) |
| `--figure-lg-size` | tokens.css | 2 | components/app/CarteChiffre.astro (2) |
| `--figure-lg-tracking` | tokens.css | 2 | components/app/CarteChiffre.astro (1), styles/interface-nouvelle.css (1) |
| `--figure-lg-weight` | tokens.css | 2 | components/app/CarteChiffre.astro (1), styles/interface-nouvelle.css (1) |
| `--figure-md-size` | tokens.css | 2 | components/app/CarteChiffre.astro (1), pages/exceptions.astro (1) |
| `--font-text` | tokens.css | 2 | styles/base.css (2) |
| `--radius-xl` | tokens.css | 2 | components/app/Confirmation.astro (1), styles/app.css (1) |
| `--size-control-2xs` | tokens.css | 2 | components/Etiquette.astro (1), components/app/BadgePriorite.astro (1) |
| `--size-row-interactive` | tokens.css | 2 | components/app/LigneDemande.astro (1), pages/clients/index.astro (1) |
| `--space-1200` | tokens.css | 2 | components/app/SaisieMotif.astro (1), layouts/App.astro (1) |
| `--space-250` | tokens.css | 2 | components/app/BoutonInterface.astro (1), components/app/PanneauDemande.astro (1) |
| `--text-md-family` | tokens.css | 2 | components/Bouton.astro (1), styles/app.css (1) |
| `--title-md-line` | tokens.css | 2 | components/app/PanneauDemande.astro (1), layouts/App.astro (1) |
| `--title-md-size` | tokens.css | 2 | components/app/PanneauDemande.astro (1), layouts/App.astro (1) |
| `--colonnes-clients` | local | 1 | pages/clients/index.astro (1) |
| `--color-accent-hover` | tokens.css | 1 | components/Bouton.astro (1) |
| `--color-disabled-bg` | tokens.css | 1 | components/Bouton.astro (1) |
| `--color-disabled-text` | tokens.css | 1 | components/Bouton.astro (1) |
| `--color-state-accepted-text` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-pending-text` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-refused-text` | tokens.css | 1 | styles/base.css (1) |
| `--display-md-line` | tokens.css | 1 | styles/interface-nouvelle.css (1) |
| `--display-md-size` | tokens.css | 1 | styles/interface-nouvelle.css (1) |
| `--figure-lg-family` | tokens.css | 1 | styles/interface-nouvelle.css (1) |
| `--figure-lg-line` | tokens.css | 1 | components/app/CarteChiffre.astro (1) |
| `--figure-md-line` | tokens.css | 1 | pages/exceptions.astro (1) |
| `--figure-md-weight` | tokens.css | 1 | pages/exceptions.astro (1) |
| `--figure-numeric` | tokens.css | 1 | styles/base.css (1) |
| `--grid-desktop-viewport` | tokens.css | 1 | layouts/App.astro (1) |
| `--layer-floating` | tokens.css | 1 | styles/base.css (1) |
| `--layer-menu` | tokens.css | 1 | components/app/NavigationApp.astro (1) |
| `--part` | local | 1 | pages/clients/[id].astro (1) |
| `--size-control-md` | tokens.css | 1 | styles/app.css (1) |
| `--size-control-xs` | tokens.css | 1 | styles/base.css (1) |
| `--space-1000` | tokens.css | 1 | layouts/App.astro (1) |
| `--text-xs-weight` | tokens.css | 1 | components/Etiquette.astro (1) |
| `--title-lg-family` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-line` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-size` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-tracking` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-weight` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-md-family` | tokens.css | 1 | components/app/PanneauDemande.astro (1) |
| `--title-md-weight` | tokens.css | 1 | components/app/PanneauDemande.astro (1) |
| `--title-sm-tracking` | tokens.css | 1 | components/app/Confirmation.astro (1) |
