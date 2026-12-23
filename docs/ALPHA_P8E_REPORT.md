# ALPHA-P8E — Rapport de livraison locale

Les dix-sept points P8E et les cinq retours supplémentaires sont intégrés dans le dépôt `G:\Mythes-d-Eloron-Workspace`. Les corrections sont locales ; aucun push, tag, déploiement, changement d’identifiants ou modification du spreadsheet partagé.

[Ouvrir l’index de recette](http://127.0.0.1:4173/code/alpha-p8e-review.html) · [Guide Daddy](ALPHA_P8E_GUIDE_RECETTE.md) · [Matrice détaillée 1–22](ALPHA_P8E_MATRIX.md) · [Provenance des médias](ALPHA_P8E_ASSET_PROVENANCE.md).

## Sources et état de départ

Branche `main`, HEAD initial `140ce3360ea69f87c6b039189ce8408d83085c5a`, état propre, quinze commits locaux d’avance sur `origin/main`. Aucun retour arrière ni réécriture de l’historique. La source principale lue et conservée est l’export du **23.12.2026**, SHA-256 `6dce3bee43a090a6ff4c5c7529a4bb496a1c7b5aacb3bcf8e64f1bad71bd0c0f` ; les autres classeurs ne sont pas resynchronisés arbitrairement.

Arbitrages appliqués : plafond de l’Adepte avant doublement du Forgeron (jusqu’à dix Échos reçus), Vengeance de Nécrâne à un à trois Échos par serviteur lié selon le coût imprimé. Ces textes, la limite de Main d’argent et l’échéance du Mage du froid sont corrigés dans le dépôt seulement ; Daddy peut les reporter dans ses références partagées.

## Validation technique et essais natifs

- Référence initiale : **269/269 tests**. Suite finale : **327/327**, soit les 269 tests conservés et 58 nouveaux tests P8E ; aucun test ignoré ou annulé.
- Projet et test de chargement, syntaxe JavaScript/blocs HTML, JSON, UTF-8, liens HTTP et contrôle des différences : vérifiés. Dix nouveaux médias contrôlés par empreinte et casse ; les **404 anciens médias et fichiers de données suivis** sont inchangés. Voir `CONTROLES-FINAL-P8E.json` dans les preuves locales.
- **Dix témoins IA natifs** passent : huit situations de soin et les deux nouvelles cartes. Ils utilisent le contrôleur réel après admission d’un deck valide, mais leurs états sont artificiels et annoncés. Les trois niveaux conservent la politique commune existante ; aucune spécialisation nouvelle par niveau.
- **21 contrôles de tailles/zoom** passent : surfaces de contenu 1920×1080, 1920×947 et 1366×768 explicitement émulées, puis véritable zoom Firefox 125 %. Surface physique initiale 1920×947 à DPR 1 ; à 125 %, contenu 1536×758 à DPR 1,25. Zoom restauré à 100 % et extension locale temporaire retirée.
- Quatre navigations de menu conservent le même lecteur et le même cycle musical. Cinq silhouettes mesurées à 78 %, fonds et aller-retour Hiver, deux cadenas Nécropole et gestes natifs sur trois plateaux sont documentés.
- Parcours Collection→enregistrement du deck de 60 cartes→Solo natif : Ashawe, Invocateur du feu et Tueur à gages effectivement posés, sans ressources injectées. Ouvertures à graines fixes pour reproductibilité ; les témoins artificiels sont séparés.
- Main d’argent est aussi vérifié dans un Solo natif sans montage de terrain, graine 15370 : attaque 3 annulée, une seule défausse ; attaque 1 suivante résolue sans défausse ; quota disponible au tour 5. Le témoin humain séparé couvre son annulation et le changement réel de tour.
- Les cinq nouveaux retours passent le parcours natif : nom de l’Amasseur, consigne lisible, bâton d’Ashawe, Faveur automatique dans les deux camps et aperçu public à gauche conservant les valeurs 6/7 après le départ de l’Amasseur.

Les essais courts démontrent les comportements observés ; ils ne sont pas présentés comme une partie complète couvrant toute la recette ni comme un PASS esthétique global. La matrice précise la portée et les limites de chaque preuve. La validation visuelle, sonore et ludique finale reste à Daddy.

## Incidents conservés et corrections de recette

Les premiers échecs et leurs journaux ne sont pas supprimés. La première série de graines consécutives ne démontrait pas assez de diversité ; un échantillonnage mieux réparti a conservé la même assertion. Une attente de soin trop restrictive a été corrigée dans l’évaluation tactique, puis un filtre de menaces publiques a été réparé après le témoin natif salvateur.

Le premier montage Nécropole omettait les quinze Morts-vivants exigés dans le deck initial : le refus moteur était correct. Les premiers gestes de plateau arrivaient avant l’installation des commandes à la fin de l’introduction : les essais finaux attendent le bouton de tour actif, sans affaiblir le contrôle de pose. Pour Nécrâne, la réserve 20→25 inclut ses trois Échos et les deux de la propre Vengeance du Faucheur d’âmes ; les deux contributions sont vérifiées séparément. L’attendu initial de l’Amasseur oubliait le +1 ATK d’Ashawe ; la preuve finale vérifie précisément 6/7.

**Réserve Firefox maintenue :** message intermittent au rechargement de Collection, de cause indéterminée, sans impact durable observé dans les essais antérieurs. Les occurrences « Image corrupt or truncated. », polices et autoplay des diagnostics précédents restent dans les preuves. Le journal P8E contient aussi des messages d’image corrompue lors des navigations ; des images ensuite décodées correctement ne démontrent pas leur résolution. Aucun droit autoplay modifié, aucune assertion relâchée et aucune recette entièrement déclarée PASS.

## Données, médias et profils

Les seuls exports des 16 et 18 décembre sont dans la **Corbeille Windows**, non vidée : **373 418 781 octets, environ 356 Mio récupérables**, sans prétendre avoir libéré cet espace physique. Les six autres classeurs, dont l’export du 23 décembre, et le dossier `data` sont conservés. Récupération : sélectionner ces deux noms exacts dans la Corbeille et choisir Restaurer. Les liens/jonctions et le suivi Git ont été vérifiés avant retrait.

Les originaux graphiques sont conservés. Six dérivés de menu, la copie distincte d’Ashawe, l’illustration de l’Invocateur, le cadenas et le fond Hiver sont dans le manifeste fermé de dix médias. Le cadrage supplémentaire d’Ashawe est une règle de fenêtre de rendu, sans retouche de son original. Aucune réplique ou règle sonore nouvelle inventée.

Le profil isolé existant `recette-p8d-b6389ebe-04e9-4c48-9866-9e86b0700c46` conserve ses neuf anciens decks et reçoit le dixième deck « RECETTE P8E — nouvelles cartes ». Dotation idempotente : Ashawe ×1, Invocateur ×4, Tueur à gages ×4. Le profil personnel n’est pas modifié ; préférences, avatar et progression protégés sont comparés à la remise. Le deck utilisateur « Test YRIA DADDY », créé pendant l’interruption, reste également intact : onze decks à la remise. La sélection Yria est restaurée depuis le relevé de reprise, sans écraser ce nouveau travail. Une métadonnée de validation d’un ancien deck passe de P8D à P8E ; sa composition et ses autres données sont inchangées. Les témoins n’écrivent pas de résultat ni de récompense de campagne.

## Remise et commits

Les cinq onglets laissés disponibles sont l’index P8E, le Menu principal, Campagnes, Collection et la préparation Solo. Aucune partie, IA, horloge ou file audio ne doit rester active. La pause de musique des menus est temporaire, propre à la remise, sans modification des préférences enregistrées.

Les SHA complets des commits locaux, l’état Git final, les PID effectivement observés et la comparaison finale des profils sont consignés dans `.local/ALPHA-P8E-20261223-140340/LIVRAISON-FINALE.json`. Le manifeste [ALPHA_P8E_PROOFS.json](ALPHA_P8E_PROOFS.json) référence les preuves locales et leurs empreintes ; ces journaux de recette sont conservés dans `.local`, sans publication distante.
