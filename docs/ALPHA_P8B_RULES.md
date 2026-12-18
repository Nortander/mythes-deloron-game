ALPHA-P8B — Synchronisation audiovisuelle, corrections de jeu et contenus
Commande complète pour Cody — 18 décembre 2026

OBJECTIF ET AUTORISATION

Daddy valide le relevé des retours de sa vidéo « Retours ALPHA-8.mp4 ». Implémente ce lot correctif dans G:\Mythes-d-Eloron-Workspace, puis prépare une recette visuelle, sonore et ludique. Ne travaille pas dans F:\. Si les permissions empêchent l'accès ou l'écriture, précise la restriction sans la contourner.

Cette commande autorise des modifications ciblées et des commits locaux. Aucun push, tag, déploiement, changement d'identifiants, réécriture de commits ou publication n'est autorisé. Les succès annoncés dans les rapports précédents ne constituent pas une validation des présents retours.

1 — ÉTAT INITIAL, SOURCES ET PRÉSERVATION

Lis les instructions du dépôt, docs/ALPHA_P8A_REPORT.md, les documents de règles et de recette auxquels il renvoie, puis les implémentations pertinentes. Relève branche, HEAD complet, statut, avance/retard connus et changements utilisateur. Le rapport P8A annonce deux commits locaux e8c6b25 et 623697d, à préserver avec les cinq commits P8 ; vérifie l'état réel au lieu d'imposer un SHA supposé. Dernier jalon publié annoncé : 44b913db710abdde6e0210abd0f0ec75179751d3.

Sources du lot :
- cette commande et les arbitrages explicites de Daddy, prioritaires pour les corrections décrites ;
- data/Jeu de cartes fantasy « Mythes d'Eloron » - export 18.12.2026.xlsx, dernier export fourni ;
- vidéo annotée « Retours ALPHA-8.mp4 », environ 3 min44, trois parties montées ;
- rapport P8A et ses preuves, index alpha-p8a-review, Collection et préparation Solo.

Identifie le nouvel export par son contenu, sa date et son empreinte SHA-256 ; consigne les cellules utilisées et les différences utiles. Ne modifie pas le XLSX. Les anciens exports ne sont pas la source active du lot. Aucune nouvelle suppression d'export n'est demandée ici. Ne réimporte pas globalement toutes les cartes ni toutes leurs règles. En cas de divergence substantielle non arbitrée, pose une question ciblée avant d'inventer une règle.

Les HTML joints sont des pages d'entrée dépendant de JS/CSS externes : ne les prends pas pour une copie autonome du moteur. Utilise les fichiers réels du dépôt. Si tu peux lire la version en ligne par les accès configurés, reste en lecture seule ; un refus d'accès ne doit être ni contourné ni présenté comme une parité vérifiée.

Préserve les modifications de Daddy, ses médias, profils, possessions, decks et paramètres. Pas de reset, de restauration globale, de nettoyage récursif ou de git add indifférencié. Utilise des profils de recette isolés et restaure leur état préalable à la fin, sans toucher au profil personnel.

2 — CONTRAT COMMUN : ÉVÉNEMENTS, ANIMATIONS ET SONS

Plusieurs retours concernent un son émis après toute la résolution alors qu'il doit accompagner un moment précis de sa présentation. Identifie la cause et les points d'accroche avant de multiplier les délais locaux. Raccorde les émissions aux événements réellement acceptés et aux phases natives d'animation, pas à une reconstruction du DOM, un survol, un panneau de détail ou un délai arbitraire.

Ne déclenche aucun son de succès pour une action refusée. Évite les doubles émissions entre contrôleur, moteur et renderer. Conserve les quotas, regroupements multicibles, confidentialité, règles de Rune, priorités et règles de fin de partie P8/P8A. Un son silencieux, refusé, absent ou impossible à charger ne doit jamais bloquer la partie ni une animation.

Pour les synchronisations, distingue explicitement : événement logique, début de présentation, début réel du lecteur et fin de lecture. Des tests qui constatent seulement une requête audio ne prouvent pas que le son est parti au bon moment. Ne consomme pas le RNG de jeu pour les choix sonores. Ne modifie pas les fichiers audio originaux pour compenser une erreur de déclenchement.

3 — CLICS SUR LA GEMME DE TOUR — VIDÉO VERS 0:05 ET 0:10

Un clic humain accepté sur « Fin de tour » doit produire SOUNDS000021. Un clic sur la gemme « Tour adverse » doit produire uniquement SOUNDS000014 — Impossible, sans terminer le tour IA, sans commande de jeu et sans son de clic normal supplémentaire.

Si le contrôle est actuellement désactivé nativement et ne reçoit aucun clic, adapte son interaction accessible pour permettre ce feedback de refus sans rendre l'action jouable. Conserve les états visuels, l'accessibilité et le curseur appropriés. Une fin de tour automatique à expiration n'est pas un clic humain : ne lui ajoute pas artificiellement ce son.

Respecte la limite globale existante des sons UI : une émission maximum par seconde, sans file ni rattrapage des clics écartés. Cette limite ne doit pas retarder une véritable fin de tour ni autoriser un clic adverse.

4 — SONS DE COMBAT — VIDÉO VERS 0:30

Les sons de combat doivent se produire PENDANT les animations de combat, au moment pertinent de l'impact, et non après leur achèvement. Couvre les combats entre serviteurs et les attaques contre les avatars avec leurs règles sonores existantes.

Conserve le choix canonique du son selon l'issue réelle après attaque/riposte directes : les deux survivent, seul l'attaquant survit, seule la cible survit, destruction mutuelle. Ne l'évalue pas après Vengeance, dégâts périodiques ou conséquences distinctes. Si la présentation nécessite de connaître le résultat avant l'impact visuel, utilise le résultat du moteur et sa présentation différée, sans appliquer deux fois les dégâts ni changer leur ordre de résolution.

Préserve les sons d'attaque d'avatar et leur séquence avec la provocation, évaluée après les pertes réelles et le seuil de PDV. La fin de partie conserve sa priorité absolue sur tout son encore en cours ou en attente.

5 — INVOCATIONS PAR CAPACITÉ OU SORT — VIDÉO VERS 0:45

Rétablis une brève pulsation lumineuse de la faction DU SERVITEUR invoqué sur le terrain par capacité spéciale ou sort. Elle doit démarrer en même temps que le son d'invocation applicable, normalement SOUNDS000015 pour ces créations/invocations directes.

Une invocation multiple reste présentée serviteur par serviteur selon les règles P8 : chaque arrivée a son animation et sa pulsation ; l'arrivée suivante attend la fin du son InvocationSpeciale précédent lorsque celui-ci est effectivement audible. Préserve l'exception des invocations réellement simultanées : un son commun, pas plusieurs superposés. Préserve l'absence d'attente sonore en cas de mute, arrière-plan ou échec audio.

Ne généralise pas SOUNDS000015 aux résurrections depuis le cimetière : leur silence déjà arbitré reste valide, sauf autre effet sonore applicable. N'ajoute pas les répliques réservées à une pose depuis la main. Les pulsations doivent suivre la charte et la silhouette arrondie du visuel, sans rognage rectangulaire ni halo permanent.

6 — EMBRASEMENT ET PILLAGE EN RÈGLE — VIDÉO VERS 0:55–1:00 ET 1:15–1:20

Embrasement : SOUNDS000003 commence à l'apparition du PREMIER compteur de durée de cet état lors de son application, sans attendre la résolution complète du sort ou de la compétence source. Ne rejoue pas le son d'application à chaque simple rafraîchissement du compteur. Un véritable renouvellement reste sonore conformément à P8 ; une application multicible groupée reste une seule émission.

Préserve Chaud-froid : lorsque la même résolution applique la combinaison froide/Embrasement concernée, seul SOUNDS000002 doit être joué, sans réintroduire les sons élémentaires supprimés par cette règle. Deux cartes distinctes ne sont pas fusionnées sur la seule proximité temporelle.

Pillage en règle, S000014 : SOUNDS000120 commence au lancement effectif et accepté du sort depuis la main, non à la fin de ses effets. Préserve sa limite de déclenchement existante. Pas de son sur inspection, tentative refusée ou sort annulé avant acceptation.

7 — PIOCHES DE L'ÉCLAIREUR ET DU NAINGOCIANT — VIDÉO VERS 1:30 ET 2:20

Éclaireur : supprime le message de résolution de sa pioche de capacité et remplace-le par un trajet clair de la véritable carte piochée, du deck du propriétaire jusqu'à sa main, puis une brève pulsation selon la faction de cette carte.

Naingociant : même remplacement du message de résolution par le trajet deck → main ; la carte Approvisionnement piochée reçoit la brève pulsation de la charte APPROVISIONNEMENT, pas celle des Nains.

Réutilise et corrige au besoin le mécanisme de pioche animé existant, notamment le travail de Zarim, sans inventer une deuxième pioche logique pour afficher l'animation. Utilise les IDs exacts des cartes trouvés dans la source et le catalogue, pas une recherche approximative de nom au runtime.

Couvre les deux camps et les parties Solo réelles, pas seulement les fixtures. Les cartes de la main adverse restent face verso ; une animation ou une pulsation ne doit pas divulguer une identité privée. Ne masque pas un vrai refus ou une absence de cible derrière une fausse animation de succès. Main pleine, deck vide et absence de carte admissible doivent respecter les règles déjà définies.

8 — SORTS D'ÉVOLUTION DE GABAR — VIDÉO VERS 1:45

Les sorts d'évolution des différentes versions de Gabar doivent être insérés à une position ALÉATOIRE du deck de leur propriétaire, et non systématiquement au sommet. Identifie toutes les étapes et tous les chemins concernés dans les données et le moteur.

Utilise une insertion équiprobable parmi les N+1 positions possibles, sommet et fond compris, en conservant l'ordre relatif des cartes déjà présentes. Réutilise si adapté le mécanisme de Clef de pierre corrigé en P8, sans changer ses règles. Utilise le RNG de jeu prévu, injectable pour les tests ; aucune graine de recette persistante dans les vraies parties.

Vérifie le sens réel du sommet selon la méthode de pioche. Teste un paquet vide, un paquet d'une carte et un paquet de plusieurs cartes, les indices extrêmes et intermédiaires, et toutes les variantes d'évolution. Une insertion au sommet reste possible aléatoirement : il ne faut pas l'interdire pour donner une impression d'aléatoire.

9 — PIERRES DE COMMUNICATION : MESSAGES ET PIOCHES — VIDÉO VERS 2:00 ET 2:40–3:00

Remplace le message de lancement du sort par, exactement :
LA VISION ET LA VOIX DES MAGES PORTENT LOIN : NOMBREUX SONT CEUX QUI RÉPONDRONT À L'APPEL DU POUVOIR.

Remplace son message de résolution différée par, exactement :
LES PIERRES DE VISION FACILITENT GRANDEMENT LA LOGISTIQUE DES ARMÉES !

Les apostrophes typographiques et espaces insécables doivent suivre les conventions françaises du projet. « Pierres de vision » est ici le texte d'ambiance demandé ; ne renomme pas la carte « Pierres de communication ».

Chaque carte supplémentaire piochée grâce au sort doit avoir une véritable animation deck → main, avec une pulsation de charte SORT autour de chacune. La carte piochée normalement en début de tour ne doit PAS recevoir cette pulsation spéciale. Rattache les animations à leur cause et aux occurrences physiques, pas à une différence globale de taille de main.

Relis la règle existante et conserve son échéance et son nombre de cartes : le texte visible dans la vidéo prévoit, au début du troisième tour après lancement, quatre cartes au lieu d'une. Ne transforme pas cela en quatre cartes supplémentaires à la pioche normale. Couvre les effets concomitants, plusieurs exemplaires, un deck presque vide et les limites de main, sans modifier les règles non demandées. Préserve la confidentialité adverse et ne montre pas de carte inexistante.

10 — VENGEANCE DU GOLEM DE ROCHE — VIDÉO VERS 2:10

Reproduis puis corrige le défaut signalé : la Vengeance de Golem de roche DIV000008 ne semble jamais se déclencher.

Source actuelle, Cartes et description ligne42 : [Rempart] [Vengeance] Remplit votre côté du terrain d'Élémentaires de la terre. Effet détaillé : Élémentaire de la terre DIV000005 ; aucune invocation si aucun emplacement de serviteur n'est libre.

Contrôle l'émission de l'événement de mort, le déclenchement exact de Vengeance, la libération de l'emplacement du Golem et la capacité effective du terrain au moment canonique de résolution. Respecte protections, neutralisations et règles qui empêchent réellement un déclenchement. Ne force pas Vengeance sur un simple retour en main, une transformation ou une reconstruction d'affichage.

Teste les places disponibles, le terrain initialement rempli, les morts simultanées, plusieurs Golems, humain et IA, ainsi que l'absence de double déclenchement. Les Élémentaires passent par le mécanisme natif d'invocation, avec préparation, pulsation et son de ce lot. Ne crée ni débordement ni serviteurs fantômes.

11 — FAVEUR D'ÉRÉON : SIGNAL À REPRODUIRE — VIDÉO VERS 2:30

Daddy pense que Rohen a pioché une Faveur d'Éréon via Quête magique, mais n'a perçu aucune confirmation visuelle, sonore ou textuelle, seulement le message de Quête magique. La vidéo et cette suspicion ne démontrent pas à elles seules la pioche ni une résolution défectueuse.

Construis un scénario déterministe contrôlé avec les vraies cartes et les commandes natives ; vérifie d'abord les événements réels. Couvre la Faveur piochée normalement et par un effet de pioche tel que Quête magique, des deux côtés. Si son autoplay ou sa présentation publique est absent, corrige le chemin en cause : la Faveur se joue automatiquement quand elle est piochée et sa résolution est publique même pour l'IA.

Ne crée pas de nouveau son pour Éréon : cette Faveur faisait partie des silences intentionnels. Consulte la feuille Sons du 18 décembre ; sans association nouvelle explicite, le silence reste voulu. Distingue donc défaut de présentation/résolution et absence sonore intentionnelle. Ne remplace pas ce silence par un son d'une autre Faveur. Si le défaut allégué ne se reproduit pas, fournis les cas contrôlés et laisse la cause ouverte plutôt que de déclarer arbitrairement un correctif.

12 — PRÉPARATION DES SERVITEURS INVOQUÉS PAR EFFET — SIGNAL VERS 3:20–3:30

Daddy indique que ce défaut n'est pas capturé dans les séquences : les serviteurs invoqués par capacité ou sort, par exemple les créations de l'Initiative d'Igor le Pyromancien, pourraient attaquer dès leur arrivée au lieu de se préparer pendant un tour.

Reproduis en contrôlant la création réelle et les actions légales, puis corrige les chemins concernés. Toute nouvelle occurrence invoquée respecte la préparation native, sauf exception explicite de règle. Ne change pas les cartes ou mots-clefs qui autorisent réellement une attaque immédiate et ne généralise pas sans lecture des règles le traitement aux résurrections, prises de contrôle ou transformations.

Teste l'invocation pendant le tour du propriétaire et pendant le tour adverse, la première fenêtre où l'attaque devient autorisée, l'état « Se prépare », les clics/glissements humains et la politique IA. Un simple verrou visuel ne suffit pas : le moteur doit refuser l'attaque prématurée. Ne confonds pas préparation d'attaque et déclenchement d'Initiative ; ne supprime pas les effets d'arrivée légaux.

13 — VARIANTES VISUELLES 009 / 013 / 014

Pour la Collection, utilise explicitement :
AV000009-SILHOUETTE-2 à la place de AV000009-SILHOUETTE-1 ;
AV000013-SILHOUETTE-2 à la place de AV000013-SILHOUETTE-1 ;
AV000014-SILHOUETTE-2 à la place de AV000014-SILHOUETTE-1.

Pour les visuels de profil, utilise explicitement :
AV000009-PROFIL-2 à la place de AV000009-PROFIL-1 ;
AV000013-PROFIL-2 à la place de AV000013-PROFIL-1 ;
AV000014-PROFIL-2 à la place de AV000014-PROFIL-1.

Mets à jour les mappings centralisés P8A et leurs consommateurs pertinents, les empreintes/cache et l'allowlist stricte. Résous les vrais noms, extensions et casse dans assets/avatars-profil et assets/avatars-silhouettes. Ne touche pas aux rôles AVP de partie, AV d'illustration et AVS de pseudo-serviteur par confusion avec les profils. Aucun recadrage, recoloriage ou effacement des variantes -1 n'est demandé. Préserve les identités sauvegardées et possessions.

14 — MUS000018 : RESTRICTION À LA CAMPAGNE

MUS000018, « La folie des Treize », doit désormais être réservé exclusivement aux parties de la campagne « La guerre de la Convocation ». La feuille Musiques du 18 décembre porte cette restriction.

Retire-le des listes générales Solo, multijoueur et des autres campagnes. Prépare son éligibilité dans le catalogue musical sans construire la campagne encore absente ni rendre un écran futur accessible. Utilise une identité de campagne explicite suivant l'architecture du projet ; évite les déductions par titre d'écran ou sous-chaîne d'URL. Sans contexte de campagne autorisé, le morceau n'est pas éligible.

Préserve MUS000023 seul dans les menus, sa boucle et sa continuité réelle entre pages, son arrêt à l'entrée effective en partie et son redémarrage à zéro au retour. Les autres morceaux de partie gardent leurs associations. Ne supprime pas le fichier MUS000018 et ne modifie pas son audio. Le catalogue de préécoute de recette peut toujours le proposer comme outil de vérification, pas comme lecture spontanée hors campagne.

15 — NOUVELLE CARTE H000046 : TUEUR À GAGES

Intègre H000046 dans les données et la Collection et code son usage natif en partie. Source actuelle : feuille Cartes et description, ligne169.
Nom : Tueur à gages.
Type : Serviteur ; faction : Humain.
ATK : 3 ; PDV : 1.
Coût : 2 ; ressource alternative : Sélène OU Fer OU Aria, pas une addition des trois.
Condition supplémentaire : aucune indiquée.
Description et effet détaillé : [Camouflage].
Maximum possédé : 4. Ce champ ne doit pas être confondu avec une nouvelle règle de copies par deck : applique les règles normales du jeu.

Réutilise le Camouflage natif et ses interactions, notamment Vigilance, ciblage et révélation selon les règles existantes. Vérifie les réductions de coût pertinentes, les choix de paiement et l'accès de l'IA sans modifier ses decks de référence ni sa difficulté tactique. N'invente pas de réplique sonore sans association explicite dans la feuille Sons.

Localise les assets réellement fournis dans le workspace, vérifie le lien à H000046, les formats, les variantes requises par le pipeline et tous les consommateurs : Collection, main, terrain, aperçu, cartes liées si applicable. Duplique seulement vers les emplacements utiles au fonctionnement et au suivi Git selon les règles existantes, sans altérer les originaux ni publier quoi que ce soit. Signale un asset manquant au lieu d'en fabriquer un ou de substituer silencieusement une autre carte.

La nouvelle carte ne doit pas donner gratuitement des possessions au profil personnel. Pour la recette, utilise une dotation isolée explicite. Préserve les decks existants, la dotation de démarrage et les restrictions de collection non modifiées par cette commande.

16 — RECETTE, PREUVES ET LIVRAISON

Ajoute un index ALPHA-P8B et un guide pratique, en réutilisant les outils existants. Scénarios courts et nommés, au plus trois cartes centrales par scénario, états artificiels annoncés et séparés du lancement Solo normal. Prépare notamment :
- clic fin de tour / refus tour adverse et limite UI ;
- issues de combat, attaque avatar/provocation et synchronisation à l'impact ;
- invocation simple/multiple, pulsation et préparation ;
- Embrasement, renouvellement et exception Chaud-froid ;
- Pillage en règle au lancement ;
- Éclaireur, Naingociant et pioches de Pierres de communication ;
- évolutions Gabar avec preuves d'indices d'insertion ;
- Vengeance du Golem et emplacements ;
- Faveur d'Éréon par pioche normale et Quête magique ;
- visuels -2, Tueur à gages dans la Collection et en partie, filtrage MUS000018.

Réutilise les 192 tests annoncés P8A comme base à vérifier réellement, ajoute les tests ciblés et les régressions utiles. N'affirme pas que 192 tests historiques viennent d'être rejoués si ce n'est pas le cas. Lance contrôle projet, données/médias/allowlist, syntaxe, HTTP, encodage et diff. Ne relâche pas les validations pour faire accepter un média ou une association.

Les tests temporels doivent contrôler l'ordre des événements de présentation et d'émission sans être fragiles à quelques millisecondes de charge. En recette Firefox, ajoute de courtes captures vidéo à vitesse normale avec audio pour montrer les synchronisations ; distingue clairement lecture demandée, événement playing, synchronisation observée et écoute humaine restant à Daddy. Les montages accélérés ne suffisent pas à certifier une cadence audiovisuelle.

Fais aussi un lancement par préparation → JOUER et un parcours Solo réel à cadence normale, sans manipuler l'état après le lancement, pour vérifier que les correctifs ne fonctionnent pas seulement dans les fixtures. Ne présente pas une partie entière comme testée si tu n'en as joué qu'un extrait. Vérifie l'absence de double musique, la confidentialité de la main IA, l'horloge, les abandons/retours et le silence terminal déjà acquis.

Préserve les acquis P7/P8/P8A : deux bleus humains (description #002FA7 ; infobulles/pulsations #26c4ec), statistiques améliorées vertes, Hallebardier, Zarim, Rune, quotas sonores, ducking et préférences, arrêt en arrière-plan, résultat prioritaire, continuité musicale des menus. Porte/Clef conserve son insertion aléatoire, ouverture aléatoire d'une seule Porte et Clef sans Porte conservée silencieusement en main selon l'arbitrage P8.

Envoûteuse et Zarrach restent hors correctif annexe. Ne profite pas de ce lot pour réécrire leurs règles. Conserve les réserves Firefox « Image corrupt or truncated. » et autoplay ; documente les occurrences nouvelles avec contexte sans les déclarer résolues ou en faire un diagnostic général non demandé. Un vrai blocage nouveau est rapporté précisément, pas masqué par un fallback silencieux.

Livre un rapport P8B avec une ligne par chantier : défaut reproduit ou non, cause démontrée ou encore inconnue, fichiers modifiés, correction, cas de test, preuve et limites. Donne les SHA complets des commits locaux, l'état Git et les accès de recette. Pas de « PASS à l'oreille » sur la seule base des événements techniques.

Laisse Firefox isolé et le serveur disponibles sur l'index P8B, la Collection et la préparation Solo. À la remise : aucune partie, IA, horloge, musique ou file sonore active ; indique comment Daddy peut relancer l'écoute sans changer ses préférences. Cite les PID réellement observés, pas ceux des anciens rapports.

Fin du lot : livraison locale pour revue de Daddy. AUCUN PUSH.
