# Arbitrages et présentation P6C — 4 décembre 2026

La commande P6C de Daddy prime sur une ancienne formulation d'export. Les sources en ligne et les classeurs restent inchangés.

## Prêtresse des vents — EDB000016

Sa Vengeance sélectionne aléatoirement un approvisionnement adverse éligible via le RNG de jeu. Aucun choix humain ou IA. Le résolveur réutilise supplyDiscardEntries : Crypte familiale R000021 n'est pas une installation candidate.

Zéro candidat : fin sans transfert ni message de réussite ; un candidat : aucun tirage nécessaire ; plusieurs : un tirage, un seul retrait. La trace winds-vengeance-choice conserve les identités proposées, la valeur tirée et l'identité choisie. Chronologie préservée : source verte, vraie cible verte, cimetière adverse, message existant.

## Temps de présentation

Le soin natif existant reste healGlow, 2200ms, ease-in-out ; le même helper et le même nettoyage servent au portrait circulaire. Le mouvement réduit garde la même fenêtre et un halo fixe.

La barrière par partie/tour/joueur connaît séparément l'annonce de tour, l'annonce de pioche effective et les effets automatiques. Une absence de pioche reçoit une raison explicite, notamment initial-deal-no-normal-draw ; aucun timeout arbitraire ne complète cette barrière.

Cadence normale : tirage indépendant 1000–2500ms, commencé après fin visible et annonces complètes. RNG propre, sans consommation du RNG de jeu ou du départage de politique. La garde technique demeure 24 actions ; sa borne murale passe de 180 à 900 secondes pour inclure ces attentes et les messages longs, sans créer de chronomètre de partie. L'annulation garde sa priorité.

## Notifications

Un message de résolution partage sa limitation entre copies physiques du même ID, pour une partie, un tour et un joueur. Les effets et journaux se répètent. Les versions standard et renforcée restent distinctes. Les annonces, erreurs, capacités et le vrai sauvetage ultérieur restent indépendants.

## Guide corrigé

A utilise R000009 Sombre fonderie et R000010 Autel d'Aria, plus R000030 Champignonnière. Les cibles moteur ne sont pas élargies à Mine/Fontaine.

B3 : R000031 conserve 1 Nourriture. Avec dix serviteurs au cimetière, le Lenya vaut 3 ; seul ce Lenya varie avec les paliers, jusqu'à 5. Mécanique validée conservée.

## Tour sauté et attente périmée

La démonstration lancée pendant l’annonce d’un tour sauté attendait une barrière qui ne serait jamais complétée. Le passage au tour actif suivant annule désormais les barrières inachevées périmées. L’IA s’arrête avec stale-turn et zéro action sur ce tour ; une annulation inattendue sur un jeton encore courant reste une erreur observable. Aucun délai fixe ne remplace la barrière.
