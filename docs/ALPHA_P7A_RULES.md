# P7A — Affichage en partie et lancement Solo

La Collection reste le témoin validé et ses fichiers ne sont pas modifiés par P7A.

## Projection des cartes

`part-card-presentation.js` construit une copie destinée à l’affichage en partie depuis le catalogue Collection. Les descriptions publiques proviennent des champs de rendu validés ; les informations techniques de ciblage restent disponibles au moteur. Les cartes copiées dynamiquement conservent leur chemin existant.

Le lore des Approvisionnements utilise uniquement leur champ narratif. L’infobulle de production conserve son texte mécanique. Un lore source vide reste vide. La classification explicite évite de traiter une capacité sans mot-clé, comme celle de l’Enchanteur, comme du lore. Les chiffres humains reprennent le cyan `#26c4ec` et la graisse de la Collection.

Les valeurs physiques sont comparées à la référence imprimée pour déterminer le vert. Les PDV blessés ou diminués gardent la priorité rouge. Ce calcul de présentation ne modifie ni les statistiques ni les plafonds. Le bonus propre du Seigneur-chevalier reste plafonné selon P7 ; les bonus externes s’ajoutent normalement.

L’introduction attend le chargement de cette projection et l’enregistrement des scénarios. Cela évite de démarrer le scénario par défaut pendant le chargement des modules.

## Remède de Shan

Le moteur de soin, dissipation, paiement et soins différés reste natif. Le changement P7A explique les refus de coût, de cible et de phase avant l’ouverture du choix. L’annulation conserve les occurrences. Le clic d’inspection ne devient pas un geste de jeu ; glisser le sort ouvre le choix de cible, puis Confirmer résout l’action.

Les ressources classiques constituent des seuils réutilisables dans le moteur existant ; elles ne sont pas soustraites comme des Échos. Le coût natif est 5 dans le pool Aria/Lenya, remplacé par 1 si Shan est présente. Un résultat légal retire une seule occurrence du sort. Le soin intégral élimine aussi la Pestilence via le mécanisme de soin déjà existant, avant les autres dissipations de Shan. Trois prochains débuts de tour du propriétaire soignent ensuite de 2 PDV.

## Le Sombre et erreurs de lancement

Le deck TEST_Daddy retrouvé dans le profil isolé est valide, mais sélectionne Le Sombre, absent des définitions d’avatars du moteur de lancement P7. P7A raccorde réellement cet avatar, sans le remplacer par Rohen.

Arbitrage Daddy : « humains et orcs dans votre deck » désigne uniquement les serviteurs du paquet restant à piocher. Si les deux factions y restent présentes, les Humains gagnent +2 ATK et les Orcs +2 PDV ; le bonus cesse dès qu’une faction manque. Les blessures sont conservées lors du retrait. Le passif s’applique aux occurrences de main et de terrain et ne confère pas la réduction de coût de Rohen.

Les refus de session absente, périmée, de choix/règles modifiés, de deck invalide ou d’avatar indisponible sont distingués. Une exception inconnue reste explicitement inattendue, avec sa trace technique conservée hors du message joueur. Les revalidations avant introduction et avant ouverture des actions sont conservées.

## Recette et limites

L’index `code/alpha-p7a-review.html` distingue les scénarios techniques à réserves artificielles et la vraie préparation Solo. Les preuves datées sont conservées sous `.local/ALPHA-P7A-20261208-114529/`, avec les premiers essais échoués, leurs causes et les reprises.

La politique tactique reste Novice pour les quatre difficultés ; les compositions Rohen restent celles validées en P7. Aucun nouveau gain, déblocage, média ou modification de source XLSX. La réserve Firefox « Image corrupt or truncated. », de cause indéterminée, reste ouverte. La validation visuelle et ludique finale appartient à Daddy. P7A n’autorise aucun push.
