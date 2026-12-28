---
paths:
  - "src/lib/**"
  - "src/data/**"
  - "docs/politique-credit.md"
---

# Logique et données

- Le journal est la seule source d'état : la file, les compteurs et les fiches en sont déduits. Ne pas garder un second état.
- `decision-dom.ts`, `dom.ts`, `confirmation.ts`, `mouvement.ts`, `suggestions.ts`, `interface.ts` et `stockage.ts` touchent au navigateur. Les autres fichiers de `src/lib/` sont des fonctions pures et le restent.
- Une règle de crédit change : `src/data/simulateur.json` (seuils, `cas_attendus`, `cas_aux_bornes`), `docs/politique-credit.md`, puis `regle_en_modification` dans `src/data/app.json` si c'est la règle 2.
- Le libellé d'une règle change : `src/data/app.json` d'abord. `noms_regles`, `libelles_regles` et `pour_qui_decide` y remplacent ceux de `simulateur.json`, écrits pour le site.
- La forme d'une entrée du journal change : les entrées déjà enregistrées doivent encore s'afficher (`entreeLisible` dans `stockage.ts`).
- `src/data/donnees-produit.json` ne sert qu'à `app.test.ts`, qui vérifie que les chiffres sont ceux des panneaux du site.

## Copies venues du site

`simulateur.ts`, `simulateur-affichage.ts`, `regle-langage-naturel.ts`, `typo.ts`, `icones.ts` et les JSON, sauf `app.json`, viennent du site, et l'app a sa propre version. Une modification ici n'y change rien. Si un seuil, un client ou une règle change, dire dans la réponse que le site affiche encore l'ancienne valeur, sans aller le lire ni le modifier.
