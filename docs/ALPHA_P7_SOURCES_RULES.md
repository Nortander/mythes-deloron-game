# P7 — sources, arbitrages et périmètre

Commande ALPHA-P7 du 6 décembre 2026 ; baseline publiée 249ffc6763605c7933bb133ea478e9b36973e0c8. Implémentation en cours, aucune validation générale ni publication P7.

## Sources

- Jeu de cartes fantasy « Mythes d'Eloron » - export 06.12.2026.xlsx — SHA-256 4ccc1e859ae0cec31869a608975b2d4f8f4e94647cb3d68bf9d96ab04b529d25
- Mythes d'Eloron - Decks IA (V0.2.5).xlsx — SHA-256 fe7fd3fe67e5a4f41249f2cc877911218e6e0d66154ce27f0d546a9685226da9
- ME-ARCH-CHRONOMETRE-DE-TOUR.md — SHA-256 8ef3a4b6d35d6dc654402b973d4827de2f5943d166d864f426a017b6994c6c59

Le document de chronomètre est copié sans modifier ses octets ni ses règles multijoueur. La commande P7 fixe désormais l’asset rubis IC00000TOURADVERSE ; la mention historique d’ID à confirmer reste dans le document original. Seul le Solo est implémenté ici, sans crédit multijoueur de cinq secondes.

Decks : ROHEN TAHIR, lecture en ligne en lecture seule sur A1:CB76 ; date de modification annoncée 2026-12-06T20:30:06.878Z. Parité exacte de ces cellules avec V0.2.5 vérifiée, six blocs remplis de 60 cartes. Le numéro de version est une provenance, pas l’identité du référentiel ; l’outil d’import reçoit un instantané explicitement choisi. Les autres avatars conservent leurs données antérieures sans certification P7.

## Arbitrages reçus dans la commande

- Zarim : +2 ATK / +4 PDV permanents au seul serviteur effectivement pioché.
- Réserve : 5 Lenya + 5 Aria + 5 Sélène simultanément ; restriction IA Solo Mage du Cercle / Campagne autorisée, ni copie ni vol, aucune possession ou dotation humaine.
- Faveurs désactivées : DECK_ROHEN_MGC1 remplace exactement PRST000006 x1 par S000050 x1 avant mélange et distribution ; total 60 conservé. CB3 est un texte de règle, pas un booléen à égalité stricte.
- Les anomalies V0.2 ne sont pas des exceptions : importer toutes les lignes corrigées V0.2.5 ; pas de H000033 initial Maître, R000011 x2, S000017 standard et H000027 x1 Mage du Cercle.
- Seules Campagne et IA Solo Mage du Cercle peuvent recevoir des triches explicitement définies par contexte et deck ; ne pas en inventer. Les variantes futures restent décrites séparément, même si leurs bonus coïncident. Aucun bonus de statistiques/passif Rohen n’est fourni.

## Compléments explicites de Daddy

- Sartarius : avec une place libre en main, tirage aléatoire du Chevalier ou du Franc-tireur destiné à la main, autre création invoquée sur le terrain. Si main pleine et une place sur le terrain, choix aléatoire de la création invoquée ; aucune place : aucune invocation. Créations non plaçables refusées, jamais envoyées au cimetière.
- Zarim : une seule ressource déjà produite est choisie au hasard et reçoit +1, pas +1 à chaque type. Bazar : le type choisi normalement produit 4 au lieu de 3 à chaque tour, en conservant l’exclusion du type précédent. Récolte hiémale : +1 porte départ et plafond à 4, cycle habituel et plancher druidique 1 conservés ; document P6 original inchangé.
- Faveur d’Éréon : parmi les vingt premières cartes **restant à piocher après la main initiale**, exclue de cette main.
- Seigneur-chevalier : le plafond 10/10 concerne ses propres statistiques dues à sa capacité ; bonus extérieurs, dont Sartarius, normaux. Gains permanents conservés, sans soin implicite au rendu.

## Intégration et tests

Matrice avant code et sources brutes bornées conservées dans les preuves locales. Réutiliser validation/paiement/occurrences/transferts, rendu canonique (CARD_RENDERING_CONTRACT.md sections 2–19), phases natives, contrôleur et cadence P6E. Ne pas construire un second moteur. Le niveau de la politique tactique reste celui réellement implémenté ; le choix de composition ne crée pas une IA experte.

Les 56 tests P6–P6E, contrôle projet et smoke HTTP ont été exécutés à la baseline : réussis. Cela ne valide pas les ajouts P7. Le ménage est prévu seulement après utilisation et contrôle des deux nouvelles sources, avec sauvegarde des quatre seuls XLSX visés. Réserve Firefox ouverte, anciens rapports et document Récolte inchangés. Aucun push/fetch/tag/déploiement.

## Présentation du chronomètre — arbitrage de Daddy

Liseré octogonal fin, à environ 4 px du contour de la gemme, halo discret et pulsation douce dans les dix dernières secondes. Choix explicite reçu pendant P7 ; la préférence de mouvement réduit supprime cette pulsation. Aucun avertissement sonore ni icône de pause. Le nombre et la longueur restent liés au budget moteur.
