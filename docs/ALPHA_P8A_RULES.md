# P8A — source et arbitrages

COMMANDE CODY — ALPHA-P8A
Actualisation des sons et visuels, musique continue des menus, nettoyage ciblé de data
16 décembre 2026

OBJECTIF ET ARBITRAGES

Daddy juge P8 globalement réussi. Préserver ses acquis et traiter :
1. Les sons remplacés et les ajouts du dernier export : 225 entrées, soit 22 de plus que P8.
2. Les assets visuels ajoutés/renommés, notamment avatars-profil et avatars-silhouettes, et toutes leurs références concernées.
3. MUS000023, uniquement dans les interfaces hors partie, avec une véritable continuité pendant la navigation.
4. La suppression des deux anciens exports exactement désignés au §7.

Arbitrages finaux confirmés :
— SOUNDS000125 et SOUNDS000210 sont deux variantes du Joueur de flûte : en choisir une aléatoirement, jamais les deux pour le même événement.
— La musique de menu continue aussi dans la Collection et les profils.
— MUS000023 tourne en boucle tant que le contexte menus demeure actif.
— Après une partie, le retour aux menus redémarre MUS000023 DEPUIS LE DÉBUT, sans reprendre la position d’avant partie.

Aucune publication autorisée. Pas de nouvelle campagne, page Statistiques fonctionnelle, mode multijoueur, progression ou règle de carte hors périmètre. Les interfaces futures reçoivent une convention d’intégration, pas une implémentation anticipée.

1 — ÉTAT DE DÉPART ET PROTECTION DU TRAVAIL

Travailler exclusivement dans G:\Mythes-d-Eloron-Workspace, jamais F:\. Lire les instructions du dépôt, docs/ALPHA_P8_REPORT.md, les règles/matrice/guide P8 et les composants concernés avant modification.

P8 annonce cinq commits locaux, arbre propre, aucun push ; 181 tests réussis, 203 sons décodables. Les quatre premiers commits sont 5ce4ade, d24b4bc, 1ec6702 et 202160a. Retrouver le SHA complet final dans Git et les preuves P8, sans inventer le cinquième. Dernier jalon publié connu : 44b913db710abdde6e0210abd0f0ec75179751d3.

Relever l’état réel initial et conserver les commits P8. Les ajouts, remplacements et renommages de médias réalisés par Daddy peuvent maintenant rendre l’arbre différent du rapport : inventorier ces changements et les préserver. Ne pas les restaurer depuis Git. Distinguer les modifications autorisées de Daddy des nouveaux correctifs P8A et des changements sans rapport ; demander un arbitrage seulement si un chevauchement imprévu empêche une intervention sûre.

Créer un dossier de preuves .local/ALPHA-P8A-... daté. Profil personnel protégé ; recettes dans un profil Firefox isolé. Pas de reset/revert global, réécriture d’historique, push, fetch, tag, déploiement ou changement d’identifiants. Commits locaux ciblés après vérification, avec médias précisément inventoriés ; pas de git add -A aveugle sur tout le Workspace.

2 — SOURCE DU 16 DÉCEMBRE ET DIFFÉRENTIEL

Export transmis : « Jeu de cartes fantasy « Mythes d'Eloron » - export 16.12.2026(1).xlsx ». Le suffixe de téléchargement peut être absent dans data. Empreinte de l’exemplaire analysé :
72ff7ebba96bbd4c15b353a2a5e19add42d4e9c1701e95797a0ddc510bcfa572

Retrouver le bon contenu et consigner chemin, date et empreinte. Référence en ligne en lecture seule :
https://docs.google.com/spreadsheets/d/1vcOtDKr3CypUYaZv67p092up91ybJaGHlwpElnkOLpo/edit
Feuilles pertinentes : Sons, Musiques, Avatars et description et autres références médias nécessaires. Ne pas contourner un refus d’accès ; le rapport P8 signalait un 403, donc aucune parité en ligne ne doit être affirmée sans preuve nouvelle.

Comparer au manifeste/source P8, pas uniquement aux numéros d’ID : règles, associations, chemins, extensions, octets/empreintes et durées. Distinguer ajout d’ID, remplacement binaire sous le même nom, changement de règle, réaffectation et renommage. Mettre à jour la provenance et les outils qui dépendaient d’un ancien export avant son retrait. Ne pas importer automatiquement d’autres changements de cartes/règles apparus dans le spreadsheet sans lien avec les médias demandés ; les signaler séparément.

3 — SONS : 225 ENTRÉES ET ASSOCIATIONS ACTUALISÉES

Inventorier assets/sounds et actualiser manifeste, associations, gains, durées et préécoutes avec les vrais fichiers présents. Comparer les contenus même lorsque les noms sont identiques. Une ancienne copie suivie, une mauvaise extension ou un cache ne doit pas faire entendre le son remplacé à la place du nouveau.

Préserver les originaux de Daddy sans coupe, conversion ou normalisation destructive. Les coefficients de gain restent ajustables non destructivement. Ne pas supprimer un fichier non référencé par simple déduction ; inventorier puis demander confirmation si une suppression supplémentaire s’avère utile.

Les associations suivantes remplacent explicitement les anciens partages :
— SOUNDS000076 : EDB000008 et EDG000013 ; EDG000009 passe à SOUNDS000205.
— SOUNDS000119 : MV000010 seulement ; MV000013 passe à SOUNDS000215.
— SOUNDS000143 : H000010 seulement ; H000017 passe à SOUNDS000209.
— SOUNDS000144 : H000019 seulement ; H000005 passe à SOUNDS000207.
— SOUNDS000152 : EDB000004 seulement ; EDB000006 passe à SOUNDS000204.
Ne pas conserver les anciennes associations en plus des nouvelles : une invocation ne produit pas les deux répliques.

Ajouts 204 à 225 à raccorder selon la feuille Sons :
204 Garde-forestier EDB000006 ; 205 Perce-neige EDG000009 ;
206 Archère hivernale EDG000002 ; 207 Fantassin rouge H000005 ;
208 Protecteur de la muraille divine H000023 ; 209 Arbalétrier H000017 ;
210 variante de provocation du Joueur de flûte ;
211 Prêtre impérial du soleil EN000013 ; 212 Lancier aguerri ORC000008 ;
213 Chapardeur GOB000005 ; 214 Guerrier orc ORC000002 ;
215 Mort-à-vif MV000013 ; 216 Lance-gobelin TRL000008 ;
217 Troll à deux têtes TRL000012 ; 218 Envoûteuse EDB000011 ;
219 Chevalier-loup H000020 ; 220 Renforts inespérés S000050 ;
221 Gultark ORC000020 ; 222 Faveur de Mugwa PRST000005 ;
223 Mageobelin lance-cailloux GOB000001 ; 224 Amasseur de cadavres TRL000018 ;
225 Pestilence.

Le préfixe complet est SOUNDS pour chacun de ces numéros. Vérifier la liste dans la source ; ne pas transformer S000050 en Serviteur. Le son de Mugwa est désormais disponible et remplace son exclusion volontaire P8 ; les autres exclusions restent applicables sauf nouvelle donnée explicite.

Joueur de flûte : les sons 125 et 210 constituent UN groupe de provocation, avec un choix équiprobable entre les deux variantes. Conditions de dégâts, PDV après dégâts, quota par propriétaire/fenêtre de tour et séquence attaque-avatar→provocation inchangés. Le quota porte sur le groupe, pas sur chaque fichier : on ne gagne pas une seconde provocation en sélectionnant l’autre variante. Employer l’aléatoire audio indépendant, jamais le RNG de gameplay ; pas d’obligation nouvelle d’alternance entre les variantes.

SOUNDS000225 Pestilence : déclencher sur les dégâts effectivement infligés par Pestilence, pas à l’application seule de l’état, au survol ou à un tick annulé sans dégâts. Maximum une émission par seconde pour ce son, sans rattrapage des émissions filtrées. Ce limiteur est indépendant du limiteur global des sons UI et ne limite pas les dégâts ni les autres sons. Regrouper les événements éligibles sans créer de rafale par cible ; ne pas modifier la maladie ou ses interactions.

Préserver les arbitrages P8 : premières invocations/rune par occurrence, résurrection silencieuse, quotas et cartes intercalées, une voix à la fois, confidentialité des pioches, Faveurs auto publiques, séquences d’invocation annulables, ducking, mute/arrière-plan, résultat terminal, sons de combat et Porte/Clef. Mettre à jour les anciens exemples/tests de groupe partagé : Fantassin/Hallebardier ne partagent PLUS le même son ; utiliser un groupe encore réellement partagé pour tester cette règle.

4 — VISUELS AJOUTÉS ET RENOMMÉS

Inventorier en priorité :
G:\Mythes-d-Eloron-Workspace\assets\avatars-profil
G:\Mythes-d-Eloron-Workspace\assets\avatars-silhouettes
et les autres médias changés par Daddy qui sont nécessaires à leurs références. Comparer aux fichiers suivis et aux mappings du nouvel export. Distinguer renommage réel, remplacement et nouvel asset ; ne pas restaurer les anciens noms pour masquer le problème.

Dans Avatars et description, les champs E/F identifient les images de profil et silhouettes, par exemple AV000001-PROFIL et AV000001-SILHOUETTE jusqu’aux quatorze avatars. Résoudre chaque ID vers le vrai chemin et la vraie extension, sans fabriquer de fichier absent. Respecter les rôles distincts : image de profil, silhouette inconnue, illustration Collection, portrait circulaire de partie et pseudo-serviteur ne sont pas interchangeables.

Actualiser tous les consommateurs réellement concernés : sélection de profil, Collection/galeries, contrôles de deck, préparation et mappings/manifeste de médias. Rechercher également les URL construites dynamiquement, pas seulement les noms littéraux. Préserver les données de profils sauvegardées : un renommage de fichier n’est pas une perte de possession ou un changement d’avatar.

Ne pas recréer/cropper/recolorer les nouveaux visuels ; préserver transparence, proportions et usages validés. Pas de refonte des cadres, auras ou couleurs. Tester possédé/non possédé et les quatorze mappings, chargement réel, extensions/casse sur serveur sensible à la casse, absence de 404 et d’ancienne référence active. Un asset prévu pour une page future peut être inventorié sans créer cette page.

5 — MUS000023 : MUSIQUE PERSISTANTE DES MENUS

Source : Musiques, MUS000023 « Le calme avant la tempête », utilisation menus, navigation sans interruption. Retrouver le fichier réel dans le Workspace et l’inventorier ; pas d’extension ou de chemin canonique inventé.

Périmètre hors partie : menu principal, profils, Collection et ses galeries, Paramètres, préparation Solo, et futures pages Statistiques, préparation multijoueur et sélection de campagne lorsqu’elles existent. Ne pas créer ces fonctions/pages dans P8A. Tout sous-écran appartenant à ces interfaces conserve le contexte musical.

Comportement :
— démarrage automatique à l’entrée dans le contexte menus, sous réserve des préférences et de l’autorisation audio du navigateur ;
— boucle sur CE morceau à sa fin, pas sélection aléatoire d’une musique de partie ;
— navigation interne entre ces pages : même lecture, position continue, aucun retour à zéro, pause/redémarrage, chevauchement ou lecteur supplémentaire ;
— entrée effective dans une partie : arrêt de la musique de menu et passage au lecteur de partie natif ; une tentative de lancement refusée qui reste dans les menus ne la coupe pas par principe ;
— retour réel d’une partie aux menus : nouvelle lecture de MUS000023 à zéro ; ne pas restaurer la position d’avant partie ;
— aucune présence de MUS000023 dans la playlist des parties ou de son tirage aléatoire ; les musiques 1 à 22 gardent leur affectation partie selon les sources/chemins validés, sans refonte de leur politique de lecture.

Continuité RÉELLE requise. Sauver currentTime puis recréer Audio après chaque chargement de document n’équivaut pas à une lecture ininterrompue. Auditer la navigation actuelle et retenir le plus petit hôte audio persistant viable dans la fenêtre du jeu, avec adaptation ciblée de navigation si nécessaire. Documenter l’architecture et ses limites avant de la généraliser. Pas de popup, onglet audio auxiliaire, extension navigateur, changement d’autoplay, serveur externe ou réécriture globale de l’application.

Préserver les chemins existants, liens directs, historique précédent/suivant, chargement initial d’une sous-page, rafraîchissement, origine de stockage et fonctionnement des pages sans hôte déjà ouvert. Une ouverture directe peut initialiser son propre contexte : ne pas prétendre qu’un rechargement complet du navigateur conserve physiquement la lecture. Ne pas proposer une continuité approximative comme une réussite ; si la seule solution viable exige une expansion majeure non couverte, exposer précisément le choix d’architecture nécessaire avant cette expansion, en poursuivant les tâches indépendantes.

Préférences : même volume général, activation et volume musique, sans nouveau réglage. Musique désactivée ne doit pas démarrer silencieusement pour réapparaître plus tard à une position inattendue ; conserver les conventions natives. Le ducking des voix et les changements live de volume fonctionnent sans écrire de préférences temporaires.

Conserver P8 : tout audio coupé en véritable arrière-plan/perte de focus, aucun ancien bruitage rattrapé ; reprise de la musique encore autorisée à sa position suspendue. Une navigation INTERNE entre menus n’est pas une sortie de premier plan : éviter que la gestion focus/hidden d’un éventuel hôte et de ses vues produise des microcoupures à chaque changement de vue. Ne pas désactiver la protection d’arrière-plan pour cacher ce défaut.

Respecter autoplay : si le démarrage est refusé, reprendre après un geste natif autorisé via le chemin prévu, sans bloquer la navigation ni dupliquer le morceau. Ne pas confondre appel play(), lecture réellement commencée et écoute humaine. Pas de contournement de permissions.

Les règles de fin de partie restent intactes : résultat coupe tout et garde le silence sur le plateau terminé ; MUS000023 ne commence qu’au retour effectif dans les interfaces, pas dès l’affichage du résultat.

6 — CACHE, INTÉGRATION ET TESTS

Actualiser les clés/manifeste de cache existants si nécessaire pour les fichiers remplacés, sans effacer toutes les données du navigateur, les profils ou les decks. Vérifier ancien cache présent ET profil neuf : entendre/décoder le nouveau fichier au bon ID après mise à jour. Pas de cache-busting aléatoire à chaque rendu qui relancerait continuellement les téléchargements/sons.

Mettre à jour la validation stricte des médias avec une liste explicite des ajouts/renommages autorisés, pas en désactivant le contrôle ou en permettant tout assets/**. Préserver les originaux non concernés et les preuves historiques P8. Ne pas conserver un test « 203 sons » en le supprimant : l’actualiser au catalogue 225 et au statut réel de ses entrées.

Tests ciblés :
— 225 IDs sans doublon, associations exactes et fichiers réellement disponibles/décodables ; gains/durées actualisés après remplacement binaire ;
— chacune des nouvelles associations testée sur son événement moteur, avec cas natifs représentatifs distincts des tests de table ; pas de double réplique ancienne/nouvelle ;
— groupe partagé encore valable, rune et carte sans voix, son de Mugwa public à la résolution automatique ;
— 125 et 210 tous deux sélectionnables par RNG audio contrôlé, un seul par événement, quota commun, séquence après son d’attaque, aucun effet sur le RNG de jeu ;
— Pestilence : dégâts réels, plusieurs cibles rapprochées, nouvelle émission après une seconde, absence de rattrapage et indépendance du clic UI ;
— tous les visuels référencés : chargement réel, bons rôles, possession/profil inchangés et sauvegardes anciennes encore lisibles ;
— MUS000023 présent en menus et exclu structurellement du tirage partie ;
— vraie navigation menu → profils → Collection → Paramètres → préparation → retour, mêmes source/lecteur et position qui progresse sans nouveau départ ; observer les événements et l’audio au-delà de simples captures de currentTime ;
— boucle effective à la fin du morceau (test contrôlé près de sa fin possible, annoncé) ;
— vraie partie depuis JOUER : arrêt menu, un seul départ musical partie, résultat silencieux après sa fanfare puis retour menu à zéro ;
— lancement refusé, liens directs, précédent/suivant, rechargement, musique off, volume live, arrière-plan/retour, refus autoplay et changement de profil ; pas de musique simultanée ou lecteur orphelin.

Rejouer les suites pertinentes et les contrôles projet/syntaxe/diff/médias/HTTP. Les 181 tests et 203 décodages sont les résultats historiques P8, pas des succès à recopier dans P8A. Séparer assertions automatisées, événements audio natifs et écoute humaine finale.

7 — SUPPRESSION CIBLÉE DES DEUX ANCIENS EXPORTS

Après validation du nouvel export, extraction/provenance utile et mise à jour des références actives, supprimer uniquement ces DEUX fichiers dans data :
G:\Mythes-d-Eloron-Workspace\data\Jeu de cartes fantasy « Mythes d'Eloron » - export 06.12.2026.xlsx
G:\Mythes-d-Eloron-Workspace\data\Jeu de cartes fantasy « Mythes d'Eloron » - export 14.12.2026.xlsx

Vérifier leurs chemins exacts, leur état Git et l’absence de dépendance active exigeant encore ces fichiers. Conserver les rapports/empreintes historiques même si leur ancien fichier source est retiré. Ne pas réécrire les preuves P8 comme si elles avaient utilisé l’export du 16 décembre.

Pas de glob, suppression récursive de data, suppression des variantes (1)/(2), ni retrait d’autres XLSX ou des sauvegardes .local. Si un nom ne correspond pas exactement ou si une dépendance non résolue subsiste, le signaler avant d’élargir l’opération. L’absence d’un fichier n’autorise pas à en supprimer un autre. Préférer une suppression récupérable lorsqu’elle est disponible et appropriée ; annoncer dans le rapport ce qui a réellement été supprimé, le volume et la possibilité ou non de récupération. Ne pas créer une nouvelle copie volumineuse systématique des deux exports sans nécessité.

8 — RECETTE, DOCUMENTATION ET REMISE

Créer/actualiser l’index de revue P8A et le catalogue des 225 préécoutes, sans présenter la préécoute comme preuve de raccordement au moteur. Prévoir petits scénarios logiques, pas plus de trois cartes centrales par essai et états artificiels annoncés. Fournir un parcours de navigation MUS000023 et un aller-retour réel en Solo.

Rapport : différentiel sons (nouveaux, remplacés, réaffectés), manifeste médias et provenance du nouvel export, table des renommages visuels/consommateurs, architecture de continuité musicale, contrôles exécutés et limites, suppressions exactes de data, fichiers/commits locaux, état Git réel. Garder les anciennes erreurs et ne pas annoncer un PASS sonore à l’oreille sans écoute humaine.

Préserver les acquis P8 et antérieurs, notamment Porte/Clef corrigé, Hallebardier, charte humaine, IA/cadence/pointeurs, identité des cartes et chronomètre. Le rapport P8 précise que la Clef sans Porte reste en main, silencieuse et sans action, selon l’arbitrage complémentaire obtenu : ne pas modifier ce comportement au titre d’une actualisation de médias.

Conserver les réserves : Firefox « Image corrupt or truncated. », cause indéterminée ; refus autoplay natif non reproduit après correction, malgré les tests contrôlés. Des preuves nouvelles peuvent préciser leur statut mais l’absence d’occurrence ne suffit pas à les fermer. Envoûteuse : la nouvelle réplique est dans le périmètre, pas une correction de sa Vengeance préexistante. Zarrach reste hors correctif annexe.

Les pages futures Campagne/Statistiques/multijoueur ne sont pas créées ici. Aucun push autorisé. À la remise, laisser serveur et Firefox isolé accessibles sur index P8A, Collection et préparation ; arrêter proprement les lectures de recette, y compris MUS000023, et laisser zéro partie/IA/horloge active. Indiquer comment réactiver la musique pour Daddy, les liens vérifiés et les PID réellement observés. Validation finale visuelle, sonore et ludique par Daddy.
