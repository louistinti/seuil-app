# Architecture des tokens : proposition

Statut : l'étape 1 du passage est faite (`tokens.css` et `tokens.json` sont générés, mêmes valeurs). L'étape 2 est faite. Un second thème, neutre, existe dans `themes/neutre/`. Le reste est une proposition à relire. Ce document a été écrit dans le repo du site, d'où vient ce design system : les comptages, les numéros d'écart et les mentions du site datent de ce moment. L'[inventaire](../inventaire/inventaire.md) porte sur l'outil. La liste complète des noms est dans la [correspondance](correspondance.md).

Deux documents complètent celui-ci : le [classement des composants](classement-composants.md), outils métier d'abord, et [ce qui change pour les agents IA](agents-ia.md) (fiches, commande de vérification, second thème, mesures).

## En bref

1. **Trois couches.** Primitives (valeurs brutes), sémantiques (rôles), composants (rares). Un composant ne lit jamais une primitive de couleur.
2. **Les noms actuels restent.** 151 noms sur 165 sont inchangés, 8 sont marqués dépréciés sans être retirés, 6 noms d'état reçoivent un équivalent neutre dans le cœur et gardent leur nom au niveau métier. `tokens.css` garde donc ses 165 variables et en gagne 46 pour l'instant.
3. **Une seule source.** Des fichiers JSON au format DTCG 2025.10, d'où Style Dictionary tire `tokens.css` et `tokens.json`. Plus personne ne modifie ces deux fichiers à la main.
4. **Le thème est une instance.** Le cœur fixe la liste des rôles. Un thème leur donne des valeurs. Un thème incomplet fait échouer le build.
5. **Trois niveaux de dossiers.** Cœur neutre, composants métier de décision, thème Seuil. Le cœur ne contient ni texte ni règle de Seuil.

## Les trois couches

| Couche | Rôle | Qui la lit | Exemple |
|---|---|---|---|
| Primitive | Une valeur brute, sans intention | Les tokens sémantiques | `--neutral-900`, `--space-200` |
| Sémantique | Un rôle, qui change avec le thème | Les composants | `--color-text-primary` |
| Composant | Une valeur propre à un seul composant | Ce composant | `--color-gauge-fill` |

**Espacements, rayons, ombres, flous, graisses et durées : exception assumée.** Ces échelles n'ont pas de couche sémantique. Elles ne changent pas entre clair et sombre, et `--space-200` dit déjà ce qu'il faut savoir. Un composant les lit directement. Créer `--space-carte-interieur` pour chaque cas ajouterait des noms sans ajouter de décision.

Aujourd'hui, 8 usages lisent une primitive de couleur depuis un composant (écart 30). C'est ce qui empêcherait un second thème de recolorer la navigation, les panneaux et le bandeau.

## Exemples réels

Les extraits reprennent des valeurs de Seuil.

### Primitives

```json
{
  "neutral": {
    "$type": "color",
    "50": { "$value": { "colorSpace": "srgb", "components": [0.9529, 0.9569, 0.9569], "hex": "#F3F4F4" } },
    "900": { "$value": { "colorSpace": "srgb", "components": [0.0706, 0.0824, 0.0863], "hex": "#121516" } }
  },
  "alpha": {
    "$type": "color",
    "white-60": { "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.6, "hex": "#FFFFFF" } }
  },
  "space": {
    "$type": "dimension",
    "150": { "$value": { "value": 12, "unit": "px" }, "$description": "Entre icône et libellé, entre deux lignes de liste." }
  }
}
```

### Sémantiques, une valeur par thème

```json
{
  "color": {
    "$type": "color",
    "bg": {
      "page": { "$value": "{neutral.50}", "$description": "Fond de la page." },
      "glass": { "$value": "{alpha.white-60}" }
    }
  }
}
```

La version sombre du même fichier ne contient que les rôles qui changent : `"page": { "$value": "{neutral.900}" }`.

### Composant

```json
{
  "color": {
    "$type": "color",
    "gauge": {
      "fill": { "$value": "{cyan.700}", "$description": "Remplissage de la jauge, 3:1 sur la piste. Sombre : {cyan.300}." }
    }
  }
}
```

La jauge est le seul composant de Seuil dont une couleur ne correspond à aucun rôle partagé : l'accent clair n'atteint pas 3:1 sur la piste.

### Ce que le CSS généré donne

```css
:root {
  --neutral-50: #F3F4F4;
  --color-bg-page: var(--neutral-50);
}

[data-theme="produit"] {
  --color-bg-page: var(--neutral-900);
}
```

C'est la forme actuelle de `tokens.css`. `src/lib/partage.ts`, qui lit ce fichier pour fabriquer les images de partage, continue de fonctionner à une condition : un bloc `:root {` et un bloc `[data-theme="produit"] {` uniques, avec ces sélecteurs exacts.

## Arborescence

```
design-system/
  AGENTS.md                       règles de génération et index des composants
  coeur/
    tokens/
      primitives.tokens.json      espacements, graisses, traits, durées
      typographie.tokens.json     tailles et rôles de texte, police prise dans le thème
      grille.tokens.json          grille et cible tactile
      roles.json                  liste des rôles que tout thème doit remplir
    composants/
      badge-statut/               badge-statut.css, .json (fiche), .html (exemple)
      tableau/  jauge/  bouton/  champ/  ...
  metier/
    tokens/
      decision.tokens.json        accepted, refused, pending : alias des rôles du cœur
    composants/
      bloc-regle/  carte-decision/  badge-decision/  ...
      ligne-file/  entree-journal/  saisie-motif/    places prévues, après le prototype
  themes/
    seuil/
      primitives.tokens.json      neutres, cyan, vert, rouge, ambre, rayons, ombres, polices
      clair.tokens.json
      sombre.tokens.json          sélecteur [data-theme="produit"]
    neutre/
      primitives.tokens.json  clair.tokens.json  sombre.tokens.json
  outils/
    build.ts                      Style Dictionary et fiches : écrit genere/ et src/styles/
    verifier.ts                   commande de vérification
  genere/                         CSS, export JSON, fiches Markdown : jamais modifié à la main
  inventaire/  contrastes/  architecture/
```

**Les dépendances vont dans un seul sens.** Le métier lit le cœur. Un thème donne des valeurs aux rôles, sans connaître les composants. Le site utilise les trois.

**Les textes et les règles de Seuil ne sont dans aucun des trois.** « Envoyée à l'analyste », le seuil de 110 % et les clients restent dans `src/data/simulateur.json`. Les composants les reçoivent en paramètre. Aujourd'hui, ce n'est pas le cas : `Badge.astro` choisit sa couleur en comparant le texte « Acceptée ».

**Les noms de décision passent au niveau métier.** `accepted`, `refused` et `pending` décrivent une décision, pas une marque. Placés dans le métier, ils servent à tous les thèmes : `--color-state-accepted-text` devient un alias de `--color-state-success-text`.

Le sélecteur sombre est une option du thème. Seuil garde `data-theme="produit"`, qui a un sens dans ce site. Le thème neutre utilise `data-theme="sombre"`, et accepte aussi `produit` pour afficher les écrans de Seuil sans les modifier.

## Ce que l'essai de Style Dictionary a montré

Essai fait avec la version 5.8.1, hors du repo, sur un extrait de ces fichiers.

| Point | Résultat |
|---|---|
| Couleurs et dimensions au format objet de DTCG 2025.10 | Lues sans transformation maison |
| Alias entre couches | Conservés en `var(--…)` avec `outputReferences` |
| Noms | Le chemin `color.bg.page` donne `--color-bg-page` : les noms actuels sortent tels quels |
| Thème sombre | Un fichier par thème, avec son sélecteur. Style Dictionary avertit que les primitives sont dans un autre bloc ; c'est voulu |
| Ombres | Couleur écrite en pourcentages arrondis (`rgb(7.06% 8.24% 8.63%)`). Une petite transformation maison écrira les valeurs exactes |
| Module Resolver de DTCG (thèmes déclarés en JSON) | Absent de Style Dictionary à ce jour, d'après le [ticket de suivi](https://github.com/style-dictionary/style-dictionary/issues/1590). Les thèmes sont donc gérés par le build |

**Une erreur avalée.** Si une transformation maison échoue, Style Dictionary 5.8.1 continue et écrit `[object Object]` dans le CSS. `build.ts` refait donc chaque conversion de son côté, pour que l'erreur arrête la génération.

## Trois limites du format DTCG

- **Interlettrage.** Une dimension DTCG s'exprime en `px` ou en `rem`, pas en `em`. `-0.02em` devient un nombre (`-0.02`), et le build ajoute l'unité.
- **`tabular-nums`.** Aucun type DTCG ne convient. `--figure-numeric` est ajouté par `build.ts`, hors des sources DTCG.
- **Seuils de mise en page.** Une requête `@media` n'accepte pas `var()`. 768, 1024 et 1280 px seront documentés, et le lint refusera toute autre valeur.

## Deux pièges à éviter

**Un alias déclaré dans `:root` seul ne suit pas le thème.** Une variable CSS est résolue à l'endroit où elle est déclarée. Vérifié dans Chromium : avec `--ancien: var(--nouveau)` dans `:root`, un conteneur sombre reçoit la valeur claire. Les alias d'état sont donc écrits dans chaque bloc de thème, et les tokens de composant le seront aussi. Un test compare la valeur de chaque nom dans chaque thème.

**« Jamais utilisé » ne veut pas dire inutile.** 48 tokens n'ont aucun usage dans le site, mais le prototype produit en emploie déjà plusieurs (`--figure-md-*`, `--space-1000`, `--space-1600`). Aucun token n'est supprimé avant la fusion de son travail et un nouvel inventaire.

## Passage sans casse

Chaque étape est au moins un commit séparé, vérifié par les captures à tolérance zéro.

1. **Même contenu, généré. Fait.** `npm run ds:tokens` écrit `tokens.css` et `tokens.json` avec les mêmes 165 noms. Un test compare chaque valeur résolue à celle d'avant, dans les deux thèmes.
2. **Ajouts. Faite.** Les noms d'état neutres, les tailles, les espacements (`--space-150`, `--space-250` et `--space-350` gardent leur nom), les graisses, les traits, les voiles, les rôles inversés, les plans, les durées, la courbe et l'interlettrage des capitales sont là. Rien n'est renommé.
3. **Valeurs en dur de l'outil. Faite** pour toutes celles qu'un token pouvait remplacer. Les transitions lisent les tokens de durée.
4. **Lint. Faite.** `npm run ds:ecarts`, lancé par la CI, refuse une nouvelle valeur en dur ou une nouvelle primitive de couleur dans un composant. Les exceptions et leurs raisons sont dans [exceptions.json](../outils/exceptions.json), pas dans le code.
5. **Dépréciés.** Retrait après un nouvel inventaire de tout le repo, prototype compris.

L'extraction des composants suit l'ordre du [classement](classement-composants.md).

## Choix faits le 17 décembre 2026

- **Noms d'état.** Dans le cœur, `success`, `danger` et `warning`. `accepted`, `refused` et `pending` restent au niveau métier, pour les décisions seulement. Une erreur de champ s'écrit avec `danger`.
- **Lignes de tableau.** 48 px pour une ligne qu'on lit, 56 px au minimum pour une ligne qu'on ouvre.

## Choix à confirmer

- **Rayons et ombres dans le thème, pas dans le cœur.** Ils portent le caractère visuel autant que la couleur. Conséquence : chaque thème doit les définir.
