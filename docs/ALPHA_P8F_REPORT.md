# ALPHA-P8F — Publication P8E puis huit corrections locales

## Publication préalable vérifiée

Le jalon P8E a été publié avant toute correction P8F. **16 commits** ont été poussés par avance rapide de 44b913db710abdde6e0210abd0f0ec75179751d3 à **58a86844ad9f445ed5b373cbcfa6265bc07afb84**, uniquement main vers origin/main, dépôt https://github.com/Nortander/mythes-deloron-game.git. À la séparation : HEAD publié, origin/main actualisé et main lu sur le distant réel identiques ; arbre propre, avance/retard 0/0.

La phase A a rejoué les 327 tests de référence, contrôles du projet/chargement/syntaxe/données/médias et 24 liens. L’audit des 483 fichiers sortants n’incluait aucun profil, vidéo de recette, export XLSX ni secret. Il publie le corpus suivi nécessaire, pas tout le Workspace. Aucun tag ni déploiement. Rapport distinct : .local/ALPHA-P8E-PUBLICATION-20261224-140912/RAPPORT-PUBLICATION.md, avec liste complète des 16 SHA, logs push/fetch et lecture du distant.

Les défauts 1–8, la réserve Firefox et les contenus incomplets étaient explicitement acceptés pour cette publication ; ils n’ont pas été annoncés corrigés avant le push.

## Corrections locales

La [matrice 1–8](ALPHA_P8F_MATRIX.md) précise causes, changements, fichiers, preuves et limites. Ashawe utilise sa source complète sans déformation ; les invocations suivent une cadence visuelle indépendante du son ; le Mage de glace adopte le chemin commun sans popup répétitif ; le Druide acquiert son soin sur les dégâts réellement positifs, même dans une chaîne de décès. Les gemmes, textes, halos et décor du menu utilisent cinq nouveaux médias distincts et une géométrie mesurée.

Le témoin simple du Druide soignait déjà avant correction : 1→2. Le correctif ne prétend donc pas reproduire une panne universelle. Il remplace le raccord aux dégâts de combat prévus, corrige le tirage illégalement limité aux blessés et conserve les déclenchements acquis avant une réaction mortelle. Attaque, riposte de l’autre camp, autre dommage réellement attribué, réduction complète, décès cible/source et plafond ont des témoins séparés.

## Mesures et clips natifs

| Témoin | Avant | Après |
| --- | --- | --- |
| Pixie, trois copies | 12 917 ms pour l’action ; intervalles 4 173 / 4 150 ms | 1 940 ms ; intervalles 503 / 504 ms |
| Igor, deux Élémentaires | — | 1 276 ms ; intervalle 503 ms |
| Golem, trois créations | — | 2 004 ms ; intervalles 508 / 502 ms |
| Druide, unique allié blessé | 1→2 dans le cas nominal | 1→2, événement et S17 réels ; variantes de chaîne et exclusions vérifiées |

Les délais de 500 ms sont une présentation, pas une règle de gameplay. Préambule source 260 ms, pulsation d’arrivée 480 ms, attente visuelle 500 ms ; son et pulsation démarrent lors de l’insertion. Le signal ended du fichier S15 n’ordonne plus l’arrivée suivante. Mixer : deux voix maximum, gain ×0,7, queue 900 ms et fondu final 80 ms, sans accélérer/réécrire le son. Les autres effets et répliques conservent leur fin normale, résurrections silencieuses, aucun rattrapage au retour d’arrière-plan.

Les captures montrent le véritable Firefox et les animations à échelle **1**. Le flux vidéo provient de captures natives successives envoyées au canvas de capture en temps réel ; l’audio est capté sur les lecteurs effectivement joués dans Firefox, sans reconstitution ni bande-son générée. Les horodatages de frames montrent une cadence variable, généralement 5–7 captures/s, encodée WebM ; il ne s’agit pas d’une capture externe continue à 60 images/s. La durée réelle est conservée et aucun accéléré n’est appliqué.

| Extrait dans .local/ALPHA-P8F-20261224-141510 | Durée enregistrée | Mesures utiles |
| --- | --- | --- |
| BASELINE-PIXIE-1X.webm | Voir NATIVE-BEFORE.json | Avant correctif, son original et attente longue |
| INVOCATION-AFTER-pixie-1X.webm | 2 606 ms (fenêtre 2 624 ms) | Arrivées à +478 / +981 / +1 485 ms du début du clip ; RMS crête de mesure 0,1546 |
| INVOCATION-AFTER-ice-1X.webm | 2 326 ms (fenêtre 2 349 ms) | Témoin court, Mage déjà posé : arrivée à +311 ms ; aucune notification répétitive ; RMS 0,0595 |
| INVOCATION-AFTER-igor-1X.webm | 1 926 ms (fenêtre 1 945 ms) | Arrivées à +305 / +808 ms ; RMS 0,0956 |
| DRUID-HEAL-1X.webm | 5 066 ms (fenêtre 5 094 ms) | Dégât à +378 ms, soin acquis puis 1→2 à +1 025 ms, S17 démarré à +1 034 ms ; RMS 0,0471 |

Les durées WebM sont celles effectivement décodées par Firefox dans INDEX-VIDEOS-FINAL.json ; les fenêtres incluent aussi la finalisation du lecteur de capture. Les horodatages détaillés des sources, arrivées, requêtes/lectures audio et pulsations sont dans INVOCATIONS-AFTER.json, ICE-VIDEO-P8F.json et DRUID-VIDEO.json. Les premières prises du Mage sont conservées. Les métadonnées initialement lues sur un nom de fichier remplacé étaient incohérentes avec la nouvelle prise ; les liens portent désormais une empreinte de contenu et une lecture fraîche vérifie la durée finale. Cette correction des liens de preuve ne résout pas la réserve générale Firefox. Le départ effectif du lecteur peut suivre la requête de quelques millisecondes selon le navigateur ; aucune synchronisation matérielle à l’échantillon n’est revendiquée.

## Vérifications et portée

- **344/344 tests de référence**, zéro ignoré/annulé : 327 conservés + 17 nouveaux tests P8F. Commande reproductible : Node --test avec alpha-p3b-avatar, alpha-p5-preparation-model, alpha-p6*.test.mjs, alpha-p7*.test.mjs, alpha-p8*.test.mjs dans tests. Le journal TESTS-FINAL-344.log garde la sortie exacte.
- **15 situations d’invocation** passent : audio actif, mute, volume zéro, refus contrôlé, média absent, arrière-plan, une place, terrain plein, fin de partie, destruction de l’invocateur, Mage des deux camps, Igor, Nécrâne et Golem. Ajouter le témoin redimensionnement/fermeture d’aperçu : trois arrivées, trois pulsations et quatre Pixies réelles, sans duplication.
- **Neuf situations Druide**, plus deux dommages attribués/réduits : 11 témoins natifs. Le soin réel est filmé ; le tirage conserve aussi les alliés au maximum, sans priorité silencieuse aux blessés.
- Ashawe : source 1024×1536 entière, contain centré, Collection/aperçu/main/terrain cohérents ; médias décodés et capture inspectée.
- Tailles : **16/17 contrôles initiaux** passent ; Paramètres 1920×1080 échoue sur une image encore incomplète. Le contrôle ciblé suivant passe avec décodage des deux images. Aucun premier échec effacé. Trois tailles de menu passent aussi les marges centrales et le sol sous les supports.
- Dimensions 1920×1080, 1920×947 et 1366×768 émulées. Zoom Firefox réellement réglé à 125 %, surface CSS 1536×758, DPR 1,25, depuis 1920×947 à DPR 1. Restauré à 100 %, extension temporaire retirée ; aucune permission autoplay modifiée.
- Quatre navigations menu conservent le même lecteur MUS000023 et son cycle. Aucun pixel du sol y≥810 ne change entre repos et les quatre hovers au viewport 1920×947. Les halos se réinitialisent après sortie et retour de page.
- Solo normal sans scénario : session réelle à deck de 60 cartes, recipe null, pas de montage de terrain, aucune Faveur dans les six cartes initiales. Aucun résultat de campagne n’est enregistré ; ce démarrage ne remplace pas une partie entière de Daddy.

Le contrôle technique final est consigné dans CONTROLES-FINAL-P8F.json. Trente fichiers de règles et de données sont aussi comparés au texte Git, avec normalisation des fins de ligne de checkout Windows ; la première comparaison brute refusée est conservée. Les résultats d’une commande historique supplémentaire trop large et interrompue sont conservés séparément ; les anciennes suites navigateur sans leur configuration ne sont pas annoncées PASS. Les échecs de recette et leurs reprises sont détaillés dans la matrice.

## Médias, données et profils

Cinq dérivés du menu créés avec l’outil d’édition d’image intégré, chacun distinct et dans le manifeste fermé [ALPHA_P8F_MEDIA_MANIFEST.json](ALPHA_P8F_MEDIA_MANIFEST.json). Les quatre couleurs reprennent la même silhouette et les facettes de la nouvelle gemme verte, sans texte, bord jaune ni halo cuit dans le fichier. Les contours alpha sont mesurés au seuil 16 et ajustés proportionnellement dans l’ouverture du support P8E conservé. Le fond est une édition sans arche ; le logo garde son identité visuelle, sans promesse de pixels identiques.

Les **414 anciens médias/données suivis** et les **225 fichiers sonores** restent inchangés. Aucun export importé, aucune statistique ni capacité canonique modifiée. Le manifeste S15 ne change que son texte de règle effective pour documenter l’arbitrage d’invocations. Les arbitrages P8E de l’Adepte, du Forgeron et de Nécrâne sont conservés, ainsi que l’IA et les protections précédentes.

Le profil isolé existant a été conservé ; le relevé P8F d’avant essai sert de référence, pas un ancien état P8E susceptible d’écraser des changements de Daddy. La comparaison de remise et les éventuelles seules sélections transitoires restaurées sont dans PROFILE-PRESERVATION.json. Les deux profils et leurs cinq et trois decks respectifs, Test YRIA DADDY compris, sont strictement identiques au relevé initial après restauration des seules sélections avatar/deck changées par le Solo normal. Seule la révision technique monotone passe de 236 à 238. Possessions, préférences et progressions sont inchangées.

## Remise et réserves

Les corrections sont enregistrées par commits **locaux non publiés**. Les SHA complets et l’avance locale se trouvent dans .local/ALPHA-P8F-20261224-141510/LIVRAISON-FINALE.json, séparément des 16 commits P8E publiés. Le distant est relu à la remise ; aucun push P8F, tag, déploiement ou réécriture.

Quatre onglets laissés accessibles : index P8F, Menu, Collection et préparation Solo. Serveur et Firefox isolé restent disponibles, sans partie, IA, horloge ou file sonore active. La musique est temporairement en pause pour la remise, sans modifier les préférences persistantes.

**Validation esthétique, sonore et ludique Daddy encore attendue.** Les tests n’approuvent pas la perception des halos, l’équilibre du mixage ni l’ensemble des raccords. Réserve Firefox « Image corrupt or truncated. », causes indéterminées, limites images/polices/autoplay maintenues. Une occurrence est aussi consignée dans le journal P8F lors du rechargement du Menu, à 13:51:51 UTC. Réussites ultérieures et décodages réussis ne démontrent pas leur disparition. Campagnes incomplètes et fonctionnalités futures restent signalées.
