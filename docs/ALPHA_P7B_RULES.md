> Mise à jour P7C du 11 décembre 2026 : [charte humaine à deux bleus](ALPHA_P7C_RULES.md). Le paragraphe graphique ci-dessous décrit la décision P7B historique ; P7C la remplace par description #002FA7 et infobulle/pulsation #26C4EC. Les autres acquis P7B restent validés.

# ALPHA P7B — règles et limites des corrections

11 décembre 2026. Lot local, sans publication. Référence de départ : `6d8cc3bf96427c09399fa4735ca693510540d2e6` (P7A). Les références P7/P7A, le chronomètre et la spécification R000028 restent applicables.

## Présentation des Humains

Le cyan demandé est `#26c4ec`. La règle sombre `#002fa7!important` de la page de partie gagnait encore sur les mots-clés ; P7A ne remplaçait que `strong.kv`. Le correctif est limité aux éléments mis en valeur de la description d'un **Serviteur humain**, via son type et sa faction. Il couvre main, terrain et aperçu canonique, y compris les états de liens lorsqu'ils existent. Le corps du texte, les autres factions, les sorts, le lore et les couleurs des statistiques ne changent pas. La Collection n'utilise pas ce correctif.

## Zarim, et non le Seigneur-chevalier

L'Initiative de **Zarim H000041** appelle la pioche canonique une fois. Si une nouvelle occurrence physique arrive réellement en main, ses bonus sont attribués, puis la filière de présentation native montre le trajet vers sa place effective dans l'éventail et une pulsation cyan unique. Aucune mutation n'est rejouée pour l'animation. Les résolutions automatiques déjà prises en charge gardent leur propre présentation.

Le trajet adverse utilise uniquement le dos ; les traces de preuve privées ne sont pas une interface de jeu. Redimensionner recalcule la destination sans recommencer la pioche. Un rafraîchissement ne rejoue pas le trajet. Le mode de mouvement réduit place directement la carte ; aucune translation n'est imposée. L'arrêt natif de partie annule la file et restaure les masques de visibilité. Main pleine/deck vide : aucun trajet de succès. Le bonus permanent +2 ATK/+4 PDV et les règles de production/coût précédentes sont conservés. Le Seigneur-chevalier ne reçoit ni pioche ni Initiative.

## Retour de main et retrait d'Approvisionnement

Le retour humain existant est autorisé en phase de jeu, uniquement avec une main pleine, vers le paquet du propriétaire, **mélangé**, sans cimetière ni pioche immédiate. La commande partagée identifie maintenant la copie physique au lieu de choisir le premier exemplaire portant le même ID. Elle refuse propriétaire/phase/identité périmés et les blocages natifs. En Solo elle utilise le même verrou d'action acceptée que les autres commandes.

Une main pleine au début du tour fait refuser la pioche normale, puis le cycle ouvre sa phase de jeu ; il n'existait pas de choix modal bloquant à déplacer. Le message IA devient informatif. Le message impératif humain est conservé.

Le contrôleur Solo peut retourner une carte seulement si la main est pleine et qu'aucune pose utile/légale ni amélioration légale d'Approvisionnement n'est disponible. Les attaques utiles peuvent précéder le retour. Au plus un retour IA accepté par tour individuel ; le tour continue/finit normalement. La pioche reste celle du prochain début de tour.

### Score borné du retour

Sur les douze cartes au maximum de sa propre main :

`18 × doublons supplémentaires + 3 × min(12, déficit de coût total) − 12 × synergies connues − 80 si source indispensable − 20 si payable − 4 si Serviteur − 60 si récemment retournée`.

Le déficit utilise le coût effectif et les ressources actuelles. Les synergies portent sur les relations connues en main/terrain allié. Une source de production unique permettant une ressource absente nécessaire à une autre carte est protégée. Départage déterministe par identité physique ; aucun tirage supplémentaire ni lecture de l'ordre des paquets. L'historique récent est purgé après quatre séquences de tour. Ce score ne prédit pas tout le jeu futur.

### Plan de remplacement

Seulement lorsque les emplacements sont tous occupés et que la commande humaine de retrait est disponible (une fois par tour propre). La projection compare les ressources effectives après retrait/pose et les coûts effectifs de la main connue. Elle refuse toute perte d'une carte déjà payable ou d'un groupe de ressources essentiel. Gain : progression moyenne vers les seuils +4 par carte nouvellement payable, pondéré 1,25 pour un Serviteur. Acceptation strictement supérieure à 0,05, jamais par seule production brute.

Les productions fixes et croissantes connues, bonus de Zarim et Faveur d'Elen sont considérés. Une source croissante déjà posée est aussi comparée à son plafond connu. Le Bazar est évalué par choix de ressource ; les candidats tournants/volatils ne remplacent pas la dernière source d'un type essentiel. Les anciens empilements botaniques, R000027 et R000028, et les candidats à production déclinante sont volontairement exclus du remplacement automatique. Une amélioration non démontrable est laissée de côté.

Le contrôleur revalide le plan avant le retrait natif, attend son règlement, puis vérifie la pose réelle et passe par le chemin normal. Si un effet intermédiaire la rend impossible, il conserve l'état légal, trace le refus et ne crée aucun remboursement. Les commandes gardent cadence, pointeur, acteur, verrou et expiration existants. Aucun second contrôleur ni privilège de ressources. La politique reste Novice à chaque difficulté ; ceci ne certifie pas une intelligence experte.

## Chronomètre

La disparition anticipée venait des unités SVG : `vector-effect:non-scaling-stroke` séparait le rendu des tirets de l'échelle du chemin sur une petite gemme. Le tracé, la longueur et le décalage sont désormais exprimés dans les mêmes unités SVG, sans cet attribut.

L'horloge monotone, les durées, suspensions, actions acceptées et transitions ne changent pas. Le segment garde la fraction exacte du budget, consommée depuis le milieu supérieur en sens antihoraire. De 10 s positives à zéro, épaisseur/halo/lumière sont renforcés avec une pulsation douce, opacité constante. Pas d'anneau complet artificiel, de plancher trompeur, de son ou de stroboscope. Mouvement réduit : lumière fixe. Suspension : longueur figée et pulsation arrêtée. À zéro : disparition ; illimité : aucun contour temporel ni numérique. Une fin volontaire positive conserve le budget figé jusqu'à la transition native, sans expiration concurrente.

## Lecteur musical

Deux appels à l'ancien choix de piste, avant et après l'introduction, réaffectaient sa source. Un lecteur possède maintenant une initialisation idempotente par session. Les préférences sont chargées avant cette initialisation. Le second appel conserve source et position ; les fins normales de piste peuvent toujours avancer dans la playlist.

Un refus autoplay attend un geste autorisé, sans changer de morceau. Le bouton explicite ne déclenche pas aussi la reprise automatique sur son `pointerdown`. Les volumes, pause utilisateur et arrêt/reprise au volume nul restent distincts. La sortie invalide les rappels tardifs, supprime les abonnements et arrête l'Audio. Une nouvelle session peut commencer son propre morceau.

## Recette et réserves

Index : `/code/alpha-p7b-review.html`. Les montages IA sont explicitement annoncés et ne changent que l'état en mémoire d'une partie lancée normalement. Les ressources et répétitions des scénarios techniques servent uniquement de supports. Le témoin graphique peut avancer explicitement sa source monotone à 11 s ; des séquences complètes réelles 30/45 s et une observation Solo normale sont consignées séparément.

Les preuves et résultats exécutés sont dans `.local/ALPHA-P7B-20261211-145315`. Les tests ratés et erreurs d'instrumentation restent conservés ; la recette entière n'est pas déclarée PASS. Réserve Firefox « Image corrupt or truncated. », cause indéterminée, toujours ouverte. Pas de diagnostic général ajouté. Les signalements documentaires historiques restent intacts. La validation visuelle, sonore et ludique finale appartient à Daddy. Aucun push autorisé.
