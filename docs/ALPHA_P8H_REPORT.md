# ALPHA-P8H — Publication P8F/P8G et décors de dimensions Full HD / 4K

## Phase A publiée, séparée des modifications P8H

Le jalon validé a été publié par avance rapide de **58a86844ad9f445ed5b373cbcfa6265bc07afb84** à **35b9bb16c6d1438a08599c86dfb695de7d6c1345**, uniquement main vers origin/main, dépôt https://github.com/Nortander/mythes-deloron-game.git.

Trois commits réellement sortants, conservés sans réécriture :

- 43cd93abfda7b02c790f45e6a7d83c99613ae0de — P8F : invocations, soin du Druide, Ashawe.
- 34e96ab9d0464646ba209cca65b54bc2d87aa4d8 — P8F : gemmes, décor, recette.
- 35b9bb16c6d1438a08599c86dfb695de7d6c1345 — P8G : menu, effets et progression des dos.

Avant push : main propre, origin attendu, lecture distante réelle et fetch, avance rapide possible, **374/374 tests**, contrôles projet/smoke/syntaxe/données/médias/liens réussis. Audit : **64 fichiers**, douze nouveaux PNG, aucun secret, profil, XLSX, clip ni capture privée ajouté. Après push, HEAD = origin/main = main distant, **0/0**, arbre propre, avant tout changement P8H. Aucun tag, autre branche ou déploiement.

Reçu séparé, sans commit supplémentaire : `.local/ALPHA-P8F-P8G-PUBLICATION-20261226-214311/RAPPORT-PUBLICATION.md` et `PUBLICATION-VERIFIED.json`, avec sorties exactes du push, fetch et lectures distantes. Les réserves acceptées par Daddy ont été maintenues, pas annoncées corrigées.

## Phase B : fichiers livrés, avec réserve de définition explicite

Deux PNG distincts, réellement décodables et raccordés au vrai menu :

| Fichier | Pixels exacts | Poids | Origine |
| --- | --- | --- | --- |
| assets/menu/menu-p8h-background-1920x1080.png | 1920 × 1080 | 2 797 021 octets | Dérivé interpolé du P8G validé |
| assets/menu/menu-p8h-background-3840x2160.png | 3840 × 2160 | 9 600 388 octets | Même cadrage, dérivé interpolé |

**Ces fichiers ne sont pas une restauration à détail natif Full HD/4K. L’extension générative demandée n’a pas été obtenue.** Le repli interpolé est livré honnêtement, comme autorisé par la commande ; son gain est la disponibilité de deux fichiers de dimensions exactes et leur sélection correcte, pas une création de détails supplémentaires. La réserve qualitative reste à valider par Daddy.

L’original P8G réellement utilisé, `assets/menu/menu-p8g-background.png`, mesure 1672×941, SHA256 **76e452b2a1d12bda283a82dbcef0bcb59cd0bb0b2b27ea9aeb37022d35a6fbd6**. Le fichier de génération d’origine est identique. Les trois MENU000001/2/3 et les décors antérieurs examinés ne fournissent pas de meilleure définition adaptée. L’original est conservé sans modification.

Un essai d’édition avec l’outil d’image intégré demandait un PNG 1920×1080 par extension des surfaces aux bords, centre/géométrie/palette préservés, limite mur/sol à 86,2 %, sans texte, logo, gemmes, arche ni reflets. Il a rendu **1672×941**, avec des joints déplacés : essai non retenu, pas renommé trompeusement en Full HD. Sa provenance figure dans le manifeste. Aucune API alternative n’a été appelée ; aucune clé API n’était configurée.

Traitement de repli : Windows GDI+ HighQualityBicubic, rendu proportionné vers PNG RGB sans perte. Les deux sorties sont calculées directement depuis le même rectangle de l’original **[0 ; 0,25 ; 1672 ; 940,5]**, sans double interpolation à partir du Full HD. Seul un quart de pixel source est retranché en haut et en bas pour obtenir exactement 16:9. Pas d’étirement, ajout de texture, miroir visible, nouvelle palette, nouveau dessin ou modification du logo/gemmes. Le rééchantillonnage modifie les pixels ; aucune identité pixel à pixel ni détail natif nouveau n’est revendiqué. Dimensions, empreintes et méthode : [manifeste](ALPHA_P8H_MEDIA_MANIFEST.json).

## Intégration du vrai menu

`menu-background.js` choisit selon la largeur physique couverte : **max(largeur CSS, hauteur CSS × 16/9) × DPR**. Jusqu’à 1920 pixels couverts : Full HD ; au-delà : 4K. Un viewport 3840×2160 à DPR1 et une fenêtre 1366×768 à DPR2 reçoivent donc le grand fichier. Le zoom natif 125 % depuis un écran 1920×947 produit CSS1536×758/DPR1,25 : le besoin physique reste couvert par le Full HD.

Le parseur ne charge plus d’ancien fond avant cette décision : l’image initiale n’a pas de src bas de gamme provisoire. Seule la source choisie est demandée ; elle est décodée avant affichage. Les URL sont versionnées avec leur empreinte. Les sources décodées sont réutilisées lors des redimensionnements ; une demande devenue ancienne ne peut remplacer le nouveau choix. Un échec du 4K replie vers le Full HD, puis vers le P8G original si les deux échouent. Un fichier refusé n’est pas redemandé en boucle à chaque resize ; un rechargement de page permet une nouvelle tentative.

Le CSS du menu, les six emplacements, les sertissages, gemmes, facettes, textes, halos et zones cliquables sont conservés. Une copie de comparaison conserve le fond P8G publié : `menu-p8g-comparison.html`. Aucun gestionnaire musical n’a été modifié, aucun deuxième lecteur ajouté. Les véritables navigations vers Collection, Paramètres et Préparation Solo puis retour vérifient le même lecteur MUS000023 et son cycle. Le nouveau fond n’intervient pas dans cette logique. MUS000018 reste propre à Convocation.

Aucune modification de carte, IA, son, récompense, condition de déblocage, profil ou campagne. Aucun import Excel ni nettoyage de data. Les discussions Skarvig/Elune/Ashgork ne sont pas implémentées.

## Contrôles et preuves

**391/391 tests réussis, zéro ignoré/annulé** : 374 de référence inchangés + 17 nouveaux tests de surface/DPR, source unique, cache, repli, erreur totale, ancienne demande lente et sortie de page. La phase A avait rejoué séparément les 374 tests avant publication. Aucun test de gameplay ni assertion de référence modifié.

Recette Firefox : 1920×1080/DPR1, 1920×947/DPR1, 1366×768/DPR1, **3840×2160/DPR1 émulé**, 1366×768/DPR2 en contexte jetable, redimensionnement et cache, refus simulé du 4K, refus simulé des deux dérivés, zoom Firefox réel 125 % puis restauration à 100 % et retrait de l’extension temporaire. Les requêtes réelles, currentSrc, dimensions naturelles et taille CSS/DPR sont relevés dans NATIVE-P8H.json. **Aucune preuve sur écran physique 4K n’est revendiquée.**

Comparaisons fournies : fichiers sans interface, menu composé P8G/P8H à même taille, extraits des joints/centre/sol à un pixel de fichier par pixel CSS (DPR1/zoom100), quatre halos et focus clavier. Le cadrage commun et les bornes des six contrôles sont mesurés. Les images du menu sont décodées ; ce contrôle n’est pas une validation esthétique.

Un premier témoin de retour de menu a lu l’ancien iframe avant la navigation effective : `img is null`. L’attente a été corrigée dans le diagnostic pour vérifier aussi le chemin de l’iframe. Premier résultat conservé dans **NATIVE-P8H-FIRST.json** ; le produit et les tests de gameplay n’ont pas été modifiés pour faire passer cette attente.

Les contrôles reproductibles de projet, smoke, syntaxe JS/scripts HTML, UTF8/JSON, casse/empreintes, sources et liens sont consignés dans CONTROLES-FINAL-P8H.json. Les médias antérieurs, les 225 sons, le CSS des gemmes et les gestionnaires musicaux restent inchangés. Les preuves lourdes sont dans `.local/ALPHA-P8H-20261226-214652/`, hors Git.

Les deux profils et huit decks, dont Test YRIA DADDY, sont comparés à un relevé frais avant les essais P8H. Pas de réinjection d’un ancien backup. Aucun gain, possession, préférence, statistique ou progression modifié. Le contexte DPR2 crée seulement un profil de départ dans un stockage jetable distinct, ensuite fermé.

## Remise locale et réserves

[Index P8H](../code/alpha-p8h-review.html), [vrai menu](../code/menu-principal.html), [P8G publié à comparer](../code/menu-p8g-comparison.html). L’index permet d’ouvrir les deux PNG indépendamment de la sélection automatique. Les anciens index restent inchangés.

Les nouveaux SHA complets P8H, l’état Git final, la lecture distante de remise et les processus réellement observés sont consignés dans `.local/ALPHA-P8H-20261226-214652/LIVRAISON-FINALE.json`. **Aucun push après la phase A.** Le jalon publié est 35b9bb16c6d1438a08599c86dfb695de7d6c1345 ; HEAD P8H reste local et ne doit pas être décrit comme distant/0/0.

Accès laissés dans le Firefox isolé habituel, sans partie, IA, chronomètre ou audio actif ; pause de revue temporaire, préférences persistantes conservées. Réserve Firefox « Image corrupt or truncated. », limites images/polices/autoplay et campagnes incomplètes maintenues. Les réussites ultérieures n’en démontrent pas la disparition.

**À valider : le rendu des deux dérivés interpolés et la réserve de définition native.** Une production ou restauration haute définition réelle nécessiterait un outil donnant effectivement les dimensions demandées ; elle n’est pas simulée par les noms de fichiers livrés.
