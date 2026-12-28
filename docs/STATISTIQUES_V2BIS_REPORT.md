# Statistiques V2bis — rapport d’intégration

Décision : **GO pour la recette locale**. Intégration réelle, sans publication. Aucun commit n’est créé à ce stade : les anciennes recettes navigateur P1/P2 rencontrent des incompatibilités antérieures au lot, décrites ci-dessous. Le lot reste disponible pour inspection dans le workspace autorisé.

## Base et périmètre

- Workspace : G:/Mythes-d-Eloron-Workspace, branche main.
- HEAD et origin/main initiaux : 6d375fb1a896625ae656f9b41618afdf2de19b06 ; 0/0 ; arbre propre.
- check-project.cmd initial : PASS (vérification workspace et HTTP).
- Aucun accès de travail à F:, aucun changement de dépendance, de deck, d’export, de balance, ni de Zarrach. Aucun push, aucune publication ni déploiement.
- Références lues dans l’ordre demandé : commande complète, HTML V2bis, export canonique 24/12/2026. Aucune valeur fictive de la maquette ne figure dans les données de production. Les styles, placements et fonctions de présentation ont été adaptés à partir de la V2bis ; ses images embarquées ne sont pas importées en production.

## Diagnostic et architecture

Avant ce lot, collectionProgress v1 conservait des victoires par avatar de départ et des arrivées humaines, sans dates ni historique détaillé. campaignProgress v1 conserve les sessions, résultats et chapitres distincts. Les decks, possessions et réglages partagent le stockage IndexedDB des profils. Le Solo natif existe ; la Campagne expose sa carte mais ses launchConfig de combat restent nulles ; le Multijoueur n’est pas accessible.

La nouvelle propriété imbriquée **profile.statistics.version = 1** réutilise la même transaction IndexedDB ; la version globale du profil reste 1. Elle contient matches (occurrences, snapshots, faits dédupliqués, compteurs, maxima par tentative), achieved (IDs stables, date et preuve d’acquisition), rewards (IDs uniques distincts). Les captures de départ de l’avatar, de l’adversaire et du deck sont immuables. Les sessions non conclues restent unfinished ; seul le résultat reconnu du moteur fixe win/loss/draw. Les statistiques ne décident jamais du résultat.

La migration est additive, versionnée, répétable et protégée contre les ouvertures simultanées. Elle conserve les anciens totaux de victoires vérifiables pour les objectifs cumulatifs, ainsi que les tentatives de campagne dont le démarrage/résultat est attesté. Elle ne crée aucune partie datée, durée, difficulté, action ou série ancienne manquante. Les profils anciens portent la date réelle du début du suivi et l’indication d’historique antérieur indisponible. Un profil neuf part de ses possessions véritables et de zéros d’actions.

Les faits sont enregistrés aux transitions natives résolues, pas au clic, au rafraîchissement du DOM ni au son. Lancement manuel : après retrait effectif de la carte de la main ; répétitions et résolutions automatiques suivent leurs résolveurs. Les contrôles de paiement/ciblage et les mécaniques des cartes restent ceux du jeu. Les faits ont un ID dédupliqué par occurrence ; les tours et productions ont aussi leur référence native. Les invocations distinguent le nœud d’arrivée de l’identité physique conservée pour les retours/évolutions. La clôture attend les résolutions en cours avant d’enregistrer le résultat. La sortie de page attend les écritures en cours avant fermeture du stockage.

Les compteurs d’action sont crédités sans attendre la victoire. Les acquisitions sont évaluées dans les transactions, jamais dans le rendu ; elles demeurent acquises après une perte de possession ou une évolution du référentiel. La preuve ÉCHO… conserve la référence de la même tentative, sans fusion de deux maxima. Les secrets masqués exposent uniquement leur titre, le texte exact demandé et 0/1 dans l’interface.

## Six onglets

| Onglet | Source et comportement |
|---|---|
| Style de jeu | Parties effectivement démarrées, avatar initial, difficulté IA, trois modes ; calendrier local ; factions recalculées sur les exemplaires des decks actuels, Approvisionnements exclus. Aucun avatar favori inventé à zéro partie. |
| Hauts-faits | 50 IDs stables, 47 visibles actuellement ; 10 par page, sans total de pages/objectif global ; titres en capitales ; secrets masqués. Les 3 entrées futures restent préparées et masquées. |
| Collection | Possessions véritables, cartes obtenables, plafonds maxOwned, AVS intégrés aux Serviteurs ; 13 decks maximum lu dans la constante canonique désormais partagée. Secrets = récompenses uniques. Téléchargement du coloriage 7 seulement après attribution. |
| Campagnes | Catalogue canonique : Convocation, 14 axes × 4 chapitres = 56 ; progression distincte, tentatives vérifiables, résultats et durées connues ; deux campagnes futures indisponibles. Aucun combat créé à partir de la démo. |
| Historique des parties | Hors campagne ; périodes civiles et mode ; quatre résultats ; moyenne des tours humains ; série sur la sélection, sans conclusion ignorée ; recherche insensible aux accents, 10 lignes, plus récent d’abord ; snapshots non réécrits lors d’un renommage. |
| Divers | Actions réelles de tous les modes admis : tours humains, invocations, pioche, sorts, approvisionnements, dégâts/soins effectifs, pertes/destructions, ressources, transferts/copies adverses, AVS joués. |

Le fond est l’asset authentique assets/menu/CAMP_ARRIEREPLAN_1.png ; portraits, blasons, gemme Menu principal et icônes proviennent des chemins existants. Le retour menu fonctionne avec l’hôte de navigation et son lecteur musical existant. Le footer lit product-version.js. Les nombres sont arrondis au supérieur pour l’affichage seulement, les barres gardent leur proportion brute, et les ratios 0/0 affichent « — ».

## Arbitrages reçus pendant ce lot

- Réserve naturelle R000032 reste réservée à l’ordinateur et exclue : **349 cartes obtenables / 1 006 exemplaires**, 244 Serviteurs (769), 74 Sorts (154), 31 Approvisionnements (83), 14 avatars, 19 dos. L’export brut contient 373 entrées, dont 23 à plafond nul ; ses 350 plafonds positifs / 1 008 exemplaires incluent R000032. Les 14 AVS sont normalisés en Serviteurs. Aucun total n’est codé en constante dans le rendu.
- Chaque amélioration effective du Troll-nain compte, même sur une cible déjà améliorée lors d’une autre action ; réassigner un attachement déjà actif sans nouveau bonus ne compte pas.
- Distribution initiale exclue des pioches ; répétitions automatiques réellement résolues incluses dans les sorts.
- Production classique : à l’arrivée puis au début de chaque tour du propriétaire après actualisation ; Échos : gains/dépenses effectivement crédités. Les remboursements de paiement et simples transferts d’Échos ne sont pas de la génération nouvelle.
- **COLORIAGE_000007** est attribué exclusivement par **HF000036 — TERRES SACRÉES**. Cette récompense valide ensuite HF000050. Les dix autres coloriages n’ont aucune condition ni attribution inventée.
- **LE CERCLE SE REFERME reste visible dès maintenant**, à la demande explicite de Daddy, malgré l’absence actuelle de combats de campagne jouables.

## Registre et preuves

Les tests de seuil modifient seulement des données isolées de test. Aucun haut-fait de combat n’a été ajouté aux profils réels pour fabriquer une réussite.

| ID stable | Titre | État | Instrumentation / source | Preuve de contrat |
|---|---|---|---|---|
| HF000001 | LE CERCLE SE REFERME | Visible, arbitrage Daddy ; campagne non jouable | Possessions / progression canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000002 | DRAGON AU DODO ! | Préparé, masqué (contenu futur) | Possessions / progression canonique | Test de disponibilité + seuil avec contenu isolé |
| HF000003 | LE FEU, ÇA BRÛLE | Préparé, masqué (contenu futur) | Possessions / progression canonique | Test de disponibilité + seuil avec contenu isolé |
| HF000004 | VUE DE DOS | Disponible | Possessions / progression canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000005 | PERSONNAGE PRINCIPAL | Disponible | Possessions / progression canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000006 | LES TREIZE… PLUS UN. | Disponible | Possessions / progression canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000007 | CERCLE ÉLARGI | Préparé, masqué (contenu futur) | Possessions / progression canonique | Test de disponibilité + seuil avec contenu isolé |
| HF000008 | LES SANS-REPOS | Disponible | Identité physique à chaque jeu depuis la main | Test de seuil avant/atteint + acquisition permanente |
| HF000009 | ARMÉES RUNIQUES | Disponible | Entrée native effective sur le terrain | Test de seuil avant/atteint + acquisition permanente |
| HF000010 | ARCHIMAGE | Disponible | Lancement engagé / résolution automatique | Test de seuil avant/atteint + acquisition permanente |
| HF000011 | CHASSEUR-CUEILLEUR | Disponible | Lancement engagé / résolution automatique | Test de seuil avant/atteint + acquisition permanente |
| HF000012 | LES BELLES AU BOIS DORMANT | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000013 | BEAUTÉS FROIDES | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000014 | AU NOM DE L’HUMANITÉ | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000015 | TÊTES DE PIOCHES ! | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000016 | AMIS DES BÊTES | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000017 | ÇA SENT L’ORC RENFERMÉ | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000018 | MUGWA, GRAND ! | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000019 | LES ENFANTS DE NOR | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000020 | NEUTRES JUSQU’À PREUVE DU CONTRAIRE | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000021 | COMPLÉTIONNISTE | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000022 | RAVAGEUR | Disponible | Destruction effective + propriétaire et source | Test de seuil avant/atteint + acquisition permanente |
| HF000023 | C’EST PAS PASSÉ LOIN ! | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000024 | EX-AEQUO | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000025 | DÉDOUBLEMENT DE PERSONNALITÉ | Disponible | Transformation native effective de l’avatar | Test de seuil avant/atteint + acquisition permanente |
| HF000026 | GRLU-WMWMIUN ! | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000027 | LA NUIT DES MORTS-VIVANTS | Disponible | Cartes obtenables du catalogue canonique | Test de seuil avant/atteint + acquisition permanente |
| HF000028 | BIENVENUE, ÉTRANGER ! | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000029 | UN BON DÉBUT | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000030 | UN COUP DE MAÎTRE | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000031 | PRÉTENDANT AU CERCLE | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000032 | TREIZE À ZÉRO | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000033 | INVAINCU | Disponible | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000034 | MULTICLONAGE | Disponible | Entrée native effective sur le terrain | Test de seuil avant/atteint + acquisition permanente |
| HF000035 | OÙ SONT MES CLEFS ? | Disponible | Lancement engagé / résolution automatique | Test de seuil avant/atteint + acquisition permanente |
| HF000036 | TERRES SACRÉES | Secret masqué avant acquisition | Destruction effective + propriétaire et source | Test de seuil avant/atteint + acquisition permanente |
| HF000037 | SACRIFICES PAYANTS | Secret masqué avant acquisition | Production effective par source R000031 | Test de seuil avant/atteint + acquisition permanente |
| HF000038 | CHERCHER L’AUBE À QUATORZE HEURES | Secret masqué avant acquisition | Entrée native effective sur le terrain | Test de seuil avant/atteint + acquisition permanente |
| HF000039 | PERMAGEL | Secret masqué avant acquisition | Tours réellement atteints sous Gel/Coup de glace, une fois par cible/tour | Test de seuil avant/atteint + acquisition permanente |
| HF000040 | ÉCHO, ÉCHO, ÉCHO… | Secret masqué avant acquisition | Génération ET consommation dans une occurrence, preuve de la même partie | Test de seuil avant/atteint + acquisition permanente |
| HF000041 | BESOIN D’UN DOCTEUR ? | Secret masqué avant acquisition | Soins réels plafonnés au manque de PV | Test de seuil avant/atteint + acquisition permanente |
| HF000042 | C’EST PAS DU JEU ! | Secret masqué avant acquisition | Lancement engagé / résolution automatique | Test de seuil avant/atteint + acquisition permanente |
| HF000043 | PETIT MAIS COSTAUD ! | Secret masqué avant acquisition | Attachement natif TRL000015 avec amélioration effective | Test de seuil avant/atteint + acquisition permanente |
| HF000044 | SURABONDANCE | Secret masqué avant acquisition | Pioche effective, distribution initiale exclue | Test de seuil avant/atteint + acquisition permanente |
| HF000045 | AU SECOURS DE L’APPRENTI | Secret masqué avant acquisition | Filiation physique des évolutions natives de Gabar | Test de seuil avant/atteint + acquisition permanente |
| HF000046 | AU SUIVANT ! | Secret masqué avant acquisition | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000047 | À QUI LE TOUR ? | Secret masqué avant acquisition | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000048 | LA FAUTE À PAS DE CHANCE | Secret masqué avant acquisition | Résultat natif + avatars de départ + sélection admissible | Test de seuil avant/atteint + acquisition permanente |
| HF000049 | LA FIN DE L’HIVER | Secret masqué avant acquisition | Destruction effective + propriétaire et source | Test de seuil avant/atteint + acquisition permanente |
| HF000050 | QU’EST-CE QU’ON S’AMUSE ! | Secret masqué avant acquisition | Récompense unique réellement attribuée | Test de seuil avant/atteint + acquisition permanente |

Les tests additionnels couvrent : cinq copies différentes contre cinq jeux d’une même instance ; 7+3 invocations dans deux parties contre 10 dans une seule ; Échos 120/80 et 80/120 séparés contre 100/100 ensemble ; sept IDs de l’Aube distincts ; filiation complète de Gabar avec forme initiale retirée ; dégâts 10 sur 3 PV, soin 10 avec 3 manquants ; Gel purgé et chevauchement sans double compte ; source Druide / faction native mvs ; attachement effectif du Troll-nain ; clôtures répétées, profils distincts et anciens formats.

## Recette exécutée

| Contrôle | Résultat et preuve privée |
|---|---|
| Base check-project.cmd | PASS — BASELINE.json |
| Suites actuelles P3B, P5 préparation, P6, P7, P8 + statistiques | 457/457 PASS, 0 échec/ignoré — TESTS-FINAL.log |
| Statistiques unitaires dédiées | 66 tests dans statistics-v2bis.test.mjs, inclus ci-dessus |
| Playwright reproductible | 4/4 PASS — PLAYWRIGHT.log / PLAYWRIGHT.json : six onglets, migration, historique/isolement, double téléchargement réel sans double Secret |
| Recette complémentaire de présentation | 33 contrôles PASS — BROWSER-HEADLESS.json ; six onglets à 1920×1080 et 1280×720, vide et données isolées |
| Moteur natif | NATIVE-ENGINE.json : 34 contrôles PASS au moment de ce rapport ; stockage mémoire pour les mutations artificielles, puis vrai lancement Solo validé dans un navigateur temporaire, avec jeu réel d’un Approvisionnement |
| Clef automatique sur Porte | NATIVE-KEY.json : ouverture créditée une fois, répétition du callback sans nouveau crédit |
| Firefox visible, profil existant | FIREFOX-HEADED.json : 8 contrôles PASS ; deux profils et huit decks conservés ; 6 captures, aucun débordement à la taille native ; pas d’écriture au simple rechargement après migration |
| Export Excel | SOURCE-TOTALS.json : SHA-256 3d0d69a788cf951774f4a3997867eb2876b0b4c7e526ac53bace47e2d77d39a7, lecture seule |
| Anciennes recettes P1/P2 | Échecs de sélecteurs puis arrêt du lot de tests ancien ; pas de PASS annoncé. LEGACY-BASELINE-PROBE.json reproduit l’incompatibilité sur HEAD publié : aucun champ à la racine, champ présent dans le cadre enfant. Tests anciens conservés sans assouplissement. |

Le plan de vérification final et son état exact sont complétés dans le rapport privé à côté des logs. La première recette de présentation avait trouvé un débordement de la sidebar à 1280×720 : corrigé, puis 33 contrôles repassés. Un premier script moteur attendait une carte en main dans un scénario dont la main est vide : attente de test corrigée, aucun contournement du jeu ni accélération des animations.

## Limites et raccordements futurs

- Multijoueur non disponible : contrat d’occurrence/autorité préparé, aucun résultat ni événement réseau simulé dans un profil réel. Son raccordement à la future autorité réelle reste à faire ; le contrat n’est pas une implémentation de serveur.
- Campagne : compteurs et progression suivent le modèle réel ; faute de launchConfig jouable, aucune victoire de campagne réelle n’a été annoncée comme testée. Les modèles et fixtures isolées sont testés ; les scénarios artificiels n’alimentent pas les profils.
- Reprise/reconnexion d’une partie complète non fournie par le moteur actuel : le suivi déduplique une occurrence et ses faits, mais n’ajoute aucun moteur de reprise. Une session ancienne non conclue reste sans conclusion ; aucun deuxième démarrage fictif n’est créé lors d’un rechargement refusé par le moteur.
- L’historique d’actions antérieur au suivi est inconnu, hormis les agrégats vérifiables explicitement conservés. Les durées sont écrites à chaque fait et périodiquement ; une sortie normale effectue une dernière écriture.
- Les dix autres coloriages, les deux campagnes futures et le 20e avatar attendent leur contenu/règle validés. Aucun déblocage inventé.
- Les anciens tests P1/P2 et la vieille industrialisation Collection ne sont pas modernisés dans ce lot. Le rendu HTML et le contrat de cartes de Collection n’ont pas été modifiés ; la suite historique d’industrialisation, fondée sur le corpus du 10/07/2026, n’a pas été relancée intégralement. La préservation des champs Collection/decks et les dénominateurs sont vérifiés par les nouveaux tests et les suites actuelles.

## Vérification de Daddy

Ouvrir http://127.0.0.1:4173/code/statistiques.html (ou Statistiques depuis le menu). Firefox est laissé sur la recette existante, dans une seule fenêtre. Examiner les six onglets, les filtres Style/Historique et le retour menu ; l’historique ancien vide est volontaire lorsqu’aucune partie datée n’était enregistrée. Les captures REMPLI-* de la recette isolée servent à voir une pagination/historique fournis sans créer ces données dans vos profils. Le coloriage 7 apparaît au téléchargement seulement après un vrai déblocage de TERRES SACRÉES.

Aucun push. Aucun commit local créé ; le statut final, le serveur, les fichiers et les contrôles finaux sont listés dans le rapport privé de livraison.

## Contrôles de livraison

- Contrôle final `check-project.cmd` : PASS (workspace et HTTP).
- `git diff --check` et `git diff --cached --check` : PASS.
- HEAD et origin/main restent `6d375fb1a896625ae656f9b41618afdf2de19b06`, aucun écart (0/0).
- 25 fichiers préparés dans l’index, sans commit ni push. Les preuves et profils de recette restent privés dans `.local`.
- Dernier passage : 457/457 tests actuels et 4/4 tests navigateur réussis. Les anciennes recettes P1/P2 restent incompatibles avec la navigation déjà publiée, comme décrit plus haut.
- Serveur local actif : port 4173, PID 13224 ; assistant Firefox de recette PID 16620. Une seule page de recette, Statistiques ; 2 profils, 8 decks, révision 242, aucune erreur de page. La migration additive reste la seule écriture (241 → 242).
- État exact et liste des fichiers : `FINAL-STATE.json` dans le dossier privé de recette.