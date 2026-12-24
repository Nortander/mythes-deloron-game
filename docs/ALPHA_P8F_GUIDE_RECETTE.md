# ALPHA-P8F — Guide de recette Daddy

Ouvrir [l’index local](http://127.0.0.1:4173/code/alpha-p8f-review.html). Les anciens index restent disponibles. Les huit points attendent encore la validation visuelle, sonore et ludique de Daddy.

## Deux états distincts

P8E a été publié d’abord : **16 commits**, branche main, dépôt Nortander/mythes-deloron-game, SHA **58a86844ad9f445ed5b373cbcfa6265bc07afb84**. Les corrections P8F suivantes sont locales, non poussées. Le rapport de publication est séparé dans .local/ALPHA-P8E-PUBLICATION-20261224-140912/RAPPORT-PUBLICATION.md.

## Témoins courts, réinitialisables

Chaque lien de scénario de l’index prépare un état artificiel en mémoire, annoncé sur le plateau : deck partiel et ressources imposées. Recharger recommence le témoin. Les cartes à examiner sont limitées à trois types au plus ; l’approvisionnement de recette n’est pas un gain de progression. Aucun profil de remplacement n’est créé.

| Point | Geste à effectuer | À regarder / écouter |
| --- | --- | --- |
| 1 — Ashawe | Ouvrir la source entière dans l’index, puis l’aperçu en main ; poser la carte. Ouvrir aussi Ashawe dans Collection. | Chevelure et pointe métallique du bâton visibles ensemble. Proportions conservées ; les bandes latérales vertes conservent la source entière. Texte et carte gardent leur taille. |
| 2 — Invocations | Jouer la Pixie, puis essayer Igor. | Trois copies successives espacées d’environ 500 ms. Son, arrivée et pulsation de chaque copie partent ensemble ; pas d’attente de fin du fichier sonore. |
| 3 — Mage de glace | Jouer EDG000005 puis FIN DE TOUR. | Courte pulsation/mouvement de l’invocateur, puis son et arrivée de l’Élémentaire avec sa propre couleur. Plus de popup répétitif. Ne pas confondre avec EDB000002, Mage du froid. |
| 4 — Druide | Attaquer le Fantassin dans le premier témoin ; répéter les variantes cible détruite, riposte, Vengeance et cas exclus. | L’unique allié blessé passe de 1 à 2 PDV. Le Druide seul et les alliés Morts-vivants ne bénéficient pas du soin ; zéro dégât n’en déclenche pas. Un allié au maximum reste au maximum. |
| 5 — Emboîtement | Examiner les quatre gemmes au repos et leurs angles. | Cristal entier dans l’ouverture, sans facette rognée, étirement ni bord jaune ajouté. Six supports alignés. |
| 6 — Libellés | Examiner PARAMÈTRES et le Solo sur deux lignes à 100 %, petite fenêtre et 125 %. | Accents, marges centrales et lisibilité. Aucun texte incrusté doublonné. |
| 7 — Halos | Survoler les quatre boutons ; sortir ; utiliser Tab ; aller sur une page puis revenir. | Halo proche et visible, sans rectangle, reflet au sol ni halo bloqué. |
| 8 — Décor | Regarder toute la page, y compris les côtés et le bas. | Grande arche retirée, mur de pierre continu, séparation horizontale droite du sol sous toute la rangée. Logo et identité de pierre conservés visuellement. |

Le mixage des seules invocations autorise deux lectures simultanées au maximum, gain relatif ×0,7, queue sonore limitée à 900 ms avec fondu final de 80 ms. Les autres sons gardent leur durée ; les résurrections restent silencieuses. Ce choix demande une écoute de Daddy, pas seulement des tests.

## Extraits locaux à vitesse normale

Dans l’index, ouvrir les vidéos à la demande : Pixie, Mage de glace, Igor et Druide. Elles n’ont pas de lecture automatique. Les fichiers restent dans le dossier local de preuves, hors Git. Les horodatages et conditions de capture sont détaillés dans le rapport et INVOCATIONS-AFTER.json / DRUID-VIDEO.json.

## Solo normal

Depuis [la préparation sans paramètre de recette](http://127.0.0.1:4173/code/preparation-solo.html), sélectionner un deck humain valide, notamment **Test YRIA DADDY**, puis JOUER. Aucun montage de terrain, dotation ou remplacement de profil n’intervient. Un démarrage de 60 cartes avec l’IA normale et sans Faveur en main initiale est consigné ; il ne constitue pas une partie complète de validation.

## Réserves et remise

Les trois vues de taille 1920×1080, 1920×947 et 1366×768 sont émulées explicitement. Le véritable Firefox a également été contrôlé à 125 % : surface 1536×758, DPR 1,25, depuis une surface native 1920×947, DPR 1. Le zoom est restauré à 100 % et l’extension temporaire retirée.

La réserve Firefox « Image corrupt or truncated. », de cause indéterminée, et les limites images/polices/autoplay restent ouvertes. Un premier contrôle Paramètres a vu une image incomplète ; le contrôle ciblé suivant a décodé les deux images, sans prouver la cause ou la disparition du problème. Les contenus de campagne incomplets et fonctions indisponibles restent signalés.

Les quatre onglets de remise sont Index P8F, Menu, Collection et préparation Solo. Pas de partie, IA, horloge ou file sonore active. La pause de musique des menus est temporaire et ne modifie aucun réglage enregistré ; une interaction du parcours normal peut reprendre la lecture.
