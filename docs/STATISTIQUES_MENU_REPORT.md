# Statistiques V2bis — publication puis gemme locale du Sanctuaire

Commande du 28 décembre 2026 exécutée en deux phases distinctes, exclusivement dans G:/Mythes-d-Eloron-Workspace.

## Phase A publiée

L’intégration validée a été enregistrée seule dans **e09d4dce66363ed3166f2168c0c69c6aa0168e75**, puis publiée par avance rapide sur main du dépôt Nortander/mythes-deloron-game. La lecture réelle du serveur après push et le fetch ont confirmé HEAD = origin/main = ce SHA, 0/0 et arbre propre avant toute modification du bouton. Les 25 fichiers préparés correspondaient exactement au relevé de livraison, sans changement non indexé ni fichier étranger. COLORIAGE_000007.png était inclus conformément à l’autorisation. Aucun second push n’est autorisé pour le présent correctif.

Vérifications avant publication : 457/457 tests de référence, 4/4 tests navigateur Statistiques, check-project.cmd (workspace et HTTP), syntaxe des modules et JSON, différences indexées et non indexées : PASS. Logs exacts et SHA distants dans le reçu privé .local/STATISTIQUES-V2BIS-PUBLICATION-20261228-232033.

Les incompatibilités antérieures P1/P2 restent distinctes et acceptées par Daddy : aucun PASS nouveau ne leur est attribué, aucun test ancien modifié. Les réserves de l’intégration demeurent : historique antérieur incomplet, Multijoueur absent, combats de Campagne non raccordés, moteur de reprise absent et futurs contenus/récompenses non inventés. Le rapport d’intégration initial est conservé comme relevé historique, antérieur à cette publication.

## Phase B locale

Le cinquième support existant, entre COLLECTION et PARAMÈTRES, reçoit une vraie gemme argentée. La rangée conserve six supports ; Multijoueur reste désactivé. L’ancien asset IC00000STATS.png existe mais est horizontal (891 × 527), incompatible avec le support carré sans déformation. Le nouveau fichier **assets/menu/menu-statistiques-silver.png** est un dérivé distinct de la gemme carrée Collection du Sanctuaire, aux dimensions 1254 × 1254 et avec transparence RGBA. L’original et tous les autres médias restent inchangés.

La teinte argentée reprend la convention du bouton Statistiques historique ; elle n’est pas présentée comme une couleur imposée par Daddy dans l’amendement. Le dérivé a été obtenu avec l’outil d’image intégré, à partir de la gemme Collection et de l’ancien bouton argenté. Le prompt demandait de conserver silhouette, facettes, proportions et transparence, de changer seulement le matériau en argent/platinum froid, sans texte, support, fond, ombre ni halo extérieur. La demande exacte et les empreintes des fichiers sont conservées dans B-MEDIA.json du reçu privé.

Le libellé est du texte HTML blanc légèrement bleuté, centré avec les marges de la famille. L’échelle uniforme est calculée sur la transparence réelle pour s’emboîter dans le support existant. Le survol/focus reprend les effets de la famille : lumière intérieure et halo étendu, sans déplacement de mise en page ni reflet au sol. Le focus clavier reste visible.

Le lien de production pointe vers code/statistiques.html et réutilise intégralement menu-entry.js/menu-host.js, déjà raccordés par la phase A. Aucun hôte, gestionnaire de navigation, lecteur musical, son ou réglage supplémentaire n’est créé. La déclaration sonore menu existante utilise SOUNDS000018 et sa limite globale d’une seconde ; une activation admise provoque une seule demande, sans son de refus. La musique MUS000023 conserve son lecteur, sa source, son cycle et sa position lors des allers-retours. Les tests lancent réellement le lecteur natif, le rendent muet uniquement dans les contextes jetables puis vérifient sa continuité à partir de 12 secondes. Les restrictions d’activation, de volume et d’arrière-plan restent celles du système sonore déjà validé.

Les six onglets Statistiques, Style de jeu à l’ouverture, les secrets masqués, les acquisitions permanentes, la migration additive, les dédupliquages et l’exception visible LE CERCLE SE REFERME restent inchangés. Aucun changement de profil, moteur, règle, carte, IA, deck, export ou attribution de récompense dans ce correctif.

## Fichiers du correctif

- assets/menu/menu-statistiques-silver.png : seul nouveau média, non destructif.
- code/menu-principal.html : cristal dans le cinquième support existant.
- code/main-menu.css : teinte, halo et ajustement uniforme de ce cristal uniquement.
- tools/verify-workspace.mjs : ajout du seul chemin exact à la liste de médias autorisés.
- tests/browser/statistics-menu.spec.mjs : trois essais de bout en bout supplémentaires.
- docs/STATISTIQUES_MENU_REPORT.md : présent rapport.

## Recette et preuves

| Vérification après le bouton | Résultat |
|---|---|
| Suites actuelles P3B, préparation P5, P6, P7, P8 et Statistiques | 457/457 PASS, 0 ignoré/annulé/échoué — B-TESTS.log |
| Quatre tests Statistiques existants | 4/4 PASS dans le passage commun — B-BROWSER-FINAL.log |
| Trois nouveaux tests du menu | 3/3 PASS dans ce même passage, soit 7/7 navigateur |
| Parcours depuis la cinquième gemme | Souris et Entrée, deux profils isolés, six onglets, Style initial, retour répété, un seul cadre sans cadre imbriqué, une seule navigation par activation |
| Musique et son | Lecteur réellement démarré conservé, source/cycle/position continus, une seule demande de son menu par activation admise, aucun refus |
| Intégrité métier | État complet, révision comprise, identique avant/après les allers-retours pour chacun des deux profils isolés |
| Présentation headless | 1920×1080 et 1280×720, images chargées, texte et cristal contenus, repos/survol/focus, pas de déplacement ni débordement |
| Sélection de décor P8H | 4K à densité 2 ; repli Full HD après échec 4K ; repli original après échecs 4K et Full HD : PASS en contextes isolés |
| Firefox visible | Captures natives du menu entier au repos/survol/focus et de Statistiques ouverte par la gemme aux deux tailles ; six supports et aucun débordement — B-FIREFOX.json |
| Profils de recette existants | Deux profils et huit decks, dont Test YRIA DADDY ; relevé complet identique, révision 242 conservée, aucun succès ou historique de démonstration ajouté |
| Projet et différences | check-project.cmd PASS (workspace, médias, HTTP) ; git diff --check et git diff --cached --check PASS |

Un premier passage du test de navigation constatait la page prête avant la fin de l’événement load du cadre : l’attente porte maintenant explicitement sur le chargement complet, avant l’assertion exacte d’un seul chargement. Aucune assertion relâchée, aucun comportement produit modifié pour ce cas ; échec initial conservé dans B-BROWSER-LOAD-RACE-FIRST.*. Firefox visible était initialement masqué et sa boucle de rendu suspendue ; la fenêtre de recette a été restaurée, puis les captures ont été faites sans accélérer les animations. Les anciens journaux de tentatives restent privés.

**Zoom 125 % non vérifié** : les raccourcis envoyés tant par le pilote que par les commandes natives n’ont produit aucune variation observable du viewport ou de devicePixelRatio dans cette session Firefox. Aucun changement durable ni simulation CSS n’a été utilisé pour annoncer un faux PASS à 125 %. L’état initial est retrouvé ; B-NATIVE-ZOOM.json conserve les observations. Les deux tailles demandées et la densité 2 sont, elles, vérifiées.

## Remise et recette de Daddy

Ouvrir http://127.0.0.1:4173/code/menu-principal.html. La cinquième gemme argentée ouvre la vraie page Statistiques, dont MENU PRINCIPAL revient au Sanctuaire ; elle fonctionne aussi avec Tab puis Entrée. Les captures natives privées B-FIREFOX-* montrent le repos, le halo, le focus et la page atteinte depuis le bouton. La couleur et l’aspect final peuvent être validés visuellement sur cette recette locale.

Le serveur local et la fenêtre Firefox isolée habituelle sont laissés accessibles, sans partie, IA ni chronomètre ; la musique est temporairement mise en pause pour la remise, sans modifier les préférences persistantes. Leurs PID réellement observés, le SHA local du bouton, le SHA serveur relu et l’avance locale sont enregistrés dans FINAL-STATE.json et RAPPORT_FINAL.md du reçu privé. Le commit local du bouton est distinct de e09d4dc et n’est pas publié. Aucun travail sur F:, aucune modification externe ou collatérale non autorisée, aucun push après la phase A.