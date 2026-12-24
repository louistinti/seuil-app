# Correspondance des tokens

Fichier généré par `npm run ds:correspondance` à partir de `src/styles/tokens.css`. Le raisonnement est dans [proposition.md](proposition.md). Le script vérifie que `tokens.css` contient ces noms et aucun autre.

- 165 tokens d'origine, tous présents ci-dessous, avec la même valeur.
- 151 gardent leur nom.
- 6 sont devenus l'alias, au niveau métier, d'un nom neutre du cœur (`success`, `danger`, `warning`).
- 8 sont marqués dépréciés, et restent en place.
- 40 tokens ont été ajoutés, en plus de ces 6 noms neutres : 211 en tout.

Les valeurs sont résolues. La colonne Usages compte les `var()` de `src/`.

## Couche primitive

| Nom | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom dans le cœur | Décision | Usages |
|---|---|---|---|---|---|---|---|
| `--neutral-0` | `#FFFFFF` |  | `neutral.0` | color | le même | conservé | 0 |
| `--neutral-50` | `#F3F4F4` |  | `neutral.50` | color | le même | conservé | 0 |
| `--neutral-100` | `#E8EAEA` |  | `neutral.100` | color | le même | conservé | 0 |
| `--neutral-200` | `#D9DCDD` |  | `neutral.200` | color | le même | conservé | 0 |
| `--neutral-300` | `#BFC4C6` |  | `neutral.300` | color | le même | conservé | 0 |
| `--neutral-400` | `#A0A7AA` |  | `neutral.400` | color | le même | conservé | 0 |
| `--neutral-500` | `#7A8285` |  | `neutral.500` | color | le même | conservé | 0 |
| `--neutral-600` | `#565D60` |  | `neutral.600` | color | le même | conservé | 0 |
| `--neutral-700` | `#2F3537` |  | `neutral.700` | color | le même | conservé | 0 |
| `--neutral-800` | `#1C2022` |  | `neutral.800` | color | le même | conservé | 0 |
| `--neutral-900` | `#121516` |  | `neutral.900` | color | le même | conservé | 0 |
| `--neutral-950` | `#0A0C0D` |  | `neutral.950` | color | le même | conservé | 0 |
| `--cyan-50` | `#E5F8FD` |  | `cyan.50` | color | le même | conservé | 0 |
| `--cyan-100` | `#C2EEFA` |  | `cyan.100` | color | le même | conservé | 0 |
| `--cyan-200` | `#8DE2F7` |  | `cyan.200` | color | le même | conservé | 0 |
| `--cyan-300` | `#45D3F5` |  | `cyan.300` | color | le même | conservé | 0 |
| `--cyan-400` | `#1AC4EE` |  | `cyan.400` | color | le même | conservé | 0 |
| `--cyan-500` | `#00B8E6` |  | `cyan.500` | color | le même | conservé | 0 |
| `--cyan-600` | `#00A3CC` |  | `cyan.600` | color | le même | conservé | 0 |
| `--cyan-700` | `#00819F` |  | `cyan.700` | color | le même | conservé | 0 |
| `--cyan-800` | `#00667F` |  | `cyan.800` | color | le même | conservé | 0 |
| `--cyan-900` | `#064150` |  | `cyan.900` | color | le même | conservé | 0 |
| `--cyan-950` | `#03212A` |  | `cyan.950` | color | le même | conservé | 0 |
| `--green-100` | `#DFF3EA` |  | `green.100` | color | le même | conservé | 0 |
| `--green-300` | `#5FE0A8` |  | `green.300` | color | le même | conservé | 0 |
| `--green-500` | `#1F9D6E` |  | `green.500` | color | le même | conservé | 0 |
| `--green-700` | `#0B6B4A` |  | `green.700` | color | le même | conservé | 0 |
| `--red-100` | `#FBE7E4` |  | `red.100` | color | le même | conservé | 0 |
| `--red-300` | `#FF8A80` |  | `red.300` | color | le même | conservé | 0 |
| `--red-500` | `#D9443A` |  | `red.500` | color | le même | conservé | 0 |
| `--red-700` | `#B3261E` |  | `red.700` | color | le même | conservé | 0 |
| `--amber-100` | `#FAEFD6` |  | `amber.100` | color | le même | conservé | 0 |
| `--amber-300` | `#F5C451` |  | `amber.300` | color | le même | conservé | 0 |
| `--amber-500` | `#C98A0A` |  | `amber.500` | color | le même | conservé | 0 |
| `--amber-700` | `#8A5A00` |  | `amber.700` | color | le même | conservé | 0 |
| `--font-display` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `font.display` | fontFamily | le même | conservé | 0 |
| `--font-text` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `font.text` | fontFamily | le même | conservé | 2 |
| `--font-mono` | `'Geist Mono', ui-monospace, Menlo, monospace` |  | `font.mono` | fontFamily | le même | conservé | 0 |
| `--space-050` | `4px` |  | `space.050` | dimension | le même | conservé | 37 |
| `--space-100` | `8px` |  | `space.100` | dimension | le même | conservé | 55 |
| `--space-200` | `16px` |  | `space.200` | dimension | le même | conservé | 44 |
| `--space-300` | `24px` |  | `space.300` | dimension | le même | conservé | 31 |
| `--space-400` | `32px` |  | `space.400` | dimension | le même | conservé | 5 |
| `--space-500` | `40px` |  | `space.500` | dimension | le même | conservé | 5 |
| `--space-600` | `48px` |  | `space.600` | dimension | le même | conservé | 7 |
| `--space-800` | `64px` |  | `space.800` | dimension | le même | conservé | 4 |
| `--space-1000` | `80px` |  | `space.1000` | dimension | le même | conservé | 1 |
| `--space-1200` | `96px` |  | `space.1200` | dimension | le même | conservé | 2 |
| `--space-1600` | `128px` |  | `space.1600` | dimension | le même | conservé | 9 |
| `--radius-sm` | `8px` |  | `radius.sm` | dimension | le même | conservé | 5 |
| `--radius-md` | `12px` |  | `radius.md` | dimension | le même | conservé | 4 |
| `--radius-lg` | `16px` |  | `radius.lg` | dimension | le même | conservé | 6 |
| `--radius-xl` | `24px` |  | `radius.xl` | dimension | le même | conservé | 2 |
| `--radius-2xl` | `32px` |  | `radius.2xl` | dimension | le même | conservé | 0 |
| `--radius-full` | `999px` |  | `radius.full` | dimension | le même | conservé | 17 |
| `--shadow-sm` | `0 2px 8px rgb(18 21 22 / 0.06)` |  | `shadow.sm` | shadow | le même | conservé | 0 |
| `--shadow-md` | `0 8px 24px rgb(18 21 22 / 0.08)` |  | `shadow.md` | shadow | le même | conservé | 0 |
| `--shadow-lg` | `0 24px 56px rgb(18 21 22 / 0.16)` |  | `shadow.lg` | shadow | le même | conservé | 3 |
| `--blur-glass` | `24px` |  | `blur.glass` | dimension | le même | conservé | 1 |
| `--blur-halo` | `40px` |  | `blur.halo` | dimension | le même | déprécié : halo retiré le 20 novembre 2026, sans usage | 0 |

## Couche sémantique

| Nom | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom dans le cœur | Décision | Usages |
|---|---|---|---|---|---|---|---|
| `--color-bg-page` | `#F3F4F4` | `#121516` | `color.bg.page` | color | le même | conservé | 7 |
| `--color-bg-surface` | `#FFFFFF` | `#1C2022` | `color.bg.surface` | color | le même | conservé | 7 |
| `--color-bg-subtle` | `#E8EAEA` | `#2F3537` | `color.bg.subtle` | color | le même | conservé | 15 |
| `--color-bg-glass` | `rgb(255 255 255 / 0.60)` | `rgb(255 255 255 / 0.08)` | `color.bg.glass` | color | le même | conservé | 10 |
| `--color-text-primary` | `#121516` | `#F3F4F4` | `color.text.primary` | color | le même | conservé | 20 |
| `--color-text-secondary` | `#565D60` | `#BFC4C6` | `color.text.secondary` | color | le même | conservé | 21 |
| `--color-text-on-accent` | `#03212A` | `#03212A` | `color.text.on-accent` | color | le même | conservé | 2 |
| `--color-border-default` | `#D9DCDD` | `#2F3537` | `color.border.default` | color | le même | conservé | 12 |
| `--color-border-strong` | `#7A8285` | `#7A8285` | `color.border.strong` | color | le même | conservé | 9 |
| `--color-border-glass` | `rgb(255 255 255 / 0.80)` | `rgb(255 255 255 / 0.14)` | `color.border.glass` | color | le même | conservé | 7 |
| `--color-accent-default` | `#00B8E6` | `#45D3F5` | `color.accent.default` | color | le même | conservé | 4 |
| `--color-accent-hover` | `#00A3CC` | `#8DE2F7` | `color.accent.hover` | color | le même | conservé | 1 |
| `--color-accent-text` | `#00667F` | `#45D3F5` | `color.accent.text` | color | le même | conservé | 2 |
| `--color-focus-ring` | `#121516` | `#FFFFFF` | `color.focus.ring` | color | le même | conservé | 5 |
| `--color-state-accepted-text` | `#0B6B4A` | `#5FE0A8` | `color.state.success.text` | color | `--color-state-success-text` | alias, au niveau métier, du nom neutre du cœur | 1 |
| `--color-state-accepted-bg` | `#DFF3EA` | `rgb(95 224 168 / 0.14)` | `color.state.success.bg` | color | `--color-state-success-bg` | alias, au niveau métier, du nom neutre du cœur | 1 |
| `--color-state-refused-text` | `#B3261E` | `#FF8A80` | `color.state.danger.text` | color | `--color-state-danger-text` | alias, au niveau métier, du nom neutre du cœur | 1 |
| `--color-state-refused-bg` | `#FBE7E4` | `rgb(255 138 128 / 0.14)` | `color.state.danger.bg` | color | `--color-state-danger-bg` | alias, au niveau métier, du nom neutre du cœur | 1 |
| `--color-state-pending-text` | `#8A5A00` | `#F5C451` | `color.state.warning.text` | color | `--color-state-warning-text` | alias, au niveau métier, du nom neutre du cœur | 1 |
| `--color-state-pending-bg` | `#FAEFD6` | `rgb(245 196 81 / 0.14)` | `color.state.warning.bg` | color | `--color-state-warning-bg` | alias, au niveau métier, du nom neutre du cœur | 1 |
| `--color-disabled-bg` | `#D9DCDD` | `#2F3537` | `color.disabled.bg` | color | le même | conservé | 1 |
| `--color-disabled-text` | `#7A8285` | `#7A8285` | `color.disabled.text` | color | le même | conservé | 1 |
| `--color-halo` | `rgb(0 184 230 / 0.45)` | `rgb(69 211 245 / 0.10)` | `color.halo` | color | le même | déprécié : halo retiré le 20 novembre 2026, sans usage | 0 |
| `--display-xl-size` | `5rem` |  | `display.xl.size` | dimension | le même | conservé | 0 |
| `--display-xl-line` | `5.5rem` |  | `display.xl.line` | dimension | le même | conservé | 0 |
| `--display-xl-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `display.xl.family` | fontFamily | le même | conservé | 0 |
| `--display-xl-weight` | `500` |  | `display.xl.weight` | fontWeight | le même | conservé | 0 |
| `--display-xl-tracking` | `-0.02em` |  | `display.xl.tracking` | number | le même | conservé | 0 |
| `--display-lg-size` | `4.5rem` |  | `display.lg.size` | dimension | le même | conservé | 0 |
| `--display-lg-line` | `5rem` |  | `display.lg.line` | dimension | le même | conservé | 0 |
| `--display-lg-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `display.lg.family` | fontFamily | le même | conservé | 0 |
| `--display-lg-weight` | `500` |  | `display.lg.weight` | fontWeight | le même | conservé | 0 |
| `--display-lg-tracking` | `-0.02em` |  | `display.lg.tracking` | number | le même | conservé | 0 |
| `--display-md-size` | `3.5rem` |  | `display.md.size` | dimension | le même | conservé | 0 |
| `--display-md-line` | `4rem` |  | `display.md.line` | dimension | le même | conservé | 0 |
| `--display-md-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `display.md.family` | fontFamily | le même | conservé | 0 |
| `--display-md-weight` | `500` |  | `display.md.weight` | fontWeight | le même | conservé | 0 |
| `--display-md-tracking` | `-0.02em` |  | `display.md.tracking` | number | le même | conservé | 0 |
| `--title-xl-size` | `3rem` |  | `title.xl.size` | dimension | le même | conservé | 0 |
| `--title-xl-line` | `3.5rem` |  | `title.xl.line` | dimension | le même | conservé | 0 |
| `--title-xl-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.xl.family` | fontFamily | le même | conservé | 0 |
| `--title-xl-weight` | `500` |  | `title.xl.weight` | fontWeight | le même | conservé | 0 |
| `--title-xl-tracking` | `-0.01em` |  | `title.xl.tracking` | number | le même | conservé | 0 |
| `--title-lg-size` | `2.5rem` |  | `title.lg.size` | dimension | le même | conservé | 1 |
| `--title-lg-line` | `3rem` |  | `title.lg.line` | dimension | le même | conservé | 1 |
| `--title-lg-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.lg.family` | fontFamily | le même | conservé | 1 |
| `--title-lg-weight` | `500` |  | `title.lg.weight` | fontWeight | le même | conservé | 1 |
| `--title-lg-tracking` | `-0.01em` |  | `title.lg.tracking` | number | le même | conservé | 1 |
| `--title-md-size` | `2rem` |  | `title.md.size` | dimension | le même | conservé | 2 |
| `--title-md-line` | `2.5rem` |  | `title.md.line` | dimension | le même | conservé | 2 |
| `--title-md-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.md.family` | fontFamily | le même | conservé | 1 |
| `--title-md-weight` | `500` |  | `title.md.weight` | fontWeight | le même | conservé | 1 |
| `--title-md-tracking` | `0` |  | `title.md.tracking` | number | le même | conservé | 0 |
| `--title-sm-size` | `1.5rem` |  | `title.sm.size` | dimension | le même | conservé | 3 |
| `--title-sm-line` | `2rem` |  | `title.sm.line` | dimension | le même | conservé | 3 |
| `--title-sm-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.sm.family` | fontFamily | le même | conservé | 3 |
| `--title-sm-weight` | `600` |  | `title.sm.weight` | fontWeight | le même | conservé | 4 |
| `--title-sm-tracking` | `0` |  | `title.sm.tracking` | number | le même | conservé | 1 |
| `--text-lg-size` | `1.25rem` |  | `text.lg.size` | dimension | le même | conservé | 0 |
| `--text-lg-line` | `1.75rem` |  | `text.lg.line` | dimension | le même | conservé | 0 |
| `--text-lg-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.lg.family` | fontFamily | le même | conservé | 0 |
| `--text-lg-weight` | `400` |  | `text.lg.weight` | fontWeight | le même | conservé | 0 |
| `--text-lg-tracking` | `0` |  | `text.lg.tracking` | number | le même | conservé | 0 |
| `--text-md-size` | `1rem` |  | `text.md.size` | dimension | le même | conservé | 10 |
| `--text-md-line` | `1.5rem` |  | `text.md.line` | dimension | le même | conservé | 11 |
| `--text-md-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.md.family` | fontFamily | le même | conservé | 2 |
| `--text-md-weight` | `400` |  | `text.md.weight` | fontWeight | le même | conservé | 0 |
| `--text-md-tracking` | `0` |  | `text.md.tracking` | number | le même | conservé | 0 |
| `--text-sm-size` | `0.875rem` |  | `text.sm.size` | dimension | le même | conservé | 27 |
| `--text-sm-line` | `1.25rem` |  | `text.sm.line` | dimension | le même | conservé | 26 |
| `--text-sm-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.sm.family` | fontFamily | le même | conservé | 0 |
| `--text-sm-weight` | `400` |  | `text.sm.weight` | fontWeight | le même | conservé | 3 |
| `--text-sm-tracking` | `0` |  | `text.sm.tracking` | number | le même | conservé | 0 |
| `--text-xs-size` | `0.75rem` |  | `text.xs.size` | dimension | le même | conservé | 11 |
| `--text-xs-line` | `1rem` |  | `text.xs.line` | dimension | le même | conservé | 11 |
| `--text-xs-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.xs.family` | fontFamily | le même | conservé | 0 |
| `--text-xs-weight` | `500` |  | `text.xs.weight` | fontWeight | le même | conservé | 1 |
| `--text-xs-tracking` | `0` |  | `text.xs.tracking` | number | le même | conservé | 0 |
| `--figure-lg-size` | `2.5rem` |  | `figure.lg.size` | dimension | le même | conservé | 2 |
| `--figure-lg-line` | `3rem` |  | `figure.lg.line` | dimension | le même | conservé | 1 |
| `--figure-lg-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `figure.lg.family` | fontFamily | le même | conservé | 0 |
| `--figure-lg-weight` | `500` |  | `figure.lg.weight` | fontWeight | le même | conservé | 1 |
| `--figure-lg-tracking` | `-0.02em` |  | `figure.lg.tracking` | number | le même | conservé | 1 |
| `--figure-md-size` | `1.5rem` |  | `figure.md.size` | dimension | le même | conservé | 2 |
| `--figure-md-line` | `2rem` |  | `figure.md.line` | dimension | le même | conservé | 1 |
| `--figure-md-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `figure.md.family` | fontFamily | le même | conservé | 0 |
| `--figure-md-weight` | `500` |  | `figure.md.weight` | fontWeight | le même | conservé | 1 |
| `--figure-md-tracking` | `0` |  | `figure.md.tracking` | number | le même | conservé | 0 |
| `--figure-sm-size` | `0.875rem` |  | `figure.sm.size` | dimension | le même | conservé | 0 |
| `--figure-sm-line` | `1.25rem` |  | `figure.sm.line` | dimension | le même | conservé | 0 |
| `--figure-sm-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `figure.sm.family` | fontFamily | le même | conservé | 0 |
| `--figure-sm-weight` | `500` |  | `figure.sm.weight` | fontWeight | le même | conservé | 4 |
| `--figure-sm-tracking` | `0` |  | `figure.sm.tracking` | number | le même | conservé | 0 |
| `--figure-numeric` | `tabular-nums` |  | `figure.numeric` | hors DTCG | le même | conservé | 1 |
| `--grid-desktop-viewport` | `1440px` |  | `grid.desktop.viewport` | dimension | le même | conservé | 1 |
| `--grid-desktop-columns` | `12` |  | `grid.desktop.columns` | number | le même | déprécié : sans usage, décrit la maquette et non le site | 0 |
| `--grid-desktop-gutter` | `24px` |  | `grid.desktop.gutter` | dimension | le même | déprécié : sans usage, égal à --space-300 | 0 |
| `--grid-desktop-margin` | `64px` |  | `grid.desktop.margin` | dimension | le même | conservé | 0 |
| `--grid-desktop-container` | `1312px` |  | `grid.desktop.container` | dimension | le même | déprécié : sans usage, égal à la largeur moins deux marges | 0 |
| `--grid-mobile-viewport` | `390px` |  | `grid.mobile.viewport` | dimension | le même | déprécié : sans usage, largeur de maquette | 0 |
| `--grid-mobile-columns` | `4` |  | `grid.mobile.columns` | number | le même | déprécié : sans usage, décrit la maquette et non le site | 0 |
| `--grid-mobile-gutter` | `16px` |  | `grid.mobile.gutter` | dimension | le même | déprécié : sans usage, égal à --space-200 | 0 |
| `--grid-mobile-margin` | `16px` |  | `grid.mobile.margin` | dimension | le même | conservé | 7 |
| `--target-min` | `44px` |  | `target.min` | dimension | le même | conservé | 11 |

## Couche composant

| Nom | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom dans le cœur | Décision | Usages |
|---|---|---|---|---|---|---|---|
| `--color-gauge-fill` | `#00819F` | `#45D3F5` | `color.gauge.fill` | color | le même | conservé | 2 |

## Tokens ajoutés

| Nom | Couche | Type | Valeur | Usage |
|---|---|---|---|---|
| `--size-row-header` | sémantique | dimension | `40px` | en-tête de tableau |
| `--size-row-static` | sémantique | dimension | `48px` | ligne de tableau qu'on lit |
| `--size-row-interactive` | sémantique | dimension | `56px` | ligne de tableau qu'on ouvre, en minimum |
| `--color-gauge-danger` | composant | color | `#B3261E` | remplissage de la jauge au-delà de la limite |
| `--space-150` | primitive | dimension | `12px` | 12 px des maquettes, avant dérivé de base.css |
| `--space-250` | primitive | dimension | `20px` | 20 px des maquettes, avant dérivé de base.css |
| `--space-350` | primitive | dimension | `28px` | 28 px des maquettes, avant dérivé de base.css |
| `--weight-regular` | primitive | fontWeight | `400` | `font-weight: 400` |
| `--weight-medium` | primitive | fontWeight | `500` | `font-weight: 500` |
| `--weight-semibold` | primitive | fontWeight | `600` | `font-weight: 600` |
| `--border-thin` | primitive | dimension | `1px` | bordures et filets de 1 px |
| `--border-thick` | primitive | dimension | `2px` | focus, erreur, filet d'étape |
| `--alpha-white-08` | primitive | color | `rgb(255 255 255 / 0.08)` | fond de verre, produit |
| `--alpha-white-14` | primitive | color | `rgb(255 255 255 / 0.14)` | bordure de verre, produit |
| `--alpha-white-60` | primitive | color | `rgb(255 255 255 / 0.60)` | fond de verre, clair |
| `--alpha-white-80` | primitive | color | `rgb(255 255 255 / 0.80)` | bordure de verre, clair |
| `--alpha-neutral-900-92` | primitive | color | `rgb(18 21 22 / 0.92)` | `color-mix()` du simulateur |
| `--alpha-green-300-14` | primitive | color | `rgb(95 224 168 / 0.14)` | fond de badge, produit |
| `--alpha-red-300-14` | primitive | color | `rgb(255 138 128 / 0.14)` | fond de badge, produit |
| `--alpha-amber-300-14` | primitive | color | `rgb(245 196 81 / 0.14)` | fond de badge, produit |
| `--color-bg-inverse` | sémantique | color | `#121516` | fond inversé, aucun composant ne le lit encore |
| `--color-text-inverse` | sémantique | color | `#F3F4F4` | texte sur fond inversé, aucun composant ne le lit encore |
| `--size-control-2xs` | sémantique | dimension | `24px` | Étiquette, badge de priorité |
| `--size-control-xs` | sémantique | dimension | `28px` | badge d'état |
| `--size-control-sm` | sémantique | dimension | `32px` | bloc de règle modifiable et son bouton de retrait |
| `--size-control-md` | sémantique | dimension | `40px` | bouton compact, sur desktop |
| `--size-control-lg` | sémantique | dimension | `48px` | bouton, champ de recherche, lien de navigation |
| `--size-control-xl` | sémantique | dimension | `56px` | grande commande, aucun composant ne le lit encore |
| `--size-icon-sm` | sémantique | dimension | `14px` | icône de badge |
| `--size-icon-md` | sémantique | dimension | `16px` | icône courante |
| `--size-icon-lg` | sémantique | dimension | `20px` | grande icône, aucun composant ne la lit encore |
| `--measure-title` | sémantique | dimension | `880px` | largeur maximale d'un titre |
| `--measure-text` | sémantique | dimension | `640px` | largeur maximale d'un texte courant |
| `--layer-menu` | sémantique | number | `5` | `z-index` du menu mobile |
| `--layer-floating` | sémantique | number | `10` | `z-index` du lien d'évitement |
| `--duration-fast` | primitive | duration | `150ms` | survol, changement de couleur |
| `--duration-base` | primitive | duration | `200ms` | ouverture et fermeture, aucun composant ne le lit encore |
| `--duration-slow` | primitive | duration | `250ms` | déplacement d'une ligne, tracé d'une icône |
| `--easing-standard` | primitive | cubicBezier | `cubic-bezier(0.25, 0.1, 0.25, 1)` | même courbe que `ease` |
| `--tracking-caps` | sémantique | number | `0.08em` | interlettrage des capitales, aucun composant ne le lit encore |
