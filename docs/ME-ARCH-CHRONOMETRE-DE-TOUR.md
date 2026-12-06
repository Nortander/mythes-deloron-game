# Mythes d'Eloron — Chronomètre de tour

**Nature :** spécification procédurale de référence pour l'architecture du plateau de jeu  
**Statut :** principes visuels et règles fonctionnelles validés par le concepteur ; détails non arbitrés identifiés séparément  
**Date de référence :** 28 novembre 2026  
**Destinataire :** Cody, lors du futur chantier d'implémentation  
**Périmètre :** parties contre l'ordinateur et parties multijoueur. Les spécificités éventuelles de la Campagne ne sont pas définies ici.

> Ce document conserve les décisions prises dans le fil « Architecture du jeu - Interfaces ». Il ne constitue pas une autorisation de modifier le dépôt, de lancer un chantier, de créer un commit ou de publier des fichiers. L'intégration fera l'objet d'une commande distincte.

## 1. Objectif

Indiquer en permanence à qui appartient le tour et, lorsqu'une durée est imposée, combien de temps reste au joueur actif pour agir. L'information doit s'intégrer à la direction artistique du jeu sans encombrer le plateau : la magie elle-même sert de vecteur d'information.

Le chronomètre mesure le temps de jeu disponible, non la durée brute de toutes les opérations du moteur. Les phases automatiques et les blocages prévus ci-dessous ne doivent pas consommer ce temps.

## 2. Interface et direction artistique

### 2.1. Les deux gemmes

| Situation du point de vue du joueur local | Asset / libellé | Interaction |
| --- | --- | --- |
| Son propre tour | Gemme bleue — FIN DE TOUR | Actionnable lorsque le moteur autorise la fin du tour |
| Tour de l'adversaire | Gemme rouge sombre (rubis) — TOUR ADVERSE | Non actionnable |

- La gemme bleue existante porte l'identifiant d'asset `IC00000FDT.png`.
- La variante rouge « TOUR ADVERSE » a été validée visuellement, avec fond transparent et mêmes proportions générales. Son nom de fichier final dans le dépôt reste à confirmer ; ne pas inventer d'identifiant canonique.
- Conserver la position, l'encombrement et les proportions des gemmes sur le plateau. Ne pas modifier leurs images pour y incorporer le chronomètre.
- En multijoueur, les deux clients représentent le même tour : la gemme est bleue pour le joueur actif et rouge pour l'autre, avec le même temps restant de référence.

### 2.2. Liseré temporel — canon visuel

- Superposer un fin filet d'énergie lumineuse épousant le contour extérieur octogonal de la gemme, à quelques pixels de distance. Ce n'est ni une barre horizontale ni un anneau circulaire générique.
- Couleur bleu glacé et blanc pendant son propre tour ; rouge rubis pendant le tour adverse.
- Le liseré est intégralement présent au début du tour chronométré.
- Le point de départ de sa consommation est le milieu du bord supérieur. La disparition progresse dans le sens inverse des aiguilles d'une montre.
- La longueur encore lumineuse est proportionnelle au temps restant par rapport à la durée initiale. L'évolution est continue et fluide, indépendamment de l'actualisation du nombre de secondes affiché.
- Des pulsations lumineuses plus marquées annoncent la fin imminente du temps imparti. Aucun changement de couleur supplémentaire n'est imposé.
- En suspension, le liseré se fige à sa longueur actuelle ; à la reprise, il continue depuis cette valeur, sans saut ni recharge.
- À expiration, le liseré disparaît entièrement.
- En mode illimité, aucun liseré temporel ne doit apparaître.

Une réalisation SVG/CSS en superposition des assets existants est recommandée. Le tracé doit être ajusté au contour réel des images et évoluer avec leurs dimensions affichées. La couche visuelle ne doit pas intercepter les clics du bouton. Prévoir un rendu lumineux sans rendre le texte de la gemme illisible.

### 2.3. Décompte numérique

- Position : centré horizontalement sous la gemme, sans masquer ni déplacer les autres éléments du plateau.
- Unité : secondes entières exclusivement, sans millisecondes et sans conversion obligatoire en minutes. Exemple : `90 s`, `47 s`, `5 s`, `0 s`.
- Il représente la même valeur de temps que le liseré et se fige simultanément lors d'une suspension.
- Il est absent en mode illimité.
- Aucun avertissement sonore n'est prévu pour le moment.

Recommandation technique (non imposée comme choix graphique) : afficher l'arrondi supérieur du temps restant positif, puis `0 s` à l'expiration réelle. Une désaturation légère et/ou un petit symbole de pause ont été proposés, mais leur forme définitive n'a pas été arbitrée. Ne pas les considérer comme des assets validés.

## 3. Durée et règles selon le mode de jeu

| Règle | Contre l'ordinateur | Multijoueur |
| --- | --- | --- |
| Durée initiale | Paramètre de temps par tour choisi par le joueur humain (dont « Illimité ») | **90 secondes fixes par tour pour chaque joueur**, sans possibilité de personnalisation |
| Pioche et effets de début de tour | Aucun temps consommé | Aucun temps consommé |
| Animation / résolution bloquant effectivement les interactions en cours de tour | Suspension | Suspension |
| Sélection de cible ouverte | Suspension sans limite propre au sélecteur | Crédit unique de 5 secondes maximum à la primo-ouverture, par occurrence de jeu d'une carte |
| Sélecteur réduit | La suspension est maintenue | Le crédit prend fin immédiatement et le chronomètre reprend si aucun autre blocage légitime n'existe |
| Réouverture du même sélecteur | La suspension est maintenue tant que la sélection est en attente | Aucun nouveau crédit de suspension |
| Effets de fin de tour | Aucun temps consommé | Aucun temps consommé |
| Expiration | Fin automatique du tour | Fin automatique du tour, après résolution forcée des sélections de cible en attente si nécessaire |
| Avertissement sonore | Aucun | Aucun |

En mode illimité, aucune expiration automatique pour cause de temps ne doit être déclenchée. Les règles du moteur et la résolution des effets continuent naturellement de s'appliquer.

## 4. Procédure de déroulement d'un tour

Les étapes ci-dessous ne redéfinissent ni l'ordre interne des effets, ni les règles propres aux cartes. Elles encadrent le chronométrage autour du moteur existant.

### 4.1. Début du tour

1. Identifier le joueur actif et la durée applicable au mode de jeu.
2. Initialiser le nouveau budget de temps à sa valeur complète, sans lancer son décompte.
3. Effectuer la pioche de début de tour et déclencher/résoudre tous les effets de début de tour conformément aux règles existantes.
4. Attendre la fin effective de cette phase, y compris des opérations qui empêchent encore le joueur d'agir.
5. Seulement lorsque la phase de jeu est accessible, démarrer le chronomètre (si le mode est chronométré).

Il ne suffit pas de lancer les animations ou de placer les effets dans une file d'attente : le temps de jeu ne commence pas tant que ces opérations de début de tour n'ont pas effectivement abouti.

### 4.2. Phase de jeu

- Décompter uniquement lorsque le joueur actif est en phase de jeu chronométrée et qu'aucun motif de suspension applicable n'est actif.
- Suspendre le chronomètre pendant une animation ou une résolution qui empêche réellement toute interaction du joueur.
- Une simple animation décorative non bloquante n'est pas un motif de suspension (conséquence du critère de blocage effectif).
- Appliquer en outre les règles de sélection de cible de la section 5.
- Quand une suspension se termine, reprendre le temps restant exact, sans réinitialiser le budget du tour.
- Si plusieurs blocages légitimes se chevauchent, la levée de l'un ne doit pas déclencher de reprise tant qu'un autre demeure actif.

### 4.3. Fin de tour volontaire

1. Accepter la commande FIN DE TOUR seulement si elle est autorisée par le moteur.
2. Arrêter immédiatement le chronomètre de ce tour, sans attendre la fin des animations.
3. Déclencher et résoudre intégralement les effets de fin de tour.
4. Si la partie n'est pas terminée, passer au joueur suivant et appliquer la procédure de début de tour (§ 4.1).

### 4.4. Fin de tour automatique

- Lorsque le temps réellement restant atteint zéro, engager une seule fois la procédure d'expiration, indépendamment de l'état d'une animation graphique ou de l'arrondi numérique.
- Bloquer les nouvelles actions manuelles du joueur dont le temps est écoulé.
- S'il existe une sélection de cible en attente en multijoueur, appliquer d'abord la procédure § 6.
- Une fois les effets de l'action en cours résolus, déclencher les effets de fin de tour, les résoudre intégralement, puis passer au joueur suivant si la partie continue.
- Le chronomètre du joueur suivant ne commence qu'après sa propre phase de début de tour. Aucun temps du prochain joueur ne peut être consommé par la résolution du tour précédent.

## 5. Sélections de cible

### 5.1. Partie contre l'ordinateur

1. Dès qu'une fenêtre de sélection de cible s'ouvre, suspendre le chronomètre s'il est actif.
2. Tant que cette sélection demeure fonctionnellement en attente, conserver la suspension, que la fenêtre soit visible, réduite ou rouverte.
3. Lors de la clôture effective de la sélection, reprendre le chronomètre uniquement si le moteur permet à nouveau de jouer et si aucun autre blocage applicable ne demeure.
4. Si plusieurs sélections successives appartiennent à une même résolution bloquante, éviter toute reprise fugace entre elles.

**Important :** la suspension dépend de l'état de la sélection dans le moteur, pas de la présence ou de la visibilité d'un élément DOM.

### 5.2. Partie multijoueur — crédit de suspension de 5 secondes

Le crédit est attribué **par occurrence de jeu d'une carte déclenchant l'ouverture d'une fenêtre de sélection**, et non par identifiant générique de carte, ni par instance de fenêtre, ni par clic de réouverture.

1. À la primo-ouverture du sélecteur pour une occurrence éligible, accorder une suspension de **5 secondes maximum**.
2. Le temps du tour reste inchangé pendant ce crédit. Le décompte des 5 secondes doit pouvoir progresser même si le chronomètre de tour est suspendu.
3. Mettre fin à cette suspension dès la première des échéances suivantes :
   - les 5 secondes se sont écoulées, même si la fenêtre reste ouverte ;
   - le joueur réduit la fenêtre avant l'expiration du crédit ;
   - la sélection se termine effectivement (validation ou autre clôture autorisée par les règles existantes).
4. Une fois ce crédit terminé, il est consommé définitivement pour cette occurrence. Ne pas conserver de reliquat réutilisable après réduction ; ne pas accorder de nouveau crédit lors de la réouverture.
5. Le chronomètre principal reprend depuis le temps restant exact, sous réserve d'un autre blocage légitime indépendant de la sélection.
6. Une nouvelle occurrence de jeu d'une carte déclenchant une sélection bénéficie de son propre crédit, y compris un deuxième exemplaire de la même carte.

**Garde-fou essentiel :** une attente de choix du joueur en multijoueur ne doit pas être requalifiée en « résolution bloquante » afin de prolonger indéfiniment la suspension après les 5 secondes. Il faut distinguer attente de saisie et traitement automatique réellement bloquant.

Une carte dont la résolution implique plusieurs fenêtres ne renouvelle pas son crédit à chaque fenêtre : l'unité d'attribution reste l'occurrence de jeu de la carte. Cette conséquence suit directement la règle validée ; ne pas attribuer de crédit supplémentaire du seul fait qu'une interface est reconstruite.

#### Exemple

| Événement | Temps du tour affiché | État |
| --- | --- | --- |
| Primo-ouverture du sélecteur | 67 s | Suspension |
| 3 secondes après l'ouverture, fenêtre toujours ouverte | 67 s | Suspension |
| 5 secondes après l'ouverture | 67 s | Reprise |
| 6 secondes de jeu plus tard, fenêtre réduite | 61 s | Décompte actif |
| 3 secondes de jeu plus tard, même fenêtre rouverte | 58 s | Décompte actif ; aucun crédit renouvelé |
| Nouvelle occurrence éligible à 42 s | 42 s | Nouveau crédit de 5 secondes maximum |

Variante : si le joueur réduit la première fenêtre après 2 secondes, le chronomètre reprend immédiatement à 67 s ; les 3 secondes non utilisées ne peuvent pas être récupérées ultérieurement.

## 6. Expiration pendant une sélection de cible en multijoueur

### Règle canonique

Le moteur sélectionne automatiquement une cible valide et résout l'effet. Si plusieurs cibles sont requises, il complète automatiquement les sélections manquantes sans modifier les choix déjà effectués, en respectant les contraintes propres à la carte. **Aucune dépense de ressources ne peut être annulée du seul fait de l'expiration du chronomètre.**

### Ordre impératif des opérations

1. Fixer le temps restant à zéro et arrêter définitivement le chronomètre du tour en cours.
2. Interdire les nouvelles actions et sélections manuelles du joueur expiré.
3. Identifier la sélection encore en attente, indépendamment du fait que la fenêtre soit ouverte ou réduite.
4. Conserver les cibles déjà choisies par le joueur, conformément aux règles de validité de la carte.
5. Sélectionner automatiquement la ou les cibles manquantes parmi les cibles valides. Respecter notamment le nombre de cibles, les exclusions, l'ordre des choix et les éventuelles interdictions de doublons lorsqu'ils sont prévus par la carte.
6. Valider la sélection via le mécanisme de résolution normal du moteur et résoudre intégralement l'effet, ainsi que ses éventuelles cascades. Ne pas annuler l'action ni rembourser des ressources simplement parce que le temps est écoulé.
7. Traiter les éventuelles autres sélections nécessaires à l'achèvement de cette action expirée sans rendre au joueur un nouveau droit d'action ni relancer son chronomètre (conséquence procédurale de la résolution intégrale).
8. Seulement après cet achèvement, engager la fin de tour et résoudre ses effets.
9. Si la partie se poursuit, transférer le tour et attendre la pioche ainsi que les effets de début de tour du joueur suivant avant de démarrer ses 90 secondes.

La méthode de départage entre plusieurs cibles valides n'a pas été explicitement arrêtée : un choix aléatoire conforme aux règles du moteur a été proposé. Le cas où aucune cible valide ne subsiste doit suivre les règles existantes de la carte ; si elles ne définissent pas ce cas, demander un arbitrage plutôt que d'inventer un remboursement, une cible de substitution ou un effet.

## 7. Architecture technique recommandée

### 7.1. Séparer les responsabilités

1. **Moteur de jeu :** durée applicable, temps restant, joueur actif, états du tour, blocages et décision d'expiration.
2. **Contrôleur de sélection :** état fonctionnel du choix, occurrence déclenchante, crédit multijoueur et sélection automatique.
3. **Interface :** gemme, longueur du liseré, décompte numérique, pulsations et éventuel indicateur de pause.

Le moteur est la source de vérité. Ne pas utiliser un compte à rebours CSS autonome comme source du temps de jeu. L'interface ne décide jamais seule du passage au tour suivant.

### 7.2. États logiques suggérés

Les noms qui suivent sont indicatifs ; adapter au moteur existant, sans imposer un schéma de code ou de sauvegarde incompatible.

| État logique | Comportement du chronomètre |
| --- | --- |
| INITIALISATION_DE_TOUR | Initialisé, non démarré |
| JEU_ACTIF | Décompte actif si durée finie |
| JEU_SUSPENDU | Temps restant figé, reprise conditionnée par la disparition des motifs de suspension |
| EXPIRATION_EN_COURS | Temps nul ; verrouillage ; achèvement forcé éventuel de l'action |
| FIN_DE_TOUR | Aucun décompte ; résolution automatique |
| PARTIE_TERMINEE | Aucun décompte ni déclenchement ultérieur de fin de tour |

Prévoir une identité unique du tour, une durée initiale, un temps restant précis, des motifs de blocage distincts et une identité stable pour chaque occurrence de jeu de carte ouvrant droit au crédit. Le temps interne peut être mesuré avec une précision inférieure à la seconde même si elle n'est jamais affichée.

### 7.3. Recommandations de robustesse

- Mesurer le temps avec une source monotone appropriée et un budget restant, plutôt que soustraire mécaniquement une seconde à chaque rappel d'intervalle.
- Rendre l'expiration et la transition de fin de tour idempotentes : éviter les doubles résolutions si le clic FIN DE TOUR et l'expiration arrivent presque simultanément.
- En multijoueur, confier les 90 secondes, les crédits et l'arbitrage de l'expiration à une source faisant autorité ; synchroniser les deux clients sur cet état. Un client peut interpoler visuellement le liseré, mais ne peut pas renouveler lui-même un crédit ni déclarer un nouveau tour.
- Ne pas déduire l'état du chronomètre de la seule visibilité d'une fenêtre, de l'existence d'un élément DOM ou du nombre d'images affichées par seconde.
- Nettoyer les rappels, abonnements et états propres à un tour lors de sa clôture et à la fin de la partie. Ignorer les événements tardifs associés à un tour terminé.
- Ne pas faire dépendre la durée effective du tour du réglage de vitesse des animations : seules les résolutions réellement bloquantes suspendent le temps, selon les règles ci-dessus.

## 8. Plan de tests et critères d'acceptation

Ces scénarios sont à adapter au système de tests déjà utilisé par Cody. Les résultats attendus ci-dessous constituent les critères de validation ; les tests ne sont pas encore exécutés.

| ID | Scénario | Résultat attendu |
| --- | --- | --- |
| CHR-01 | Partie contre l'ordinateur en durée illimitée | Aucun liseré, aucun décompte, aucune fin automatique par expiration |
| CHR-02 | Partie contre l'ordinateur avec durée finie | Durée configurée appliquée ; liseré complet puis consommation fluide ; secondes entières |
| CHR-03 | Multijoueur, deux joueurs avec des préférences différentes | Chaque tour dispose de 90 s ; les préférences personnelles ne modifient pas cette durée |
| CHR-04 | Pioche et plusieurs effets de début de tour | Aucune consommation avant leur achèvement effectif |
| CHR-05 | Passage du tour d'un joueur à l'autre | Gemmes bleue/rouge correctement inversées selon le point de vue ; bouton adverse non actionnable |
| CHR-06 | Animation bloquant effectivement le jeu en cours de tour | Temps et liseré figés, puis reprise exacte |
| CHR-07 | Animation non bloquante | Le chronomètre poursuit normalement son décompte |
| CHR-08 | Deux blocages automatiques qui se chevauchent | Reprise seulement après la levée de tous les blocages applicables |
| CHR-09 | Sélecteur de cible en solo : ouverture, réduction, réouverture | Suspension continue, y compris fenêtre réduite |
| CHR-10 | Clôture d'une sélection solo | Reprise après clôture et fin de tout blocage automatique applicable |
| CHR-11 | Multijoueur : sélecteur laissé ouvert plus de 5 s | Reprise au terme des 5 s malgré la fenêtre toujours ouverte |
| CHR-12 | Multijoueur : réduction après 2 s, puis réouverture | Reprise à la réduction ; aucun nouveau crédit, aucun reliquat récupérable |
| CHR-13 | Multijoueur : validation de la cible avant 5 s | Fin du crédit ; reprise après les éventuelles résolutions bloquantes indépendantes |
| CHR-14 | Même exemplaire/occurrence : réouvertures et reconstruction de la fenêtre | Aucun renouvellement du crédit |
| CHR-15 | Deux exemplaires d'une même carte joués séparément | Deux crédits indépendants, un par occurrence |
| CHR-16 | Une occurrence ouvrant plusieurs fenêtres successives | Un seul crédit de 5 s maximum pour cette occurrence |
| CHR-17 | Sélecteur ouvert après épuisement du crédit multijoueur | L'attente de saisie ne crée pas une suspension automatique de substitution |
| CHR-18 | Expiration sans sélection en attente | Une seule fin automatique du tour |
| CHR-19 | Expiration avec une cible en attente (fenêtre visible puis réduite, deux variantes) | Cible valide choisie automatiquement ; effet entièrement résolu avant la fin de tour |
| CHR-20 | Expiration pendant une sélection multiple partiellement réalisée | Cibles déjà choisies conservées ; seules les cibles manquantes sont complétées ; contraintes respectées |
| CHR-21 | Expiration, action ayant déjà engagé des ressources | Aucun remboursement ou annulation des dépenses dû à l'expiration |
| CHR-22 | Résolution forcée déclenchant des effets en cascade | Pas de reprise du chronomètre du joueur expiré ; achèvement avant les effets de fin de tour |
| CHR-23 | Fin de tour volontaire suivie de plusieurs effets | Arrêt dès le lancement du processus ; prochain décompte après la phase de début de tour suivante |
| CHR-24 | Clic FIN DE TOUR et expiration quasi simultanés | Pas de double résolution ni de double transfert de tour |
| CHR-25 | Multijoueur, comparaison des deux clients | Même temps de référence, mêmes suspensions, même décision d'expiration ; couleurs selon le point de vue |
| CHR-26 | Fin imminente du temps | Pulsations lumineuses plus marquées, sans alerte sonore |
| CHR-27 | Plusieurs tailles d'affichage du plateau | Liseré aligné au contour de la gemme ; compteur centré dessous ; clics non interceptés par le liseré |
| CHR-28 | Partie terminée pendant une résolution | Aucune nouvelle activation de chronomètre ni fin de tour intempestive |
| CHR-29 | Suspension et reprise à une fraction de seconde | Aucun saut ni perte arbitraire de temps ; cohérence entre liseré et secondes affichées |
| CHR-30 | Expiration sans aucune cible valide disponible | Appliquer la règle canonique de la carte ; si absente, cas à arbitrer avant validation du scénario |

Compléter les tests automatisés par une vérification visuelle en navigateur, notamment du sens de consommation du liseré, de sa fluidité, du contraste sur les deux gemmes, et des transitions suspension/reprise. Ne pas se limiter à une capture statique.

## 9. Points restant à arbitrer ou à vérifier lors de l'intégration

Les éléments ci-dessous ne sont pas des décisions canoniques supplémentaires :

- Seuil précis de déclenchement des pulsations : 10 dernières secondes avaient été proposées ; fréquence, amplitude et courbe restent à fixer.
- Aspect exact du liseré (épaisseur, distance au bord, intensité du halo), adapté aux assets et à leur taille réelle sur le plateau.
- Traitement graphique de la suspension : simple gel du liseré et du nombre, désaturation, symbole de pause, ou combinaison.
- Présentation exacte du compteur durant les phases de début et de fin de tour où il ne décompte pas : afficher la valeur figée/initiale ou masquer temporairement certains éléments.
- Algorithme de départage entre plusieurs cibles valides lors de l'expiration ; le caractère aléatoire est une proposition, non une exigence explicitement validée.
- Comportement si les cibles déjà choisies deviennent invalides ou si aucune cible valide ne permet de compléter une sélection ; respecter d'abord les règles propres aux cartes.
- Attribution éventuelle d'un crédit de 5 secondes aux sélections non déclenchées par le jeu d'une carte (capacité d'avatar, autre action ou effet automatique) : ne pas étendre par défaut la règle validée sans arbitrage.
- Traitement des sélections déclenchées pendant les phases automatiques de début/fin de tour en multijoueur, notamment si elles nécessitent un choix manuel alors que le chronomètre principal est arrêté.
- Articulation exacte du crédit de 5 secondes et d'un blocage automatique indépendant qui surviendrait simultanément ; éviter les crédits involontairement renouvelables et l'attente non bornée.
- Gestion des déconnexions, de la reconnexion et des situations réseau particulières : non spécifiée dans ce document.
- Nom et emplacement définitifs de l'asset TOUR ADVERSE dans le dépôt, et identification des points d'intégration réels du moteur.

## 10. Conditions de transmission à Cody

Lors du lancement effectif du chantier : auditer le moteur existant, identifier ses phases et ses contrôleurs de sélection, vérifier les assets, puis rédiger une commande d'implémentation qui s'appuie sur cette spécification et résout les points encore ouverts nécessaires au périmètre retenu. Ne pas substituer une nouvelle implémentation du moteur à celle qui existe sans nécessité démontrée.

La commande devra prévoir les vérifications de non-régression des cartes et des transitions de tour, ainsi que le plan de tests ci-dessus. Ce fichier est un support de conception et de transmission : aucun code, asset, fichier de projet ou état Git n'a été modifié par sa rédaction.
