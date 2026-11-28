# Sources des cartes et compositions IA — P6

Le catalogue principal est la référence des règles et caractéristiques ; le classeur IA est la référence des compositions, avec priorité à la version en ligne en cas de divergence. Aucune connexion Google n’est requise dans le jeu. Les exports sont lus sans modification ; les illustrations restent dans le corpus local, sans publication massive.

Classeur IA durable : https://docs.google.com/spreadsheets/d/1UwjLwDrojfQsLJxcdd4YmbgIy6MMxEqXz_iPtP8roUU/edit . L’onglet du lien initial ne limite pas l’import : les 14 feuilles d’avatars ont été consultées le 28 novembre 2026. Une modification pendant la lecture a conduit à conserver le premier instantané puis à réactualiser les 14 feuilles. Dernière modification annoncée par Drive : 2026-11-28T15:59:04.906Z ; numéro de révision non exposé par le connecteur. Les noms de feuilles Excel tronqués ne servent pas d’identité : les préfixes d’ID de deck sont associés aux IDs AV000001–AV000014 explicitement.

## Exports locaux utilisés

- Jeu de cartes fantasy « Mythes d'Eloron » - export 2026-11-28.xlsx — SHA-256 `02837f63f2540de688e7524b93476250b8193004aab0a1e41e42fe415dff8ece`.
- Cartes non encore implémentées (au 28.11.26).xlsx — SHA-256 `e6c180df80513f59ce3edbde88f8c117a387a0a43232663ab734ecbb5f799d32`.
- Mythes d'Eloron - Decks IA (V0.1).xlsx — SHA-256 `41cdb9b6bbf8da9c17753dde5eafe72f8f9eda0815eb75d8633a522a7da83ec0`.

Le suffixe (V0.1) est une métadonnée de cet export, pas l’identité du référentiel dans le code. Les instantanés en ligne sont conservés dans les preuves locales P6. Le premier concordait avec l’export ; une première actualisation corrigeait le Sombre et Yria. À la reprise, les 14 feuilles ont été relues, valeurs et formules : dernière modification 2026-11-28T16:41:41.178Z, inchangée avant/après lecture ; aucune formule dans les lignes de cartes. Hokhan utilise désormais Adepte de Bélial (MV000026) ×1 et Quête magique de base (S000017) ×2 ; Main d’argent utilise Mère des loups ×1 et Buissons à baies ×1. Les 16 compositions recalculées contiennent 60 cartes et n’ont plus de conflit de source. Ces corrections proviennent du classeur de Daddy ; le programme n’a effectué aucune substitution. Les 152 blocs futurs vides restent exclus. Les dépendances moteur sont suivies séparément : une composition correcte n’est pas une preuve d’implémentation.

## Import et suivi

`code/alpha-p6-card-source.v1.json` conserve les 24 lignes corrigées et leur provenance, indépendamment du niveau de prise en charge moteur. `code/ai-decks.v1.json` conserve les compositions et leurs motifs d’attente ; un enregistrement présent ne signifie pas qu’un deck est jouable. Les droits et les treize emplacements du joueur ne sont jamais utilisés comme stockage de ces compositions.

Le module `catalogue-source.js` lit les colonnes par en-têtes et refuse les IDs dupliqués avant indexation. `ai-deck-import.js` recalcule les quantités et signale les noms, types, totaux, quantités, doublons et dépendances invalides. Le script `tools/import-ai-decks.mjs snapshot.json catalogue.json output.json` réalise une actualisation explicite depuis un instantané local : aucun téléchargement implicite ni modification du code de chaque deck. Fournir les couvertures moteur et exceptions explicitement autorisées dans l’instantané ; par défaut les dépendances non vérifiées restent en attente.

Les descriptions normalisées et le rendu enrichi existant ne sont pas comparés comme de simples chaînes HTML. Les champs supplémentaires approuvés explicitement par Daddy à la reprise sont enregistrés dans `alpha-p6-arbitrations.v1.json`, leurs lignes d’export dans `alpha-p6-catalogue-updates.v1.json`. Seuls les coûts, maxima et factions nommés dans cet accord sont synchronisés ; les sauvegardes ne sont ni supprimées ni réécrites pour les rendre conformes. La limite abaissée peut rendre un ancien deck non conforme lors d’une prochaine validation. Les coûts du moteur correspondaient déjà aux quatre coûts synchronisés.

Shan accepte un total de 5 ressources dans le mélange Nourriture/Aria/Lenya ; Sang ardent est ajouté à la description visible du Prêtre impérial. Ces deux corrections explicites de Daddy complètent l’export local sans le modifier et portent une provenance d’arbitrage distincte. Le renforcement zerbite concerne toutes les zones et les copies futures de son joueur. Zahaar prolonge seulement les états à durée finie. Récolte hiémale suit le document fourni `R000028-Recolte-hiemale-specification-fonctionnelle.md`, conservé tel quel. MV000025 = Esprit dérangé (généré, maximum 0), MV000026 = Adepte de Bélial (maximum 3) restent distincts. Les remplacements zerbites sont S000063→S000065, S000034→S000066 et S000017→S000067.

Deux dépendances anciennes de DECK_ROHEN_NOV1 manquaient entièrement au moteur malgré leur présence dans la Collection : Petit-ogre et Ogre. Leurs lignes 48–49, statistiques, coûts et simples textes d’ambiance sont conservés dans `alpha-p6-dependency-source.v1.json`. Leur raccordement n’invente aucune capacité. Leurs originaux PNG restent dans le corpus local.

L’intégration des 24 effets P6 et leurs scénarios est maintenant raccordée ; la validation humaine reste en attente. Les arbitrages supplémentaires sur L’Étranger, les tirages indépendants de Choc renforcé et Anneau/Ombre sont conservés dans le même fichier d’arbitrages. L’échange Sombre affaire et son retour peuvent exceptionnellement dépasser la limite de main, les Anneaux restant propriétaires ; les pioches/générations ordinaires gardent leur plafond. Gabar garde son Anneau en évoluant, plusieurs Anneaux ne créent qu’une Ombre au départ.

Le guide durable est `code/alpha-p6-review.html` avec son manifeste `code/alpha-p6-review.v1.json`. La couverture par carte est explicitement ventilée dans `code/alpha-p6-coverage.v1.json` ; un succès automatique ne renseigne jamais `humanValidation` à vrai. Le point de reprise et les réserves sont dans `docs/ALPHA_P6_PROGRESS.md` et le rapport local.

L’import hors ligne est reproductible avec `node tools/import-ai-decks.mjs <instantané.json> code/collection-catalogue.json <sortie.json>`. Le CLI reconnaît l’instantané des 14 feuilles et conserve son nom/empreinte, la date de consultation et la révision lorsqu’elles sont fournies. Les déclarations de couverture moteur restent explicites ; une ligne éditoriale ou une miniature ne rend pas un deck utilisable. Les contraintes statiques de composition sont communes à la Collection et à l’import (`deck-composition-conditions.js`). Aucun accès Google n’a lieu dans le jeu.

## Nettoyage récupérable

Commande P6 spécifique : seuls les exports principaux antérieurs au 1er novembre 2026 et les fichiers directement nommés « Résultats visuels — Batch … » sont retirés. Elle prévaut sur la rétention générique de deux exports ; tous les exports de novembre et ultérieurs sont conservés.

Les 5 fichiers retirés sont sauvegardés, avec taille et SHA-256 vérifiés, sous `.local/ALPHA-P6-20261128-164519/data-backup/`. Le manifeste `NETTOYAGE-MANIFESTE.json` indique chaque chemin original et la procédure de récupération est décrite dans le rapport local. Aucun sous-dossier, autre export, ancien fichier corrigé non visé ou « Brief Versus résultats visuels » n’est supprimé.

`code/initial-collection.v1.json` et `tests/fixtures/alpha-p1-initial-collection.json` sont des instantanés historiques de la dotation validée. Leur mention de l’export du 13 septembre reste une provenance, pas une dépendance de lecture à un XLSX supprimé ; elle est conservée pour ne pas attribuer cette dotation au nouvel export. Le classeur historique correspondant est récupérable dans la sauvegarde P6. Aucune distribution automatique de nouvelles cartes aux profils existants.
