# Correspondance entre noms actuels et noms proposés

Fichier généré par `npm run ds:correspondance` à partir de `src/styles/tokens.css`. Le raisonnement est dans [proposition.md](proposition.md). Proposition : rien n'est appliqué.

- 165 tokens actuels, tous présents ci-dessous.
- 151 gardent leur nom.
- 6 reçoivent un nom neutre dans le cœur ; le niveau métier garde aussi le nom actuel.
- 8 sont marqués dépréciés, et restent en place.
- 36 tokens s'ajoutent.

Les valeurs sont résolues. La colonne Usages compte les `var()` du site, hors prototype produit.

## Couche primitive

| Nom actuel | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom proposé | Décision | Usages |
|---|---|---|---|---|---|---|---|
| `--neutral-0` | `#FFFFFF` |  | `neutral.0` | color | inchangé | conservé | 0 |
| `--neutral-50` | `#F3F4F4` |  | `neutral.50` | color | inchangé | conservé | 0 |
| `--neutral-100` | `#E8EAEA` |  | `neutral.100` | color | inchangé | conservé | 0 |
| `--neutral-200` | `#D9DCDD` |  | `neutral.200` | color | inchangé | conservé | 0 |
| `--neutral-300` | `#BFC4C6` |  | `neutral.300` | color | inchangé | conservé | 0 |
| `--neutral-400` | `#A0A7AA` |  | `neutral.400` | color | inchangé | conservé | 0 |
| `--neutral-500` | `#7A8285` |  | `neutral.500` | color | inchangé | conservé | 0 |
| `--neutral-600` | `#565D60` |  | `neutral.600` | color | inchangé | conservé | 0 |
| `--neutral-700` | `#2F3537` |  | `neutral.700` | color | inchangé | conservé | 0 |
| `--neutral-800` | `#1C2022` |  | `neutral.800` | color | inchangé | conservé | 0 |
| `--neutral-900` | `#121516` |  | `neutral.900` | color | inchangé | conservé | 0 |
| `--neutral-950` | `#0A0C0D` |  | `neutral.950` | color | inchangé | conservé | 0 |
| `--cyan-50` | `#E5F8FD` |  | `cyan.50` | color | inchangé | conservé | 0 |
| `--cyan-100` | `#C2EEFA` |  | `cyan.100` | color | inchangé | conservé | 0 |
| `--cyan-200` | `#8DE2F7` |  | `cyan.200` | color | inchangé | conservé | 0 |
| `--cyan-300` | `#45D3F5` |  | `cyan.300` | color | inchangé | conservé | 0 |
| `--cyan-400` | `#1AC4EE` |  | `cyan.400` | color | inchangé | conservé | 0 |
| `--cyan-500` | `#00B8E6` |  | `cyan.500` | color | inchangé | conservé | 0 |
| `--cyan-600` | `#00A3CC` |  | `cyan.600` | color | inchangé | conservé | 0 |
| `--cyan-700` | `#00819F` |  | `cyan.700` | color | inchangé | conservé | 0 |
| `--cyan-800` | `#00667F` |  | `cyan.800` | color | inchangé | conservé | 0 |
| `--cyan-900` | `#064150` |  | `cyan.900` | color | inchangé | conservé | 0 |
| `--cyan-950` | `#03212A` |  | `cyan.950` | color | inchangé | conservé | 0 |
| `--green-100` | `#DFF3EA` |  | `green.100` | color | inchangé | conservé | 0 |
| `--green-300` | `#5FE0A8` |  | `green.300` | color | inchangé | conservé | 0 |
| `--green-500` | `#1F9D6E` |  | `green.500` | color | inchangé | conservé | 0 |
| `--green-700` | `#0B6B4A` |  | `green.700` | color | inchangé | conservé | 0 |
| `--red-100` | `#FBE7E4` |  | `red.100` | color | inchangé | conservé | 0 |
| `--red-300` | `#FF8A80` |  | `red.300` | color | inchangé | conservé | 0 |
| `--red-500` | `#D9443A` |  | `red.500` | color | inchangé | conservé | 0 |
| `--red-700` | `#B3261E` |  | `red.700` | color | inchangé | conservé | 0 |
| `--amber-100` | `#FAEFD6` |  | `amber.100` | color | inchangé | conservé | 0 |
| `--amber-300` | `#F5C451` |  | `amber.300` | color | inchangé | conservé | 0 |
| `--amber-500` | `#C98A0A` |  | `amber.500` | color | inchangé | conservé | 0 |
| `--amber-700` | `#8A5A00` |  | `amber.700` | color | inchangé | conservé | 0 |
| `--font-display` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `font.display` | fontFamily | inchangé | conservé | 0 |
| `--font-text` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `font.text` | fontFamily | inchangé | conservé | 2 |
| `--font-mono` | `'Geist Mono', ui-monospace, Menlo, monospace` |  | `font.mono` | fontFamily | inchangé | conservé | 0 |
| `--space-050` | `4px` |  | `space.050` | dimension | inchangé | conservé | 25 |
| `--space-100` | `8px` |  | `space.100` | dimension | inchangé | conservé | 45 |
| `--space-200` | `16px` |  | `space.200` | dimension | inchangé | conservé | 37 |
| `--space-300` | `24px` |  | `space.300` | dimension | inchangé | conservé | 27 |
| `--space-400` | `32px` |  | `space.400` | dimension | inchangé | conservé | 7 |
| `--space-500` | `40px` |  | `space.500` | dimension | inchangé | conservé | 6 |
| `--space-600` | `48px` |  | `space.600` | dimension | inchangé | conservé | 11 |
| `--space-800` | `64px` |  | `space.800` | dimension | inchangé | conservé | 3 |
| `--space-1000` | `80px` |  | `space.1000` | dimension | inchangé | conservé | 1 |
| `--space-1200` | `96px` |  | `space.1200` | dimension | inchangé | conservé | 2 |
| `--space-1600` | `128px` |  | `space.1600` | dimension | inchangé | conservé | 3 |
| `--radius-sm` | `8px` |  | `radius.sm` | dimension | inchangé | conservé | 4 |
| `--radius-md` | `12px` |  | `radius.md` | dimension | inchangé | conservé | 3 |
| `--radius-lg` | `16px` |  | `radius.lg` | dimension | inchangé | conservé | 4 |
| `--radius-xl` | `24px` |  | `radius.xl` | dimension | inchangé | conservé | 1 |
| `--radius-2xl` | `32px` |  | `radius.2xl` | dimension | inchangé | conservé | 0 |
| `--radius-full` | `999px` |  | `radius.full` | dimension | inchangé | conservé | 15 |
| `--shadow-sm` | `0 2px 8px rgb(18 21 22 / 0.06)` |  | `shadow.sm` | shadow | inchangé | conservé | 0 |
| `--shadow-md` | `0 8px 24px rgb(18 21 22 / 0.08)` |  | `shadow.md` | shadow | inchangé | conservé | 0 |
| `--shadow-lg` | `0 24px 56px rgb(18 21 22 / 0.16)` |  | `shadow.lg` | shadow | inchangé | conservé | 0 |
| `--blur-glass` | `24px` |  | `blur.glass` | dimension | inchangé | conservé | 0 |
| `--blur-halo` | `40px` |  | `blur.halo` | dimension | inchangé | déprécié : halo retiré le 20 novembre 2026, sans usage | 0 |

## Couche sémantique

| Nom actuel | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom proposé | Décision | Usages |
|---|---|---|---|---|---|---|---|
| `--color-bg-page` | `#F3F4F4` | `#121516` | `color.bg.page` | color | inchangé | conservé | 6 |
| `--color-bg-surface` | `#FFFFFF` | `#1C2022` | `color.bg.surface` | color | inchangé | conservé | 2 |
| `--color-bg-subtle` | `#E8EAEA` | `#2F3537` | `color.bg.subtle` | color | inchangé | conservé | 11 |
| `--color-bg-glass` | `rgb(255 255 255 / 0.60)` | `rgb(255 255 255 / 0.08)` | `color.bg.glass` | color | inchangé | conservé | 8 |
| `--color-text-primary` | `#121516` | `#F3F4F4` | `color.text.primary` | color | inchangé | conservé | 18 |
| `--color-text-secondary` | `#565D60` | `#A0A7AA` | `color.text.secondary` | color | inchangé | conservé | 17 |
| `--color-text-on-accent` | `#03212A` | `#03212A` | `color.text.on-accent` | color | inchangé | conservé | 2 |
| `--color-border-default` | `#D9DCDD` | `#2F3537` | `color.border.default` | color | inchangé | conservé | 11 |
| `--color-border-strong` | `#7A8285` | `#7A8285` | `color.border.strong` | color | inchangé | conservé | 8 |
| `--color-border-glass` | `rgb(255 255 255 / 0.80)` | `rgb(255 255 255 / 0.14)` | `color.border.glass` | color | inchangé | conservé | 6 |
| `--color-accent-default` | `#00B8E6` | `#45D3F5` | `color.accent.default` | color | inchangé | conservé | 4 |
| `--color-accent-hover` | `#00A3CC` | `#8DE2F7` | `color.accent.hover` | color | inchangé | conservé | 1 |
| `--color-accent-text` | `#00667F` | `#45D3F5` | `color.accent.text` | color | inchangé | conservé | 2 |
| `--color-focus-ring` | `#121516` | `#FFFFFF` | `color.focus.ring` | color | inchangé | conservé | 3 |
| `--color-state-accepted-text` | `#0B6B4A` | `#5FE0A8` | `color.state.success.text` | color | `--color-state-success-text` | nom neutre ajouté dans le cœur, nom actuel gardé au niveau métier | 2 |
| `--color-state-accepted-bg` | `#DFF3EA` | `rgb(95 224 168 / 0.14)` | `color.state.success.bg` | color | `--color-state-success-bg` | nom neutre ajouté dans le cœur, nom actuel gardé au niveau métier | 1 |
| `--color-state-refused-text` | `#B3261E` | `#FF8A80` | `color.state.danger.text` | color | `--color-state-danger-text` | nom neutre ajouté dans le cœur, nom actuel gardé au niveau métier | 5 |
| `--color-state-refused-bg` | `#FBE7E4` | `rgb(255 138 128 / 0.14)` | `color.state.danger.bg` | color | `--color-state-danger-bg` | nom neutre ajouté dans le cœur, nom actuel gardé au niveau métier | 1 |
| `--color-state-pending-text` | `#8A5A00` | `#F5C451` | `color.state.warning.text` | color | `--color-state-warning-text` | nom neutre ajouté dans le cœur, nom actuel gardé au niveau métier | 2 |
| `--color-state-pending-bg` | `#FAEFD6` | `rgb(245 196 81 / 0.14)` | `color.state.warning.bg` | color | `--color-state-warning-bg` | nom neutre ajouté dans le cœur, nom actuel gardé au niveau métier | 1 |
| `--color-disabled-bg` | `#D9DCDD` | `#2F3537` | `color.disabled.bg` | color | inchangé | conservé | 1 |
| `--color-disabled-text` | `#7A8285` | `#7A8285` | `color.disabled.text` | color | inchangé | conservé | 1 |
| `--color-halo` | `rgb(0 184 230 / 0.45)` | `rgb(69 211 245 / 0.10)` | `color.halo` | color | inchangé | déprécié : halo retiré le 20 novembre 2026, sans usage | 0 |
| `--display-xl-size` | `80px` |  | `display.xl.size` | dimension | inchangé | conservé | 0 |
| `--display-xl-line` | `88px` |  | `display.xl.line` | dimension | inchangé | conservé | 0 |
| `--display-xl-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `display.xl.family` | fontFamily | inchangé | conservé | 0 |
| `--display-xl-weight` | `500` |  | `display.xl.weight` | fontWeight | inchangé | conservé | 0 |
| `--display-xl-tracking` | `-0.02em` |  | `display.xl.tracking` | number | inchangé | conservé | 0 |
| `--display-lg-size` | `72px` |  | `display.lg.size` | dimension | inchangé | conservé | 0 |
| `--display-lg-line` | `80px` |  | `display.lg.line` | dimension | inchangé | conservé | 0 |
| `--display-lg-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `display.lg.family` | fontFamily | inchangé | conservé | 0 |
| `--display-lg-weight` | `500` |  | `display.lg.weight` | fontWeight | inchangé | conservé | 0 |
| `--display-lg-tracking` | `-0.02em` |  | `display.lg.tracking` | number | inchangé | conservé | 0 |
| `--display-md-size` | `56px` |  | `display.md.size` | dimension | inchangé | conservé | 0 |
| `--display-md-line` | `64px` |  | `display.md.line` | dimension | inchangé | conservé | 0 |
| `--display-md-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `display.md.family` | fontFamily | inchangé | conservé | 0 |
| `--display-md-weight` | `500` |  | `display.md.weight` | fontWeight | inchangé | conservé | 0 |
| `--display-md-tracking` | `-0.02em` |  | `display.md.tracking` | number | inchangé | conservé | 0 |
| `--title-xl-size` | `48px` |  | `title.xl.size` | dimension | inchangé | conservé | 0 |
| `--title-xl-line` | `56px` |  | `title.xl.line` | dimension | inchangé | conservé | 0 |
| `--title-xl-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.xl.family` | fontFamily | inchangé | conservé | 0 |
| `--title-xl-weight` | `500` |  | `title.xl.weight` | fontWeight | inchangé | conservé | 0 |
| `--title-xl-tracking` | `-0.01em` |  | `title.xl.tracking` | number | inchangé | conservé | 0 |
| `--title-lg-size` | `40px` |  | `title.lg.size` | dimension | inchangé | conservé | 1 |
| `--title-lg-line` | `48px` |  | `title.lg.line` | dimension | inchangé | conservé | 1 |
| `--title-lg-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.lg.family` | fontFamily | inchangé | conservé | 1 |
| `--title-lg-weight` | `500` |  | `title.lg.weight` | fontWeight | inchangé | conservé | 1 |
| `--title-lg-tracking` | `-0.01em` |  | `title.lg.tracking` | number | inchangé | conservé | 1 |
| `--title-md-size` | `32px` |  | `title.md.size` | dimension | inchangé | conservé | 2 |
| `--title-md-line` | `40px` |  | `title.md.line` | dimension | inchangé | conservé | 2 |
| `--title-md-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.md.family` | fontFamily | inchangé | conservé | 1 |
| `--title-md-weight` | `500` |  | `title.md.weight` | fontWeight | inchangé | conservé | 1 |
| `--title-md-tracking` | `0` |  | `title.md.tracking` | number | inchangé | conservé | 0 |
| `--title-sm-size` | `24px` |  | `title.sm.size` | dimension | inchangé | conservé | 2 |
| `--title-sm-line` | `32px` |  | `title.sm.line` | dimension | inchangé | conservé | 2 |
| `--title-sm-family` | `Urbanist, 'Helvetica Neue', Arial, sans-serif` |  | `title.sm.family` | fontFamily | inchangé | conservé | 2 |
| `--title-sm-weight` | `600` |  | `title.sm.weight` | fontWeight | inchangé | conservé | 2 |
| `--title-sm-tracking` | `0` |  | `title.sm.tracking` | number | inchangé | conservé | 0 |
| `--text-lg-size` | `20px` |  | `text.lg.size` | dimension | inchangé | conservé | 0 |
| `--text-lg-line` | `28px` |  | `text.lg.line` | dimension | inchangé | conservé | 0 |
| `--text-lg-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.lg.family` | fontFamily | inchangé | conservé | 0 |
| `--text-lg-weight` | `400` |  | `text.lg.weight` | fontWeight | inchangé | conservé | 0 |
| `--text-lg-tracking` | `0` |  | `text.lg.tracking` | number | inchangé | conservé | 0 |
| `--text-md-size` | `16px` |  | `text.md.size` | dimension | inchangé | conservé | 6 |
| `--text-md-line` | `24px` |  | `text.md.line` | dimension | inchangé | conservé | 7 |
| `--text-md-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.md.family` | fontFamily | inchangé | conservé | 2 |
| `--text-md-weight` | `400` |  | `text.md.weight` | fontWeight | inchangé | conservé | 0 |
| `--text-md-tracking` | `0` |  | `text.md.tracking` | number | inchangé | conservé | 0 |
| `--text-sm-size` | `14px` |  | `text.sm.size` | dimension | inchangé | conservé | 21 |
| `--text-sm-line` | `20px` |  | `text.sm.line` | dimension | inchangé | conservé | 20 |
| `--text-sm-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.sm.family` | fontFamily | inchangé | conservé | 0 |
| `--text-sm-weight` | `400` |  | `text.sm.weight` | fontWeight | inchangé | conservé | 0 |
| `--text-sm-tracking` | `0` |  | `text.sm.tracking` | number | inchangé | conservé | 0 |
| `--text-xs-size` | `12px` |  | `text.xs.size` | dimension | inchangé | conservé | 12 |
| `--text-xs-line` | `16px` |  | `text.xs.line` | dimension | inchangé | conservé | 12 |
| `--text-xs-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `text.xs.family` | fontFamily | inchangé | conservé | 0 |
| `--text-xs-weight` | `500` |  | `text.xs.weight` | fontWeight | inchangé | conservé | 1 |
| `--text-xs-tracking` | `0` |  | `text.xs.tracking` | number | inchangé | conservé | 0 |
| `--figure-lg-size` | `40px` |  | `figure.lg.size` | dimension | inchangé | conservé | 2 |
| `--figure-lg-line` | `48px` |  | `figure.lg.line` | dimension | inchangé | conservé | 1 |
| `--figure-lg-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `figure.lg.family` | fontFamily | inchangé | conservé | 0 |
| `--figure-lg-weight` | `500` |  | `figure.lg.weight` | fontWeight | inchangé | conservé | 1 |
| `--figure-lg-tracking` | `-0.02em` |  | `figure.lg.tracking` | number | inchangé | conservé | 1 |
| `--figure-md-size` | `24px` |  | `figure.md.size` | dimension | inchangé | conservé | 2 |
| `--figure-md-line` | `32px` |  | `figure.md.line` | dimension | inchangé | conservé | 1 |
| `--figure-md-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `figure.md.family` | fontFamily | inchangé | conservé | 0 |
| `--figure-md-weight` | `500` |  | `figure.md.weight` | fontWeight | inchangé | conservé | 1 |
| `--figure-md-tracking` | `0` |  | `figure.md.tracking` | number | inchangé | conservé | 0 |
| `--figure-sm-size` | `14px` |  | `figure.sm.size` | dimension | inchangé | conservé | 0 |
| `--figure-sm-line` | `20px` |  | `figure.sm.line` | dimension | inchangé | conservé | 0 |
| `--figure-sm-family` | `Geist, 'Helvetica Neue', Arial, sans-serif` |  | `figure.sm.family` | fontFamily | inchangé | conservé | 0 |
| `--figure-sm-weight` | `500` |  | `figure.sm.weight` | fontWeight | inchangé | conservé | 3 |
| `--figure-sm-tracking` | `0` |  | `figure.sm.tracking` | number | inchangé | conservé | 0 |
| `--figure-numeric` | `tabular-nums` |  | `figure.numeric` | hors DTCG | inchangé | conservé | 1 |
| `--grid-desktop-viewport` | `1440px` |  | `grid.desktop.viewport` | dimension | inchangé | conservé | 1 |
| `--grid-desktop-columns` | `12` |  | `grid.desktop.columns` | number | inchangé | déprécié : sans usage, décrit la maquette et non le site | 0 |
| `--grid-desktop-gutter` | `24px` |  | `grid.desktop.gutter` | dimension | inchangé | déprécié : sans usage, égal à --space-300 | 0 |
| `--grid-desktop-margin` | `64px` |  | `grid.desktop.margin` | dimension | inchangé | conservé | 0 |
| `--grid-desktop-container` | `1312px` |  | `grid.desktop.container` | dimension | inchangé | déprécié : sans usage, égal à la largeur moins deux marges | 0 |
| `--grid-mobile-viewport` | `390px` |  | `grid.mobile.viewport` | dimension | inchangé | déprécié : sans usage, largeur de maquette | 0 |
| `--grid-mobile-columns` | `4` |  | `grid.mobile.columns` | number | inchangé | déprécié : sans usage, décrit la maquette et non le site | 0 |
| `--grid-mobile-gutter` | `16px` |  | `grid.mobile.gutter` | dimension | inchangé | déprécié : sans usage, égal à --space-200 | 0 |
| `--grid-mobile-margin` | `16px` |  | `grid.mobile.margin` | dimension | inchangé | conservé | 2 |
| `--target-min` | `44px` |  | `target.min` | dimension | inchangé | conservé | 6 |

## Couche composant

| Nom actuel | Valeur claire | Valeur produit | Chemin DTCG | Type | Nom proposé | Décision | Usages |
|---|---|---|---|---|---|---|---|
| `--color-gauge-fill` | `#00819F` | `#45D3F5` | `color.gauge.fill` | color | inchangé | conservé | 2 |

## Tokens à ajouter

| Nom | Couche | Type | Valeur | Remplace |
|---|---|---|---|---|
| `--space-150` | primitive | dimension | `12px` | dérivé local de base.css, même nom |
| `--space-250` | primitive | dimension | `20px` | dérivé local de base.css, même nom |
| `--space-350` | primitive | dimension | `28px` | dérivé local de base.css, même nom |
| `--weight-regular` | primitive | fontWeight | `400` | `font-weight: 400` |
| `--weight-medium` | primitive | fontWeight | `500` | `font-weight: 500` |
| `--weight-semibold` | primitive | fontWeight | `600` | `font-weight: 600` |
| `--border-thin` | primitive | dimension | `1px` | bordures et filets de 1 px |
| `--border-thick` | primitive | dimension | `2px` | focus, erreur, filet d'étape |
| `--duration-fast` | primitive | duration | `150ms` | `0.15s` |
| `--duration-base` | primitive | duration | `200ms` | `0.2s` |
| `--duration-slow` | primitive | duration | `250ms` | `0.25s` |
| `--easing-standard` | primitive | cubicBezier | `cubic-bezier(0.25, 0.1, 0.25, 1)` | `ease`, qui vaut exactement cette courbe |
| `--alpha-white-08` | primitive | color | `rgb(255 255 255 / 0.08)` | fond de verre, produit |
| `--alpha-white-14` | primitive | color | `rgb(255 255 255 / 0.14)` | bordure de verre, produit |
| `--alpha-white-60` | primitive | color | `rgb(255 255 255 / 0.60)` | fond de verre, clair |
| `--alpha-white-80` | primitive | color | `rgb(255 255 255 / 0.80)` | bordure de verre, clair |
| `--alpha-neutral-900-92` | primitive | color | `rgb(18 21 22 / 0.92)` | `color-mix()` du simulateur |
| `--alpha-green-300-14` | primitive | color | `rgb(95 224 168 / 0.14)` | fond de badge, produit |
| `--alpha-red-300-14` | primitive | color | `rgb(255 138 128 / 0.14)` | fond de badge, produit |
| `--alpha-amber-300-14` | primitive | color | `rgb(245 196 81 / 0.14)` | fond de badge, produit |
| `--color-bg-inverse` | sémantique | color | clair `{neutral.900}`, produit `{neutral.50}` | `--neutral-900` de la navigation, fond des chips choisis |
| `--color-text-inverse` | sémantique | color | clair `{neutral.50}`, produit `{neutral.900}` | `--neutral-50` de la navigation, texte des chips choisis |
| `--size-control-2xs` | sémantique | dimension | `24px` | Étiquette, pastille d'étape |
| `--size-control-xs` | sémantique | dimension | `28px` | Badge |
| `--size-control-sm` | sémantique | dimension | `32px` | Badge et bloc de règle du rédacteur |
| `--size-control-md` | sémantique | dimension | `40px` | lien de navigation, bouton compact |
| `--size-control-lg` | sémantique | dimension | `48px` | Bouton, Champ |
| `--size-control-xl` | sémantique | dimension | `56px` | pilule de navigation |
| `--size-icon-sm` | sémantique | dimension | `14px` | icône de badge et d'erreur |
| `--size-icon-md` | sémantique | dimension | `16px` | icône courante |
| `--size-icon-lg` | sémantique | dimension | `20px` | icône de bouton rond |
| `--measure-title` | sémantique | dimension | `880px` | `--mesure-titre` de base.css, gardé en alias |
| `--measure-text` | sémantique | dimension | `640px` | `--mesure-texte` de base.css, gardé en alias |
| `--tracking-caps` | sémantique | number | `0.08em` | `--tracking-capitales` de base.css, gardé en alias |
| `--layer-menu` | sémantique | number | `5` | `z-index` du menu mobile |
| `--layer-floating` | sémantique | number | `10` | `z-index` du lien d'évitement et du bouton « revenir en haut » |
