# Classement des composants

Statut : proposition à relire, rien n'est déplacé. Le design system vise d'abord les outils métier de décision : file de demandes, fiche client, éditeur de règles, journal d'audit. Les pages marketing viennent ensuite.

## Deux questions séparées

**Où va le composant ?** C'est son niveau.

| Niveau | Contenu | Test |
|---|---|---|
| Cœur | Composants sans métier | Sa fiche s'écrit sans les mots demande, règle, décision, motif, limite |
| Métier | Composants d'un outil de décision | Sa fiche a besoin d'un de ces mots, mais pas de ceux de Seuil |
| Seuil | Thème, textes, règles de crédit, pages | Il cite un seuil de 110 %, un libellé exact ou une page du site |

**Quand le faire ?** C'est sa priorité. Un composant du cœur peut être prioritaire : le tableau sert à la file, au journal et à la fiche client.

Sens des dépendances : le métier lit le cœur, Seuil lit les deux, jamais l'inverse. La commande de vérification refusera un import dans l'autre sens.

## Priorité 1 : outils métier

Le bouton, le champ et l'icône en font partie, bien qu'ils servent aussi au site : on ne décide pas d'une demande sans bouton, et un motif s'écrit dans un champ.

| Composant | Niveau | Code actuel | À régler avant l'extraction |
|---|---|---|---|
| Badge d'état | Cœur (statut), métier (décision) | Site | `Badge.astro` compare le texte « Acceptée » et affiche l'horloge pour tout libellé inconnu. Le cœur reçoit un ton et un texte ; le métier associe ton et décision |
| Étiquette | Cœur | Site | Rien |
| Tableau | Cœur | Site | Deux variantes, statique et interactive. Colonnes hors de la fiche. Hauteur de ligne : 48 px en statique, 56 px au minimum en interactif |
| Carte de chiffre | Cœur | Site et prototype | Deux variantes, nue et carte |
| Jauge | Cœur | Site et prototype | Codée deux fois. Au-delà de sa borne, elle n'affiche jamais de pourcentage ; la phrase de remplacement vient de l'écran |
| Panneau de données | Cœur | Site | Lit `--neutral-900` directement (écart 30). Garder le conteneur. Alertes et Portefeuille deviennent des exemples |
| Liste de faits | Cœur | Prototype | Rien, la fiche est dans `composants.md` |
| Bouton | Cœur | Site | Ne rend que des liens (écart 31). Trois tailles : 40, 44 et 48 px |
| Champ texte et liste déroulante | Cœur | Site | Codé trois fois (écart 32). Ajouter le texte d'aide, la saisie sur plusieurs lignes et l'état désactivé |
| Chip de choix | Cœur | Site | Rien |
| Icône | Cœur | Site | La fiche est dans `composants.md`. Le prototype ajoute cinq tracés |
| Navigation latérale et barre du haut | Cœur | Prototype | Entrées, logo et personne connectée passés en paramètres |
| Squelette | Cœur | Prototype | Formes à décrire par l'écran |
| État vide et état d'erreur | Cœur | Prototype | Le texte d'erreur parle du journal : à passer en paramètre |
| Bloc règle | Métier | Site et prototype | Recopié dans le prototype, qui lit le moteur de Seuil. Recevoir le nom, le libellé et les conditions |
| Carte de décision | Métier | Dans le simulateur | À sortir du simulateur. Le halo, retiré du site, disparaît de la fiche |
| Bouton d'interface | Produit | Prototype | Le temps de comparer deux interfaces : part avec celle qui n'est pas gardée |
| Jauge d'exposition | Métier | Prototype | Encours, commande et limite. Sa fiche a besoin de ces trois mots |
| Badge de priorité | Métier | Prototype | Texte en dur. Fond plein ou contour : à trancher |
| Échéance | Métier | Dans la ligne de file | À sortir comme composant |
| Ligne de file | Métier | Prototype | Lit la limite et l'usage du crédit : les colonnes deviennent un paramètre |
| Panneau de demande | Métier | Prototype | Assemblage d'autres composants : à livrer plutôt comme exemple d'écran |
| Saisie de motif | Métier | Prototype | Longueur minimale et messages passés en paramètres |
| Entrée de journal | Métier | Prototype | Deux variantes, décision et action sur une règle |
| Carte de règle | Métier | Prototype | Partage ses blocs avec le rédacteur de règle : un seul composant de bloc pour les deux |

Les composants du prototype sont lus dans un travail en cours, pas encore relu ni fusionné. Leur ligne peut changer.

## Priorité 2 : pages marketing

Ces composants restent dans `src/` pour l'instant. Ceux du cœur y entrent quand une deuxième page, hors de Seuil, en a besoin.

| Composant | Niveau probable |
|---|---|
| Lien fléché, Liste à coches, Item de FAQ, Carte de contenu, Étape numérotée, Précision, Entête de section, Bouton « revenir en haut » | Cœur |
| Navigation du site, Pied de page, Bandeau d'appel à l'action, Carte de formule, Tuile d'intégration, Emplacement, Capture produit, Formulaire de démo | Seuil |
| Simulateur de décision, Rédacteur de règle en langage naturel | Seuil. Ce sont des démonstrations assemblées à partir des composants de la priorité 1 |

## Ordre d'extraction

1. Reprendre la section « Écrans du produit » de `composants.md` comme point de départ des fiches métier.
2. Extraire un composant par commit, vérifié par les captures de référence.
3. Remplacer d'abord les doublons : bloc règle, jauge, carte de chiffre.
