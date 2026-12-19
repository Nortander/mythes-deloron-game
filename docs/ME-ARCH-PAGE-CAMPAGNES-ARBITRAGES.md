# Mythes d'Eloron — Page « Campagnes »
## Référentiel fonctionnel, visuel et technique des arbitrages validés

**Consolidation : 18 décembre 2026**  
**Destinataires : Daddy (conception), Boy/Teddy (maquettes et spécifications), Cody (implémentation et tests)**  
**Statut : référentiel des décisions validées par Daddy, complémentaire aux maquettes du 16 décembre 2026.**

Ce document est destiné à être transmis à un autre fil de discussion ou à Cody sans qu'il soit nécessaire de retrouver les échanges précédents. Il décrit la page elle-même et ses interactions, les règles de progression, les états graphiques et les cas limites arbitrés. Il ne constitue pas encore une commande d'exécution dans le dépôt du jeu.

---

## 1. Sources de référence et priorité

Les sources visuelles sont les maquettes réalisées par Daddy, qui contiennent quatre écrans de référence :

- `Page Campagne - Maquettes de Daddy.pdf` ;
- `Page Campagne - Maquettes de Daddy.webp` (version image de la planche ; également décrite comme PNG dans les échanges).

Le premier narrateur animé est fourni dans :

- `Narrateur_animé.gif` : Rohen Tahir.

**Règle de priorité : les arbitrages complémentaires validés après la réalisation des maquettes priment sur celles-ci lorsqu'une différence existe.** Daddy ne souhaite pas retoucher les maquettes pour y faire figurer chaque état supplémentaire. Les maquettes demeurent la référence pour la composition, le style, les proportions et les assets ; ce document précise le comportement qui n'y est pas visible.

En particulier, l'ancienne prémaquette de Boy/Teddy et son ancien décompte de 41 missions (prologue, finale et trois missions par avatar hors Rohen) sont **obsolètes** en ce qui concerne la structure. La version retenue pour la première campagne est composée de **56 chapitres jouables, répartis en 14 axes de quatre chapitres chacun, Rohen compris**. Ne pas réintroduire l'ancienne organisation en deux cercles, ni des missions supplémentaires de prologue ou de finale hors du décompte.

### État des contenus

- Les textes narratifs visibles sur les quatre écrans sont des **placeholders**. Ils ne constituent pas le scénario définitif.
- Pour la seconde campagne, les visuels des gemmes/personnages de la maquette sont des placeholders ; le blason du dragon et le portrait de Lena font exception.
- Les decks, conditions scénaristiques particulières, textes narratifs définitifs et récompenses détaillées ne sont pas fournis dans ce document.
- Les décisions explicitement identifiées comme recommandations techniques ou points ouverts à la fin ne doivent pas être présentées comme de nouveaux arbitrages canoniques.

---

## 2. Périmètre et campagnes prévues

Le menu permet de sélectionner une campagne, de consulter ses chapitres et de lancer le chapitre sélectionné. Une seule campagne sera disponible à la sortie du jeu ; l'interface doit cependant être conçue dès le départ pour en accueillir plusieurs.

| Campagne | Disponibilité au lancement | Blason | Narrateur | Structure |
|---|---|---|---|---|
| La guerre de la Convocation | Disponible | Livre fermé sculpté dans la pierre, avec treize étoiles réunies en cercle sur la couverture | Rohen Tahir | 56 chapitres, 14 axes de 4 gemmes |
| Le souffle de l'Hiver | Prochainement disponible | Dragon hurlant à la lune, sculpté dans la pierre | Lena | Maquette de référence : 12 chapitres, un seul cercle de grandes gemmes |
| L'ombre du Phénix | Prochainement disponible | Phénix aux ailes déployées, derrière une épée sombre fichée dans un sol suggéré, sculpté dans la pierre | À définir | À définir |

Les campagnes futures sont annoncées dans le sélecteur, comme dans la maquette déployée. Elles ne sont pas jouables avant leur disponibilité effective. L'interface réduite n'affiche que la campagne active.

La page de la seconde campagne, telle que montrée dans la quatrième maquette, illustre le comportement attendu **une fois cette campagne disponible**. Il ne s'agit pas d'une autorisation de la rendre jouable à la sortie.

### Principes communs validés

- Niveau de difficulté unique pour les campagnes : aucun sélecteur de difficulté sur cette page.
- Chapitres validés rejouables.
- Progression propre à chaque campagne, sauvegardée indépendamment.
- Récompense spécifique à la première victoire sur chaque chapitre ; récompense générique moins généreuse en cas de victoire ultérieure sur ce même chapitre.
- Les récompenses s'affichent uniquement en fin de partie. Aucune prévisualisation, liste ou icône de récompense dans le menu de sélection des chapitres.
- Le détail des récompenses reste à définir.

---

## 3. Composition de la page et charte visuelle

### 3.1. Organisation

Les maquettes représentent une composition 16:9 en plein écran. Elle doit conserver l'identité des autres menus de Mythes d'Eloron, avec des éléments d'interface intégrés à l'univers fantastique.

| Élément | Emplacement et aspect |
|---|---|
| Titre « CAMPAGNES » | Haut gauche, grandes lettres capitales dorées, typographie à empattements |
| Sous-titre « MYTHES D’ELORON » | Directement sous le titre, en doré et dans un corps plus petit |
| Sélecteur « Histoire en cours » | Partie supérieure de la colonne gauche |
| Panneau narratif | Sous le sélecteur, dans la même colonne |
| Carte circulaire des chapitres | Dans la grande zone restante, décalée vers la droite par rapport au centre de l'écran pour tenir compte de la colonne gauche |
| Bouton « MENU PRINCIPAL » | Coin supérieur droit, gemme bleue horizontale, libellé blanc |
| Bouton « JOUER » | Coin inférieur droit, gemme orange-rouge verticale et lumineuse |
| Version du jeu | Bas gauche, petit texte doré (« Version du jeu : … ») |

Le titre, la navigation, le bouton JOUER et l'indication de version gardent une position cohérente d'une campagne à l'autre. Le bouton JOUER lance le chapitre préalablement sélectionné ; il ne déclenche pas automatiquement un chapitre au simple clic sur sa gemme. Aucun chapitre verrouillé ne doit pouvoir être lancé.

La mention de version illustrée dans les maquettes est un exemple : afficher la version réelle du jeu via le mécanisme de version existant, et non une valeur de maquette figée.

### 3.2. Arrière-plan

Utiliser la grande fresque fantastique composée des deux panoramas réalisés conjointement, avec rendu **assombri et flouté** pour laisser clairement ressortir le texte et les gemmes.

Le fond conserve sa fonction d'ambiance sans rivaliser avec les informations interactives. Ne pas revenir au paysage montagneux générique de la première prémaquette.

### 3.3. Intention visuelle

La progression doit se lire par les couleurs, la révélation des portraits, la luminosité des gemmes et les contours de victoire. Pas de lignes de liaison, de cercles tracés, de noms flottants autour des gemmes, de cadenas superposés ou de pictogrammes de complétion ajoutés. Le compteur, le panneau narratif et les états de gemmes suffisent.

Les angles, encadrements, typographies, espacements et proportions doivent reprendre les références graphiques de Daddy ; ne pas remplacer les assets de jeu par de simples formes CSS génériques.

---

## 4. Sélecteur de campagne « Histoire en cours »

Le panneau comporte une bordure dorée fine sur fond très sombre et un intitulé doré souligné. Deux états :

### 4.1. État déployé

- Afficher toutes les campagnes prévues.
- En haut à droite du panneau : « RÉDUIRE ↑ ».
- La campagne sélectionnée apparaît sur une ligne encadrée de doré, avec un halo doré autour de l'encadré.
- Sous le nom de la campagne disponible, afficher le compteur de progression au format de la maquette :

  `0/56 CHAPITRE(S) TERMINÉ(S)`

  La valeur s'actualise selon la progression réelle et le total propre à la campagne.
- Les campagnes indisponibles restent visibles. Leurs noms et la mention « PROCHAINEMENT DISPONIBLE » sont en rouge. Elles ne déclenchent pas de changement vers une campagne jouable.

### 4.2. État réduit

- En haut à droite du panneau : « AGRANDIR ↓ ».
- Afficher uniquement la campagne sélectionnée, son nom, son compteur et son halo doré.
- La place verticale libérée agrandit le panneau narratif.
- Le bas du panneau narratif conserve sa position ; le haut varie selon la hauteur du sélecteur.
- La disposition de la carte circulaire ne change pas lorsque le sélecteur est réduit ou déployé.

### 4.3. Changement de campagne disponible

Sélectionner une autre campagne disponible remplace les données et le contenu du menu :

- campagne active et compteur de progression ;
- blason central ;
- narrateur, portrait/animation, nom et texte ;
- chapitres, disposition, nombre de cercles, tailles, couleurs, assets et états ;
- sélection de chapitre valide associée à la nouvelle campagne.

La progression de la campagne précédente est conservée et n'est pas réinitialisée. Aucun chapitre de la campagne précédente ne doit être lancé par erreur après changement de campagne.

---

## 5. Panneau narratif

### 5.1. Aspect

Le dialogue est présenté dans un **panneau vertical de papier parcheminé**, à angles biseautés et avec bordure ornée/dorée. Ce panneau remplace les multiples bulles de dialogue de l'ancienne prémaquette.

Il contient, de haut en bas :

1. Le portrait du narrateur sur fond noir, avec cadre/liseré doré et partie supérieure arrondie.
2. Le nom du narrateur en capitales blanches dans un cartouche noir aux extrémités arrondies, bordé de doré.
3. Les textes narratifs (noirs, centrés, organisés en paragraphes, conformément à la maquette).
4. Une barre de défilement verticale personnalisée, à droite du texte : rail noir avec curseur doré en forme de losange.

Le portrait et le cartouche du nom restent fixes lors du défilement du texte. Le texte doit rester lisible lorsque le sélecteur de campagne est déployé et que le panneau narratif est moins haut.

### 5.2. Rôle et mise à jour des textes

- Chaque campagne possède son propre narrateur : Rohen Tahir dans la première ; Lena dans la seconde.
- Le narrateur ne change pas suivant l'avatar du chapitre sélectionné au sein d'une même campagne.
- Le texte narratif dépend du chapitre effectivement sélectionné, et non du chapitre simplement survolé.
- Un nouveau clic valide actualise le texte en fonction du nouveau chapitre.
- Un clic sur un chapitre verrouillé ne révèle aucun texte et ne modifie ni le texte affiché ni la sélection courante.
- Le retour sur la page après une partie charge le texte du chapitre sélectionné conformément aux règles de retour (section 9).

Les textes des maquettes sont de substitution, et ne doivent pas être repris comme contenu narratif final.

### 5.3. Portrait animé — arbitrage post-maquette

Daddy a livré un GIF animé de Rohen Tahir (`Narrateur_animé.gif`) afin de donner visuellement l'impression que le narrateur parle et dit le texte de la mission. Pour l'instant, seul le GIF de Rohen est prêt.

Tous les points suivants ont été validés :

- Lecture automatique du GIF, en boucle.
- Respect des proportions de l'asset ; pas de déformation du visage.
- Portrait et cartouche nominatif stables pendant l'animation.
- **Aucun redémarrage du GIF en cas de changement de chapitre dans la même campagne.**
- Aucun redémarrage causé par le défilement des textes.
- Aucun redémarrage causé par la réduction ou le déploiement du sélecteur de campagne.
- Lors d'un changement réel de campagne, remplacement du portrait animé par l'asset du nouveau narrateur.
- Utilisation temporaire d'un portrait statique lorsqu'un GIF n'existe pas encore (notamment Lena à ce stade).

L'animation ne doit donc pas être liée au cycle de reconstruction du texte ou des autres éléments de la page. L'animation du portrait est indépendante du défilement et des changements de chapitre. Le GIF est un effet visuel ; aucun système de synchronisation labiale avec le texte ni aucun doublage n'a été spécifié.

---

## 6. Première campagne — La guerre de la Convocation

### 6.1. Structure définitive

**56 chapitres jouables = 14 axes radiaux × 4 chapitres.**

Quatre cercles concentriques, tous centrés sur le blason :

| Cercle (de l'extérieur vers l'intérieur) | Contenu | Quantité |
|---|---|---:|
| 1 — extérieur | Grande gemme avec portrait ou silhouette d'avatar | 14 |
| 2 | Gemme numérotée « 1 » | 14 |
| 3 | Gemme numérotée « 2 » | 14 |
| 4 — intérieur | Gemme numérotée « 3 » | 14 |
| **Total** | | **56** |

Les grandes gemmes ne sont pas de simples titres de section : **chacune représente le premier véritable chapitre jouable de son axe de quatre missions**. Les trois gemmes numérotées sont les chapitres suivants de cet axe (ne pas les renuméroter 2, 3, 4 sur l'interface).

La taille des gemmes diminue progressivement en allant vers le centre. La couleur de chaque axe est la même pour ses quatre chapitres, indépendamment de la finition visuelle de chacun.

Aucun dessin de ligne ne relie les gemmes ; les quatre cercles sont implicites. Les axes partent des grandes gemmes périphériques en direction du blason.

### 6.2. Ordre des axes (canon validé)

Le point de départ se trouve sur le côté gauche de la carte, légèrement au-dessus de son milieu : Rohen Tahir. Ensuite, progression **dans le sens horaire**, en passant par le haut de la carte, puis sa droite et sa partie inférieure, jusqu'au Joueur de flûte.

| Ordre | Avatar | Couleur indicative | Chapitres dans la progression globale |
|---:|---|---|---|
| 1 | Rohen Tahir | Bleu azur / cyan | 1 à 4 |
| 2 | Le Sombre | Rouge rubis | 5 à 8 |
| 3 | Undergast | Jaune doré | 9 à 12 |
| 4 | Shâr des Îles | Vert citron | 13 à 16 |
| 5 | Yria de la lumière | Vert émeraude | 17 à 20 |
| 6 | Gor | Orange ambré | 21 à 24 |
| 7 | Uram le Rouge | Rouge orangé | 25 à 28 |
| 8 | Hokhan Ashir | Bleu indigo | 29 à 32 |
| 9 | Raith | Violet magenta | 33 à 36 |
| 10 | Ianna | Violet améthyste | 37 à 40 |
| 11 | Main d'argent | Argent bleuté | 41 à 44 |
| 12 | Zahaar | Rose violacé | 45 à 48 |
| 13 | Isgrimm | Brun cuivré | 49 à 52 |
| 14 | Le Joueur de flûte | Jaune verdâtre | 53 à 56 |

La position, la forme et les teintes visuelles exactes doivent être reprises des assets et des maquettes, pas des approximations des noms de couleurs ci-dessus. Les numéros 1–56 de la dernière colonne représentent uniquement l'ordre global des chapitres ; ils ne sont pas des libellés supplémentaires à afficher ni des IDs de données imposés.

### 6.3. Déverrouillage séquentiel

La progression est linéaire et séquentielle entre les axes comme à l'intérieur d'un axe :

```text
Grande gemme (chapitre jouable initial de l'axe)
     ↓ première victoire
Gemme 1
     ↓ première victoire
Gemme 2
     ↓ première victoire
Gemme 3
     ↓ première victoire
Grande gemme de l'avatar suivant (sens horaire)
```

- Au départ, seul le premier chapitre de Rohen est accessible et sélectionné. Rohen a donc son portrait révélé dès 0/56.
- Tous les autres chapitres demeurent verrouillés, même s'ils figurent déjà dans la carte de progression.
- Une première victoire sur un chapitre déverrouille le chapitre immédiatement suivant.
- La première victoire sur la gemme 3 d'un axe déverrouille la grande gemme de l'avatar suivant, et révèle son visage à ce moment-là.
- Aucune victoire sur un chapitre ultérieur ne peut être obtenue sans avoir préalablement validé les chapitres qui le précèdent, en suivant les règles normales de lancement.
- Les chapitres déjà terminés restent accessibles et rejouables.
- Aucun déverrouillage supplémentaire ne se produit à la suite d'une victoire répétée sur un chapitre déjà terminé.
- Il n'existe pas de 57e chapitre au centre : le blason est décoratif.

### 6.4. Exemples tirés des maquettes

| Écran | Compteur | Portraits révélés | Sélection |
|---|---|---|---|
| Maquette 1 | 0/56 | Rohen uniquement | Grande gemme bleue de Rohen |
| Maquette 2 | 1/56 | Rohen uniquement | Gemme bleue « 1 » de Rohen |
| Maquette 3 | 16/56 | Rohen, Le Sombre, Undergast, Shâr des Îles et Yria | Grande gemme verte de Yria |

À 16/56, les quatre premiers axes sont terminés ; **le visage de Yria est déjà révélé bien que son propre axe ne comporte encore aucune victoire**, car son premier chapitre est accessible.

Ces maquettes précèdent la validation du nouveau traitement des gemmes numérotées verrouillées et du liseré des chapitres terminés. Le rendu final doit donc intégrer ces deux nouveautés même si elles ne sont pas dessinées sur les maquettes.

---

## 7. États graphiques des gemmes — arbitrages validés après les maquettes

Les portraits sont fusionnés à l'intérieur de cristaux facettés, comme si l'essence du personnage était emprisonnée dans la gemme. Le visage ne doit jamais sortir du cristal. La couleur du cristal se reflète dans l'image du personnage. Les assets doivent avoir un arrière-plan transparent.

Il existe des gemmes de portrait révélées et des variantes de gemmes contenant une silhouette sombre pour les treize avatars autres que Rohen. La silhouette, et non un cadenas superposé, indique le verrouillage d'une grande gemme.

### 7.1. Quatre états visuels

| État | Apparence de la grande gemme (avatar) | Apparence de la gemme numérotée |
|---|---|---|
| Verrouillé | Silhouette sombre à l'intérieur du cristal ; facettes colorées et reconnaissables | Gemme assombrie, chiffre toujours lisible |
| Accessible, non terminé | Portrait révélé dans le cristal aux couleurs normales | Couleurs et luminosité d'origine |
| Survolé ou sélectionné | Portrait révélé et halo diffus de la couleur du cristal | Halo diffus de la couleur du cristal |
| Terminé au moins une fois | Portrait révélé et **fin liseré doré** | Gemme lumineuse et **fin liseré doré** |

Le survol et la sélection sont des états interactifs superposables à l'état de progression (accessible ou terminé). Le chapitre terminé reste sélectionnable et survolable ; son liseré doré est conservé lorsqu'il diffuse un halo coloré.

### 7.2. Précisions sur le verrouillage

- Les petites gemmes numérotées encore verrouillées doivent être plus sombres que celles déjà accessibles.
- L'assombrissement doit rester suffisamment modéré pour que la couleur de l'axe, les facettes et la valeur du chiffre soient identifiables.
- Les chiffres ne disparaissent pas et ne sont pas remplacés par des cadenas.
- Les grandes gemmes verrouillées utilisent leur variante silhouette, sans masquer les facettes colorées du cristal.
- Le survol d'une gemme verrouillée ne crée aucun halo et aucun autre effet de sélection.
- Il ne faut pas utiliser le liseré doré pour un chapitre seulement déverrouillé : il signale **une victoire déjà obtenue**, non la simple disponibilité.
- Pas de coche, d'étoile, de badge ou de pictogramme de victoire ajouté au cristal.

Les maquettes ne fixent aucun coefficient d'assombrissement, aucune épaisseur de liseré et aucun rayon d'aura exacts. Ces valeurs seront calibrées visuellement lors de l'implémentation ; l'objectif est de bien distinguer les états sans rendre les gemmes illisibles sur le fond sombre.

### 7.3. Halo coloré : survol et sélection

Deux mécanismes distincts :

- **Survol** d'une gemme accessible ou terminée : halo temporaire de sa couleur, supprimé lorsque le pointeur la quitte.
- **Sélection** par clic sur une gemme accessible ou terminée : halo persistant de sa couleur, conservé même lorsque le pointeur quitte la gemme.

Un chapitre ne doit être sélectionné que par clic valide ou par l'autosélection prévue lors du retour au menu. Un simple survol ne change pas le chapitre à lancer et ne change pas le texte narratif.

**Si le joueur survole une seconde gemme alors qu'une autre est sélectionnée, les deux halos peuvent coexister :** le chapitre sélectionné conserve son halo persistant, celui survolé possède son halo temporaire. À la fin du survol, seul le halo de sélection subsiste. Un clic sur cette seconde gemme accessible transfère la sélection persistante et actualise le texte.

Les halos représentent donc l'interaction, tandis que le liseré doré représente la complétion. Ces informations ne doivent pas se substituer l'une à l'autre.

---

## 8. Interactions et blason central

### 8.1. Tableau des interactions

| Événement | Conséquence attendue |
|---|---|
| Survol d'un chapitre accessible | Aura temporaire de sa couleur, sans changement de sélection ou de texte |
| Survol d'un chapitre terminé | Aura temporaire, conservation du liseré doré |
| Sortie du survol | Retrait de l'aura temporaire uniquement |
| Clic sur un chapitre accessible ou terminé | Sélection unique et persistante, mise à jour du texte et du chapitre prêt à être lancé |
| Survol d'un chapitre verrouillé | Aucun effet |
| **Clic sur un chapitre verrouillé** | **Lecture du son d'erreur `SOUNDS000014`**, sans sélection, sans changement de texte, sans déverrouillage, sans lancement |
| Clic sur JOUER | Lancement du chapitre sélectionné, après vérification de son accessibilité |
| Clic sur MENU PRINCIPAL | Retour au menu principal selon le fonctionnement de navigation du jeu |
| Survol ou clic sur le blason central | Aucun effet, aucune interaction |
| Réduction/déploiement du sélecteur | Modification de la hauteur du panneau narratif, pas de déplacement de la carte ni de redémarrage du GIF |

Daddy a explicitement validé que les chapitres verrouillés sont **entièrement non interactifs sur le plan de la sélection**. Le seul retour au clic est le son d'erreur. Il faut donc que le système puisse capter ce clic pour jouer le son, même si la gemme n'est pas sélectionnable.

L'ID `SOUNDS000014` est canonique pour cette interaction. Ne pas inventer le chemin ou le format de l'asset : le résoudre à partir du système de sons existant et vérifier son existence.

### 8.2. Blason

- Position : centre géométrique de la représentation circulaire, point commun aux axes.
- Aspect : sculpture de pierre en niveaux de gris, sans encadré, sans texte, sans gemme.
- Effet de halo **rougeâtre léger**, volontairement placé derrière le blason par Daddy.
- Rôle exclusivement décoratif : il représente la campagne active.
- Pas de changement d'état au survol, pas de sélection au clic, pas de chapitre secret ou final, même lorsque la campagne est achevée.

Blasons de référence déjà créés (noms d'assets historiques) :

- `Eloron-blason-campagne-01-livre-etoile.png` : livre fermé, treize étoiles fines et mystiques sur la première de couverture ; aucune inscription.
- `Eloron-blason-campagne-02-dragon-lunaire.png` : dragon hurlant à la lune, ailes présentant quelques trous.
- `Eloron-blason-campagne-03-phenix-et-epee.png` : oiseau de feu déployant ses ailes, derrière une épée dont la lame est plus sombre que la garde, le pommeau et la poignée ; aucune inscription sur l'arme.

Utiliser les versions détourées et validées, sans arrière-plan propre. Le halo est ajouté par l'interface, pas intégré à un fond opaque.

---

## 9. Progression sauvegardée, retour de partie et récompenses

### 9.1. Compteur de complétion

Le compteur comptabilise **le nombre de chapitres distincts terminés au moins une fois avec une victoire**, pas le nombre de parties gagnées.

- Une première victoire ajoute exactement 1 au compteur.
- Une victoire répétée sur un chapitre déjà gagné n'ajoute rien.
- Une défaite n'ajoute rien.
- Le dénominateur est le nombre réel de chapitres de cette campagne.
- Le compteur ne dépasse jamais le nombre total de chapitres.

### 9.2. Règles de retour après une partie — toutes validées

| Résultat | Progression | Sélection au retour dans le menu Campagnes |
|---|---|---|
| Première victoire sur un chapitre non final | Marquer le chapitre terminé ; déverrouiller le suivant | **Autosélection du prochain chapitre accessible** |
| Première victoire sur le dernier chapitre | Marquer le chapitre terminé ; campagne achevée | Garder le dernier chapitre sélectionné |
| Défaite | Aucun changement de progression | Garder le chapitre qui avait été sélectionné et joué |
| Victoire sur un chapitre déjà terminé (replay) | Aucun changement du compteur ou des déverrouillages | Garder ce même chapitre sélectionné |
| Défaite en rejouant un chapitre terminé | Aucun retrait de complétion ou de récompense déjà obtenue | Garder ce même chapitre sélectionné |

La première victoire fait progresser la sélection vers l'avant ; le retour d'une revanche ou d'une défaite, lui, ne modifie pas la sélection.

À la complétion intégrale de la campagne, tous les chapitres restent librement rejouables. Il n'y a pas de nouvelle étape à débloquer et le blason reste purement décoratif.

### 9.3. Récompenses

- Première victoire : attribution des récompenses spécifiques prévues pour ce chapitre, une seule fois.
- Victoire suivante dans ce chapitre : attribution de la récompense générique moins généreuse.
- Le retour au menu, le rafraîchissement de la page ou une répétition du traitement de résultat ne doivent pas réattribuer la récompense de première victoire.
- Les récompenses déjà obtenues ne sont pas supprimées par une défaite ultérieure.
- Aucun montant ni détail des récompenses n'est arrêté ici ; utiliser les données et règles qui seront fournies ultérieurement.
- Afficher les récompenses uniquement dans l'interface de fin de partie, pas dans le menu Campagnes.

### 9.4. Recommandations de mise en œuvre (dérivées des règles)

La sauvegarde doit se rattacher à la progression réelle du joueur/profil et aux IDs stables des campagnes et chapitres, pas à l'ordre DOM des gemmes, ni à leur couleur. Le compteur, le verrouillage et les états graphiques peuvent être dérivés de cet état de progression.

Traiter une victoire de façon cohérente et idempotente : déterminer s'il s'agit d'une première victoire, appliquer la progression et les récompenses correspondantes une seule fois, puis rendre l'état au retour. Ne pas déduire une victoire d'un clic ni d'une animation. Les règles définitives de stockage seront raccordées au système de profils/sauvegardes du projet existant.

---

## 10. Seconde campagne — Le souffle de l'Hiver

La quatrième maquette présente un exemple de menu après sélection d'une autre campagne disponible :

- Compteur de référence : `0/12 CHAPITRE(S) TERMINÉ(S)`.
- Une seule couronne circulaire de douze grandes gemmes.
- Gemmes réparties régulièrement autour du blason et sensiblement plus grandes que celles de la première campagne.
- Aucune gemme intermédiaire numérotée sur cette maquette.
- Blason du dragon hurlant à la lune au centre, en pierre grise, non interactif.
- Narratrice : Lena.
- Texte narratif et progression propres à la campagne.
- Même interface fixe, même panneau papier et même titre.
- Une première gemme révélée et sélectionnée avec halo coloré, les autres sous forme de silhouettes selon le principe visuel de la maquette.

Les portraits, silhouettes et teintes des gemmes de cette maquette sont des visuels de substitution. Ne pas reprendre la distribution d'avatars de la première campagne comme contenu final du Souffle de l'Hiver. Les visuels, les données de chapitre et les conditions propres à cette campagne pourront évoluer sans remise en cause de l'écran commun.

Le portrait de Lena et le blason du dragon sont les exceptions à cette réserve sur les visuels.

---

## 11. Architecture attendue pour les campagnes futures

**Une seule page commune, pilotée par les données des campagnes.** La page ne doit pas être un assemblage rigide destiné uniquement à la première campagne.

Chaque campagne doit pouvoir définir séparément, de manière configurable :

- un identifiant stable ;
- son nom et sa disponibilité ;
- son blason ;
- le narrateur, son nom, son portrait animé ou statique ;
- ses chapitres (identifiants, ordre, conditions de déverrouillage) ;
- les textes narratifs de chaque chapitre ;
- les couleurs et les assets de gemmes, variantes révélées et verrouillées ;
- la structure visuelle (nombre de cercles et de branches, nombre de chapitres par cercle/axe, rayons et tailles adaptés à la disposition) ;
- les références nécessaires au lancement de la partie ;
- les références aux règles de récompenses ;
- la progression sauvegardée, indépendante des autres campagnes.

Les totaux de 56 et de 12 résultent des listes de chapitres : ne pas les figer dans le composant commun. La première campagne impose concrètement ses 14 axes de quatre chapitres ; la seconde requiert une structure différente.

### Modèle indicatif

Ce modèle décrit les responsabilités, non un schéma JSON ou des noms de fichiers imposés à Cody :

```text
Définition de campagne
  ├─ Identité, disponibilité, narrateur, blason
  ├─ Description de disposition des gemmes
  └─ Définitions des chapitres
       ├─ ID stable, texte, apparence, prérequis, partie à lancer
       └─ Références de récompenses

Progression du joueur pour cette campagne
  ├─ Chapitres terminés au moins une fois
  └─ Informations nécessaires aux récompenses de première victoire

État local de l'écran
  ├─ Campagne active
  ├─ Chapitre sélectionné
  ├─ Chapitre survolé (le cas échéant)
  └─ Sélecteur de campagne déployé/réduit
```

Les états de verrouillage, de complétion, de sélection et de survol sont distincts et ne doivent pas s'écraser mutuellement. Un changement de sélection ne constitue pas un changement de progression.

---

## 12. Assets à transmettre à Cody

Daddy conserve et fournit les assets du jeu. Avant de coder, vérifier les fichiers réellement disponibles dans le dossier du projet et leurs chemins ; ne pas inventer un chemin ou un nom définitif à partir d'une désignation ci-dessous.

| Ensemble | Référence connue / contenu |
|---|---|
| Maquettes | `Page Campagne - Maquettes de Daddy.pdf`, `Page Campagne - Maquettes de Daddy.webp` |
| Fond | `Eloron-fresque-campagne-panoramas.png` (grande fresque issue des deux panoramas) |
| Portrait animé Rohen | `Narrateur_animé.gif` |
| Portrait Lena | Asset fourni et validé pour le panneau narratif ; GIF à venir |
| Blasons | Les trois sculptures listées en 8.2, versions sans arrière-plan |
| Grandes gemmes révélées | Les 14 fusions portrait/cristal réalisées pour les avatars, versions transparentes |
| Grandes gemmes verrouillées | `Eloron-gemmes-avatars-verrouillees.zip` : 13 variantes silhouettes (aucune pour Rohen, accessible d'emblée) |
| Gemmes numérotées | Assets de gemmes facettées aux couleurs correspondantes ; chiffres 1, 2 et 3 superposés conformément aux maquettes |
| Panneau et éléments de charte | Papier parcheminé, encadrements, cartouche nom, bouton MENU PRINCIPAL, bouton JOUER |
| Son d'erreur | `SOUNDS000014` |

Contenu vérifié de l'archive des gemmes verrouillées (noms des fichiers sources) :

```
ICONE_GEMME_YRIA_VERROUILLEE.png
ICONE_GEMME_GOR_VERROUILLEE.png
ICONE_GEMME_HOKHAN_VERROUILLEE.png
ICONE_GEMME_IANNA_VERROUILLEE.png
ICONE_GEMME_ISGRIMM_VERROUILLEE.png
ICONE_GEMME_JOUEURDEFLUTE_VERROUILLEE.png
ICONE_GEMME_LESOMBRE_VERROUILLEE.png
ICONE_GEMME_MAINDARGENT_VERROUILLEE.png
ICONE_GEMME_RAITH_VERROUILLEE.png
ICONE_GEMME_SHARDESILES_VERROUILLEE.png
ICONE_GEMME_UNDERGAST_VERROUILLEE.png
ICONE_GEMME_URAM_VERROUILLEE.png
ICONE_GEMME_ZAHAAR_VERROUILLEE.png
```

Les 14 gemmes révélées doivent être utilisées sans fond opaque, en particulier les versions transparentes corrigées de Yria et du Sombre. L'absence de fond est essentielle pour une intégration propre sur la fresque et pour les halos CSS/effets du jeu.

Ce document référence les assets mais ne les embarque pas. Les maquettes et les fichiers graphiques doivent être transmis séparément si le destinataire ne les possède pas.

---

## 13. Scénarios de recette à prévoir pour l'implémentation

Les scénarios suivants traduisent les arbitrages en critères de validation reproductibles. Ils ne prétendent pas avoir été exécutés.

### A — Composition et affichage

- [ ] Reproduire les quatre écrans de référence dans un format 16:9, notamment 1920 × 1080.
- [ ] Respecter le titre, la colonne gauche, la fresque sombre et floue, le blason et les deux boutons fixes.
- [ ] Le panneau de campagne se réduit/déploie ; le panneau de narration occupe réellement l'espace libéré.
- [ ] La carte circulaire ne se déplace pas lorsque le sélecteur change de hauteur.
- [ ] Le texte narratif est lisible et défilable ; portrait et nom restent fixes.
- [ ] Les 56 gemmes de la première campagne sont toutes présentes, dans les bons axes, le bon ordre et les bonnes couleurs ;
  les petites gemmes « 1 », « 2 » et « 3 » sont de taille décroissante vers le blason.
- [ ] La page comporte un unique blason décoratif sans numéro, nom ou action.
- [ ] Aucun sélecteur de difficulté ou aperçu de récompense n'est affiché.

### B — Départ à 0/56

- [ ] Un seul chapitre accessible : la grande gemme de Rohen, automatiquement sélectionnée.
- [ ] Treize portraits remplacés par les silhouettes appropriées.
- [ ] Les 42 gemmes numérotées encore verrouillées sont assombries, mais leur chiffre et leur couleur restent lisibles.
- [ ] Seul Rohen reçoit le halo persistant de sélection.
- [ ] Aucun liseré de victoire sur un chapitre non terminé.
- [ ] Les deux campagnes futures sont visibles dans le sélecteur déployé en rouge, « PROCHAINEMENT DISPONIBLE », non jouables.
- [ ] JOUER lance uniquement le premier chapitre accessible de Rohen.

### C — Interactions

- [ ] Survol d'une gemme accessible : halo temporaire ; aucun changement de texte ni de chapitre à lancer.
- [ ] Clic valide : halo persistant, texte cohérent avec le chapitre choisi.
- [ ] Le survol d'une autre gemme accessible n'efface pas le halo de sélection.
- [ ] Sortie de survol : disparition du halo temporaire, mais pas de celui du chapitre sélectionné.
- [ ] Clic sur une gemme verrouillée : son `SOUNDS000014`, aucun autre changement, pas de lancement.
- [ ] Survol d'une gemme verrouillée : aucun halo.
- [ ] Sélection d'un chapitre terminé : liseré doré et halo simultanément visibles.
- [ ] Blason insensible aux clics et au survol.
- [ ] Après un clic sur une autre gemme ou sur une gemme verrouillée, JOUER ne lance jamais un chapitre non sélectionné ou non accessible.

### D — Progression

- [ ] Première victoire sur Rohen (grande gemme) : compteur 1/56, liseré doré sur la grande gemme, gemme 1 déverrouillée et autosélectionnée.
- [ ] Première victoire sur la gemme 3 de Rohen : compteur 4/56, visage du Sombre révélé, premier chapitre du Sombre accessible et autosélectionné ; les chapitres suivants demeurent verrouillés.
- [ ] À 16/56 : quatre axes terminés, cinq portraits révélés, grande gemme de Yria sélectionnée.
- [ ] À 55/56, seul le dernier chapitre non terminé demeure à gagner.
- [ ] Première victoire finale : compteur 56/56, tous les chapitres rejouables, dernier chapitre sélectionné, aucune mission ajoutée.
- [ ] Défaite : aucun changement de progression et chapitre joué conservé comme sélection.
- [ ] Victoire répétée sur un chapitre ancien : même sélection au retour, aucun déverrouillage ou incrément supplémentaire.
- [ ] Nouvelle ouverture/rechargement : progression réelle restaurée, aucun déverrouillage ou état de victoire perdu.

### E — Récompenses

- [ ] Une première victoire attribue une fois les récompenses spécifiques.
- [ ] Refaire un chapitre terminé et le gagner attribue uniquement la récompense générique prévue.
- [ ] Un doublon de traitement du même résultat ne réattribue pas la récompense de première victoire.
- [ ] Les éléments de récompense sont absents de la page Campagnes et affichés en fin de partie.

### F — Narrateurs et campagnes futures

- [ ] Le GIF de Rohen est animé automatiquement en boucle.
- [ ] Le changement de texte, le scroll et la réduction/déploiement du sélecteur ne redémarrent pas le GIF.
- [ ] Le portrait ne se déforme pas et le cartouche de nom ne bouge pas.
- [ ] Dans un scénario de test où la seconde campagne est rendue disponible, le changement de campagne remplace correctement le narrateur (Lena), le blason, les gemmes, le compteur et le texte.
- [ ] Le portrait statique de Lena fonctionne comme solution provisoire.
- [ ] La structure de la seconde campagne affiche une seule couronne de 12 gemmes selon la quatrième maquette, sans obliger à réutiliser les quatre anneaux de la première.
- [ ] Chaque campagne conserve sa propre progression lorsque l'on passe de l'une à l'autre.
- [ ] Aucun placeholder de la seconde campagne ne vient modifier la première campagne, ni être considéré à tort comme une donnée définitive.

---

## 14. Points restant à définir ou à calibrer (non arbitrés)

Les règles précédentes sont suffisamment précises pour spécifier l'écran, mais les éléments suivants restent à établir lorsqu'on abordera l'intégration complète :

- Textes narratifs définitifs des chapitres, données de scénario, decks et conditions de partie associées.
- Montants, types et modalités exactes des récompenses spécifiques et génériques.
- Roster, visuels, données détaillées et règles propres aux futures campagnes, notamment L'ombre du Phénix.
- GIF de Lena et des narrateurs futurs.
- IDs de campagne/chapitres, chemins des assets dans le dépôt et raccordement aux systèmes de lancement, de profil et de sauvegarde existants.
- Valeurs exactes de luminosité des gemmes verrouillées, épaisseur du liseré de victoire, amplitude et diffusion des halos, dimensions responsive et autres détails de mise en forme à régler en comparant avec les maquettes.
- Politique exacte de sélection par défaut lors d'une réouverture ordinaire du menu (hors premier démarrage et retour après partie), après changement de campagne, et choix de l'état initial réduit/déployé du sélecteur.
- Éventuel comportement sonore au clic sur une *campagne* annoncée mais indisponible : le son SOUNDS000014 a été explicitement validé pour les *chapitres* verrouillés ; ne pas considérer son application aux campagnes futures comme un arbitrage déjà acté.
- Gestion du focus/commande clavier, éventuels détails d'accessibilité, politique de position du défilement lors du remplacement d'un texte : non spécifiés précisément dans les échanges.

En cas d'ambiguïté significative, ne pas inventer une règle de gameplay : soumettre le point à Daddy. Les décisions déjà validées ci-dessus n'ont pas besoin d'être rouvertes.

---

## 15. Confirmation des arbitrages

Daddy a confirmé explicitement :

1. La progression depuis la grande gemme vers les gemmes 1, 2 et 3, puis vers l'avatar suivant dans le sens horaire ; la grande gemme constitue un véritable chapitre jouable.
2. Le halo au survol ET à la sélection des chapitres accessibles, le texte actualisé uniquement à la sélection.
3. Les chapitres verrouillés non sélectionnables, avec son d'erreur SOUNDS000014 au clic.
4. Le blason central uniquement décoratif, avec halo rougeâtre léger voulu.
5. Le prochain chapitre accessible automatiquement sélectionné après première victoire.
6. Le compteur des chapitres distincts validés une fois.
7. L'animation en boucle du narrateur.
8. Toutes les propositions finales de Boy/Teddy concernant les gemmes (assombrissement des verrouillées, liseré doré des terminées), les interactions (coexistence des halos), la stabilité du GIF et les règles complémentaires de retour après victoire répétée, défaite et fin de campagne.

La dernière confirmation de Daddy est sans ambiguïté : « Oui, je valide tout :) Tes propositions pour les gemmes, les comportements interactifs, l'animation du narrateur et tes règles de gestion complémentaires. »

**Fin du référentiel.** Les maquettes existantes ne nécessitent aucune retouche pour matérialiser ces arbitrages : le présent document joue précisément ce rôle de complément.
