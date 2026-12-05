# Arbitrages et limites P6D — 5 décembre 2026

## Gabar

Daddy confirme le 5 décembre : conserver la résolution automatique de S000057 à S000060 à la pioche même si l’ancienne forme est introuvable. Une forme différente reste intacte ; le sort retire sa source correspondante lorsqu’elle existe et produit la forme suivante. Aucun nouveau prérequis n’est ajouté.

Les formes H000033 à H000036 sont des invocations gratuites créées par cette chaîne. Le moteur joueur les accepte par son paiement historique ; leur absence de coût structuré ne signifie pas un refus. L’IA utilise désormais le même contrôle de ressources de repli que playCardRuntime, après validation de l’action. Les sorts d’évolution automatiques ne deviennent pas des lancements manuels IA. Une forme déjà créée en main n’exige pas que l’ancienne forme soit encore présente.

## Estimation Novice

Avant P6D, une attaque légale valait 10 ou 18, une attaque d’avatar 15 et finir le tour −100. Ce classement poussait systématiquement à l’attaque ; aucune trace ne justifie de le présenter comme une erreur volontaire simulée de difficulté.

La fin de tour vaut désormais 0 et participe au classement. Une estimation immédiate et déterministe compare dégâts utiles, perte probable, riposte, valeur approximative du terrain et quelques capacités publiques implémentées : absence de riposte, réductions connues, Bouclier de glace, bonus ciblés contre les Morts-vivants, Rempart et Vengeance de la Prêtresse lorsqu’une installation éligible est visible. Une attaque d’avatar gagnante garde la priorité.

L’estimation utilise des données publiques et la main propre, sans appeler les résolveurs de combat : ceux-ci peuvent muter des états, notifier ou tirer du hasard. Aucun RNG ni événement de jeu n’est produit par cette estimation. Elle ne modélise pas exhaustivement tous les effets, tous les aléas ou les tours futurs. Elle est recalculée après chaque action réelle ; les contrôles natifs de légalité et de paiement restent souverains.

## Pointeur

Le visuel réutilise cursorValue de interface-cursor.js et la convention de taille des Paramètres. Dans la recette sans préférence spécifique, niveau par défaut 5, soit 32×43 pixels. Aucun fichier image/SVG source modifié, aucun curseur système déplacé, aucun événement de clic synthétique généré par le pointeur.

L’attente aléatoire 1000–2500 ms reste intégralement située après la présentation précédente. Le geste occupe sa dernière partie : 120 ms au premier support puis 240 ms vers la destination, soit 360 ms pour deux supports ; 120 ms pour un seul support. Il ne rajoute pas une pause complète après le délai. La commande attend à la fois le délai tiré et la fin du geste, puis revalide sa légalité. Les millisecondes de rendu peuvent faire légèrement dépasser la borne tirée, sans permettre une exécution avant elle. En mouvement réduit : indications fixes de 80 ms par support, sans long trajet. Délai et geste partagent une annulation ; l’échec de l’un nettoie l’autre. Aucun nouveau chronomètre de partie.

Les coordonnées sont relues à chaque image sur les éléments actuels. Après le geste, l’action est revalidée. Le calque est non interactif et ignoré par l’accessibilité. Arrêt, reset, changement de scénario, tour périmé, fin de partie et sortie de page le nettoient. Une commande déjà engagée reste gouvernée par sa résolution native ; arrêter la démonstration interdit la prochaine commande, sans annuler rétroactivement des effets déjà réalisés.
