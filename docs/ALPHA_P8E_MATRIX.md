# ALPHA-P8E — Matrice des corrections

Numérotation 1–17 de la commande, puis 18–22 pour les cinq retours Daddy. Implémentation et vérification technique ne valent pas validation humaine. Les fichiers de preuves sont dans `.local/ALPHA-P8E-20261223-140340/`.

## 1 — Main d’argent

**Constat et cause :** Absence de quota moteur par propriétaire/tour ; planification supposant trop d’annulations.
**Correction :** Quota après défausse légale, verrou de décision et prise en compte du quota et de la menace publique par l’IA.
**Fichiers :** solo-avatar.js, solo-ai-tactics.js, solo-p8e-policy.js, avatar-editorial.v1.json
**Preuves :** MIRROR-NATIVE.json ; MIRROR-NORMAL-SOLO.json
**Couverture et limites :** Solo réel à graine 15370, sans injection ; attaques 3 puis 1, une seule défausse, quota disponible au tour 5. Les abandons/doubles entrées restent aussi à apprécier dans la recette Daddy ; aucune reprise persistée de partie n’existe dans cette voie.

## 2 — Menu principal

**Constat et cause :** Ancien agencement et textes incrustés incompatibles avec la nouvelle demande.
**Correction :** Six supports identiques sur une ligne, dérivés distincts, lettrages clairs, gemmes proportionnées et halo limité au contour.
**Fichiers :** main-menu.css, menu-principal.html ; six médias menu-p8e-*
**Preuves :** VISUALS-P8E-FINAL.json ; MENU-P8E-REPOS-FINAL.png ; MENU-P8E-HOVER-FINAL-*.png
**Couverture et limites :** Quatre navigations natives conservent le même lecteur et le même cycle musical ; validation esthétique Daddy attendue.

## 3 — Soins IA

**Constat et cause :** Valeur tactique insuffisamment liée aux blessures, états et maximum courant ; le filtre d’attaques du joueur actif masquait des menaces adverses.
**Correction :** Bénéfice effectif, urgence publique et coût d’opportunité ; réévaluation après chaque action ; projection indépendante du tour de saisie.
**Fichiers :** solo-p8e-policy.js, solo-ai-controller.js
**Preuves :** AI-P8E-NATIVE.json
**Couverture et limites :** Dix témoins natifs après lancement admis, dont huit soins et deux nouvelles cartes ; états artificiels annoncés, animations à vitesse 1. Ils ne constituent pas une partie complète non montée avec tous les cas de soin. Les niveaux partagent la même politique, sans nouvelle spécialisation promise.

## 4 — Lena

**Constat et cause :** Écart entre le bas du portrait et son badge.
**Correction :** Décalage local du portrait Hiver, sans déplacer Rohen.
**Fichiers :** campagnes.css
**Preuves :** WINTER-P8E-LENA.png ; WINTER-P8E-COLLAPSED.png
**Couverture et limites :** Chevauchement léger et cheveux conservés ; appréciation finale Daddy.

## 5 — Silhouettes Paramètres

**Constat et cause :** Dimensionnement du canevas transparent au lieu du sujet visible.
**Correction :** 78 % de la hauteur utile, mesure alpha, centrage et bande séparée pour le pseudo.
**Fichiers :** avatar-framing.js, settings-page.css
**Preuves :** VISUALS-P8E-FINAL.json ; SETTINGS-P8E-AV*.png
**Couverture et limites :** Cinq gabarits contrôlés ; adaptation étroite conservée. Aucun agrandissement global des portraits Collection/plateau.

## 6 — Cadenas Nécropole

**Constat et cause :** Ancienne icône de blocage.
**Correction :** Asset exact, centrage et proportions tenant compte de son alpha ; aucune interception des événements.
**Fichiers :** partie-test-1.html ; ICONE_CADENAS.png
**Preuves :** VISUALS-P8E-FINAL.json ; NECROPOLE-P8E-BOTH.png
**Couverture et limites :** Deux camps contrôlés ; le premier témoin sans quinze Morts-vivants a été refusé à juste titre, puis corrigé sans assouplir la condition moteur.

## 7 — Pointillés PLAT000001

**Constat et cause :** Contraste insuffisant sur ce plateau.
**Correction :** Base bleu électrique #168dff pour les deux types de cases et les deux camps ; états interactifs prioritaires.
**Fichiers :** partie-test-1.html
**Preuves :** BOARD-P8E-PLAT*.png ; BOARD-DRAG-NATIVE.json
**Couverture et limites :** Les trois plateaux passent les gestes natifs après fin réelle de l’introduction ; PLAT000004 reste blanc et PLAT000002 inchangé.

## 8 — Fond Hiver

**Constat et cause :** Fond de Convocation réutilisé.
**Correction :** CAMP_ARRIEREPLAN_2.png pour Hiver, voile et flou existants conservés.
**Fichiers :** campagnes.js ; CAMP_ARRIEREPLAN_2.png
**Preuves :** VISUALS-P8E-FINAL.json
**Couverture et limites :** Aller-retour Hiver/Convocation/Hiver conserve la progression simulée et le narrateur.

## 9 — Limites de decks

**Constat et cause :** Les maxima indépendants existaient déjà ; besoin d’une preuve d’interface et d’admission cohérente.
**Correction :** Règle conservée : un AVS et un PRST séparément, identifiants répétés ou distincts ; bouton invalide explicatif.
**Fichiers :** decks-model.js ; validateurs existants
**Preuves :** REMAINING-NATIVE.json ; DECK-INVALID-P8E-*.png
**Couverture et limites :** Ajout de deux identifiants par catégorie : une seule fenêtre et aucun deck durable modifié. Contrôles de modèle inclus dans les 58 nouveaux tests.

## 10 — Zombie nouveau-né

**Constat et cause :** Admission imposant une cible adverse même lorsque son Initiative n’a rien à faire.
**Correction :** Pose légale sans adversaire ; Initiative sans effet, paiement et places ordinaires conservés.
**Fichiers :** alpha-p8-runtime.js
**Preuves :** NATIVE-FIRST.json ; ADEPT-REAL-PAYMENT.json
**Couverture et limites :** Paiement réel par l’Écho gagné au combat, sans réarmer le quota de cartes. Les refus anciens sont conservés dans les preuves brutes.

## 11 — Adepte de Bélial

**Constat et cause :** Gain absent du bus canonique de destruction.
**Correction :** Paliers imprimés 1/2/3, quota physique de base 5 avant Forgeron, réserve canonique et projections RAME5.
**Fichiers :** alpha-p8e-runtime.js
**Preuves :** ADEPT-CAPS-NATIVE.json ; ADEPT-REAL-PAYMENT.json
**Couverture et limites :** Deux Adeptes, deux camps, changement réel de tour, puis doublement : jusqu’à 10 reçus par Adepte ; gain ensuite dépensé réellement.

## 12 — Nécrâne

**Constat et cause :** Texte ancien et gain aléatoire incompatibles avec l’export du 23 décembre confirmé par Daddy.
**Correction :** 1 à 3 Échos par serviteur lié détruit, selon le coût imprimé ; autres Vengeances conservées.
**Fichiers :** partie-test-1.html, alpha-p8e-cards.v1.json, collection-catalogue.json
**Preuves :** REMAINING-NATIVE.json ; NECRANE-DIAGNOSTIC.json ; NECRANE-P8E-VENGEANCE.png
**Couverture et limites :** Trois serviteurs liés donnent 3 Échos à Nécrâne ; le Faucheur ajoute ses 2 propres Échos : réserve 20→25. L’assertion initiale 20→23 oubliait cette Vengeance ; le résultat propre et le total sont désormais vérifiés séparément.

## 13 — Distribution initiale

**Constat et cause :** Exclusion des Faveurs non jointe à la garantie d’Approvisionnements.
**Correction :** Construction conditionnée commune, occurrences conservées, aucune Faveur en main initiale et au moins deux Approvisionnements parmi les dix premières cartes.
**Fichiers :** opening-order.js, ai-deck-rules.js, solo-session.js
**Preuves :** TESTS-FINAL-327.log ; COLLECTION-TO-SOLO-NATIVE.json
**Couverture et limites :** Toutes les ouvertures de decks admis et les combinaisons 5/6 cartes sont couvertes par les tests ; pioche ultérieure native vérifiée.

## 14 — Mage du froid

**Constat et cause :** Ancienne échéance pouvait libérer la cible avant son prochain tour.
**Correction :** Échéance à la fin du prochain tour adverse ; extension Zahaar des seules durées finies ; horloges ordinaires conservées.
**Fichiers :** alpha-p8e-runtime.js, partie-test-1.html, collection-catalogue.json
**Preuves :** FROST-NATIVE.json
**Couverture et limites :** Deux cycles natifs, avec et sans Zahaar ; Coup de glace d’attaque de deux tours conservé.

## 15 — Nettoyage data

**Constat et cause :** Deux exports remplacés par celui du 23 décembre.
**Correction :** Mise à la Corbeille Windows des seuls fichiers des 16 et 18 décembre, après validation de la source récente.
**Fichiers :** data (fichiers non suivis) ; preuves de nettoyage
**Preuves :** CLEANUP-BEFORE.json ; CLEANUP-AFTER.json ; SOURCE-23DEC.json
**Couverture et limites :** 373 418 781 octets, environ 356 Mio récupérables ; aucun espace physique déclaré libéré tant que la Corbeille n’est pas vidée. Six autres classeurs conservés ; récupération par Restaurer dans la Corbeille.

## 16 — Ashawe et Invocateur du feu

**Constat et cause :** Définitions et résolutions absentes.
**Correction :** Source exacte, illustrations identifiées, coûts structurés, aura/dégâts d’Ashawe et invocation de fin de tour de l’Invocateur.
**Fichiers :** alpha-p8e-cards.v1.json, alpha-p8e-runtime.js, collection-catalogue.json ; médias distincts
**Preuves :** COLLECTION-TO-SOLO-NATIVE.json ; AI-P8E-NATIVE.json ; COLLECTION-P8E-SAVE.json
**Couverture et limites :** Deux parcours Collection→deck valide→Solo natif, graines 630/1100, ressources acquises en jouant les cartes ; deux témoins IA distincts. Aucune nouvelle voix inventée ; validation Daddy attendue.

## 17 — Tueur à gages possédé

**Constat et cause :** Quantité manquante dans le profil réellement utilisé.
**Correction :** Dotation idempotente du seul profil P8D existant : EDB17×1, EN16×4, H46×4.
**Fichiers :** alpha-p8e-profile.js, alpha-p8d-profile.js
**Preuves :** PROFILE-GRANT.json ; REMAINING-NATIVE.json ; HITMAN-P8E-NATIVE-SOLO.png
**Couverture et limites :** Deck enregistré puis Solo natif avec pose payée de H46 ; aucun changement à sa définition, aucun profil de remplacement.

## 18 — Nom Amasseur

**Constat et cause :** Auto-référence au Mange-cimetière dans les anciens champs détaillés.
**Correction :** Correction ciblée des champs canoniques et de la définition utilisée en partie ; capacité inchangée.
**Fichiers :** collection-catalogue.json, alpha-p8e-cards.v1.json
**Preuves :** DADDY-EXTRAS-NATIVE.json ; DADDY-18-AMASSEUR.png
**Couverture et limites :** Test des champs actifs et aperçu natif ; historique ancien conservé dans les fichiers de preuve uniquement.

## 19 — Balise Après la catastrophe

**Constat et cause :** Nombre mis en forme puis échappé comme texte brut par la fenêtre de sélection.
**Correction :** Retrait ciblé de l’enveloppe numérique connue avant échappement ; les autres chaînes restent du texte sûr.
**Fichiers :** alpha-p8e-ui-rules.js, partie-test-1.html
**Preuves :** DADDY-EXTRAS-NATIVE.json ; DADDY-19-CATASTROPHE-PROMPT.png
**Couverture et limites :** Sélection et confirmation natives sans balise visible ; aucune conversion générale de texte en HTML.

## 20 — Cadrage Ashawe

**Constat et cause :** Position haute du portrait source coupant le bas de l’action.
**Correction :** Objet positionné à 95 % verticalement pour remonter l’illustration dans ses fenêtres ; original intact.
**Fichiers :** partie-test-1.html, collection-cards.css
**Preuves :** DADDY-20-ASHAWE-CADRAGE.png ; DADDY-EXTRAS-NATIVE.json
**Couverture et limites :** L’extrémité métallique est visible ; règle limitée à EDB000017, appréciation Daddy attendue.

## 21 — Faveurs dans l’historique

**Constat et cause :** Résolution automatique à la pioche contournant l’ajout ordinaire d’une carte jouée.
**Correction :** Ajout après résolution réussie des quatorze Faveurs, avec propriétaire et occurrence.
**Fichiers :** alpha-p8e-ui-rules.js, partie-test-1.html
**Preuves :** DADDY-EXTRAS-NATIVE.json ; DADDY-21-FAVEUR-HISTORIQUE.png
**Couverture et limites :** Résolution native dans les deux camps ; aucun doublon au survol ni révélation d’une pioche ordinaire privée.

## 22 — Lecture de l’historique

**Constat et cause :** Miniatures sans aperçu consultable après la résolution.
**Correction :** Capture immuable du rendu public de l’événement ; survol/focus à gauche, défilement et Échap.
**Fichiers :** alpha-p8e-history.js, partie-test-1.html
**Preuves :** DADDY-22-HISTORIQUE-GAUCHE.png ; DADDY-EXTRAS-NATIVE.json
**Couverture et limites :** Amasseur 6/7 conservé dans l’aperçu après son départ, aura d’Ashawe comprise ; lecture sans rejouer les effets. Limite de dix miniatures conservée.
