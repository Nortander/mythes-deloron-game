# ALPHA P7C — deux bleus humains et Hallebardier

Arbitrage Daddy du 11 décembre 2026. Les cinq corrections P7B sont validées et préservées. Cette règle remplace uniquement l'uniformisation cyan des descriptions de P7B ; aucun revert global.

## Rôles graphiques

- Description d'un Serviteur humain, dans toutes ses projections : accents existants (mots-clés, nombres et bonus) **#002FA7 / rgb(0,47,167)**. Texte courant, graisse, soulignement et lore conservés.
- Infobulle humaine distincte de la carte : titres et données déjà mises en valeur **#26C4EC / rgb(38,196,236)**.
- Pulsation humaine : **#26C4EC**. Celle de Zarim reste unique et cyan ; ses statistiques améliorées restent vertes, ses blessures rouges.

Le bleu foncé est retrouvé dans le style historique de partie au commit 6d8cc3b et dans le rapport P7B. Aucun choix à l'œil. Les jetons description/infobulle sont séparés ; le conteneur carte et la fenêtre explicative n'héritent pas d'une couleur unique. Les cadres/fonds n'ont pas changé. Aucun remplacement global des cyan ni nouvel empilement de !important : l'override ciblé P7B est mis à jour et les règles de Collection utilisent le rôle description. Les classes hum-card du catalogue couvrent uniquement des Serviteurs ; les 53 cartes concernées incluent les formes serviteur d'avatars.

Collection, cartes agrandies, cartes liées affichant une description, main, terrain et aperçu de partie suivent la même séparation. Une miniature liée qui ne montre que l'illustration et le nom n'a pas de description à recolorer. Les cartes sans texte accentué ou sans infobulle ne reçoivent pas artificiellement du contenu. Sorts, autres factions, lore et valeurs des cartes restent intacts.

Les rapports et preuves .local P7B sont historiques et inchangés. L'index de revue actif renvoie ici ; les consignes cyan devenues fausses sont remplacées dans les pages actives. Les règles P7B conservent leur texte historique avec une référence à cette mise à jour.

## Hallebardier H000019

Le texte canonique dit : « Ce serviteur inflige également 1 point de dégât aux serviteurs adjacents à ceux qu'il attaque. » Son ID est confirmé dans le catalogue et les données de partie.

La reproduction ne reconstitue pas le plateau personnel exact de Daddy. Elle établit ceci : cible à 8 PDV, ATK Hallebardier 4 → cible 4 PDV et voisins 5→4 ; cible à 2 PDV → elle meurt mais les voisins restaient à 5. Le hook existait, mais recherchait ses voisins **après** applyDamage et le retrait de la cible. Une cible détachée n'avait plus de parentElement.

Le plan est maintenant local à l'attaque réellement engagée, après la redirection native éventuelle et avant les dégâts principaux. Il capture les voisins immédiats dans les enfants physiques de la rangée, emplacements vides compris, avec leur identité d'occurrence. Aucune liste compactée. Au hook post-dégâts, seule chaque occurrence encore présente du camp cible est admissible. La disparition ou le remplacement de la cible centrale ne perd pas le plan ; un voisin disparu/remplacé n'est pas touché à sa place.

Le plan est consommé une fois avant toute attente. Le hook vérifie source/phase/identités et les neutralisations natives, puis appelle tryApplyAbilityDamage avec la source physique exacte et une base de 1. Insensible, réductions, redirections et départ au cimetière utilisent le moteur existant ; aucun contournement ni compteur cosmétique. Popup/flash de dégâts et journal combat natifs rendent la résolution visible. Pas de riposte supplémentaire des voisins, propagation récursive, dépendance à l'ATK ni effet d'inspection.

L'ancien hook H000019 était limité à phase attack : cette règle est conservée. Le Hallebardier n'ajoute pas de dégâts adjacents en riposte ou contre un avatar. Aucun nouveau privilège d'attaque ; refus, état froid, annulation, épuisement, verrous Solo et cadence IA restent natifs. Le chemin partagé des autres cartes, notamment H000017, n'est pas réécrit.

## Recette et réserves

Index : `/code/alpha-p7c-review.html`. Scénarios de cartes courts ; cibles et ressources artificielles annoncées. Les montages Solo sont installés en mémoire seulement après JOUER validé et l'ouverture native de la phase humaine. L'attaque humaine passe par les clics normaux ; celle de l'IA par le contrôleur Solo existant, sans deuxième contrôleur. Dans le témoin IA, le Paladin central porte son Rempart natif et ses PDV sont imposés à 2 pour stabiliser la cible légale.

Le bilan exécuté, les captures et limites figurent dans le dossier .local P7C indiqué par `.local/P7C-ACTIVE.txt`. Le nombre 134 de P7B reste historique ; les tests P7C sont exécutés et comptés séparément. Réserve Firefox « Image corrupt or truncated. », de cause indéterminée, conservée sans enquête générale. Limite autoplay P7B conservée : reprise après refus vérifiée par tests contrôlés, pas par une nouvelle reproduction native après correction. Validation finale Daddy. Aucun push autorisé.
