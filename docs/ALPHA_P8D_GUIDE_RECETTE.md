# ALPHA-P8D — Guide de recette Daddy

Point d’entrée : http://127.0.0.1:4173/code/alpha-p8d-review.html

Utiliser la fenêtre Firefox de recette laissée ouverte. Ses données sont isolées des données du navigateur personnel. Une URL ouverte dans un autre profil de navigateur n’emporte pas ces données avec elle. Le serveur doit rester actif.

## Avatars et parties normales — 6, 18, 21, 25

1. Dans l’index, activer le profil de recette P8D si ce n’est déjà fait. L’activation copie le profil courant et donne les quatorze avatars à cette seule copie ; elle ne fabrique pas de victoires.
2. Ouvrir la Collection. Créer ou modifier un deck, choisir son avatar et enregistrer. Sélectionner ensuite ce deck dans la préparation Solo.
3. Le lien « Solo normal » ne fixe ni deck adverse ni graine : il utilise les choix et préférences ordinaires. Pour essayer une composition précise, utiliser le sélecteur nommé de l’index ; la préparation indique son ID et garde sa difficulté exacte.
4. Hokhan doit commencer avec 5 Échos affichés par RAME5, dans les deux camps. La réserve n’ajoute pas une carte au deck de 60. Un paiement en Échos réduit réellement cette réserve ; un simple rafraîchissement ne la crédite pas de nouveau.
5. Chaque deck exige au moins 2 occurrences d’Approvisionnement. Deux exemplaires autorisés du même ID conviennent. La garantie porte sur les dix premières cartes de l’ordre initial, main comprise ; elle ne promet pas deux Approvisionnements dans la main seule et n’est pas réappliquée plus tard.

Le bouton « Révoquer » retire les droits de recette, mais conserve les decks. Les avatars non acquis normalement redeviennent verrouillés ; leurs decks restent éditables et deviennent non lançables tant qu’ils ne sont pas conformes. Réactiver retrouve la même copie de profil. Pour retourner au profil d’origine : Paramètres → Changer de profil.

Deux decks nommés « RECETTE P8D — ancien deck 0/1 appro. » servent au contrôle de migration : ils sont intentionnellement invalides, conservés et éditables. Leur refus doit mentionner le minimum de deux Approvisionnements. Ils ne sont pas des propositions de composition.

## Scénarios courts — 1 à 4, 9, 23, 26

Les liens de l’index préparent un état artificiel en mémoire, signalé par une note bleue. Ils ne valident pas un deck de production. Recharger leur URL réinitialise le montage ; compter 1 à 3 minutes chacun.

- Gultark : terminer le tour et comparer une cible sensible avec une cible Insensible. L’immunité acquise, puis retirée, doit modifier l’éligibilité de la capacité ; l’attaque ordinaire conserve ses règles.
- Kyra : elle possède Sang-froid. Les états de froid sont bloqués ; cela ne lui donne pas l’immunité générale d’Insensible.
- Forestier : jouer la carte, observer le trajet du deck du propriétaire jusqu’à sa main et une seule pulsation Elfe des bois. Aucun popup de résolution d’Initiative. Côté IA, la face reste privée.
- Nécrâne : observer ses fins de tour. Les trois créatures liées apparaissent dans un ordre aléatoire, sans répéter une créature liée encore présente. Une seule place libre ne permet qu’une invocation. Leur lien avec Nécrâne reste effectif lorsqu’il quitte le terrain.
- Rampant caustique : jouer B000018, ouvrir son aperçu, puis attaquer après sa préparation. Attendu : illustration canonique, 2 ATK / 4 PDV, coût 3 Nourritures. Pestilence commence à 1 et une nouvelle blessure du Rampant renforce sa valeur courante de 1. Insensible bloque la capacité, pas les dégâts ordinaires du combat.
- PLAT000004 : les pointillés vides sont blancs et plus épais ; les informations de survol/ciblage restent visibles. Comparer avec le témoin PLAT000001, puis jouer une carte par glisser-déposer.

## Écoute — 2

Laisser la fenêtre visible, conserver la vitesse normale et les préférences sonores du profil. Une interaction ordinaire avec le jeu peut être nécessaire selon la politique autoplay de Firefox ; aucune préécoute n’est imposée.

Jouer successivement les témoins Boule de feu, Déferlante de flammes, Chaman tribal et Maître du feu. La Déferlante demande le choix d’une cible. Un effet simultané sur plusieurs cibles donne un seul SOUNDS000003. Un renouvellement effectif rejoue son son ; une immunité ne produit pas de son de réussite. Le Mage de guerre combine froid et feu dans un même effet : seul SOUNDS000002 doit alors être entendu. Les états provenant de deux cartes distinctes gardent leurs sons séparés.

Les fichiers `SON-NATIF-<ID>.webm`, `SON-COMPLEMENT-<cas>.webm` et leurs relevés sont dans le dossier de preuves. Ils documentent des résolutions natives et un signal audio mesuré ; l’appréciation de l’écoute appartient à Daddy. Les cas mute, arrière-plan et résultat vérifient également le routage.

## IA et compositions — 5, 7, 8, 21

Le catalogue local compte 129 compositions : 127 admises, dont 108 révisées, et deux anciens Mage du Cercle encore en attente. Les 21 compositions initiales sont préservées. Aucune écriture n’a été faite dans le Google Sheet partagé.

Le sélecteur de l’index donne accès aux compositions admises avec leur ID stable. Les témoins IA indiquent explicitement leur état artificiel ; ils montrent les décisions natives à vitesse normale. FIN DE TOUR laisse l’ordinateur agir. Comparer plateau plein avec développement disponible, sacrifice inutile, menace de victoire adverse, Rempart, Rune payable ou non, main saturée, Nécrâne et ses invocations, victoire immédiate et renforcement préalable.

La proposition détaillée et son CSV donnent avant/après, ID, nom, quantité, type, niveau, courbe, factions et économie. Neuf compositions majoritairement Trolls et neuf majoritairement Nains couvrent trois familles chacune aux trois niveaux. Les onze factions restent représentées. Les possibilités économiques contrôlées ne garantissent pas la pioche ni l’équilibrage.

Les preuves distinguent 108 lancements jusqu’à la première phase d’action, 14 parties représentatives avec deux tours d’IA, et 11 témoins artificiels de décision. Aucun de ces nombres n’est présenté comme un ensemble de parties intégrales gagnées.

## Campagnes et présentation — 10 à 17, 19, 20, 22, 24

Comparer l’écran normal et les simulations 0/56, 16/56, 56/56 et Hiver. Ces simulations ne distribuent aucune récompense et n’inventent pas les chapitres manquants.

Déployer/réduire le sélecteur, passer entre Convocation et Hiver, changer de chapitre puis faire défiler le texte avec le losange ou le clavier. Portrait et nom restent fixes ; le GIF de Rohen ne doit pas être réinitialisé par ces actions. Dans Hiver, vérifier le léger dépassement de chevelure de Lena, les douze gemmes et le blason agrandis, ainsi que les deux compteurs indépendants.

Survoler JOUER : le halo apparaît même si le scénario manque. Un clic ne doit alors lancer aucune partie. Le halo bleu de MENU PRINCIPAL doit être visible. Vérifier les chiffres 1/2/3 et les liserés des missions terminées à taille normale et agrandie ; un chapitre seulement déverrouillé ne reçoit pas ce liseré.

Dans le menu principal, comparer les quatre gemmes au repos et au survol. La nouvelle gemme violette, autorisée, est un asset distinct. Les autres originaux sont conservés. Dans les Paramètres, comparer Le Sombre, Raith, Isgrimm et Undergast : le sujet visible doit être centré, proportions et libellés conservés.

Contrôler le bas des sept pages aux dimensions et zooms indiqués dans les preuves : aucun bouton principal, main humaine ou version ne doit être caché. Sur les menus, les listes longues restent accessibles par leur défilement. Après zoom/redimensionnement, vérifier un clic puis un glisser-déposer sur le plateau.

Les conditions normales de déverrouillage vont d’Undergast au chapitre 12 au Joueur de flûte au chapitre 56. Elles dépendent d’une victoire effective persistée sur l’ID canonique du chapitre, jamais d’un survol, d’une défaite ou de l’ouverture d’une simulation. Les scénarios canoniques absents restent absents.

## Documents et réserves

- [Rapport](ALPHA_P8D_REPORT.md)
- [Matrice numérotée](ALPHA_P8D_MATRIX.md)
- [Proposition détaillée](ALPHA_P8D_PROPOSITION_DECKS.md) et [CSV](ALPHA_P8D_PROPOSITION_DECKS.csv)
- Couverture machine : `code/alpha-p8d-coverage.v1.json`
- Preuves : `.local/ALPHA-P8D-20261219-210241/`

Les erreurs et essais infructueux restent conservés. Les réserves Firefox antérieures « Image corrupt or truncated. », polices et autoplay ne sont pas déclarées globalement résolues. Un chargement réussi ultérieur ne suffit pas à en établir la cause. Aucun push, tag ou déploiement n’est autorisé par cette livraison ; la validation visuelle, sonore et ludique finale appartient à Daddy.