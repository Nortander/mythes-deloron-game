# P7 — sources, arbitrages et périmètre

Commande ALPHA-P7 du 6 décembre 2026 ; baseline publiée 249ffc6763605c7933bb133ea478e9b36973e0c8. Raccordement Solo livré pour revue locale ; aucune validation générale du jeu ni publication P7.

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

Les 56 tests P6–P6E, contrôle projet et smoke HTTP ont été exécutés à la baseline : réussis. Cela ne valide pas les ajouts P7. Le ménage des quatre seuls XLSX visés a été réalisé après utilisation et contrôle des deux nouvelles sources ; sauvegardes, empreintes et restauration conservées dans les preuves locales. Réserve Firefox ouverte, anciens rapports et document Récolte inchangés. Aucun push/fetch/tag/déploiement.

## Présentation du chronomètre — arbitrage de Daddy

Liseré octogonal fin, à environ 4 px du contour de la gemme, halo discret et pulsation douce dans les dix dernières secondes. Choix explicite reçu pendant P7 ; la préférence de mouvement réduit supprime cette pulsation. Aucun avertissement sonore ni icône de pause. Le nombre et la longueur restent liés au budget moteur.

## Limite de partie — précision du 7 décembre

Daddy précise « tours individuels, pas un total » : limite de 30 ou 60 tours par joueur, non 30/60 tours cumulés des deux camps. Après la fin du dernier tour de chacun, comparaison des PV réels des Avatars ; égalité : nul, selon le texte existant des Paramètres. Aucun changement de récompense. Les tours supplémentaires sont comptés pour leur propriétaire, les tours sautés sont enregistrés une seule fois.

## Dépendances natives révélées par P7

Quatre cartes anciennes manquaient dans CARDS_DATA malgré une ancienne liste déclarative « mécanique » : Guerrier homme-chat B000012, Lycantrophe B000013, Loup-garou B000014 et Embusqué saurien DIV000013. Leur source corrigée, coûts et métadonnées Collection sont conservés dans alpha-p7-dependency-source.v1.json et comparés par les tests. La présence dans une liste déclarative ne vaut pas une recette native.

Les effets nécessaires du Géant DIV000012 et de l’Élémentaire DIV000005 sont raccordés aux dégâts, invocations et états natifs. Le Géant capture ses voisins avant la destruction de sa cible centrale. L’Élémentaire copie les blessures et états après les dégâts effectifs, avec nouvelle identité et propriétés permanentes distinctes. Interaction avec Anneau des ombres arbitrée après reprise : seul l’original conserve l’effet. Recette native distincte : départ copie sans Ombre, départ original avec une Ombre. Les six pools ont ensuite été exercés à cadence normale, avec les deux états Faveurs pour Mage du Cercle. Cela ne certifie pas tous les tirages possibles.

## Premiers constats natifs Solo du 7 décembre

Une session fraîche révalidée utilise les mains 5/6 et zéro ressource/Approvisionnement/serviteur préposé. Camp humain player1 fixe ; IA player2 automatique, politique Novice réutilisée sur les compositions de difficulté exactes. Le retrait des cartes face verso utilise désormais leur seule identité opaque, sans exposer l’ID de carte.

Chronomètre natif : six durées proposées initialisées (Illimité, 30, 45, 60, 90, 120 secondes), expiration réelle 30s et départ IA, choix de Commerce avec les légendes payé sur deux Approvisionnements réels, réduction/réouverture sans recharge, chevauchement de suspensions et triple fin de tour. Les captures Playwright excluent le curseur Windows ; un film GDI distinct conserve le vrai pointeur et le drag Windows jusqu’à la pose de Cascades avec production native.

Témoin Maître natif : Collecteur des impôts débordé R000020, Cascades R000011 ×2, Scierie R000016 et Bazar R000025 produisant Aria ; AVS000001 joué au cinquième emplacement. Au tour suivant, Bazar change pour Lenya, pose d’Autel R000010 au sixième emplacement, puis paiement et activation de Portail S000016 avec AVS présent. Aucune ressource de fixture ni bonus Zarim supposé dans ce témoin. Il prouve une possibilité structurelle, pas sa fiabilité de pioche.

## Élémentaire × Anneau — réponse de Daddy après reprise

La copie parfaite de DIV000005 ne copie pas l’Anneau des ombres. Seul l’original reste porteur de cet effet et peut produire son Ombre lors du départ. Les bonus et malus indépendants restent copiés. Ne pas enregistrer la copie dans les porteurs physiques de l’Anneau ; retirer uniquement ses capacités octroyées par cet effet.

## État de livraison locale — 7 décembre 2026

Les six pools Rohen sont disponibles depuis JOUER : trois Novice, un Adepte, un Maître et un Mage du Cercle. Les autres avatars restent visibles et exclus du lancement/aléatoire tant qu’ils ne sont pas explicitement pris en charge. La politique de décision réutilise Novice : les compositions de difficulté ne constituent pas une intelligence tactique experte. Aucun bonus Rohen caché ajouté.

102 tests automatisés réussis, dont les 56 historiques, syntaxe/projet/médias/HTTP réussis. Les preuves natives ciblées comprennent les sept lancements de pool/état Faveurs, JOUER réel, refus concurrent pendant introduction, partie terminée au plafond 30 tours par joueur, témoins des deux victoires et victoire pendant attaque acceptée, chronomètre et confidentialité. La préférence réelle Firefox de mouvement réduit a été vérifiée séparément, puis remise à normale.

L’audit de paiement borné reste distinct des preuves de chaîne : les évolutions Gabar gratuites par occurrence suivent le chemin automatique P6, pas un coût générique artificiel nul. Les chaînes Portail, Ombre de l’Anneau, génération Sartarius et Renforts ont leurs témoins natifs séparés. Aucune garantie de pioche ou de qualité tactique n’en découle.

La réserve Firefox « Image corrupt or truncated. » a réapparu ; cause indéterminée, sans défaut durable observé dans les essais réalisés. Les erreurs, refus attendus et diagnostics sont conservés. Aucun diagnostic général relancé, aucune recette globale déclarée entièrement PASS. Les règles multijoueur, récompenses et certification des autres avatars restent hors de ce lot. La validation finale de Daddy est en attente ; aucun push.
