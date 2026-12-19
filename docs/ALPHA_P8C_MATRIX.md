# P8C — matrice des quatorze avatars

Livraison locale du 19 décembre 2026. Source IA en ligne lue par les accès configurés, document `1UwjLwDrojfQsLJxcdd4YmbgIy6MMxEqXz_iPtP8roUU` : relevé complet à 12:06:31 UTC, puis relecture des deux onglets corrigés à 12:32:15 UTC. Snapshot normalisé : `code/alpha-p8c-ai-source.v1.json`. Export principal fourni du 18 décembre : SHA-256 `03f585b5de40a986b429eb8214a22513f0f113295ea14370d6304f4942b2d2c4` ; source principale en ligne inchangée lors de la reprise.

La référence contient désormais 129 compositions : 19 admises (six Rohen historiques et treize autres Novice), deux anciens Mage du Cercle toujours en attente, et 108 nouvelles compositions conservées en référence mais non admises faute de recette native dédiée. Leur import seul ne les déclare pas jouables. Le filtre de lancement exige statut utilisable ET inscription dans la couverture. Les difficultés indisponibles sont expliquées ; aucun repli vers Novice. Le tirage aléatoire Novice couvre les quatorze identités exactes.

| Avatar | Deck(s) Novice admis | Composition | Parcours préparation → JOUER | Capacité | Limite de ressources |
|---|---|---|---|---|---|
| 1 · Rohen Tahir | `DECK_ROHEN_NOV1, DECK_ROHEN_NOV2, DECK_ROHEN_NOV3` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Réduction humains | Témoin de paiement structurel ; aucune garantie de pioche. |
| 2 · Le Sombre | `DECK_LESOMBRE_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Paquet restant : humains/orcs | Autel : Lenya conditionnelle au cimetière ; aucun ordre de pioche garanti. |
| 3 · Undergast | `DECK_UNDERGAST_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Réduction sorts | Certaines dépenses dépendent du Chapardeur et du type volé. |
| 4 · Shâr des Îles | `DECK_SHAR-DES-ILES_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Sorts +2 dégâts | Témoin de paiement structurel ; aucune garantie de pioche. |
| 5 · Yria de la Lumière | `DECK_YRIA_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Mécanique native conservée | Témoin de paiement structurel ; aucune garantie de pioche. |
| 6 · Gor le Changeforme | `DECK_GOR_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Mécanique native conservée | Témoin de paiement structurel ; aucune garantie de pioche. |
| 7 · Uram le Rouge | `DECK_URAM_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Mécanique native conservée | Dépendance au vol voulue et confirmée par Daddy (75 %, type non garanti). |
| 8 · Hokhan Ashir | `DECK_HOKHAN_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Échos initiaux natifs | Témoin de paiement structurel ; aucune garantie de pioche. |
| 9 · Raith le Noir | `DECK_RAITH_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Mécanique native conservée | Certaines dépenses dépendent du Chapardeur et du type volé. |
| 10 · Ianna la Chanteuse | `DECK_IANNA_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Retour par défausse, une fois pendant son tour | Certaines dépenses dépendent du Chapardeur et du type volé. |
| 11 · Main d’argent | `DECK_MAIN-DARGENT_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Annulation par défausse ; attaque consommée | Témoin de paiement structurel ; aucune garantie de pioche. |
| 12 · Zahaar le Serpent | `DECK_ZAHAAR-SERPENT_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | États négatifs à durée finie | Source corrigée : deux Élémentalistes ; paiement structurel vérifié. |
| 13 · Isgrimm le Forgeron | `DECK_ISGRIMM_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Réduction nains | Source corrigée : Bazar ; paiement structurel vérifié, rotation conservée. |
| 14 · Le Joueur de flûte | `DECK_JOUEUR-DE-FLUTE_NOV1` | 60 cartes ; validation métier OK | Démarrage + actions IA natifs à 1× | Surcoût des serviteurs adverses | Témoin de paiement structurel ; aucune garantie de pioche. |

Chaque parcours utilise une vraie composition, le contrôleur, les commandes et la cadence natifs, sans substitution Rohen. Les deux corrections tardives sont relancées après import. Ces essais ne terminent pas quatorze parties et ne constituent pas une validation ludique humaine.

## Paiement et provenance

`NOVICE-RESSOURCES-COMPLEMENT.json` recherche des témoins avec les paiements natifs, au plus six emplacements, les sous-ensembles des approvisionnements fournis, deux ordres et quatorze tours ; rotation du Bazar conservée. Les effets conditionnels ne sont pas inventés. Le complément `NOVICE-RESSOURCES-CORRIGEES.json` couvre toutes les entrées des deux decks corrigés. Un témoin de paiement ne garantit ni l’ordre de pioche, ni les conditions de plateau, ni une partie complète.

Pour Uram : ressources propres plafonnées à 4 Lenya et 3 Fer, sans Aria ni Pierre ; des cartes restent conditionnées au vol d’approvisionnement du Chapardeur. Daddy a explicitement conservé cette dépendance, avec sa chance de 75 % et son type non garanti. Les autres dépendances conditionnelles sont signalées dans la table.

Les six compositions historiques Rohen, leurs stratégies et leurs bonus restent inchangés. Le test de parité P7 compare toujours leurs quantités à la source P7 indépendante ; les quatre nouvelles références Rohen restent explicitement en attente. L’ancien test « six références au total » est adapté à cet ajout source, sans retirer le contrôle des six compositions admises.

## Rendus

Les 14 silhouettes et les 14 images de profil ont des mesures et cadrages centralisés, par rôle, dans `avatar-framing.v1.js` et `avatar-framing.js`. Les variantes -2 de Raith, Isgrimm et du Joueur de flûte sont conservées. Les pixels originaux, portraits AVP et portraits de cristal Campagnes ne sont pas modifiés. Clics des voisins : les images débordantes ne capturent pas les événements.

[Comparatif silhouettes](../.local/ALPHA-P8C-20261218-235153/AVATARS-silhouette-AVANT-APRES.png) · [Comparatif profils](../.local/ALPHA-P8C-20261218-235153/AVATARS-profile-AVANT-APRES.png) · [Mesures natives Collection/profils](../.local/ALPHA-P8C-20261218-235153/AVATARS-NATIVE-RENDU.json).
