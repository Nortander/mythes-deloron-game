# AV000012 — Zahaar le serpent : durée des états négatifs

Statut actuel P6 : **durées finies intégrées et testées dans la recette native isolée ; validation humaine en attente**. L'historique P4B ci-dessous reste conservé.

L'arbitrage explicite de Daddy du 28 novembre 2026 ajoute un tour aux durées finies de Gel, Coup de glace, Hypnose temporaire et Embrasement. Aucun compteur n'est inventé pour Pestilence ni pour l'Hypnose qui cesse aux prochains dégâts. Les immunités et les règles natives de réapplication demeurent applicables ; les effets sur des alliés ne bénéficient pas du bonus. La réduction de coût de Raith n'est pas attribuée à Zahaar.

Le raccordement se trouve dans `code/alpha-p6-zahaar.js`. `tests/alpha-p6-zahaar-native.mjs` vérifie notamment 2→3 tours de Gel, 3→4 d'Hypnose, le cumul avec Chute de neige, la brûlure, les états sans durée et l'absence de bonus sur une cible alliée. Preuve locale : `TEST-ZAHAAR-NATIVE.json` sous le dossier de recette P6. Cela ne déclare pas tous les decks ni le parcours Solo opérationnels.

Décision Daddy du 21 novembre 2026, commande ALPHA-P4B et « Sélection d'avatar et infos - Maquettes de Daddy.pdf », page 12. Texte officiel exact :

> Pendant toute la partie, les états négatifs que vous infligez aux serviteurs adverses durent 1 tour de plus que la normale.

La fiche éditoriale Collection remplace l'ancienne duplication de la réduction de coût des elfes noirs de Raith (AV000009). Raith conserve sa capacité. Cette mise à jour est éditoriale : **le bonus de durée n'est pas exécuté par le moteur dans P4B**. Aucun handler, statut ou compteur de partie n'est changé ; aucune partie de recette ne valide ce bonus comme implémenté.

Avant le futur codage, spécifier les états négatifs admissibles, les unités de durée et moments d'expiration, la provenance et le propriétaire, les règles de cumul/réapplication et les immunités. Ces réponses restent à arbitrer ; ce document n'en invente aucune.

L'écart éditorial avec l'ancien champ canonique de Zahaar est explicite dans `code/avatar-editorial.v1.json`. Le XLSX n'a pas été modifié : reprendre cette décision lors de la prochaine synchronisation canonique autorisée. Les règles de construction et les droits du profil restent inchangés.
