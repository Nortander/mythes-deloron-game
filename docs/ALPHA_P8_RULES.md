# ALPHA P8 — règles, source et arbitrages

Source locale sélectionnée par empreinte exacte SHA-256 `2047d878fb540ccdc25b81abf68ca2a059a7ce40ac7b1109be31ad88f93a87ec`, lecture le 14 décembre 2026. La consultation Google Drive a retourné 403 Forbidden ; aucune parité en ligne annoncée ni mélange de versions. C26/H000032 : exception explicitement autorisée, conservée dans le manifeste. Aucune réimportation globale des cartes.

Le manifeste `code/sounds-manifest.v1.json` distingue les associations et le raccordement natif. Le statut implemented désigne un chemin raccordé, pas une écoute ni une observation native de chaque carte ; prepared désigne une fonction future. Les 203 originaux (149 MP3, 54 WAV ; 15 828 173 octets) sont conservés sans traitement. Le champ decodedSampleRate désigne le décodage Web Audio, potentiellement rééchantillonné, pas la fréquence de l’original.

Propositions techniques initiales pour recette : gain individuel 0,8, attente de voix 1 500 ms, démarrage borné à 2 500 ms, fin bornée par durée décodée + 1 200 ms (plafond de sécurité 60 s), atténuation musicale ×0,65. Aucune certification de balance à l’oreille.

## Arbitrages complets fournis par Daddy

COMMANDE CODY — ALPHA-P8
Intégration des bruitages et correction Porte infranchissable / Clef de pierre
14 décembre 2026

OBJECTIF

Intégrer les 203 sons du dernier export, selon les arbitrages complets ci-dessous, puis vérifier/corriger S000007 et S000008. Livrer une recette sonore et ludique accessible à Daddy. Les arbitrages de cette commande complètent les formulations générales du spreadsheet et priment sur elles en cas de différence explicitement traitée ici.

Ce chantier ne comprend ni nouvelle campagne, ni multijoueur opérationnel, ni récompenses/progression nouvelles, ni refonte du moteur, ni évolution de la difficulté tactique IA. Préparer les associations utiles aux fonctions futures sans implémenter ces fonctions.

1 — CADRE, ÉTAT DE DÉPART ET SOURCES

Travailler exclusivement dans G:\Mythes-d-Eloron-Workspace, jamais F:\. Lire les instructions du dépôt et les références P7 à P7C, la spécification du chronomètre et les chemins natifs de jeu/audio pertinents avant modification.

Dernier jalon publié et validé par Daddy : 44b913db710abdde6e0210abd0f0ec75179751d3 sur main/origin/main, dix-sept commits P7 à P7C publiés, arbre propre et 143 tests rejoués réussis lors de publication. Vérifier l’état réel sans réinitialiser ni écraser des changements intervenus depuis. Une divergence n’autorise pas un reset ou une intégration improvisée.

Créer un dossier de preuves .local/ALPHA-P8-... daté. Préserver le profil personnel et sa collection ; utiliser un profil isolé pour les recettes. Commits locaux ciblés après contrôles ; aucun push, fetch, tag, déploiement ou changement d’identifiants. Le suivi local des fichiers audio nécessaires est autorisé ; leur publication distante attendra une validation distincte.

Sources :
— Dernier export principal transmis : « Jeu de cartes fantasy « Mythes d'Eloron » - export 14.12.2026(2).xlsx ». Le suffixe de téléchargement peut différer dans data ; identifier le bon contenu, pas le premier fichier dont le nom ressemble.
— Empreinte SHA-256 de l’exemplaire analysé : 2047d878fb540ccdc25b81abf68ca2a059a7ce40ac7b1109be31ad88f93a87ec.
— Feuille « Sons », colonnes A à D : ID unique, surnom interne, cartes associées, utilisation. 203 IDs consécutifs SOUNDS000001 à SOUNDS000203, sans doublon ni trou dans cet instantané.
— Référence en ligne, consultation en lecture seule : https://docs.google.com/spreadsheets/d/1vcOtDKr3CypUYaZv67p092up91ybJaGHlwpElnkOLpo/edit?gid=2001417084#gid=2001417084
— Feuilles Cartes et description, Termes et définitions, Règles du jeu pour les identités et règles pertinentes. Le dernier export n’autorise pas un réimport global des cartes ou des changements de règles hors chantier.
— Fichiers audio : G:\Mythes-d-Eloron-Workspace\assets\sounds. Leurs noms reposent tous sur les IDs SOUNDS.

Consigner chemin, date de lecture, empreinte et provenance de l’instantané retenu. Si une version locale/en ligne diffère sur un point matériel non arbitré ici, expliciter la différence avant de trancher ; pas de mélange silencieux entre exports. Ne pas modifier le spreadsheet ou l’export source. Aucun nouveau nettoyage de data ou assets/0_ARCHIVES demandé.

Corrections confirmées dans le dernier export :
— SOUNDS000076 : EDB000008, EDG000009 et EDG000013 ; aucun EDEDB000008.
— SOUNDS000051 : DIV000004, Gorgone séductrice ; SOUNDS000052 : DIV000003, Gorgone gardienne.
— SOUNDS000025 : Gabar MALADROIT, H000032, pas H000033 Timoré. Le surnom est corrigé ; C26 reste vide dans l’export joint. Utiliser H000032 comme exception d’association explicitement autorisée par Daddy et la documenter dans le manifeste, sans nouvelle demande d’export.
— D21 contient désormais la règle détaillée de Serviteur de la rune.
— SOUNDS000022 : pagination Collection uniquement ; plus les filtres.
— Raith possède désormais le seuil d’arrêt à 30 PDV comme les autres provocations concernées.

2 — INVENTAIRE AUDIO ET MANIFESTE

Avant intégration, inventorier les 203 entrées et les fichiers correspondants : chemin/extension/casse exacts, taille, empreinte, format réellement décodable par le navigateur cible, durée, fichiers manquants, doublons de nom et fichiers non référencés. Ne pas inventer une extension commune ni associer par surnom lorsque l’ID suffit.

Conserver les originaux, leur vitesse et leurs silences de début/fin. Pas de coupe, normalisation destructive, conversion ou remplacement sans décision distincte. Un équilibrage par coefficients de gain non destructifs est autorisé. Signaler les fichiers réellement problématiques avec exemples précis plutôt qu’effectuer un traitement de masse.

Créer un manifeste versionné exploitable et une matrice des 203 IDs : associations exactes, événement, visibilité publique/privée, famille voix/bruitage/UI/résultat, quotas, priorité, gain individuel et statut. Les groupes multi-ID et la plage AVS000001 à AVS000014 doivent être explicitement résolus et vérifiés contre les données actuelles. Ne pas transformer les deux sorts SOUNDS000120/S000014 et SOUNDS000188/S000026 en serviteurs par erreur.

Les sons absents ne sont pas remplacés par des fichiers arbitraires. Distinguer une carte volontairement sans réplique d’un fichier manquant pour un son référencé. Si un asset empêche une partie du chantier, signaler le blocage exact et poursuivre les éléments indépendants, sans déclarer les 203 raccordés à tort.

Les cinq Faveurs Mugwa, Éréon, Shanna, Ulm et Kerona n’ont volontairement pas de son propre pour cette version. Rohen et Le Sombre n’ont pas encore de provocation. Pas de son de substitution inventé. Les autres cartes sans réplique restent silencieuses à la pose, sous réserve d’une règle générique explicitement applicable (rune, invocation spéciale, Mage du Cercle).

Ne pas ajouter tout le corpus d’illustrations ou les gros XLSX aux commits audio. Respecter les règles de suivi des médias/LFS déjà en place, sans migration spontanée ni upload à un hébergeur externe.

3 — ARCHITECTURE : ÉVÉNEMENTS, IDENTITÉS ET CONFIDENTIALITÉ

Auditer et réutiliser les contrôleurs existants : match-music.js, profile-game-preferences.js, settings-model.js, présentation/file d’animations, contrôleur Solo et événements natifs. Les noms ci-dessus sont des points d’entrée connus, pas une obligation de conserver une architecture défectueuse. Éviter les abonnements concurrents et les lecteurs créés dans chaque rendu.

Déclencher les sons depuis les faits du moteur ou le résultat d’une action d’interface, jamais depuis un survol, un rendu DOM, la consultation de l’historique, une réhydratation ou un rafraîchissement. Conserver une identité de session, tour, action/résolution et occurrence physique ; dédoublonner une même émission sans supprimer les renouvellements légitimes.

Une action refusée/annulée ne produit pas son bruitage de réussite. Les effets conditionnels ne doivent pas sonner lorsqu’ils ne se déclenchent pas. Une transformation, copie ou création doit suivre ses identités et sa provenance natives, sans nouvelle copie de carte pour satisfaire le système audio.

Tout événement public des deux camps est audible du point de vue du joueur local. Les sons identifiant une carte piochée encore privée ne sont audibles que par son propriétaire. Exception : les cartes automatiquement jouées à la pioche, notamment Faveurs et Clef, produisent leur son public lors de cet événement résolu. Ne pas annoncer une face privée prématurément par son, texte ou log accessible à l’adversaire.

Prévoir la distinction joueur local/propriétaire/acteur/observateur ; ne pas assimiler à jamais « joueur 1 = humain » dans les règles audio. Le Solo actuel reste le parcours intégré ; la compatibilité des règles de résultat avec de futurs clients multijoueurs n’autorise pas à créer un réseau multijoueur.

Les choix de sons et leur ordonnancement ne doivent pas consommer le RNG de gameplay. Les choix réellement ludiques, dont insertion de Clef et Porte à ouvrir, utilisent au contraire le RNG natif reproductible. Écouter/couper un son ne doit jamais changer le prochain tirage d’une carte.

4 — MIXAGE, VOLUMES ET CYCLE DE VIE

Toutes les voix, bruitages et sons d’interface utilisent les paramètres existants effets sonores activés/volume d’effets et volume général. Ne pas créer un réglage de voix supplémentaire. Appliquer les préférences persistées au bon profil et les changements live sans réécriture implicite des profils.

Un équilibrage individuel des gains est autorisé et doit être documenté. Éviter saturation et contrastes excessifs ; préserver les originaux. Une seule réplique de serviteur intelligible à la fois, avec courte attente bornée ou abandon des répliques devenues tardives. Les bruitages courts peuvent l’accompagner. Les valeurs techniques initiales de gains, durée maximale d’attente et atténuation musicale peuvent être proposées par Cody, centralisées, documentées et laissées à la recette d’écoute, sans être proclamées arbitrages définitifs de Daddy.

Baisser légèrement la musique pendant les voix, puis restaurer le niveau effectif courant. Le ducking n’écrit pas dans les préférences et ne doit pas annuler un changement de volume/mute intervenu pendant la voix, ni relancer une musique terminée ou désactivée. Ne pas changer le morceau ou sa position pour appliquer un gain.

Couper les effets arrête immédiatement les sons concernés et vide leurs attentes ; aucune restitution à la réactivation. Volume effectif nul : aucun blocage de jeu en attente d’un son inaudible. Les demandes écartées ne doivent pas produire un rattrapage plus tard.

Onglet en arrière-plan : couper TOUT l’audio, musique comprise. Invalider les sons en attente et ne pas rejouer au retour les événements manqués. Une musique encore autorisée peut reprendre sa lecture suspendue au retour, sans nouveau choix de morceau ni retour à zéro, sous réserve des préférences et du mécanisme autoplay existant. Ne pas reprendre un son de résultat manqué ni une musique arrêtée définitivement par la fin de partie.

Le changement de visibilité ne modifie pas en soi les règles du chronomètre ou l’autorité du moteur. Libérer les attentes audio devenues inaudibles ; les autres animations et blocages natifs restent régis par leurs propres règles.

Respecter les protections du navigateur. Si play/decode échoue, si l’autoplay est refusé ou si un fichier n’arrive pas, le jeu doit continuer légalement sans attendre indéfiniment. Nettoyer les abonnements, lecteurs et callbacks périmés en sortie/changement de session. Ne pas contourner Firefox, changer des permissions du système ou fabriquer un geste utilisateur. Une reprise musicale autorisée n’autorise pas le rattrapage des anciens bruitages.

5 — INTERFACE SUR TOUTES LES PAGES EXISTANTES

Raccorder les pages réellement disponibles : menu principal, profils, Paramètres, Collection et ses galeries d’avatars/dos, préparation Solo et commandes de partie concernées. Pas de son de survol ajouté ni de nouvelle commande clavier. Les activations accessibles natives des boutons doivent rester fonctionnelles, sans doubler click/pointer/keyboard.

— SOUNDS000018 ClicMenu : navigation/onglets du menu et activation/désactivation des filtres Collection, selon l’arbitrage couvrant aussi les galeries.
— SOUNDS000022 Défilement : boutons de pagination de la Collection seulement.
— SOUNDS000021 ClicNormal : autres boutons de réussite, hors catégories réservées ci-dessus.
— SOUNDS000014 Impossible : action ne respectant pas ses prérequis et produisant le refus/message correspondant. Un bouton refusé produit UNIQUEMENT Impossible, pas ClicNormal puis Impossible. Attendre le résultat pertinent, y compris asynchrone, plutôt que sonoriser automatiquement tout pointerdown.

Maximum GLOBAL d’un déclenchement de son d’interface par seconde, tous ces sons réunis, sans file ni rattrapage des sons filtrés. Ne pas limiter les actions elles-mêmes. Cette limite ne s’étend pas aux bruitages de combat/effets/pose ou aux résultats de partie.

Glisser-déposer : feedback de jeu seulement quand l’action est menée à son terme ; pas pendant déplacement, annulation ou drop sans effet. Une pose acceptée produit son son de pose selon le moteur, sans doublon avec une seconde voie de traitement du geste. Conserver les messages d’erreur et les contrôles d’accessibilité.

SOUNDS000019 Récompense : association prête et testable dans la recette, mais pas de nouveau système de récompenses, campagne ou progression à fabriquer. Toute entrée prévue pour une fonction non disponible doit être étiquetée « préparée/non raccordable actuellement », pas présentée comme une fonctionnalité jouable.

6 — INVOCATIONS : EXCLUSIONS ET ORDONNANCEMENT

Répliques personnalisées : utiliser toutes les associations de la feuille Sons pour les cartes effectivement jouées depuis la main, avec les quotas du §7. Sans réplique, pas de bruitage générique de pose de serviteur inventé.

Serviteurs de la rune :
— première invocation depuis la main d’une occurrence : son propre si elle en possède un, sinon SOUNDS000020 ; jamais les deux ;
— réinvocation depuis la main de cette même occurrence grâce à Serviteur de la rune : SOUNDS000020 à la place du son personnalisé ;
— son personnalisé au maximum une fois dans l’histoire de cette occurrence de rune, sans confondre deux exemplaires distincts ;
— conserver l’identité à travers le retour natif en main et distinguer un véritable nouvel exemplaire. Un changement DOM ne remet pas cette histoire à zéro. Distinguer l’histoire de primo-invocation des quotas acoustiques : mute/refus audio ne doit pas corrompre l’identité ou transformer une réinvocation en primo-invocation.

Mages du Cercle AVS000001 à AVS000014 joués depuis la main : toujours et uniquement SOUNDS000016, aucune réplique personnalisée présente ou future à leur substituer.

Création/invocation directe sur le terrain par un sort ou une capacité : SOUNDS000015 InvocationSpeciale, pas la réplique personnalisée réservée à la main. Distinguer la provenance réelle du placement ; une création d’abord ajoutée à la main puis légalement jouée n’est pas une création directe sur le terrain.

Résurrection depuis le cimetière : SILENCE d’invocation confirmé. Ni InvocationSpeciale ni réplique de main ; un autre effet sonore applicable peut néanmoins être déclenché par son propre événement.

Invocations multiples :
— si réellement simultanées dans un même groupe, une seule émission du son commun ;
— le fonctionnement attendu d’un effet invoquant plusieurs serviteurs est une apparition UN PAR UN ;
— pour ces apparitions successives, la suivante attend la fin du son InvocationSpeciale de la précédente, en plus de respecter les animations/résolutions natives ;
— ne pas réduire l’effet à une seule invocation ni réordonner les cibles/effets pour simplifier le son ;
— si effets désactivés, volume nul, onglet masqué, autoplay refusé, chargement/lecture impossible ou interruption, lever l’attente sonore et poursuivre le déroulement légal des animations sans blocage.

Utiliser une attente annulable, nettoyée et bornée avec issue de secours, pas une dépendance aveugle à ended. Respecter les silences encodés dans le fichier lorsque la lecture a bien lieu. Ne pas accélérer l’audio avec le réglage de vitesse d’animation. La synchronisation doit se raccorder au séquenceur natif : ne pas jouer toutes les apparitions d’abord puis tous les sons après.

Le chronomètre est suspendu lorsque cette séquence empêche réellement de jouer, et reprend seulement quand tous les blocages pertinents sont levés, sans recharger le budget. Une décoration sonore autonome n’est pas un motif nouveau de suspension. Garder IA et actions humaines synchronisées au moteur, jamais à un deuxième contrôleur piloté par les sons.

7 — QUOTAS DES RÉPLIQUES ET CAS DES SONS PARTAGÉS

Pour les entrées limitées à une fois par tour, tenir les états séparément pour chaque propriétaire. Réinitialisation normale au début de son prochain tour. S’il intervient pendant le tour adverse, utiliser un quota distinct pour ses interventions pendant CE tour adverse, ouvert une seule fois ; ne pas réinitialiser avant chacune de ses actions.

Les deux joueurs peuvent chacun produire la même réplique lors de leurs invocations autorisées. Si les invocations sont réellement simultanées et partagent le même son, une émission unique suffit. Ne pas appliquer un compteur global privant systématiquement le second joueur de son son.

Exception confirmée pour un son partagé entre plusieurs cartes : il ne se répète pas dans une suite de cartes de ce groupe jouées par le même joueur pendant sa fenêtre de tour. Une AUTRE carte effectivement jouée par ce joueur entre les deux réarme ce son partagé, qu’elle produise un autre son ou aucun son. Cela inclut un Sort et un Approvisionnement. Une inspection, une tentative refusée, un simple déplacement ou une action de l’adversaire ne réarme pas ce groupe.

Exemples pour SOUNDS000144 :
— Fantassin rouge → Hallebardier : une seule réplique ;
— Fantassin rouge → Approvisionnement → Hallebardier : deux répliques ;
— Fantassin rouge → Sort accepté → Hallebardier : deux répliques ;
— Fantassin rouge → tentative refusée d’une autre carte → Hallebardier : une seule réplique.

Documenter cette exception comme règle de séquence par propriétaire/groupe, pas comme un cooldown universel en secondes. Ne pas l’étendre aux répliques non partagées ni annuler l’unicité personnelle des serviteurs de la rune.

Une réplique éliminée pour superposition, obsolescence, désactivation ou refus de lecture ne consomme pas son quota sonore : consommer lorsque sa lecture commence réellement. Invalider les attentes à la fin de leur contexte ; aucune accumulation d’un tour à l’autre. La progression réelle des cartes intercalées demeure une information moteur, indépendante de leur volume ou du fait qu’un son ait été audible.

8 — SORTS, ÉTATS, SOINS ET APPROVISIONNEMENTS

Appliquer la totalité des règles individuelles de l’export, pas uniquement les exemples ci-dessous.

SOUNDS000002 Chaud-froid : lorsqu’une même carte provoque, dans son groupe de résolution, Gel ou Coup de glace ET Embrasement, émettre seulement le son combiné. Supprimer pour ce groupe les émissions élémentaires SOUNDS000003/004/005 qu’il remplace. Ne pas détecter cette combinaison par une proximité temporelle arbitraire entre deux cartes distinctes. Si deux cartes distinctes appliquent leurs effets successivement, leurs sons suivent les effets respectifs.

SOUNDS000003 à 006 : Embrasement, Coup de glace, Gel, Hypnose. Une seule émission pour une application multicible d’un même groupe ; ne pas superposer six sons identiques. Un renouvellement effectif sur une cible déjà affectée déclenche de nouveau son son. Les suppressions pour Chaud-froid et la classification des groupes doivent être déterminées avant d’émettre les sons concurrents, à partir de la causalité/résolution native et des résultats réellement applicables.

SOUNDS000010 Insensible : son de l’intervention de ce mot-clé quand un sort/capacité le vise selon la règle source ; pas si cet effet passe outre Insensible. Ne pas jouer les sons d’états qui n’ont pas été appliqués. Distinguer le feedback du moteur et le message d’erreur d’une action d’interface ; ne pas ajouter un clic de réussite à un refus.

SOUNDS000017 SoinGood : un soin résolu déclenche le son même à pleine vie, et Remède de Shan le déclenche lorsqu’il retire seulement des états. Les soins périodiques le rejouent à chaque tour où leur effet s’exécute. Regrouper les cibles d’un même soin multicible. Ne pas confondre absence de PDV récupérés avec absence de soin exécuté ; ne pas sonoriser un effet conditionnel qui n’a pas eu lieu.

SOUNDS000023 : pose effective d’un Approvisionnement par un joueur, y compris au glisser-déposer réussi. Pas à chaque recalcul de ressources ou à chaque début de tour. Ne pas sonoriser un rejet ou une simple présentation en Collection.

Conserver les sons propres des sorts associés, dont Choc mental de base S000063/SOUNDS000026, version améliorée S000065/SOUNDS000027 et Pétrification S000021/SOUNDS000028. Ne pas reconstruire les associations à partir du seul nom affiché, partagé par plusieurs versions. Répliquer la règle du tableau pour S000014/SOUNDS000120 et S000026/SOUNDS000188 sans leur appliquer les conditions d’un Serviteur.

Les Faveurs possédant un son propre l’émettent lorsqu’elles sont piochées et automatiquement jouées, y compris côté IA car leur résolution devient publique. Un seul son, pas un à la pioche puis un second au jeu automatique. Les Faveurs volontairement sans fichier restent silencieuses. Ne pas transformer une pioche privée ordinaire en information publique sonore.

9 — COMBATS ET PROVOCATIONS

Émettre un seul résultat de combat Serviteur contre Serviteur, déterminé APRÈS les dégâts directs de l’attaque et de la riposte, AVANT les conséquences ultérieures telles qu’une Vengeance ou un dégât périodique :
— attaquant et cible principale survivent : SOUNDS000007 ;
— cible principale détruite, attaquant survivant : SOUNDS000008 ;
— attaquant détruit, cible principale survivante : SOUNDS000009 ;
— les deux détruits : SOUNDS000200.

Utiliser le résultat de la résolution et ses identités, pas la seule présence des éléments DOM après toutes les cascades. Les victimes collatérales du Hallebardier ne requalifient pas le duel principal. Ne pas jouer ces quatre résultats à chaque paquet de dégâts, ni sur une tentative de combat refusée.

Attaque d’un Serviteur sur un Avatar : classer les dégâts directs réellement infligés en une fois selon la source :
— 0 à 5 inclus : SOUNDS000201 ;
— 6 à 10 inclus : SOUNDS000202 ;
— plus de 10 : SOUNDS000203.

Le cas 0 est intentionnel dans cette règle de son d’attaque sur Avatar ; il ne rend pas une provocation éligible. Ne pas réutiliser ces sons pour un sort ou des dégâts périodiques simplement parce qu’ils touchent l’Avatar.

Provocations des douze Avatars référencés : sons 024, 080, 084, 090, 091, 125, 161, 171, 172, 196, 197, 198, avec les correspondances exactes du manifeste. Conditions : 1 à 3 PDV effectivement perdus APRÈS réductions, quota par tour selon §7, et PDV APRÈS le coup strictement supérieurs à 30. Un passage 32→29 supprime immédiatement la provocation. Un coup absorbé/annulé ne provoque pas. Raith suit aussi ce seuil. Rohen/Le Sombre restent sans provocation.

Si une attaque sur Avatar doit déclencher une provocation, jouer d’abord SOUNDS000201 puis la provocation, sans les faire parler simultanément. Conserver la portée de la règle de provocation pour les autres dégâts éligibles ; ne pas la restreindre aux attaques faute de son d’attaque associé aux sorts. La fin de partie a priorité sur cette séquence : aucun son d’attaque ou provocation tardif ne suit l’annonce du résultat.

10 — FIN DE PARTIE : PRIORITÉ TERMINALE

Utiliser le résultat CANONIQUE du moteur pour toutes les causes de fin prises en charge : PDV, limite de tours, abandon s’il existe, etc. Ne pas déterminer victoire/défaite par une seule observation de PDV si une résolution commune doit encore établir le match nul. Ne pas implémenter une nouvelle cause de fin pour tester son son.

Dès que le résultat est définitivement établi : arrêter la musique ET tous les bruitages/répliques en cours, annuler toutes les attentes, restaurations différées et callbacks audio périmés, puis émettre exactement une fois le résultat du point de vue du joueur local : SOUNDS000012 victoire, SOUNDS000011 défaite, SOUNDS000013 match nul.

En Solo, pas de son de victoire et de défaite simultanés sur le même client. Pour la future distinction multijoueur, chaque client entend son propre résultat ; aucun réseau nouveau n’est requis ici.

Après le son de résultat, silence jusqu’à la sortie de partie : pas de reprise de playlist, son de combat, voix ou son UI tardif sur cet écran. La sortie elle-même conduit au cycle normal de la page suivante. Si les effets sont désactivés ou l’onglet masqué, conserver l’arrêt musical et l’état terminal silencieux ; ne pas forcer le résultat sonore ni le rejouer à la réactivation. Une nouvelle session valide réinitialise son propre contexte, pas celui de l’ancienne partie.

11 — PORTE INFRANCHISSABLE S000007 / CLEF DE PIERRE S000008

Diagnostiquer d’abord le soupçon de Daddy : la Clef semble arriver toujours au sommet du deck adverse. Inspecter le chemin d’insertion réellement employé, la convention sommet/fond du paquet et les éventuels chemins alternatifs ; conserver une preuve avant correction. Ne pas conclure sur une seule pioche précoce : le sommet reste une position légitime.

Règle explicite : lorsqu’une Porte est légalement posée et bloque son emplacement de Serviteur adverse, créer une occurrence de Clef et l’insérer dans le deck ADVERSE à une position équiprobable parmi les N+1 positions possibles du paquet de N cartes, sommet et fond compris. Ne pas mélanger, réordonner ou remplacer les autres cartes. Ne pas changer leur identité ni ajouter une seconde Clef par animation/rafraîchissement. N=0 implique naturellement l’unique position disponible.

Utiliser le RNG natif de gameplay, sans biais d’arrondi ni appel dépendant de l’audio. Une manipulation audio/mute ne doit changer ni cette position ni la suite du RNG. La correction doit fonctionner en Solo comme dans les scénarios, quel que soit le joueur qui pose la Porte. Ne pas confondre ces IDs avec un Portail ou un autre sort.

À sa pioche, la Clef est automatiquement jouée sans coût d’action, conformément à sa règle. S’il existe plusieurs Portes sur le terrain de son propriétaire, désigner UNE Porte éligible ALÉATOIREMENT et automatiquement par le moteur, via le service de résolution/automatisme approprié. Daddy a formulé cela « désignée aléatoirement par l’IA » : il n’y a ni choix humain, ni préférence tactique, ni limitation au seul camp IA. Une Clef peut ouvrir n’importe laquelle de ces Portes, pas nécessairement celle qui l’a créée.

Enlever seulement la Porte choisie, libérer son emplacement et l’envoyer au cimetière de son propriétaire comme prévu par la carte. Conserver les règles natives de cycle de vie de la Clef après résolution. Revalider les cibles au moment natif de résolution ; une Clef ne doit pas ouvrir une Porte sur le mauvais terrain, deux Portes ou un emplacement déjà libéré.

SOUNDS000001 Gate :
— une émission lors de la pose réussie de la Porte ;
— une émission lors de la pioche/résolution automatique de la Clef si elle ouvre effectivement une Porte ;
— aucune émission de Gate lorsqu’il n’existe plus de Porte à ouvrir ;
— pas de double émission « pioche » + « jeu automatique » pour une même Clef.

Sans Porte restante, résoudre proprement la Clef selon le chemin natif sans effet d’ouverture, sans action dépensée, choix humain bloquant ou son Gate. Ne pas inventer un remboursement, une pioche de compensation, une nouvelle Porte ou une association obligatoire à la Porte d’origine. Si un détail indispensable de destination de carte est vraiment absent du moteur/source, demander l’arbitrage minimal au lieu d’inventer une règle ; poursuivre les autres chantiers indépendants.

12 — PLAN D’EXÉCUTION ET TESTS

Procéder par petits lots logiques et commits locaux cohérents :
A. Inventaire, manifeste, préférences et service audio ;
B. UI et cas génériques ;
C. Répliques, rune, invocations et synchronisation ;
D. États/soins, combats, provocations et fin de partie ;
E. Diagnostic/correctif Porte/Clef et son Gate ;
F. Recette intégrée et non-régressions.

Ce découpage facilite la revue ; il n’autorise pas à omettre des entrées ou à livrer comme terminé un simple lecteur de démonstration. Un bouton « écouter » ne prouve pas qu’un événement de jeu est raccordé.

Tests automatisés minimum :
— manifeste 203 IDs uniques, chaque référence valide ou exception explicitement documentée H000032 ; fichiers décodables et associations sans ancien ID erroné ;
— émission unique par événement, pas de son au rerender/survol/historique/refus de pose ;
— préférences, gains, mute live et reprise, ducking et modification de volume pendant une voix, visibilité, changement de session, exceptions play/decode et absence de rattrapage ;
— UI : tous les parcours existants, pagination versus filtres, erreur seule, annulation/drop réussi, limite globale testée à 999/1000 ms, double gestionnaire et navigation ;
— quotas par propriétaire, début de tour, fenêtre adverse unique, sons partagés avec/sans carte intercalée, exemple avec Sort/Approvisionnement, tentative refusée non réarmante, quota non consommé par voix écartée ;
— rune : première invocation personnalisée ou fallback, deux exemplaires indépendants, retour puis rune, pas de réplique personnalisée répétée ; Mage du Cercle ; résurrection silencieuse ;
— invocations multiples séquencées et réellement simultanées ; lecture normale, effets coupés/volume zéro/arrière-plan/refus/erreur/fin de partie au milieu : aucun deadlock ;
— un son par groupe multicible, renouvellement audible, Chaud-froid remplaçant les composants et deux cartes distinctes conservant leur séquence ;
— soin à pleine vie, soin réel, nettoyage seul de Shan, soins périodiques et condition inactive ;
— quatre résultats de combat, dégâts collatéraux ne changeant pas la classification, seuils Avatar 0/3/5/6/10/11 et dégâts après réduction ;
— provocation : 0/1/3/4 dégâts, PDV finaux 31/30/29, quota, Raith, absence Rohen/Sombre, séquence 201→provocation ;
— Faveur auto publique côté IA et pioche privée silencieuse pour l’observateur, aucune fuite de carte ;
— toutes les issues de fin disponibles, priorité terminale et silence après résultat, idempotence, callbacks tardifs et musique ne repartant pas ;
— Porte/Clef : insertion avec RNG contrôlé couvrant les N+1 positions, N=0 et N=1, invariance de l’ordre des cartes préexistantes, identités/comptes exacts, deux propriétaires et plusieurs Portes ;
— choix aléatoire d’une seule Porte, destruction native, cases libérées et tombes correctes, Clef sans Porte silencieuse, une émission Gate par événement réussi ;
— preuve qu’un choix de son, son absence ou sa lecture n’altèrent pas les tirages de gameplay.

Pour l’aléatoire, préférer des tests déterministes des bornes et du mapping des positions, plus une vérification complémentaire de distribution si utile. Une petite série de tirages variés ne prouve pas l’équiprobabilité ; une Clef tirée immédiatement n’établit pas à elle seule une régression.

13 — RECETTE D’ÉCOUTE ET PREUVES NATIVES

Créer un index P8 accessible depuis la recette existante, un catalogue de préécoute des 203 sons et des petits scénarios de déclenchement. Afficher l’ID, le nom, les associations, la règle effective et le statut implémenté/préparé/bloqué. La préécoute est réservée à l’outil de recette, clairement distincte des déclenchements du jeu ; ne pas modifier la Collection ou les Paramètres avec un lecteur de debug non demandé.

Dans la recette, prévoir un suivi technique d’émissions : session/action/groupe, propriétaire, ID sonore, demandé/filtré/commencé/terminé/annulé/refusé, motif et timestamp, sans données privées dans l’interface de l’adversaire. Distinguer un appel play accepté, un véritable événement de lecture et une écoute humaine : aucune de ces preuves ne remplace automatiquement les autres.

Organiser les essais Daddy par familles :
— navigation et erreurs UI ;
— pose simple, groupe partagé et rune ;
— création successive/résurrection ;
— états combinés/multicibles et soins ;
— combats Serviteurs et Avatar/provocation ;
— Porte/Clef et aléatoire ;
— résultat, mute et arrière-plan ;
— vraie partie Solo issue de la préparation.

Pas plus de trois cartes centrales par petit scénario, sauf supports strictement nécessaires explicités. Annoncer les montages en mémoire, ressources artificielles et graines fixes. Les cas futurs de récompense/multijoueur sont des simulations de règles audio, pas de nouvelles fonctionnalités livrées.

Vérifier dans Firefox réel le décodage des fichiers et des événements playing/ended/position sur des cas représentatifs, en plus de la vérification exhaustive des assets. Si aucune capacité d’écoute humaine n’est disponible pour Cody, le signaler franchement et laisser la balance finale à Daddy. Ne pas certifier « tous les volumes parfaits » par un test de fichier ou de gain seulement.

Fournir au moins une vraie séquence Solo lancée par préparation → JOUER, avec IA et cadence normales, sons des deux camps, musique continue/ducking, arrêt en arrière-plan et résultat quand une fin réelle est atteinte. Distinguer les états imposés utilisés pour les cas rares des événements obtenus naturellement. Pas d’injection cachée pour qualifier une partie de naturelle.

14 — NON-RÉGRESSIONS ET LIVRAISON

Préserver les acquis P7/P7C : charte humaine descriptions #002FA7 versus infobulles/pulsations #26C4EC, Collection et textes, bonus verts/blessures rouges, Shan, Hallebardier, Zarim et sa pioche unique, main IA masquée, identités de main, décisions IA, chrono d’urgence, musique à départ unique et politique tactique Novice. Ne pas réouvrir Envoûteuse ou Zarrach comme chantier annexe.

Ne pas modifier dégâts, coûts, actions, cartes créées, règles d’avatars ou ordre logique des résolutions sous prétexte de sonoriser. Les attentes de présentation explicitement demandées pour les invocations sont le seul élargissement de séquencement de ce type ; elles restent annulables et compatibles avec les blocages/temps natifs. Le correctif Porte/Clef est le changement ludique explicitement autorisé ici.

Rejouer les suites pertinentes et le contrôle projet/syntaxe/diff/encodage/médias/HTTP. Les 143 tests sont un résultat historique ; rapporter les nombres réellement exécutés dans P8, tests ajoutés, échecs et limites. Pas d’effacement des premiers échecs ni de suppression d’assertions pour obtenir PASS.

Mettre les arbitrages complets dans docs/ALPHA_P8_RULES.md ou un document équivalent clairement référencé, avec manifeste et provenance de l’export. Garder les anciennes spécifications et rapports historiques ; un renvoi vers P8 vaut mieux que leur réécriture rétroactive.

Rapport final attendu :
— matrice couvrant chaque ID sonore et chaque arbitrage, inclusions et exclusions ;
— inventaire/empreintes et statut des 203 fichiers, gains et limites de mixage ;
— diagnostic établi et preuve avant/après Porte/Clef, sans cause supposée ;
— contrôles exécutés, preuves audio natives distinctes de l’écoute et scénarios ;
— différences éventuelles entre export et source en ligne, exception C26/H000032 documentée ;
— fichiers modifiés, commits locaux et état Git ; aucun push ;
— guide de revue concis, index, liens vérifiés et questions restantes si besoin.

Conserver la réserve Firefox « Image corrupt or truncated. », cause indéterminée, sans enquête générale hors périmètre ni résolution annoncée faute de nouvelle occurrence. Le traitement d’autoplay relève bien de ce chantier audio : tester les chemins de refus/reprise, mais distinguer simulation contrôlée et refus natif réellement reproduit après correction. La limite native antérieure reste ouverte tant qu’une preuve nouvelle ne la ferme pas. Le comportement préexistant d’Envoûteuse demeure consigné hors périmètre.

La recette visuelle, sonore et ludique finale revient à Daddy. Ne pas annoncer une validation esthétique/sonore totale à sa place. Aucun push ni déploiement autorisé. À la remise, laisser serveur et Firefox isolé accessibles sur index P8, Collection et préparation Solo, avec les PID réellement observés ; aucune partie, IA, horloge ou musique/bruitage en lecture ou en attente.

## Arbitrage complémentaire pendant P8

Une Clef piochée alors qu’aucune Porte ne reste résout son absence d’effet automatiquement et reste en main. Aucun son Gate, aucune action dépensée. La garde native de pioche à main pleine est conservée dans ce cas. Réponse explicite de Daddy pendant le chantier.

## Livraison locale P8

Voir [matrice des 203 IDs](ALPHA_P8_MATRIX.md), [couverture des 14 clauses](ALPHA_P8_COVERAGE.md), [guide de revue](ALPHA_P8_REVIEW_GUIDE.md). Propositions de mixage conservées ci-dessus ; maximum huit lecteurs actifs, une voix à la fois. Les empreintes identiques de SOUNDS000024 et SOUNDS000082 sont signalées ; leurs associations distinctes restent inchangées.
