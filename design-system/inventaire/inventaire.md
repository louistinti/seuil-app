# Inventaire des tokens dans le code de Seuil

Fichier généré par `npm run ds:inventaire`, à ne pas modifier à la main. Périmètre : `src/**/*.astro` et `src/**/*.css`, hors `tokens.css` qui est la source. Les fichiers `.ts` ne servent qu'au statut des tokens.

Ne sont pas des valeurs en dur : `0`, les pourcentages, `fr`, `auto`, `transparent`, `currentColor`. Limite connue : une longueur calculée en JavaScript (`${x}px`) n'est pas comptée.

## Chiffres clés

| Mesure | Nombre |
|---|---|
| Tokens déclarés dans `tokens.css` | 174 |
| Tokens, statut « utilisé » | 80 |
| Tokens, statut « jamais utilisé » | 64 |
| Tokens, statut « par alias » | 30 |
| Usages `var(--…)` | 511 |
| Variables distinctes utilisées | 87 |
| Variables utilisées sans être déclarées | 0 |
| Usages directs d'une primitive de couleur | 0 |
| Valeurs en dur dans les styles | 118 |
| Valeurs en dur dans le gabarit ou les scripts | 7 |
| Variables déclarées hors de `tokens.css` | 8 |
| Calculs locaux `calc()` | 10 |

## Valeurs en dur, par catégorie

| Catégorie | Nombre |
|---|---|
| graisse | 34 |
| épaisseur | 30 |
| dimension | 20 |
| rupture | 17 |
| attribut | 6 |
| espacement | 6 |
| mouvement | 4 |
| plan | 4 |
| opacité | 2 |
| couleur | 1 |
| typographie | 1 |

## Valeurs en dur des styles, regroupées

| Catégorie | Valeur | Nombre | Tokens de même valeur | Lieux |
|---|---|---|---|---|
| épaisseur | `1px` | 25 | aucun | components/Bouton.astro:64 (border), components/Etiquette.astro:19 (border), components/app/BarreApp.astro:76 (border), components/app/BarreApp.astro:109 (border), components/app/BlocRegle.astro:36 (border), components/app/CarteRegle.astro:88 (border), components/app/LigneDemande.astro:58 (border), components/app/ListeFaits.astro:37 (border-top), components/app/NavigationApp.astro:47 (border), components/app/NavigationApp.astro:82 (border), components/app/NavigationApp.astro:101 (border-top), components/app/SaisieMotif.astro:46 (border), layouts/App.astro:172 (border-top), pages/clients/[id].astro:314 (border-bottom), pages/clients/[id].astro:409 (border-top), pages/clients/[id].astro:445 (border-bottom), pages/clients/index.astro:147 (border-bottom), pages/clients/index.astro:179 (border), pages/exceptions.astro:285 (border-bottom), pages/regles.astro:320 (border-top), styles/app.css:19 (border), styles/app.css:71 (border), styles/app.css:124 (border), styles/app.css:156 (border), styles/app.css:209 (border) |
| graisse | `500` | 15 | `--display-xl-weight`, `--display-lg-weight`, `--display-md-weight`, `--title-xl-weight`, `--title-lg-weight`, `--title-md-weight`, `--text-xs-weight`, `--figure-lg-weight`, `--figure-md-weight`, `--figure-sm-weight` | components/Bouton.astro:66 (font-weight), components/app/BarreApp.astro:113 (font-weight), components/app/CarteRegle.astro:84 (font-weight), components/app/EntreeJournal.astro:62 (font-weight), components/app/LigneDemande.astro:101 (font-weight), components/app/LigneDemande.astro:129 (font-weight), components/app/SaisieMotif.astro:38 (font-weight), pages/clients/[id].astro:315 (font-weight), pages/clients/index.astro:207 (font-weight), pages/regles.astro:334 (font-weight), pages/regles.astro:349 (font-weight), styles/app.css:27 (font-weight), styles/app.css:74 (font-weight), styles/app.css:129 (font-weight), styles/base.css:119 (font-weight) |
| graisse | `600` | 14 | `--title-sm-weight` | components/Bouton.astro:47 (font-weight), components/app/BadgePriorite.astro:18 (font-weight), components/app/BarreApp.astro:125 (font-weight), components/app/BlocRegle.astro:44 (font-weight), components/app/CarteRegle.astro:61 (font-weight), components/app/EntreeJournal.astro:95 (font-weight), components/app/EtatErreur.astro:23 (font-weight), components/app/NavigationApp.astro:65 (font-weight), components/app/PanneauDemande.astro:98 (font-weight), pages/clients/[id].astro:339 (font-weight), pages/clients/index.astro:161 (font-weight), pages/exceptions.astro:293 (font-weight), styles/app.css:101 (font-weight), styles/base.css:91 (font-weight) |
| rupture | `767px` | 11 | aucun | components/Bouton.astro:77 (media), components/app/BarreApp.astro:141 (media), components/app/CarteChiffre.astro:68 (media), components/app/CarteRegle.astro:127 (media), components/app/LigneDemande.astro:163 (media), components/app/NavigationApp.astro:95 (media), layouts/App.astro:184 (media), pages/clients/[id].astro:416 (media), pages/exceptions.astro:308 (media), pages/regles.astro:352 (media), styles/app.css:233 (media) |
| dimension | `1px` | 10 | aucun | components/app/BarreApp.astro:148 (width), components/app/BarreApp.astro:149 (height), pages/clients/[id].astro:434 (width), pages/clients/[id].astro:435 (height), pages/clients/index.astro:260 (width), pages/clients/index.astro:261 (height), pages/exceptions.astro:327 (width), pages/exceptions.astro:328 (height), styles/base.css:72 (width), styles/base.css:73 (height) |
| graisse | `400` | 5 | `--text-lg-weight`, `--text-md-weight`, `--text-sm-weight` | components/app/LigneDemande.astro:78 (font-weight), components/app/LigneDemande.astro:148 (font-weight), components/app/LigneDemande.astro:191 (font-weight), pages/clients/[id].astro:320 (font-weight), pages/exceptions.astro:219 (font-weight) |
| épaisseur | `2px` | 5 | aucun | components/app/CarteRegle.astro:106 (outline), components/app/LigneDemande.astro:119 (outline), components/app/SaisieMotif.astro:58 (border), pages/clients/index.astro:223 (outline), styles/base.css:66 (outline) |
| espacement | `2px` | 4 | aucun | components/app/CarteRegle.astro:107 (outline-offset), components/app/LigneDemande.astro:120 (outline-offset), pages/clients/index.astro:224 (outline-offset), styles/base.css:67 (outline-offset) |
| rupture | `1023px` | 4 | aucun | components/app/BarreApp.astro:128 (media), components/app/EntreeJournal.astro:107 (media), pages/clients/index.astro:250 (media), styles/app.css:227 (media) |
| dimension | `100vh` | 2 | aucun | layouts/App.astro:110 (min-height), styles/app.css:8 (min-height) |
| dimension | `160px` | 1 | aucun | pages/regles.astro:328 (flex) |
| dimension | `200px` | 1 | aucun | components/app/BlocRegle.astro:49 (flex) |
| dimension | `24px` | 1 | `--space-300`, `--grid-desktop-gutter` | components/Etiquette.astro:16 (height) |
| dimension | `28px` | 1 | aucun | styles/base.css:114 (height) |
| dimension | `2px` | 1 | aucun | components/app/CarteRegle.astro:130 (min-height) |
| dimension | `36ch` | 1 | aucun | pages/exceptions.astro:231 (max-width) |
| dimension | `400px` | 1 | aucun | components/app/BarreApp.astro:59 (flex) |
| dimension | `48px` | 1 | `--space-600` | components/Bouton.astro:31 (height) |
| espacement | `-100px` | 1 | aucun | styles/base.css:85 (top) |
| espacement | `-1px` | 1 | aucun | styles/base.css:75 (margin) |
| mouvement | `0.15s` | 1 | aucun | components/Bouton.astro:41 (transition) |
| mouvement | `1.6s` | 1 | aucun | components/app/Squelette.astro:47 (animation) |
| mouvement | `ease` | 1 | aucun | components/Bouton.astro:41 (transition) |
| mouvement | `ease-in-out` | 1 | aucun | components/app/Squelette.astro:47 (animation) |
| opacité | `0.5` | 1 | aucun | components/app/Squelette.astro:67 (opacity) |
| opacité | `0.8` | 1 | aucun | pages/exceptions.astro:250 (opacity) |
| plan | `10` | 1 | aucun | styles/base.css:86 (z-index) |
| plan | `2` | 1 | aucun | components/app/NavigationApp.astro:79 (z-index) |
| plan | `3` | 1 | aucun | styles/app.css:149 (z-index) |
| plan | `5` | 1 | aucun | components/app/NavigationApp.astro:99 (z-index) |
| rupture | `700px` | 1 | aucun | pages/exceptions.astro:266 (media) |
| rupture | `768px` | 1 | aucun | components/app/NavigationApp.astro:70 (media) |
| typographie | `2.6vw` | 1 | aucun | components/app/CarteChiffre.astro:45 (font-size) |

## Valeurs en dur du gabarit et des scripts

| Lieu | Catégorie | Valeur |
|---|---|---|
| components/Badge.astro:16 | attribut | `14` |
| components/Icone.astro:10 | attribut | `16` |
| components/Icone.astro:13 | attribut | `1.8` |
| components/app/NavigationApp.astro:21 | attribut | `18` |
| components/app/SaisieMotif.astro:19 | attribut | `14` |
| layouts/App.astro:40 | couleur | `#121516` |
| pages/clients/[id].astro:106 | attribut | `14` |

## Tokens déclarés jamais utilisés

| Token | Famille | Valeur | Statut |
|---|---|---|---|
| `--neutral-300` | primitive couleur | `#BFC4C6` | jamais utilisé |
| `--neutral-950` | primitive couleur | `#0A0C0D` | jamais utilisé |
| `--cyan-50` | primitive couleur | `#E5F8FD` | jamais utilisé |
| `--cyan-100` | primitive couleur | `#C2EEFA` | jamais utilisé |
| `--cyan-400` | primitive couleur | `#1AC4EE` | jamais utilisé |
| `--cyan-900` | primitive couleur | `#064150` | jamais utilisé |
| `--green-500` | primitive couleur | `#1F9D6E` | jamais utilisé |
| `--red-500` | primitive couleur | `#D9443A` | jamais utilisé |
| `--amber-500` | primitive couleur | `#C98A0A` | jamais utilisé |
| `--color-halo` | sémantique couleur | `rgb(0 184 230 / 0.45)` | jamais utilisé |
| `--font-mono` | primitive | `'Geist Mono', ui-monospace, Menlo, monospace` | jamais utilisé |
| `--display-xl-size` | typographie | `80px` | jamais utilisé |
| `--display-xl-line` | typographie | `88px` | jamais utilisé |
| `--display-xl-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--display-xl-weight` | typographie | `500` | jamais utilisé |
| `--display-xl-tracking` | typographie | `-0.02em` | jamais utilisé |
| `--display-lg-size` | typographie | `72px` | jamais utilisé |
| `--display-lg-line` | typographie | `80px` | jamais utilisé |
| `--display-lg-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--display-lg-weight` | typographie | `500` | jamais utilisé |
| `--display-lg-tracking` | typographie | `-0.02em` | jamais utilisé |
| `--display-md-size` | typographie | `56px` | jamais utilisé |
| `--display-md-line` | typographie | `64px` | jamais utilisé |
| `--display-md-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--display-md-weight` | typographie | `500` | jamais utilisé |
| `--display-md-tracking` | typographie | `-0.02em` | jamais utilisé |
| `--title-xl-size` | typographie | `48px` | jamais utilisé |
| `--title-xl-line` | typographie | `56px` | jamais utilisé |
| `--title-xl-family` | typographie | `var(--font-display)` | jamais utilisé |
| `--title-xl-weight` | typographie | `500` | jamais utilisé |
| `--title-xl-tracking` | typographie | `-0.01em` | jamais utilisé |
| `--title-md-tracking` | typographie | `0` | jamais utilisé |
| `--title-sm-tracking` | typographie | `0` | jamais utilisé |
| `--text-lg-size` | typographie | `20px` | jamais utilisé |
| `--text-lg-line` | typographie | `28px` | jamais utilisé |
| `--text-lg-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--text-lg-weight` | typographie | `400` | jamais utilisé |
| `--text-lg-tracking` | typographie | `0` | jamais utilisé |
| `--text-md-weight` | typographie | `400` | jamais utilisé |
| `--text-md-tracking` | typographie | `0` | jamais utilisé |
| `--text-sm-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--text-sm-tracking` | typographie | `0` | jamais utilisé |
| `--text-xs-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--text-xs-tracking` | typographie | `0` | jamais utilisé |
| `--figure-lg-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--figure-md-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--figure-md-tracking` | typographie | `0` | jamais utilisé |
| `--figure-sm-size` | typographie | `14px` | jamais utilisé |
| `--figure-sm-line` | typographie | `20px` | jamais utilisé |
| `--figure-sm-family` | typographie | `var(--font-text)` | jamais utilisé |
| `--figure-sm-tracking` | typographie | `0` | jamais utilisé |
| `--radius-2xl` | primitive | `32px` | jamais utilisé |
| `--shadow-sm` | primitive | `0 2px 8px rgb(18 21 22 / 0.06)` | jamais utilisé |
| `--shadow-md` | primitive | `0 8px 24px rgb(18 21 22 / 0.08)` | jamais utilisé |
| `--shadow-lg` | primitive | `0 24px 56px rgb(18 21 22 / 0.16)` | jamais utilisé |
| `--blur-glass` | primitive | `24px` | jamais utilisé |
| `--blur-halo` | primitive | `40px` | jamais utilisé |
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
| `--part` | attribut style | `${m.jours / maximum}` | pages/clients/[id].astro:72 | 1 |
| `--colonnes-clients` | css | `minmax(0, 1.4fr) minmax(0, 1.3fr) minmax(0, 0.8fr) minmax(0, 0.7fr) calc(var(--space-1600) + var(--space-800))` | pages/clients/index.astro:128 | 1 |
| `--col-commande` | css | `calc(var(--space-800) + var(--space-100))` | pages/exceptions.astro:260 | 2 |
| `--col-echeance` | css | `calc(var(--space-1600) + var(--space-100))` | pages/exceptions.astro:261 | 2 |
| `--colonnes-file` | css | `minmax(0, 1.3fr) var(--col-commande) minmax(0, 1fr) var(--col-echeance)` | pages/exceptions.astro:262 | 2 |
| `--colonnes-file` | css | `minmax(0, 1fr) var(--col-commande) calc(var(--space-1600) + var(--space-500)) var(--col-echeance)` | pages/exceptions.astro:268 | 2 |
| `--space-150` | css | `calc(var(--space-100) + var(--space-050))` | styles/base.css:5 | 21 |
| `--space-250` | css | `calc(var(--space-200) + var(--space-050))` | styles/base.css:6 | 1 |
| `--space-350` | css | `calc(var(--space-300) + var(--space-050))` | styles/base.css:7 | 0 |

## Primitives de couleur utilisées directement

| Primitive | Lieu | Propriété | Sélecteur |
|---|---|---|---|

## Calculs locaux

| Lieu | Propriété | Calcul |
|---|---|---|
| components/app/CarteRegle.astro:130 | min-height | `calc(var(--target-min) + 2px)` |
| components/app/NavigationApp.astro:78 | left | `calc(100% + var(--space-100))` |
| components/app/NavigationApp.astro:100 | padding | `var(--space-100) var(--grid-mobile-margin) calc(var(--space-100) + env(safe-area-inset-bottom, 0px))` |
| components/app/NavigationApp.astro:115 | height | `calc(var(--space-600) + var(--space-100))` |
| layouts/App.astro:161 | margin-top | `calc(-1 * var(--space-300))` |
| layouts/App.astro:191 | padding-bottom | `calc(var(--space-1000) + var(--space-200) + env(safe-area-inset-bottom, 0px))` |
| layouts/App.astro:209 | margin-top | `calc(-1 * var(--space-200))` |
| pages/clients/[id].astro:290 | height | `calc(var(--space-800) * var(--part) + var(--space-050))` |
| pages/clients/[id].astro:375 | margin-top | `calc(var(--space-050) / 2)` |
| styles/app.css:171 | margin-top | `calc(var(--space-050) / 2)` |

## Usages de chaque variable

| Variable | Déclarée | Usages | Fichiers |
|---|---|---|---|
| `--space-100` | tokens.css | 49 | styles/app.css (8), components/app/NavigationApp.astro (6), pages/exceptions.astro (6), pages/clients/[id].astro (4), components/app/CarteChiffre.astro (3), styles/base.css (3), components/app/CarteRegle.astro (2), components/app/LigneDemande.astro (2), components/app/PanneauDemande.astro (2), components/app/SaisieMotif.astro (2), pages/clients/index.astro (2), pages/regles.astro (2), components/Bouton.astro (1), components/Etiquette.astro (1), components/app/BadgePriorite.astro (1), components/app/BlocRegle.astro (1), components/app/EtatErreur.astro (1), components/app/ListeFaits.astro (1), layouts/App.astro (1) |
| `--space-200` | tokens.css | 42 | styles/app.css (8), layouts/App.astro (7), components/app/BarreApp.astro (4), pages/clients/index.astro (4), styles/base.css (4), pages/clients/[id].astro (3), pages/exceptions.astro (3), components/app/EntreeJournal.astro (2), components/app/LigneDemande.astro (2), components/app/BlocRegle.astro (1), components/app/ListeFaits.astro (1), components/app/SaisieMotif.astro (1), components/app/Squelette.astro (1), pages/regles.astro (1) |
| `--space-050` | tokens.css | 28 | pages/clients/[id].astro (7), components/app/LigneDemande.astro (3), styles/app.css (3), styles/base.css (3), components/app/BarreApp.astro (2), components/app/BlocRegle.astro (2), components/app/EntreeJournal.astro (2), components/app/CarteRegle.astro (1), components/app/NavigationApp.astro (1), components/app/PanneauDemande.astro (1), components/app/SaisieMotif.astro (1), pages/clients/index.astro (1), pages/regles.astro (1) |
| `--space-300` | tokens.css | 27 | layouts/App.astro (7), styles/app.css (5), pages/exceptions.astro (3), components/app/EntreeJournal.astro (2), pages/journal.astro (2), styles/base.css (2), components/Bouton.astro (1), components/app/BadgePriorite.astro (1), components/app/BarreApp.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1), pages/clients/[id].astro (1) |
| `--text-sm-size` | tokens.css | 22 | styles/app.css (5), components/app/BarreApp.astro (2), components/app/EntreeJournal.astro (2), components/app/LigneDemande.astro (2), pages/clients/[id].astro (2), components/app/BlocRegle.astro (1), components/app/CarteChiffre.astro (1), components/app/CarteRegle.astro (1), components/app/ListeFaits.astro (1), components/app/SaisieMotif.astro (1), layouts/App.astro (1), pages/clients/index.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--space-150` | local | 21 | components/app/BarreApp.astro (2), components/app/BlocRegle.astro (2), components/app/CarteRegle.astro (2), components/app/LigneDemande.astro (2), components/app/NavigationApp.astro (2), styles/app.css (2), components/app/ChoixDecision.astro (1), components/app/EntreeJournal.astro (1), components/app/SaisieMotif.astro (1), layouts/App.astro (1), pages/clients/[id].astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--text-sm-line` | tokens.css | 21 | styles/app.css (5), components/app/BarreApp.astro (2), components/app/LigneDemande.astro (2), pages/clients/[id].astro (2), components/app/BlocRegle.astro (1), components/app/CarteChiffre.astro (1), components/app/CarteRegle.astro (1), components/app/EntreeJournal.astro (1), components/app/ListeFaits.astro (1), components/app/SaisieMotif.astro (1), layouts/App.astro (1), pages/clients/index.astro (1), pages/regles.astro (1), styles/base.css (1) |
| `--color-text-secondary` | tokens.css | 20 | pages/clients/index.astro (3), components/app/BarreApp.astro (2), components/app/LigneDemande.astro (2), pages/clients/[id].astro (2), pages/exceptions.astro (2), components/Etiquette.astro (1), components/app/BlocRegle.astro (1), components/app/CarteChiffre.astro (1), components/app/CarteRegle.astro (1), components/app/EntreeJournal.astro (1), components/app/ListeFaits.astro (1), components/app/PanneauDemande.astro (1), layouts/App.astro (1), styles/base.css (1) |
| `--color-text-primary` | tokens.css | 19 | styles/app.css (4), components/app/NavigationApp.astro (3), components/app/SaisieMotif.astro (2), styles/base.css (2), components/Bouton.astro (1), components/app/BadgePriorite.astro (1), components/app/BarreApp.astro (1), components/app/BlocRegle.astro (1), components/app/CarteRegle.astro (1), components/app/LigneDemande.astro (1), pages/clients/index.astro (1), pages/regles.astro (1) |
| `--radius-full` | tokens.css | 16 | components/app/BarreApp.astro (4), components/app/CarteChiffre.astro (2), components/app/CarteRegle.astro (2), styles/app.css (2), styles/base.css (2), components/Bouton.astro (1), components/app/BadgePriorite.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1) |
| `--text-xs-line` | tokens.css | 14 | pages/clients/[id].astro (2), pages/clients/index.astro (2), pages/exceptions.astro (2), components/Etiquette.astro (1), components/app/BadgePriorite.astro (1), components/app/EntreeJournal.astro (1), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), components/app/PanneauDemande.astro (1), components/app/SaisieMotif.astro (1), pages/regles.astro (1) |
| `--text-xs-size` | tokens.css | 14 | pages/clients/[id].astro (2), pages/clients/index.astro (2), pages/exceptions.astro (2), components/Etiquette.astro (1), components/app/BadgePriorite.astro (1), components/app/EntreeJournal.astro (1), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), components/app/PanneauDemande.astro (1), components/app/SaisieMotif.astro (1), pages/regles.astro (1) |
| `--color-bg-subtle` | tokens.css | 13 | components/app/CarteRegle.astro (3), styles/app.css (3), components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), components/app/SaisieMotif.astro (1), components/app/Squelette.astro (1), pages/clients/index.astro (1) |
| `--color-border-default` | tokens.css | 12 | pages/clients/[id].astro (4), components/Etiquette.astro (1), components/app/CarteChiffre.astro (1), components/app/ListeFaits.astro (1), components/app/NavigationApp.astro (1), layouts/App.astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1), pages/regles.astro (1) |
| `--space-600` | tokens.css | 11 | components/app/BarreApp.astro (5), components/app/NavigationApp.astro (3), components/app/Squelette.astro (1), layouts/App.astro (1), styles/app.css (1) |
| `--color-bg-glass` | tokens.css | 9 | styles/app.css (3), components/app/BarreApp.astro (2), components/app/LigneDemande.astro (2), components/app/NavigationApp.astro (1), pages/clients/index.astro (1) |
| `--target-min` | tokens.css | 9 | styles/app.css (4), components/app/CarteRegle.astro (3), components/app/LigneDemande.astro (1), pages/clients/index.astro (1) |
| `--color-border-strong` | tokens.css | 8 | styles/app.css (2), components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/BlocRegle.astro (1), components/app/CarteRegle.astro (1), components/app/NavigationApp.astro (1), components/app/SaisieMotif.astro (1) |
| `--text-md-line` | tokens.css | 8 | components/app/LigneDemande.astro (2), styles/app.css (2), components/Bouton.astro (1), components/app/EntreeJournal.astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--color-border-glass` | tokens.css | 7 | styles/app.css (3), components/app/BarreApp.astro (1), components/app/LigneDemande.astro (1), components/app/NavigationApp.astro (1), pages/clients/index.astro (1) |
| `--space-400` | tokens.css | 7 | components/app/CarteRegle.astro (5), components/app/Squelette.astro (1), pages/clients/[id].astro (1) |
| `--text-md-size` | tokens.css | 7 | components/app/LigneDemande.astro (2), styles/app.css (2), components/Bouton.astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--color-bg-page` | tokens.css | 6 | components/app/NavigationApp.astro (2), styles/base.css (2), components/app/BadgePriorite.astro (1), styles/app.css (1) |
| `--radius-lg` | tokens.css | 6 | components/app/LigneDemande.astro (2), pages/clients/index.astro (2), components/app/NavigationApp.astro (1), styles/app.css (1) |
| `--color-state-danger-text` | tokens.css | 5 | components/app/SaisieMotif.astro (2), pages/clients/[id].astro (2), components/app/EtatErreur.astro (1) |
| `--space-1600` | tokens.css | 5 | pages/exceptions.astro (2), pages/clients/[id].astro (1), pages/clients/index.astro (1), styles/app.css (1) |
| `--color-accent-default` | tokens.css | 4 | components/Bouton.astro (1), components/app/BarreApp.astro (1), components/app/CarteRegle.astro (1), components/app/LigneDemande.astro (1) |
| `--color-focus-ring` | tokens.css | 4 | components/app/CarteRegle.astro (1), components/app/LigneDemande.astro (1), pages/clients/index.astro (1), styles/base.css (1) |
| `--figure-sm-weight` | tokens.css | 4 | components/app/LigneDemande.astro (2), components/app/ListeFaits.astro (1), pages/clients/index.astro (1) |
| `--radius-sm` | tokens.css | 4 | components/Etiquette.astro (1), components/app/CarteRegle.astro (1), components/app/NavigationApp.astro (1), components/app/Squelette.astro (1) |
| `--space-500` | tokens.css | 4 | components/app/BarreApp.astro (2), pages/exceptions.astro (1), styles/app.css (1) |
| `--space-800` | tokens.css | 4 | components/app/Squelette.astro (1), pages/clients/[id].astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1) |
| `--radius-md` | tokens.css | 3 | components/app/BlocRegle.astro (1), components/app/SaisieMotif.astro (1), styles/app.css (1) |
| `--size-row-header` | tokens.css | 3 | pages/clients/[id].astro (1), pages/clients/index.astro (1), pages/exceptions.astro (1) |
| `--text-sm-weight` | tokens.css | 3 | pages/clients/index.astro (3) |
| `--col-commande` | local | 2 | pages/exceptions.astro (2) |
| `--col-echeance` | local | 2 | pages/exceptions.astro (2) |
| `--colonnes-file` | local | 2 | components/app/LigneDemande.astro (1), pages/exceptions.astro (1) |
| `--color-accent-text` | tokens.css | 2 | components/app/BlocRegle.astro (1), styles/app.css (1) |
| `--color-bg-surface` | tokens.css | 2 | components/app/NavigationApp.astro (1), styles/app.css (1) |
| `--color-gauge-fill` | tokens.css | 2 | components/app/CarteChiffre.astro (1), pages/clients/[id].astro (1) |
| `--color-text-on-accent` | tokens.css | 2 | components/Bouton.astro (1), components/app/BarreApp.astro (1) |
| `--figure-lg-size` | tokens.css | 2 | components/app/CarteChiffre.astro (2) |
| `--figure-md-size` | tokens.css | 2 | components/app/CarteChiffre.astro (1), pages/exceptions.astro (1) |
| `--font-text` | tokens.css | 2 | styles/base.css (2) |
| `--grid-mobile-margin` | tokens.css | 2 | components/app/NavigationApp.astro (1), layouts/App.astro (1) |
| `--size-row-interactive` | tokens.css | 2 | components/app/LigneDemande.astro (1), pages/clients/index.astro (1) |
| `--space-1200` | tokens.css | 2 | components/app/SaisieMotif.astro (1), layouts/App.astro (1) |
| `--text-md-family` | tokens.css | 2 | components/Bouton.astro (1), styles/app.css (1) |
| `--title-md-line` | tokens.css | 2 | components/app/PanneauDemande.astro (1), layouts/App.astro (1) |
| `--title-md-size` | tokens.css | 2 | components/app/PanneauDemande.astro (1), layouts/App.astro (1) |
| `--title-sm-family` | tokens.css | 2 | components/app/BarreApp.astro (1), pages/clients/[id].astro (1) |
| `--title-sm-line` | tokens.css | 2 | components/app/BarreApp.astro (1), pages/clients/[id].astro (1) |
| `--title-sm-size` | tokens.css | 2 | components/app/BarreApp.astro (1), pages/clients/[id].astro (1) |
| `--title-sm-weight` | tokens.css | 2 | components/app/BarreApp.astro (1), pages/clients/[id].astro (1) |
| `--colonnes-clients` | local | 1 | pages/clients/index.astro (1) |
| `--color-accent-hover` | tokens.css | 1 | components/Bouton.astro (1) |
| `--color-disabled-bg` | tokens.css | 1 | components/Bouton.astro (1) |
| `--color-disabled-text` | tokens.css | 1 | components/Bouton.astro (1) |
| `--color-state-accepted-bg` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-accepted-text` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-pending-bg` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-pending-text` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-refused-bg` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-refused-text` | tokens.css | 1 | styles/base.css (1) |
| `--color-state-success-text` | tokens.css | 1 | pages/clients/[id].astro (1) |
| `--color-state-warning-text` | tokens.css | 1 | pages/regles.astro (1) |
| `--figure-lg-line` | tokens.css | 1 | components/app/CarteChiffre.astro (1) |
| `--figure-lg-tracking` | tokens.css | 1 | components/app/CarteChiffre.astro (1) |
| `--figure-lg-weight` | tokens.css | 1 | components/app/CarteChiffre.astro (1) |
| `--figure-md-line` | tokens.css | 1 | pages/exceptions.astro (1) |
| `--figure-md-weight` | tokens.css | 1 | pages/exceptions.astro (1) |
| `--figure-numeric` | tokens.css | 1 | styles/base.css (1) |
| `--grid-desktop-viewport` | tokens.css | 1 | layouts/App.astro (1) |
| `--part` | local | 1 | pages/clients/[id].astro (1) |
| `--radius-xl` | tokens.css | 1 | styles/app.css (1) |
| `--size-row-static` | tokens.css | 1 | pages/clients/[id].astro (1) |
| `--space-1000` | tokens.css | 1 | layouts/App.astro (1) |
| `--space-250` | local | 1 | components/app/PanneauDemande.astro (1) |
| `--text-xs-weight` | tokens.css | 1 | components/Etiquette.astro (1) |
| `--title-lg-family` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-line` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-size` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-tracking` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-lg-weight` | tokens.css | 1 | layouts/App.astro (1) |
| `--title-md-family` | tokens.css | 1 | components/app/PanneauDemande.astro (1) |
| `--title-md-weight` | tokens.css | 1 | components/app/PanneauDemande.astro (1) |
