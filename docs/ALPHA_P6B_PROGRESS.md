# P6B - corrections apres recette

Workspace : G:/Mythes-d-Eloron-Workspace. Depart : d357dc9f7b3a6d3fa1f93f648de5ee0bd11d51d7, main propre, sept commits P6 locaux conserves. Aucun push/tag/deploiement.

Preuves : .local/ALPHA-P6B-CORRECTIONS-20261202-201057. Commande lue avant le PDF ; 26 pages rendues et examinees. Matrice initiale de 82 lignes, comprenant 8 bis et les deux points 27.

Premier lot mecanique :
- Alternative couvrant le cout entier : la reduction du total s'applique aussi au montant de ce groupe ; un sous-groupe ET/OU ou minimum type reste distinct. Le meme calcul sert au paiement, affichage, audit et enumeration.
- Craig : acquisition Pestilence exclusivement pendant Initiative a ATK >=6 ; persistance ensuite. Le vert a ATK >3 sera traite dans le lot rendu.
- Attaques : modele de legalite pur partage entre surbrillance humaine et enumeration IA, sans essayer une attaque pour en decouvrir les cibles. Les erreurs humaines sont conservees.
- Anneau : exclusion par ID de DIV000021 dans le filtre partage de cibles et la validation finale.
- Source IA en ligne relue sur les quatorze feuilles le 2 decembre. Seul ROHEN_NOV1 change : R000006 2->1, R000011 0->1 ; 60 cartes. NOV2/NOV3 conserves. Import garde ses alertes historiques de couverture. Les cellules numeriques rendues sous forme de chaines par le connecteur sont converties en nombres pour l'import.
- Audit natif des seize compositions : nouveau temoin Randall, tour structurel 4, quatre emplacements, 4 Aria et cout total reduit a 5 ; minimum 4 Aria conserve. Pas une garantie de pioche.

Tests avant commit : tests P6B natifs couts (32 cas synthetiques et couts reels), enumeration pure, Craig et cible Ombre ; dix tests import/politique ; controle projet et smoke HTTP. Le premier essai oneOf a echoue : montant agrege encore imprime ; corrige, preuve d'echec conservee. Les non-regressions visuelles et mecaniques complementaires se poursuivent, sans declarer la recette entiere PASS.

A poursuivre : rendu partage (normalisation sure/emphase/liens/geometrie), valeurs et infobulles reactives, selecteurs, presentations causales/messages/cadence IA, preuve animee native aux deux tailles, matrice finale et guide. Le declencheur zerbite n'est pas encore certifie P6B : le jeu de l'Ancienne est actuellement suivi de deux pioches sur les cartes ajoutees en sommet de deck ; separer avant/apres premiere Larme sans supposer un renforcement premature.

Reserve Firefox historique : Image corrupt or truncated., cause indeterminee ; conserver toute occurrence nouvelle. Profils humains intacts. Nouveau profil Firefox isole P6B, prefixe IndexedDB recette-alpha-p6b-, initialisation depuis l'instantane de recette P6, jamais un reset du stockage habituel.

## Lot rendu partage

Premier lot enregistre : 2bc9034. Cout alternatif, Craig, cible Ombre et enumeration pure verifies ; regressions natives paiement alimentaire/Echos, Skerg, Stranger/Craig et Anneau/Trahison reussies.

Rendu : lecture semantique unique du texte, entites decodees avant typographie, sorties HTML limitees aux marqueurs de format connus ; ATK/PDV/nombres partagent la meme emphase. Les valeurs techniques des attributs HTML ne sont pas traitees comme du texte. Triangle montrait des entites mal formees (&nbsp suivi d'une espace et d'un point-virgule), Patrouille des insécables cumulees : normalisation idempotente et ponctuation legitime conservee. Les anciennes donnees sources ne sont pas reecrites pour masquer le probleme. Compilation P6 utilise le meme rendu.

Liens explicites et non transitifs ajoutes au resolveur commun ; Ancienne premiere pour Larme. Cadrage CSS centre de la Larme, sans retoucher l'asset. Fallback icone Non-affilies pour les nouveaux sorts sans faction, sans changer leur faction metier. S66/S71 explicitement fonctionnels dans la classification de partie.

Descriptions longues : le paragraphe de contenu porte le fond et la bordure ; la fenetre conserve son defilement local et ses arrondis. Firefox : Stranger, Craig et Jardins botaniques (S000045), haut/milieu/bas aux hauteurs 947 et 900, 18 captures. Un premier passage a aussi capture R000026 : preuve conservee, ne prouve pas Jardins ; passage corrige ensuite.

Tests : 14 tests source/catalogue/rendu reussis ; 13 descriptions natives en main et agrandies, aucune occurrence demandee non marquee ; Larme premiere relation H000037 et cadrage 50/50 verifies. Deux erreurs du dispositif de test sont conservees : echappement de regexp de recherche ; attente de nombres dans S66, dont la prose n'en contient pas. Assertions corrigees sur leurs attendus, aucune assertion produit assouplie. Approbation esthetique finale toujours a Daddy.

## Lot affichages reactifs et selecteurs

Deux premiers lots locaux : 2bc9034 et c3b7e53.

Les productions de R28 sont rouges sous 3, normales a 3, vertes au-dessus. Skerg conserve son bonus physique et une unique infobulle LABEUR SKERG, determinee par sa provenance. La regeneration utilise le vrai indicateur de cycle ; VEILLE DRUIDIQUE exige le Druide actif sur le terrain. L'Autel ne colore que le Lenya augmente, et retire SACRIFICES APPRECIES en revenant a 1. PRODUCTION ACTUELLE retiree. Les nombres a plusieurs chiffres restent centres sous rotation et changement d'echelle.

Descriptions dynamiques du Remede (sans toucher ses compteurs), de l'Anneau et de Craig acquis, infobulle Pestilence dynamique ; Stranger positif vert meme blesse, Craig vert seulement au-dessus de 3. Shan actualise le petit format de la main immediatement a son arrivee et a son depart. Une actualisation de main ne rejoue plus l'arrivee d'un exemplaire physique deja represente ; test de vraie nouvelle pioche conserve.

Quatre selecteurs harmonises : annulation gauche, confirmation droite sur une ligne, charte existante d'annulation, cartes 124x220 hors hover, cout/description reactifs, parcours clavier et confirmation unique. Huit parcours natifs aux hauteurs 947/900, annulation sans mutation puis confirmation, souris et clavier. Erreur de fixture initiale (absence de serviteur allie pour examiner l'indicateur) conservee puis corrigee en prenant un serviteur present de l'un ou l'autre camp. L'artefact de fin d'action etait bien un glyphe de pause mal decode dans le CSS : echappement Unicode valide, controle humain/elfe noir/orc, avec et sans froid.

Zahaar : seule la phrase editoriale demandee est retiree, pas sa mecanique. Regressions natives Shan, Recolte et Zahaar reussies. Tests natifs supplementaires des seuils, de l'Autel, du cumul/provenance de Skerg et des quatre branches du Stranger reussis. Deux premieres captures de partie prises pendant l'entree en fondu sont impropres a valider le rendu stable ; elles restent conservees. Recolte stable capturee et inspectee ensuite ; preuves automatiques de donnees et de geometrie independantes.

Nouvelle occurrence du message Firefox reserve : 2026-12-02T19:52:33.357Z, recette Hutte, dans BROWSER.json. Cause indeterminee ; aucune campagne generale de diagnostic, aucune assertion desactivee.

A faire ensuite : file de presentation cancellable et chronologies/messages F/H/J/K/L/M/I ; pulsations B2 et mort du Stranger ; halo circulaire de soin ; controles avant/apres premiere Larme et isolation ; cadence IA humaine attendant les resolutions ; preuve animee normale, index/guide/matrice finale, controle des pages et PID, rapport final sans publication.
