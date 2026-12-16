# Un design system pensé d'abord pour les agents IA

Statut : proposition à relire. Seule la première version de la commande de vérification existe. Complète l'[architecture des tokens](proposition.md) et le [classement des composants](classement-composants.md). Sources lues le 16 décembre 2026.

## En bref

1. **Une source, peu de sorties.** Tokens DTCG et une fiche JSON par composant. Les sorties arrivent par étapes, en commençant par celles que le site ou un agent utilise vraiment.
2. **La commande de vérification passe en premier.** C'est la seule pièce qui corrige un agent au lieu de seulement l'informer.
3. **Contexte court, sans en attendre de miracle.** Tout `composants.md` pèse 22 Ko. Charger une fiche plutôt que l'ensemble aide, mais l'économie est bornée par ce chiffre.
4. **Second thème écrit à la main.** La dérivation depuis une couleur de marque vient ensuite, comme outil de départ.
5. **Pas de serveur MCP dans le premier lot.**

## 1. Une source, plusieurs sorties

| Élément | Écrit à la main ou généré | Étape |
|---|---|---|
| Tokens DTCG | Main | 1 |
| Fiche JSON, exemples HTML | Main | 1 |
| `tokens.css`, `tokens.json` | Généré | 1 |
| Fiches Markdown, index des composants | Généré | 1 |
| `AGENTS.md` | Main, avec l'index généré à l'intérieur | 1 |
| `llms.txt` | Généré | 2 |
| Skill de référence | Généré, à partir des mêmes fiches | 2 |
| Skill de composition d'écran | Main | 2 |
| `DESIGN.md` | Généré | 3, si un outil visé le lit |

**Contrôle.** L'intégration continue régénère tout et échoue si un fichier diffère. Chaque fichier généré porte en tête la commande qui le produit et la version du système.

**À reprendre de Web Awesome.** [Deux skills](https://webawesome.com/docs/ai/agent-skills) : une référence générée au build, une aide à la composition écrite à la main. Un script vérifie les liens, les tailles et les noms cités dans les deux. La page dit aussi que le reste des conseils de design est relu par une personne, et qu'une skill installée est une copie qui ne suit pas les mises à jour du paquet. D'où le numéro de version dans chaque sortie.

**`DESIGN.md` : utile en sortie, pas en source.** Le [format](https://github.com/google-labs-code/design.md) est en version `alpha`. Il a évolué : des groupes `light` et `dark` sont possibles, mais la spécification précise qu'ils n'ont aucun comportement. Un état se déclare comme une entrée de plus (`button-primary-hover`). Rien ne permet d'exiger une icône et un libellé. Son contrôleur vérifie en revanche les contrastes et les références cassées : il peut servir de second avis gratuit sur la sortie.

**Limite de cette approche.** `AGENTS.md`, `llms.txt` et la skill disent presque la même chose à des outils différents. Les trois d'un coup feraient trois textes à tester avant de savoir si le premier sert.

### Fiche d'un composant

JSON, validé par un schéma. Les phrases d'usage sont courtes, une par règle. L'exemple est un vrai fichier HTML, affiché par la page de démonstration et contrôlé par axe : un exemple écrit dans une chaîne JSON finirait par ne plus marcher.

```json
{
  "nom": "badge-statut",
  "niveau": "coeur",
  "role": "Dire l'état d'un élément en un coup d'œil.",
  "variantes": { "ton": ["success", "danger", "warning", "neutral"] },
  "etats": ["defaut"],
  "obligatoire": ["icone", "libelle"],
  "tokens": ["--color-state-success-text", "--color-state-success-bg", "--radius-full"],
  "usage": ["Pour une décision, prendre badge-decision (métier)."],
  "interdit": ["Un badge sans libellé.", "Une couleur d'état hors de ce composant."],
  "exemple": "badge-statut.html"
}
```

L'extrait cite trois tokens ; la fiche complète les cite tous, et le build vérifie que la liste est égale aux `var()` du CSS. Les valeurs de variante reprennent les mots des tokens : un agent n'a pas à deviner que « échec » correspond à `danger`.

## 2. Contexte court, chargé à la demande

**Ce que dit l'essai publié.** [L'article](https://dev.to/james-coombs/told-vs-known-the-one-variable-that-predicts-ai-design-tool-qualityproductivity-4f17) annonce n=9, sans dire si c'est par condition, et son auteur a construit l'outil qu'il évalue. Sur 30 points : 26,7 quand l'agent interroge les vrais composants, 16,4 avec la seule consigne « utilise le design system », soit autant que sans consigne. Le manifeste le plus dense fait le moins bon score, mais l'auteur précise que l'écart entre versions est plus petit que l'écart entre deux essais d'une même version.

**Ce que j'en garde.** Le résultat le plus net porte sur l'accès aux vrais noms, pas sur la longueur. Cela plaide pour un index exact et une commande qui refuse un nom inventé. Le budget de taille reste une bonne hygiène, sans preuve qu'il améliore le résultat.

**Ordres de grandeur chez Seuil.** `composants.md` : 22 Ko, 28 fiches, médiane 0,4 Ko, la plus longue 6 Ko (rédacteur de règle). `tokens.css` : 6,7 Ko.

| Fichier | Budget proposé | Chargé |
|---|---|---|
| `AGENTS.md`, index compris | 4 Ko | Toujours |
| Fiche Markdown d'un composant | 2 Ko | Si le composant sert |
| Liste des tokens par rôle | 5 Ko | Si l'agent écrit du CSS |

Le budget se mesure en octets : un script le vérifie sans dépendre du découpage en jetons d'un modèle. Ces valeurs sont des points de départ, à recaler après les mesures.

**Piège vérifié pour Claude Code.** D'après [sa documentation](https://code.claude.com/docs/en/memory#agents-md), il lit `AGENTS.md` depuis la version 2.1.277, mais l'ignore par défaut s'il trouve un `CLAUDE.md` dans le dossier de travail ou au-dessus. C'est le cas de ce repo. L'installation devra ajouter au `CLAUDE.md` existant une ligne qui l'importe (`@chemin/AGENTS.md`). Sans elle, une mesure « avec design system » pourrait tourner sans ses règles.

## 3. La commande de vérification

Un script Node, que l'agent lance lui-même et que l'intégration continue relancera. Il réutilise le lecteur de l'inventaire, qui lit déjà le CSS, les gabarits et les scripts Astro.

**Première version :** `npm run -s ds:verifier -- src/components/Bouton.astro`, ou sans chemin pour tout `src/`. Elle couvre les valeurs en dur, les tokens inconnus ou dépréciés et les primitives de couleur. Le reste du tableau est à faire. Elle n'est reliée ni au build ni aux tests du site. Sur `src/` aujourd'hui : 180 erreurs, dont 172 valeurs en dur et 8 primitives, et 43 ruptures admises à part.

| Contrôle | Fiabilité sur le code source |
|---|---|
| Valeur en dur | Bonne. Exceptions admises : `0`, `100%`, `1fr`, `auto`, ruptures documentées |
| Token inconnu ou déprécié | Complète pour un nom écrit en entier |
| Primitive de couleur dans un composant | Complète |
| Composant ou variante inconnus | Bonne avec un préfixe de classe réservé, à fixer avec le nom du système |
| Import du cœur vers le métier ou vers Seuil | Complète |
| État sans icône ni libellé | Partielle : un texte venu des données n'existe qu'au rendu |

Pour le dernier point, deux contrôles : sur le code, une couleur `--color-state-*` est refusée hors des composants qui la déclarent, ce qui oblige à passer par le badge. Sur la page rendue, un test Playwright vérifie l'icône et le texte de chaque état.

```json
{
  "fichiers": 1,
  "total": 2,
  "parRegle": { "valeur-en-dur": 2 },
  "rupturesAdmises": 0,
  "erreurs": [
    {
      "fichier": "src/components/Precision.astro",
      "ligne": 27,
      "regle": "valeur-en-dur",
      "trouve": "font-weight: 500",
      "utiliser": [],
      "note": "--text-sm-weight vaut 400, pas 500."
    },
    {
      "fichier": "src/components/Precision.astro",
      "ligne": 34,
      "regle": "valeur-en-dur",
      "trouve": "margin-top: 16px",
      "utiliser": ["--space-200"]
    }
  ]
}
```

Code de retour : 0 sans erreur, 1 avec erreurs, 2 si l'outil n'a pas pu tourner. Un chemin absent ou hors du périmètre donne 2 : il ne doit pas passer pour un fichier sans erreur.

**Indiquer le bon token est la partie difficile.** Sur les 215 valeurs en dur du site, 154 n'ont aucun token de même valeur, 38 en ont un seul et 23 plusieurs. Et une valeur égale ne suffit pas : `height: 48px` vaut `--space-600`, un espacement, alors que le bon nom, à venir, est `--size-control-lg`. La suggestion part donc de la propriété, puis de la valeur. S'il reste plusieurs candidats, elle les donne tous ; s'il n'y en a aucun, une note dit pourquoi. Sur `src/`, 9 erreurs sur 180 ont une suggestion. Ce nombre montera avec les tokens de l'étape 2.

**Ce que la commande ne voit pas.** Une carte refaite à la main avec les bons tokens passe le contrôle. Une mauvaise hiérarchie aussi. Le script protège la cohérence, la relecture protège le design.

**Contournement.** Un agent bloqué peut vouloir s'ajouter une exception. Il n'y en a pas dans la première version. Elles iront dans un fichier à part, chacune avec sa raison, et leur nombre figurera dans la sortie.

[Bronto UI](https://github.com/Ponchia/bronto-ui) a une commande proche : elle contrôle les noms de classe et les `var()` non résolus, avec une sortie JSON et un code de retour non nul. Son README ne cite aucun contrôle des valeurs en dur, des primitives ni des états.

## 4. Second thème : dérivé ou écrit à la main

| | Dérivé d'une couleur de marque | Écrit à la main |
|---|---|---|
| Vitesse | Immédiate | Une valeur à choisir par rôle et par thème |
| Contrastes | Garantis sur les seules paires que l'outil contrôle | Contrôlés par `ds:contrastes` |
| Couleurs d'état | À protéger : une marque rouge se confond avec « refusé » | Choisies face à la couleur de marque |
| Cas particuliers | Demande des exceptions par rôle | Naturel |
| Ce que cela prouve | Que le générateur marche | Que le cœur est indépendant de Seuil |

**Recommandation : thème neutre écrit à la main.** Il sert à prouver que le cœur ne dépend pas de Seuil, et un générateur ajouterait une seconde cause d'échec possible.

**Ce que montre Keel.** [Son moteur](https://github.com/rdaiven/keel/blob/main/tools/keel-system.mjs) impose 7:1 au texte principal et 4,5:1 au texte secondaire, sur le fond de page, et cherche 4,5:1 pour le texte posé sur les couleurs de marque. Il n'impose que 3:1 au texte atténué et aux couleurs succès, alerte et danger : trop peu pour le libellé d'un badge. Les bordures ne sont pas contrôlées. Un thème clair et un thème sombre sont deux ambiances séparées, pas une paire.

**Seuil donne déjà un cas qu'une règle simple manquerait** : l'accent clair n'atteint pas 3:1 sur la piste de la jauge, d'où `--color-gauge-fill`.

**Plus tard.** Un script propose une échelle de primitives depuis une ou deux couleurs, les écrit dans les fichiers du thème, puis `ds:contrastes` juge toutes les paires déclarées. Une personne relit et corrige. Les couleurs d'état ne viennent jamais de la marque.

## 5. Serveur MCP : pas maintenant

Un agent de code lit des fichiers. L'index, les fiches et la commande lui donnent les vrais noms. L'article cité obtient son meilleur score avec un serveur MCP, mais dit lui-même que la forme compte moins que l'accès structuré.

À réévaluer dans deux cas : un outil visé n'a pas accès aux fichiers du projet, ou l'index ne tient plus dans son budget.

## 6. Protocole de mesure, pour le lot suivant

Aucune mesure n'a été lancée.

| Condition | Point de départ |
|---|---|
| A. Sans design system | Projet vide qui se construit |
| B. Avec ce design system | Le même, système installé |
| C. Avec shadcn/ui et [sa skill officielle](https://ui.shadcn.com/docs/skills) | Projet React, Tailwind, `components.json` présent : la skill s'active sur ce fichier |

Au moins 5 sessions neuves par condition, soit 15. Même tâche, même modèle, même agent, mêmes limites d'arrêt. Le protocole est commité avant le premier essai.

Six règles pour que la comparaison tienne :

1. **Même fiche de marque pour tous** : couleurs, polices, rayons, capture. Sans elle, shadcn/ui perdrait sur l'écart visuel pour n'avoir pas reçu les couleurs.
2. **Des mesures communes aux trois** : axe, contrastes et taille des cibles sur la page rendue, débordement à 390 px, état avec icône et libellé. Notre commande ne connaît que notre système : son résultat est publié à part, pour B seulement.
3. **Une tâche absente des exemples.** La fiche client de Seuil sera publique : choisir un autre écran, et lancer les essais hors de ce repo.
4. **Jetons séparés** : entrée, sortie, cache écrit, cache lu. La documentation chargée compte.
5. **Tous les essais publiés**, échecs compris, avec chaque point, la médiane et l'étendue.
6. **Les différences restantes sont écrites** : C utilise React, B non, et le modèle connaît sans doute déjà shadcn/ui par son entraînement.

Si C fait aussi bien que B, c'est le résultat à publier.
