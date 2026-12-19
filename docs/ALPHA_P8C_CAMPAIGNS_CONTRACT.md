# Campagnes — modèle et raccordement P8C

Le canon est conservé sans réécriture dans `ME-ARCH-PAGE-CAMPAGNES-ARBITRAGES.md`. Les définitions exécutables figurent dans `code/campaign-definitions.js`. Une même page consomme leurs chapitres, axes, narrateur, blason et disposition ; le composant ne fixe pas le total à 56.

## Contenus manquants

Les 56 chapitres de la Convocation possèdent des identités et prérequis, mais `launchConfig: null`, un récit `status: missing` et des références de récompense nulles. Rohen est accessible à zéro complétion ; l’absence de scénario n’est pas un verrou de progression. Le contrôle JOUER explique cette absence et conserve la musique des menus. Aucun des 56 combats n’est déclaré finalisé.

Hiver et Phénix sont annoncés, désactivés dans les définitions normales. La fixture Hiver contient douze témoins abstraits, Lena et le dragon ; elle ne définit pas un roster canonique. Aucun cinquante-septième chapitre central.

## Stockage

Champ facultatif `profile.campaignProgress = { version: 1, campaigns: { [campaignId]: record } }`. Les profils anciens ne nécessitent aucune écriture de migration. La validation refuse un format invalide sans le réparer ni remplacer les profils.

Un record sépare `completed` (IDs distincts), `sessions`, `receipts` et `view` (`selected`, `expanded`). La vue mémorisée ne constitue pas un résultat. Le service utilise la même transaction IndexedDB et la même révision que les profils. Une sauvegarde de vue fusionne seulement cette vue avec le record courant ; elle ne réécrit pas une ancienne progression.

Premier gain : un chapitre distinct est ajouté, puis le suivant est sélectionné s’il existe. Dernier premier gain : dernier chapitre conservé. Replay, défaite ou nul : compteur inchangé et chapitre joué conservé. Un résultat n’existe que pour une session démarrée dont profil/campagne/chapitre/session concordent. Refresh et doublon renvoient le reçu existant sans réattribution. Un abandon ou une simple URL ne produit pas une victoire.

Les récompenses ne sont que des références dans le reçu. Les tests emploient des références de recette en mémoire ; aucune possession économique réelle, aucun montant ou carte provisoire et aucun son de récompense ne sont ajoutés.

## Frontière moteur

`prepareCampaignLaunch` revalide disponibilité, sélection accessible, identifiants et configuration. Le contrat actuellement raccordé est `fixed-decks-v1`, avec une révision, deux compositions de 60 cartes validées et des règles explicites de difficulté/faveurs/temps par tour/limite. Les conditions scénaristiques supplémentaires non prises en charge sont refusées. Fournir ces conditions exigera leur raccordement explicite ; elles ne sont pas ignorées.

`campaign-match.js` vérifie le profil actif, l’enveloppe préparée, son nonce, son inscription et l’égalité avec la configuration du chapitre, puis configure le moteur, ses commandes, l’IA et l’horloge natifs. Il n’enregistre pas un historique de partie hors campagne et n’emprunte pas les paramètres Solo personnels. Le résultat est celui de l’écran terminal natif ; le retour attend sa transaction. Une erreur de persistance est affichée.

La fixture `campagnes.html?fixture=native` est explicitement artificielle. Elle réutilise une vraie composition Rohen source pour deux decks fixes de test, sans transformer les 56 chapitres en Solo génériques. Enveloppe, progression et reçus restent en mémoire/session de recette ; aucune progression de profil n’est écrite. Le témoin de victoire impose une position gagnante en mémoire puis effectue une attaque native, sans appel de complétion par clic ou URL.

La liste musicale de partie n’inclut MUS000018 qu’après validation du contexte explicite `campaign / guerre-de-la-convocation`. La page Campagnes utilise le lecteur MUS000023 du même hôte que les autres menus. Le livre central est décoratif.

## Choix techniques révisables

Première ouverture déployée ; ensuite vue mémorisée par profil/campagne. Sélection invalide : prochain accessible non terminé, ou dernier à complétion complète. Remplacement réel du récit : scroll au début. Survol et réduction : scroll conservé dans sa nouvelle hauteur. Le même élément GIF et son `src` sont préservés pendant les changements de chapitre et de hauteur ; aucune ligne de dialogue ou voix n’est créée.
