# ALPHA-P8G — Corrections, progression des dos et essai Sanctuaire

## État et publication

Travail réalisé dans G:\Mythes-d-Eloron-Workspace. **Aucune publication P8G**, aucun push des commits P8F, aucun tag, déploiement, rebase ou réécriture. P8E publié : **58a86844ad9f445ed5b373cbcfa6265bc07afb84**. Les deux ancêtres P8F conservés sont **43cd93abfda7b02c790f45e6a7d83c99613ae0de** et **34e96ab9d0464646ba209cca65b54bc2d87aa4d8**. Ce dernier était le HEAD initial, main propre, avance locale 2. Lecture GitHub réelle P8G par ls-remote : main reste à 58a86844ad9f445ed5b373cbcfa6265bc07afb84 ; journal REMOTE-MAIN-READ-P8G.log. Les nouveaux SHA complets et le statut final figurent dans `.local/ALPHA-P8G-20261224-211253/LIVRAISON-FINALE.json`, après les commits locaux.

La [matrice](ALPHA_P8G_MATRIX.md) relie causes, fichiers, témoins et limites ; le [guide](ALPHA_P8G_GUIDE_RECETTE.md) donne les parcours. [Index utilisable](../code/alpha-p8g-review.html), [menu P8G](../code/menu-principal.html), [comparaison P8F](../code/menu-p8f-comparison.html), [Solo normal](../code/preparation-solo.html).

## Corrections et essai graphique

Les silhouettes PROFIL de l’accueil sont entières, alignées selon les sujets alpha réels et sélectionnables à la souris/clavier. Le Sombre n’utilise plus sa scène Collection. Le choix initial conserve son identité sans fabriquer d’historique de partie. Création réelle avec cent cartes initiales vérifiée dans un stockage vide distinct ; cinq tailles/zoom et décodages directs vérifiés.

Ashawe conserve sa source 1024×1536 : cover proportionné, foyer 68 %, fenêtre d’illustration 66 % dans les grandes cartes. Le bâton est mieux visible et les bandes P8F disparaissent. Le haut de la chevelure et les miniatures carrées restent soumis au recadrage ; aucune reconstruction ni extension de la source. Captures Collection/main/aperçu/terrain et comparaison P8F conservées.

Le mixer identifie une série par sa résolution, son propriétaire et l’instance de son invocateur. Une lecture potentiellement dernière reste entière jusqu’à ce qu’une nouvelle arrivée effective de cette même série la rende intermédiaire. S15 atteint naturellement **3,581723 s** dans Firefox : arrivée unique, dernière de trois, seule avec une place, seconde avec deux places, et chacune de deux activations distinctes. Terrain plein : zéro arrivée, zéro S15. Cadence visuelle d’environ 500 ms conservée ; les traces détaillent débuts, fins, pulsations et raccourcissements.

Politique explicite : deux lectures par série, huit lectures d’invocation au total et huit autres effets. Les fins indépendantes peuvent se chevaucher ; les effets ordinaires ne les préemptent pas. Une nouvelle requête au-delà de la capacité est filtrée, sans backlog. Gain S15 ×0,7 et préférences conservés ; intermédiaires à 900 ms avec fondu final de 80 ms, ou fondu différé jusqu’à la preuve de la prochaine arrivée. Mute, volume zéro, arrière-plan et résultat restent prioritaires. Sept témoins natifs de silence/refus/média absent/arrière-plan/départ source/résultat passent, sans accélérer le jeu ni masquer son état réel de visibilité.

Les seules notifications spéciales du Prêtre EN000013 et de Nécrâne H000030 sont supprimées, avec leurs attentes propres. Initiative, pulsation, créations de Boules de feu, paiement, Vengeance, liens et retour de Rune restent effectifs. Les témoins couvrent les deux propriétaires, mains normales/à capacité douze, zéro ou trois liés ; deux autres témoins utilisent réellement l’IA et deux le contrôleur humain Solo sous doubles commandes. Le Prêtre conserve son coût canonique **6**, accepté une fois ; les ressources classiques sont des productions non consommables. Nécrâne accorde trois Échos pour les trois liés du témoin ; le Faucheur ajoute ses deux Échos propres, total cinq. Aucun de ces montants n’a été changé.

Les halos périphériques sont partagés entre treize familles, survol/focus à 100 % et 125 % : vingt-six contrôles. L’ancien grossissement de fin de tour a été neutralisé sans toucher au chronomètre. Les contrôles indisponibles restent exclus. Huit comparaisons de pixels du sol, quatre couleurs à deux zooms, trouvent **zéro pixel modifié dans la zone de sol**. Quatre navigations aller-retour conservent le même lecteur MUS000023 et son cycle. Aucun nouvel audio ; MUS000018 reste propre à Convocation.

Le Sanctuaire est réellement intégré, avec sept dérivés séparant décor, logo, support et gemmes ; les textes et halos restent HTML/CSS. Six emplacements en ligne, contours proportionnés, marges de texte mesurées, décor sans arche, limite mur/sol droite sous les supports. Les originaux et P8F restent consultables. **Décor obtenu : 1672×941, pas 4K**, malgré recherche et demande de source 4K. Logo 2172×724 et pièces 1254×1254. Tailles 1920×1080/1920×947/1366×768 émulées ; Firefox natif 1920×947 à DPR1 puis CSS1536×758 à DPR1,25. Zoom restauré à 100 %, extension temporaire retirée. La qualité perçue et le choix final restent ceux de Daddy.

## Conditions des dos et portée historique

Export exact du **24.12.2026**, 186712800 octets, SHA256 **3d0d69a788cf951774f4a3997867eb2876b0b4c7e526ac53bace47e2d77d39a7**. Audit cellule par cellule des douze feuilles face au 23 décembre : vingt seules différences, en-tête D1 et dix-neuf conditions D2:D20 de Dos de cartes. Import ciblé par ID stable dans card-back-unlocks.v1.json ; classeur jamais réécrit, aucun autre champ canonique synchronisé silencieusement, aucune suppression d’export.

Le clic et le clavier sur un dos verrouillé reprennent **DÉVERROUILLAGE**, titre exact existant, ses couleurs rouge/blanc et ses conventions de fermeture. Les 19 associations sont vérifiées ; 28 cas UI couvrent plusieurs profils jetables à 0, intermédiaire et seuil. Une migration additive, un événement pendant l’infobulle, un changement de profil et un rechargement sont aussi vérifiés. Possessions et équipement restent inchangés.

Le suivi additif collectionProgress.version=1 mémorise l’avatar au départ et l’identité de session. Un résultat final reconnu ne compte qu’une fois ; défaite/nul/recette/Campagne n’ajoutent pas de victoire hors campagne. Le service reste attaché au propriétaire initial même si le profil courant change. Une arrivée humaine réelle est comptée une fois via l’entrée main ou le raccord spécial/retour/résurrection ; aucun incrément au rerender, à un échec ou pour l’adversaire. **Arbitrage Daddy : DDC000015 compte seulement Partie contre l’ordinateur et Multijoueur, jamais Campagne.** Le Multijoueur conserve son statut de fonctionnalité future ; son raccord de gameplay n’est pas inventé ici.

Les anciens historiques ne sont pas reconstructibles. Les profils existants affichent donc « suivis depuis… ; historique antérieur indisponible », avec leur nouveau suivi réel, et non un faux total historique 0/50. Les profils créés maintenant ont une couverture complète depuis leur naissance. Les quantités sous-jacentes sont conservées au-delà du seuil (2531 dans le témoin, affichage 2500). Les cartes différentes suivent la convention Collection : obtenables possédées, hors avatars/cosmétiques, doublons exclus. Une campagne n’est complète qu’après tous ses chapitres canoniques enregistrés ; dernière sélection seule insuffisante. Campagnes sans contenu complet et historique absent restent signalés indisponibles.

**Aucune attribution rétroactive de dos implémentée.** L’audit trouve le dos initial attribué au départ, pas de système général déjà raccordé à ces dix-neuf seuils. Proposition séparée : mécanisme de récompenses idempotent, règles de rétroactivité et information du joueur à arbitrer avant un autre lot. Les infobulles de ce lot sont une information de progression, pas la preuve d’une attribution de récompense.

## Preuves et contrôles

**374/374 tests réussis, zéro ignoré/annulé** : 344 de référence, 30 nouveaux P8G. Baseline 344/344 avant modification. Deux attentes P8F sont explicitement changées par la commande : dernière voix entière au lieu du fondu à 900 ms ; témoin de volume pendant fondu fournissant d’abord une nouvelle arrivée, seule preuve qu’un intermédiaire existe. Aucune autre assertion de référence affaiblie. Le premier 343/344 dû à la raison d’historique de l’accueil est conservé et corrigé dans le produit.

Commande adaptée : Node --test tests/alpha-p3b-avatar.test.mjs tests/alpha-p5-preparation-model.test.mjs tests/alpha-p6*.test.mjs tests/alpha-p7*.test.mjs tests/alpha-p8*.test.mjs. Journal TESTS-FINAL-P8G.log. tools/check-p8g-workspace.mjs vérifie projet/smoke, syntaxe JS et scripts HTML, JSON/UTF8, casse/empreintes, sources et liens locaux. Anciens médias/données et **225 sons** inchangés ; seul le texte effectiveRule de S15 dans son manifeste est adapté. Catalogue, IA, règles P8E, chronomètre et limites de partie sont protégés par comparaison au texte Git avec normalisation des fins de ligne Windows.

| Clip natif 1× | Fenêtre capturée | Durée décodée après lecture native complète |
| --- | --- | --- |
| S15-UNIQUE-P8G-1X.webm | 4581 ms | 4,629 s |
| S15-PIXIE-P8G-1X.webm | 5760 ms | 5,784 s |
| S15-TWO-MAGES-P8G-1X.webm | 5690 ms | 5,738 s |

Capture : vraies images Firefox à cadence variable autour de 5–7/s et flux des lecteurs Audio natifs ; aucun son reconstruit, aucune bande-son ajoutée, aucune accélération. Le [registre de preuves](ALPHA_P8G_PROOFS.json) donne chemins, tailles et empreintes des fichiers locaux. Les vidéos portent une empreinte de cache dans l’index. Les deux premières métadonnées de durée incomplètes sont conservées dans VIDEO-FIRST-METADATA-P8G.json ; une lecture intégrale muette à 1× a établi les durées finies ci-dessus. Aucune synchronisation matérielle à l’échantillon revendiquée.

Échecs et corrections de montages/attentes consignés dans la matrice, sans suppression de logs : fermeture de brouillon intact, capacité de main, Échos propres au Faucheur, page directe/iframe, grossissement de fin de tour, puis contrôle de paiement supposant à tort des ressources classiques consommables et un coût cinq. Le dernier témoin vérifie le coût canonique six et l’unique plan de paiement. La première lecture de métadonnées utilisait aussi require dans le lecteur asynchrone : reprise avec import natif, aucun média modifié pour la faire passer.

## Profils et remise

Référence de préservation propre à P8G : PROFIL-AVANT.json révision **240**, antérieure aux changements, différente de l’ancienne remise P8F. Aucun ancien backup réinjecté. Les parties normales de comptage et les valeurs fabriquées ont été exécutées dans des stockages distincts. La comparaison de reprise du 26 décembre constate la révision **241**, huit decks existants et toutes les données d’origine inchangées en excluant seulement la révision technique et le champ additif collectionProgress. Les deux suivis sont vides : zéro session, zéro nouvelle victoire/invocation. Test YRIA DADDY est conservé. La vérification finale figure dans PROFILE-PRESERVATION-P8G.json ; aucune sélection n’a eu besoin d’être restaurée.

Le serveur et Firefox ont été rouverts après l’interruption. La remise laisse l’index, le menu P8G, sa comparaison P8F, Collection et préparation Solo dans le Firefox isolé habituel, sans partie, IA, chronomètre ou audio actif. Pause temporaire de revue, préférence musicale persistante conservée. Processus observés, liens et SHA complets : LIVRAISON-FINALE.json ; aucun ancien PID repris comme preuve.

**Validation graphique, sonore et ludique Daddy encore attendue.** Réserve Firefox « Image corrupt or truncated. », limites images/polices/autoplay et campagnes incomplètes maintenues. Les réussites ultérieures ne démontrent pas leur disparition. Profils, vidéos, captures privées et XLSX ne sont pas commités.
