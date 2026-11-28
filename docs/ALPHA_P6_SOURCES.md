# Sources des cartes et compositions IA — P6

Le catalogue principal est la référence des règles et caractéristiques ; le classeur IA est la référence des compositions, avec priorité à la version en ligne en cas de divergence. Aucune connexion Google n’est requise dans le jeu. Les exports sont lus sans modification ; les illustrations restent dans le corpus local, sans publication massive.

Classeur IA durable : https://docs.google.com/spreadsheets/d/1UwjLwDrojfQsLJxcdd4YmbgIy6MMxEqXz_iPtP8roUU/edit . L’onglet du lien initial ne limite pas l’import : les 14 feuilles d’avatars ont été consultées le 28 novembre 2026. Une modification pendant la lecture a conduit à conserver le premier instantané puis à réactualiser les 14 feuilles. Dernière modification annoncée par Drive : 2026-11-28T15:59:04.906Z ; numéro de révision non exposé par le connecteur. Les noms de feuilles Excel tronqués ne servent pas d’identité : les préfixes d’ID de deck sont associés aux IDs AV000001–AV000014 explicitement.

## Exports locaux utilisés

- Jeu de cartes fantasy « Mythes d'Eloron » - export 2026-11-28.xlsx — SHA-256 `02837f63f2540de688e7524b93476250b8193004aab0a1e41e42fe415dff8ece`.
- Cartes non encore implémentées (au 28.11.26).xlsx — SHA-256 `e6c180df80513f59ce3edbde88f8c117a387a0a43232663ab734ecbb5f799d32`.
- Mythes d'Eloron - Decks IA (V0.1).xlsx — SHA-256 `41cdb9b6bbf8da9c17753dde5eafe72f8f9eda0815eb75d8633a522a7da83ec0`.

Le suffixe (V0.1) est une métadonnée de cet export, pas l’identité du référentiel dans le code. Les instantanés en ligne sont conservés dans les preuves locales P6. Le premier concordait avec l’export ; le plus récent corrige les quantités du Sombre (ligne 9 : 3→4, ligne 25 : 2→1) et d’Yria (ligne 16 : 1→2, ligne 18 : 2→1), sans changer leurs totaux de 60 cartes. Ces deux compositions actualisées priment sur l’export. Les 152 blocs futurs vides ne sont pas sélectionnables. Restent en attente les deux cartes générées d’Hokhan et les deux Mères des loups de Main d’argent. Aucun remplacement automatique ni aucune exception IA implicite.

## Import et suivi

`code/alpha-p6-card-source.v1.json` conserve les 24 lignes corrigées et leur provenance, indépendamment du niveau de prise en charge moteur. `code/ai-decks.v1.json` conserve les compositions et leurs motifs d’attente ; un enregistrement présent ne signifie pas qu’un deck est jouable. Les droits et les treize emplacements du joueur ne sont jamais utilisés comme stockage de ces compositions.

Le module `catalogue-source.js` lit les colonnes par en-têtes et refuse les IDs dupliqués avant indexation. `ai-deck-import.js` recalcule les quantités et signale les noms, types, totaux, quantités, doublons et dépendances invalides. Le script `tools/import-ai-decks.mjs snapshot.json catalogue.json output.json` réalise une actualisation explicite depuis un instantané local : aucun téléchargement implicite ni modification du code de chaque deck. Fournir les couvertures moteur et exceptions explicitement autorisées dans l’instantané ; par défaut les dépendances non vérifiées restent en attente.

Les descriptions normalisées et le rendu enrichi existant ne sont pas comparés comme de simples chaînes HTML. Les écarts de contenu, coûts, maxima et factions hors des 24 ajouts sont inventoriés dans les preuves P6 ; aucune ancienne carte verrouillée n’est modifiée sans arbitrage applicable. MV000025 = Esprit dérangé (généré, maximum 0), MV000026 = Adepte de Bélial (maximum 3) sont déjà distincts dans le dépôt. Larme zerbite remplace S000063→S000065, S000034→S000066 et S000017→S000067.

## Nettoyage récupérable

Commande P6 spécifique : seuls les exports principaux antérieurs au 1er novembre 2026 et les fichiers directement nommés « Résultats visuels — Batch … » sont retirés. Elle prévaut sur la rétention générique de deux exports ; tous les exports de novembre et ultérieurs sont conservés.

Les 5 fichiers retirés sont sauvegardés, avec taille et SHA-256 vérifiés, sous `.local/ALPHA-P6-20261128-164519/data-backup/`. Le manifeste `NETTOYAGE-MANIFESTE.json` indique chaque chemin original et la procédure de récupération est décrite dans le rapport local. Aucun sous-dossier, autre export, ancien fichier corrigé non visé ou « Brief Versus résultats visuels » n’est supprimé.

`code/initial-collection.v1.json` et `tests/fixtures/alpha-p1-initial-collection.json` sont des instantanés historiques de la dotation validée. Leur mention de l’export du 13 septembre reste une provenance, pas une dépendance de lecture à un XLSX supprimé ; elle est conservée pour ne pas attribuer cette dotation au nouvel export. Le classeur historique correspondant est récupérable dans la sauvegarde P6. Aucune distribution automatique de nouvelles cartes aux profils existants.
