# Seuil, outil de décision : composants

Seuil est une entreprise fictive, conçue comme démonstration. Ce document accompagne `tokens.css`, `tokens.json` et `simulateur.json`.

## Conventions

- **Thèmes.** L'outil est sombre : `data-theme="produit"` est posé sur la page. Le thème clair (`:root`) existe dans les tokens, aucun écran ne l'utilise.
- **Tokens.** Les noms ci-dessous sont ceux de `tokens.css`. Aucune valeur en dur dans les composants.
- **États.** Chaque composant liste cinq états : défaut, survol, focus, désactivé, erreur. « Dessiné » signifie que l'état existe sur les planches. « À dériver » signifie qu'il n'a pas été dessiné et qu'il faut l'appliquer selon la règle indiquée. « Sans objet » signifie que l'état n'a pas de sens pour ce composant.
- **Focus.** Partout le même : contour de 2 px `--color-focus-ring`, décalé de 2 px.
- **Mobile.** Cible tactile de 44 px minimum (`--target-min`), 8 px entre deux cibles, bouton principal en pleine largeur.
- **Texte agrandi.** Les tailles et interlignes du texte sont en rem dans `tokens.css` (en px dans les sources, ÷ 16) : le texte suit la taille de police choisie dans le navigateur. Vérifié à 200 %, à 390 et 1440 px : rien ne sort de l'écran ni de sa case. Deux plafonds, sur mobile seulement : les libellés du menu du bas s'arrêtent à 14 px, et les grands montants à la largeur de leur carte.
- **Chiffres.** Tous les montants et pourcentages en Geist avec `font-variant-numeric: tabular-nums`. Urbanist n'a pas de chiffres tabulaires : ne pas l'utiliser pour un montant. Pourcentages calculés avec une décimale (88,2 %).
- **Libellés de résultat.** Acceptée, Refusée, Envoyée à l'analyste. Jamais d'autre formulation.
- **Halo.** Retiré du simulateur (audit du 20 novembre 2026) : vu à travers la carte de verre, il teintait le fond sous le texte. Les tokens `--color-halo` et `--blur-halo` restent, sans usage.
- **Texte.** Français, sans tiret cadratin. Trait d'union insécable dans « passe‑t‑elle » et « change‑t‑il ».

## Actions

### Bouton
- **Variantes.** Principal (fond accent), secondaire (verre ou contour), tertiaire (lien fléché), icône (rond, 48 px, `aria-label` obligatoire). Tailles : 48 px de hauteur minimale par défaut, 40 px réservé au desktop dans le produit.
- **États du principal.** Défaut, survol, focus, désactivé : dessinés. Erreur : sans objet.
- **États des autres variantes.** Défaut : dessiné. Survol : à dériver (secondaire : `--color-bg-subtle` ; tertiaire : soulignement). Focus : règle commune. Désactivé : à dériver avec `--color-disabled-*`.
- **Tokens.** `--color-accent-default`, `--color-accent-hover`, `--color-text-on-accent`, `--color-accent-text`, `--color-bg-glass`, `--color-border-glass`, `--color-border-strong`, `--color-disabled-bg`, `--color-disabled-text`, `--radius-full`, `--text-md-*`, `--space-300`.
- **Comportement.** Le libellé tient sur une ligne à la taille de texte par défaut. Avec le texte agrandi dans le navigateur, il passe à la ligne et le bouton grandit, au lieu de sortir de l'écran. La flèche est réservée aux liens qui changent d'écran : jamais sur une action qui reste sur place. Pleine largeur sur mobile pour le principal.
- **Sections.** hero, bénéfices par rôle, tarifs, appel à l'action.

### Chip de choix
- **Variantes.** Client (3 choix), montant (5 choix). Sélection unique.
- **États.** Défaut et sélectionné : dessinés (`aria-pressed`). Survol : à dériver (`--color-bg-subtle`). Focus : règle commune. Désactivé, erreur : sans objet.
- **Tokens.** `--color-bg-glass`, `--color-border-glass`, `--color-text-primary`, `--radius-full`, `--text-sm-*`. Sélectionné : fond `--color-text-primary`, texte `--color-bg-page`.
- **Sections.** hero (dans le simulateur). Même composant pour les filtres de la file des exceptions.

### Icône
- **Variantes.** Tracés de `src/lib/icones.ts`, dessinés sur une grille de 16 : en trait, sauf « alerte », pleine. 16 px par défaut, 14 px dans un badge, 18 px dans la navigation, 24 px pour une alerte sur une Carte de chiffre.
- **États.** Défaut : dessiné. Non interactive : survol, focus, désactivé, erreur sans objet.
- **Tokens.** Aucun dans le composant : la couleur est celle du texte voisin (`currentColor`). La taille est un attribut du SVG, que `var()` ne peut pas porter.
- **Règle d'usage.** Toujours décorative (`aria-hidden`) : le sens est porté par le texte voisin, ou par le nom du bouton qui la contient. Côté script, `svgIcone()` donne le même SVG.

## Saisie

### Champ texte et liste déroulante
- **Variantes.** Texte, numérique (« Autre montant »), liste déroulante. Libellé toujours visible au-dessus, texte d'aide optionnel en dessous.
- **États.** Défaut, focus, erreur : dessinés dans les deux thèmes. Survol : à dériver (bordure `--color-text-primary`). Désactivé : à dériver avec `--color-disabled-*`.
- **Erreur.** Bordure de 2 px `--color-state-danger-text`, icône et message sous le champ, `role="alert"`. Message du simulateur : « Saisissez un montant en chiffres. »
- **Tokens.** `--color-bg-surface` (clair) ou `--color-bg-subtle` (sombre), `--color-border-strong`, `--color-text-primary`, `--color-text-secondary`, `--color-state-danger-text`, `--radius-md`, `--text-md-*`, `--text-sm-*`, `--text-xs-*`. Hauteur 48 px.
- **Sections.** hero (simulateur), appel à l'action (formulaire de démo).

## Statuts

### Badge d'état
- **Variantes.** Acceptée (coche), Refusée (croix), Envoyée à l'analyste (horloge). Toujours icône et libellé, jamais la couleur seule. Accepte un compteur (« 3 envoyées à l'analyste »).
- **États.** Défaut : dessiné dans les deux thèmes. Non interactif : survol, focus, désactivé, erreur sans objet.
- **Tokens.** `--color-state-accepted-text`, `--color-state-accepted-bg`, `--color-state-refused-text`, `--color-state-refused-bg`, `--color-state-pending-text`, `--color-state-pending-bg`, `--radius-full`, `--text-sm-*`. Hauteur 28 px. Ces six noms sont réservés aux décisions ; hors décision, employer `success`, `danger` et `warning`.
- **Sections.** hero, bloc fonctionnalité.

### Étiquette
- **Variantes.** Neutre à contour (« Données fictives », « Règle 2 », « Groupe », « Limite »).
- **États.** Défaut : dessiné. Non interactive.
- **Tokens.** `--color-border-default`, `--color-text-secondary`, `--radius-sm`, `--text-xs-*`. Hauteur 24 px.
- **Sections.** hero, bloc fonctionnalité. « Données fictives » est obligatoire sur toute capture ou tout panneau de données.

### Badge de priorité
- **Variantes.** « Priorité haute » uniquement (demandes de la règle 4).
- **États.** Défaut : dessiné. Non interactif.
- **Tokens.** Fond `--color-text-primary`, texte `--color-bg-page`, `--radius-full`, `--text-xs-*`.
- **Sections.** bloc fonctionnalité (file des exceptions).

### Échéance
- **Variantes.** Icône horloge et texte neutre (« Livraison demain », « Sous 3 jours », « Sans échéance »). Jamais d'ambre : l'ambre est réservé à l'état Envoyée à l'analyste.
- **États.** Défaut : dessiné. Non interactif.
- **Tokens.** `--color-text-primary`, `--text-sm-*`.
- **Sections.** bloc fonctionnalité.

## Données

### Carte de chiffre
- **Variantes.** Avec jauge, avec ligne secondaire, sans.
- **États.** Défaut : dessiné dans les deux thèmes. En alerte (à dériver) : la valeur ou la ligne passe en rouge, avec une seule icône d'alerte par carte, sur la valeur si elle est en alerte, sinon sur la ligne. Non interactive.
- **Tokens.** `--color-bg-glass`, `--color-border-glass`, `--blur-glass`, `--shadow-md`, `--radius-xl`, `--figure-lg-*`, `--text-sm-*`, `--color-text-primary`, `--color-text-secondary`, `--space-300`.
- **Texte agrandi.** Sur mobile, le montant grandit avec le texte, mais jamais au-delà de la largeur de la carte : il reste entier, sur une ligne.
- **Sections.** bloc fonctionnalité.

### Liste de faits
- **Variantes.** Une seule : libellé à gauche, valeur à droite, un filet entre les lignes. Un titre facultatif nomme la liste pour les lecteurs d'écran, sans s'afficher.
- **États.** Défaut : dessiné. Non interactive.
- **Tokens.** `--color-text-secondary` pour le libellé, `--color-border-default` et `--border-thin` pour le filet, `--text-sm-*`, `--figure-sm-weight` pour la valeur, `--space-100`, `--space-200`.
- **Règle d'usage.** Des faits courts, à lire. Une liste qu'on trie ou qu'on ouvre est un Tableau.
- **Écrans.** Panneau de demande, fiche client, règles.

### Jauge
- **Variantes.** Une seule, 8 px de haut. Toujours accompagnée de sa valeur en texte, y compris après un accord : la commande acceptée (« + X € acceptés, non facturés ») s'écrit sur sa propre ligne, en plus.
- **États.** Défaut : dessiné. Non interactive.
- **Tokens.** Remplissage `--color-gauge-fill` (3:1 sur la piste dans les deux thèmes), piste `--color-border-default`, `--radius-full`.
- **Sections.** hero (simulateur), bloc fonctionnalité.

### Jauge d'exposition
- **Variantes.** Une seule, 24 px de haut : l'encours, la commande à la suite, un trait pour la limite. Sans limite fixée, elle ne s'affiche pas.
- **États.** Défaut et au-delà de la limite : dessinés. Non interactive.
- **Règle d'usage.** Trois formes, jamais la couleur seule : plein, hachures, trait. La légende donne les trois montants en texte, le tracé est masqué aux lecteurs d'écran. Aucun pourcentage.
- **Tokens.** `--color-gauge-fill` pour l'encours et pour la commande, `--color-gauge-danger` pour la commande quand elle dépasse la limite, `--color-text-primary` et un contour `--color-bg-page` pour la limite, piste `--color-border-default`, `--radius-sm`, `--text-sm-*`.
- **Sections.** Fiche client (Carte de décision), dans la nouvelle interface.

### Bloc règle
- **Variantes.** Numéro de règle ou « Par défaut », suivi du libellé de la règle.
- **États.** Défaut : dessiné. Non interactif.
- **Tokens.** Contour pointillé `--color-border-strong`, `--color-accent-text` pour le numéro, `--color-text-secondary` pour le texte, `--radius-md`, `--text-sm-*`.
- **Règle d'usage.** Toute décision affichée cite sa règle. Les libellés exacts sont dans `simulateur.json`.
- **Sections.** hero, bloc fonctionnalité.

### Carte de décision
- **Variantes.** Acceptée, Refusée, Envoyée à l'analyste (avec ou sans « Priorité haute »). Contient un Badge d'état, une phrase de verdict, un Bloc règle, des vérifications optionnelles et des actions.
- **États.** Acceptée : dessinée. Refusée et Envoyée à l'analyste : dessinées dans le simulateur seulement.
- **Tokens.** Ceux de Carte de chiffre, plus `--title-sm-*` pour le verdict et `--color-halo` derrière la carte.
- **Sections.** hero, bloc fonctionnalité.

### Tableau
- **Variantes.** Clients (client, encours, limite, usage, commande, décision), file des exceptions, factures. Dans Clients, le badge d'état dit ce qui attend une action (« À confirmer » en règles 1 et 2, « À vous de décider » en règles 3 et 4 ou après un renvoi dans la file), ou la décision prise ; la ligne du dessous dit d'où vient l'état (« Recommandée : Refusée », « Renvoyée dans la file », « Décision prise »). Sur mobile : cartes empilées (client, encours / limite, badge de décision), jamais de défilement horizontal.
- **États.** Défaut et ligne sélectionnée (contour `--color-accent-default`) : dessinés. Survol de ligne : à dériver (`--color-bg-subtle`). Focus : règle commune sur le lien d'ouverture (44 px).
- **Tokens.** `--color-bg-glass`, `--color-border-default`, `--text-sm-*`, `--text-xs-*` pour les en-têtes, `--figure-sm-*` pour les montants alignés à droite, `--radius-xl`. En-tête `--size-row-header` (40 px). Ligne qu'on lit `--size-row-static` (48 px). Ligne qu'on ouvre `--size-row-interactive` (56 px), en minimum : deux niveaux de texte la font grandir.
- **Sections.** bloc fonctionnalité.

### Panneau de données
- **Variantes.** Alertes (liste client, message, étiquette de type), Portefeuille clients (3 chiffres, tableau ou cartes, répartition des décisions).
- **États.** Défaut : dessiné. Non interactif.
- **Tokens.** Fond `--neutral-900`, `--radius-2xl`, `--shadow-lg`, puis les tokens du thème produit.
- **Sections.** bloc fonctionnalité.

## Écrans du produit

Code dans `src/components/app/`, styles partagés dans `src/styles/app.css`, données dans `src/data/app.json`. Thème produit sur toute la page.

### Navigation du produit
- **Variantes.** Desktop : colonne d'icônes rondes de 48 px. Mobile et tout écran tactile, tablette comprise (non dessinée) : barre basse fixe, 4 entrées, icône et libellé toujours visibles, car le doigt n'a pas de survol. Téléphone à l'horizontale : icône et libellé côte à côte, pour laisser la hauteur au contenu. La barre et la page s'écartent de l'encoche et de la barre d'accueil de l'iPhone (`--encart-*`). Avec le texte agrandi, les libellés s'arrêtent à 14 px, comme une barre d'onglets : au-delà, « Exceptions » sortirait de sa case.
- **États.** Défaut et page courante : dessinés sur desktop (fond `--color-text-primary`, icône `--color-bg-page`, `aria-current="page"`, ou `"true"` sur une fiche client). Survol : à dériver (`--color-bg-subtle`, et le nom de l'écran apparaît à droite, comme au focus). Focus : règle commune. Désactivé, erreur : sans objet.
- **Tokens.** `--color-bg-glass`, `--color-border-glass`, `--color-bg-subtle`, `--color-text-primary`, `--color-bg-page`, `--color-border-strong`, `--radius-full`, `--radius-lg`, `--radius-sm`, `--text-xs-*`, `--space-100`, `--space-150`.
- **Contraste forcé de Windows.** L'écran courant, le filtre actif et la bordure de la demande sélectionnée prennent la couleur de sélection du système (`Highlight`), et cette bordure passe à 3 px. Le bouton principal garde un contour.
- **Règle d'usage.** Seuls les écrans qui existent y figurent : pas d'Accueil ni d'Alertes, visibles sur les maquettes.
- **Sections.** Tous les écrans.

### Bouton d'interface
- **Variantes.** Interrupteur « Nouvelle interface » dans la barre du haut. « V2 » à l'écran sous 768 px, le nom entier reste lu.
- **États.** Interface actuelle (curseur à gauche, contour seul) et nouvelle (curseur à droite, piste pleine). Survol `--color-bg-subtle`, focus : règle commune. En contraste forcé, le curseur garde la couleur de texte du système.
- **Comportement.** Change l'écran sur place : la saisie en cours et le focus restent. Le choix est gardé dans le navigateur, à part des décisions, et « Réinitialiser la démo » n'y touche pas. Sans choix : l'interface actuelle.
- **Tokens.** `--color-bg-glass`, `--color-border-glass`, `--color-accent-default`, `--color-text-on-accent`, `--color-text-secondary`, `--radius-full`, `--text-sm-*`.
- **Sections.** Tous les écrans.

### Verre de la nouvelle interface
- **Variantes.** Toutes les cartes du produit : flou, reflet qui part du coin haut, arête claire. Dessous, une lumière fixe de la couleur d'accent, sans dessin : elle ne dit rien, elle donne au flou de quoi diffuser.
- **Contraste.** Les badges gardent leur teinte sur un fond opaque : sur le reflet, « Refusée » tombait sous 4,5:1. `interface.spec.ts` mesure les pixels peints sous chaque texte.
- **Tokens.** `--color-bg-glass`, `--color-border-glass`, `--blur-glass`, `--shadow-lg`, `--color-accent-default`.
- **Sections.** Tous les écrans, dans la nouvelle interface seulement.

### Recherche de client
- **Variantes.** « Rechercher dans la file » et « Rechercher un client ». Dans la barre du haut, sous le logo en dessous de 1024 px.
- **États.** Défaut. Survol : bordure `--color-text-primary`. Focus : règle commune. Désactivé, erreur : sans objet. Liste ouverte (non dessinée) : 5 lignes et demie au plus, puis défilement. Option survolée : `--color-bg-subtle`. Option visée au clavier : même fond et contour de focus. Aucun résultat : pas de liste, l'état vide de l'écran le dit.
- **Comportement.** Filtre la liste à la frappe, dès qu'un mot du nom commence par la saisie, sans tenir compte de la casse ni des accents. Une liste de suggestions s'ouvre sous le champ : les mêmes clients que la liste filtrée, par ordre alphabétique. Choisir un client ouvre sa fiche ou, dans la file, sa demande. Flèches pour la parcourir, Entrée pour choisir, Échap pour la fermer sans effacer la saisie. Sans choix, Entrée mène au premier client de la liste ou, dans la file, au titre de la demande ouverte.
- **Règle d'usage.** Présente seulement si l'écran a une liste à filtrer : jamais sur une fiche client, les règles, le journal ou la page 404.
- **Tokens.** `--color-bg-glass`, `--color-border-strong`, `--color-text-primary`, `--color-text-secondary`, `--radius-full`, `--space-200`, `--space-600`, `--text-md-*` (mobile), `--text-sm-*`. Suggestions : `--color-bg-surface`, `--color-bg-subtle`, `--color-focus-ring`, `--radius-md`, `--radius-sm`, `--shadow-lg`, `--size-row-static`, `--space-050`, `--space-100`, `--space-150`.
- **Sections.** File des exceptions, liste des clients.

### Ligne de file
- **Variantes.** Desktop : ligne de tableau sur 4 colonnes. Mobile : carte empilée, chaque valeur avec son libellé. Avec le texte agrandi, la valeur passe sous son libellé plutôt que de sortir de la carte (de même pour Ligne de client).
- **États.** Défaut et sélectionnée (contour `--color-accent-default`, `aria-current="true"` sur le bouton) : dessinés. Survol : `--color-bg-subtle`. Focus : règle commune, autour de toute la ligne. Désactivé, erreur : sans objet.
- **Contenu.** Nom du client (bouton qui couvre la ligne), Badge de priorité, règle et motif, commande, après commande / limite, usage ou dépassement, échéance. Au-delà de la limite : « Dépasse la limite de X € », jamais de pourcentage.
- **Mouvement.** Une demande traitée se referme en 250 ms et les suivantes prennent sa place. La mise en page est finale tout de suite : seul le rendu glisse. Sur une colonne, les lignes sont coupées au bas de la liste : elles ne passent pas sur le panneau. Rien ne bouge quand on filtre, ni si l'appareil demande moins d'animations.
- **Tokens.** `--color-bg-glass`, `--color-border-glass`, `--color-accent-default`, `--color-text-primary`, `--color-text-secondary`, `--radius-lg`, `--text-md-*`, `--text-sm-*`, `--text-xs-*`, `--figure-sm-weight`, `--space-200`.
- **Sections.** File des exceptions.

### Ligne de client
- **Variantes.** À partir de 1024 px : ligne de tableau sur 5 colonnes. En dessous : carte empilée, chaque valeur avec son libellé. Non dessinée, dérivée de Ligne de file.
- **États.** Défaut. Survol : `--color-bg-subtle`. Focus : règle commune, autour de toute la ligne. Désactivé, erreur : sans objet.
- **Contenu.** Nom du client (lien qui couvre la ligne), ancienneté, encours / limite, usage ou dépassement, retard en cours, montant de la demande, Badge d'état et son origine (« Selon les règles » ou « Décision prise »).
- **Tokens.** Ceux de Ligne de file.
- **Sections.** Liste des clients.

### Message
- **Variantes.** Réussite (vert, coche) : l'action est faite, même si la décision est un refus. Échec (rouge, point d'exclamation) : l'action n'a pas abouti. Attention (orange, point d'exclamation) : quelque chose a changé dans un autre onglet. Information (neutre) : il n'y avait rien à faire. Titre en gras qui dit l'issue à lui seul, précision en dessous. Bordure de 2 px et icône sur une pastille de 40 px, sauf pour l'information.
- **États.** Vide : la zone `role="status"` reste dans la page, sans place. Affiché : `position: fixed` en haut de la fenêtre, au-dessus de la page, qui ne bouge pas, bouton « Fermer le message » de 44 px.
- **Règle d'usage.** Une information seulement : aucune action dans le message, sauf le fermer.
- **Comportement.** Part seul au bout de 4 secondes, ou avant si on le ferme, si un autre le remplace ou si on ouvre une autre demande. Le compte attend tant que la souris ou le focus est dessus, et tant que l'onglet est caché. Un message venu d'un autre onglet nomme ce qui a changé : le client de la demande décidée (que son motif soit commencé ou non), ou la démo réinitialisée. Ce qui prend le focus ne passe pas dessous (`scroll-padding-top`).
- **Mouvement.** Réussite seulement : la coche se dessine en 250 ms, 150 ms après l'affichage. Aucun si l'appareil demande moins d'animations.
- **Tokens.** `--color-bg-surface`, `--color-border-strong`, `--color-state-success-*`, `--color-state-danger-*`, `--color-state-warning-*`, `--color-bg-page` (icône sur la pastille), `--radius-md`, `--radius-full`, `--shadow-lg`, `--grid-mobile-margin`, `--space-500`, `--target-min`, `--text-md-*`, `--text-sm-*`.
- **Sections.** Tous les écrans.

### Confirmation
- **Variantes.** Une seule : question en titre, ce qui serait perdu, bouton qui nomme l'action (« Réinitialiser », « Quitter sans enregistrer », « Quitter sans décider », « Supprimer le brouillon »), bouton qui ne perd rien. Les deux ont le même poids : le choix qui efface n'est pas mis en avant. Non dessinée, dérivée de Saisie de motif pour les boutons et de Message pour le fond.
- **États.** Fermée, ouverte. Survol, focus : ceux du Bouton. Désactivé, erreur : sans objet.
- **Règle d'usage.** Avant d'effacer du travail seulement. Dans l'éditeur, jamais quand la règle est inchangée, annulée ou enregistrée. Dans la saisie de motif, jamais quand le champ est vide ou la saisie annulée.
- **Comportement.** `<dialog>` natif : le reste de la page est inactif. Le focus va au bouton qui ne perd rien. Échap annule, et le focus revient au bouton ou au lien d'origine. Fermer l'onglet, recharger ou revenir en arrière avec une règle non enregistrée ou un motif commencé : la question est celle du navigateur, son texte ne se choisit pas.
- **Tokens.** `--color-bg-surface`, `--color-border-strong`, `--color-bg-glass` et `--blur-glass` (voile), `--color-text-primary`, `--color-text-secondary`, `--radius-xl`, `--shadow-lg`, `--title-sm-*`, `--space-050`, `--space-100`, `--space-200`, `--space-300`, `--space-1600`, `--grid-mobile-margin`.
- **Sections.** Tous les écrans pour la réinitialisation, éditeur de règles pour le départ sans enregistrer et la suppression du brouillon, file et fiche client pour le départ avec un motif commencé.

### Carte de décision
- **Variantes.** Les règles ont tranché : « Confirmer » et « Renvoyer dans la file » (la décision enregistrée reste « Envoyée à l'analyste »). Elles n'ont pas tranché : badge « À vous de décider », titre « La commande de X attend votre décision. » et lien « Décider dans la file », qui ouvre la demande sans filtrer la file.
- **États.** À décider : dessiné. Décidée (à dériver) : badge et titre disent la décision prise, puis qui, quand et le motif. Le titre distingue la recommandation (« passe », « ne passe pas ») de la décision (« est acceptée », « est refusée »). La recommandation des règles passe en rappel, sous un filet. La liste cochée porte le titre « Conditions pour accepter (règle 2) », quelle que soit la règle qui a décidé.
- **Interface actuelle.** En haut de la colonne de droite, sans grand montant ni jauge. Sur une colonne, après les factures.
- **Nouvelle interface.** Première carte de la fiche, sur toute la largeur. Le montant de la commande est le plus grand chiffre de l'écran ; son effet sur la limite vient juste dessous, en une phrase et avec la Jauge d'exposition. La règle et les conditions précèdent les boutons dans l'ordre de lecture. Une commande refusée ne s'ajoute pas à l'encours : son effet disparaît.
- **Texte agrandi.** Le montant grandit avec le texte, mais jamais au-delà de la largeur de sa colonne.
- **Tokens.** Ceux de Carte de chiffre, Bloc règle et Badge d'état, `--title-sm-*`, `--display-md-size` pour le montant (`.montant-phare`, dans `interface-nouvelle.css`).
- **Sections.** Fiche client.

### Panneau de demande
- **Variantes.** Client seul, groupe (encours par entité), demande renvoyée depuis la fiche client (résultat des règles et motif du renvoi).
- **États.** Défaut : dessiné. Saisie du motif : à dériver (voir Saisie de motif). Masqué quand une autre demande est sélectionnée.
- **Règle d'usage.** Le badge dit « À vous de décider » : « Envoyée à l'analyste » est le résultat des règles, et l'analyste est ici la personne qui lit. Le bloc règle le lui dit à la deuxième personne en règles 3 et 4 (« à décider », `pour_qui_decide` dans `app.json`), et la règle 4 s'y appelle « Règle 4 », pas « Par défaut ». Les faits et la règle précèdent les boutons. « Accepter la commande » est en accent seulement si ce choix ne demande pas de motif. En règle 4, les règles n'ont rien recommandé : les deux boutons ont le même poids. Une phrase reliée aux boutons annonce, avant le clic, quand un motif sera demandé.
- **Comportement.** À la sélection, le focus va sur le titre et une zone `aria-live="polite"` annonce la demande. Après une décision, il va sur la demande suivante, ou sur l'état vide. Si la recherche ou le filtre ne montre plus rien alors que la file n'est pas vide, ils sont effacés. Si le client cherché est dans la file mais caché par le filtre, l'écran le dit et propose « Ouvrir la demande de X » (à dériver : Bouton secondaire).
- **Tokens.** Ceux de Carte de chiffre, Bloc règle et Bouton, `--title-md-*`, `--space-250`. Dans la nouvelle interface, le montant de la commande suit la Carte de décision (`.montant-phare`).
- **Sections.** File des exceptions.

### Saisie de motif
- **Variantes.** Une seule : phrase qui rappelle ce que la règle a établi, champ de 3 lignes, bouton de confirmation et « Annuler ».
- **États.** Défaut, focus, erreur : ceux du Champ texte. Erreur : « Écrivez un motif d'au moins 10 lettres ou chiffres. » (les signes et les espaces ne comptent pas), `role="alert"`, focus rendu au champ. Désactivé : sans objet, le bouton reste actif et l'erreur explique.
- **Comportement.** Remplace les boutons quand la politique demande un motif : choix contre la règle, ou tout choix en règles 3 et 4. Échap ou « Annuler » rend le focus au bouton d'origine et garde le texte, qui revient à la réouverture. Quitter la page avec un motif commencé demande une confirmation. Une décision ou une réinitialisation faite dans un autre onglet referme la saisie et efface le texte : le focus va au bouton d'origine, ou à ce qui l'a remplacé.
- **Tokens.** `--color-bg-subtle`, `--color-border-strong`, `--color-text-primary`, `--color-state-danger-text`, `--radius-md`, `--text-sm-*`, `--text-xs-*`, `--space-100`, `--space-150`, `--space-200`.
- **Sections.** File des exceptions, fiche client.

### Entrée de journal
- **Variantes.** Décision (recommandation des règles, règle citée et conditions, décision prise, motif), action sur une règle (brouillon enregistré ou supprimé, validation demandée : ce qui change par rapport à la règle en place, puis la règle complète).
- **États.** Statique : une entrée ne se modifie pas. État vide du journal : phrase et lien vers la file. Chaque filtre a le sien (« Aucune décision contre la règle. », « Aucune modification de règle. » avec un lien vers les règles), et « Voir tout le journal » quand le journal a d'autres entrées.
- **Contenu.** Toujours qui et quand. En règles 3 et 4, la recommandation est du texte sans badge : « Aucune, la règle 3 laisse décider », « Aucune, les règles n'ont pas tranché ». Le titre du motif dit si la décision va contre la règle.
- **Tokens.** Ceux de Carte de chiffre et de Badge d'état, `--text-sm-*`, `--text-xs-*`, `--color-text-secondary`, `--space-200`, `--space-300`.
- **Sections.** Journal d'audit.

### Carte de règle
- **Variantes.** Lecture seule (règles 1, 3 et 4), modifiable (règle 2).
- **États.** Lecture et modification (contour `--color-accent-default`, étiquette « En cours de modification ») : dessinés. Brouillon enregistré et règle en place : à dériver (étiquette et bouton « Modifier »). En lecture, les blocs sont du texte en graisse 500, sans fond ni contour : seuls ceux qui se modifient ressemblent à un contrôle. Bloc modifié ou ajouté : contour `--color-state-warning-text` en modification, soulignement de la même couleur en lecture, et la liste « Ce qui change » dit l'avant et l'après sous les blocs, en modification comme en lecture. Avec un brouillon, la règle en place reste écrite sous les blocs, et « Revenir à la règle en place » supprime le brouillon après confirmation. Survol et focus des blocs : ceux du Rédacteur de règle.
- **Comportement.** Blocs et vocabulaire du Rédacteur de règle. « Ajouter une condition » ajoute jusqu'à 2 conditions, chacune avec un bouton « Retirer ». Le brouillon est testé à sa place dans l'ordre des règles, sur la demande de chaque client. L'écran s'ouvre en lecture. « Brouillon à valider », puis « Validation demandée », n'apparaissent qu'avec un brouillon, et « Demander la validation » que s'il peut aboutir : brouillon enregistré, hors modification, validation pas encore demandée. Sur une colonne, « Demander la validation » est aussi dans la carte : après « Enregistrer », celui du haut est hors de vue. Pendant une modification, une phrase rappelle que le pire retard sur 12 mois ne compte que les factures réglées. Sur une colonne, la phrase qui résume le test est répétée sous les blocs. Elle passe en orange (`--color-state-warning-text`) dès qu'une décision change.
- **Tokens.** Ceux des blocs du Rédacteur de règle, `--color-accent-default`, `--color-state-warning-text`, `--radius-sm`, `--radius-full`, `--space-400`.
- **Sections.** Éditeur de règles.

### Squelette
- **Variantes.** Une seule : liste à gauche, panneau à droite, empilés sur mobile.
- **États.** Statique, opacité animée, sans animation si `prefers-reduced-motion`. Annoncé une fois (« Chargement des données. »), formes masquées aux lecteurs d'écran.
- **Tokens.** `--color-bg-subtle`, `--radius-sm`, `--radius-full`, et ceux de Carte de chiffre.
- **Sections.** Tous les écrans, avec `?etat=chargement`.

### État vide et état d'erreur
- **Variantes.** Vide (titre, précision, suite possible), sans résultat (retour à toute la file), erreur de données (icône, message, « Réessayer »).
- **États.** Statique. L'erreur porte `role="alert"`, son titre `--color-state-danger-text` et une icône.
- **Tokens.** Contour pointillé `--color-border-strong`, `--radius-lg`, `--space-300`, `--space-100`.
- **Sections.** File des exceptions, liste des clients, journal, tous les écrans avec `?etat=erreur`.

