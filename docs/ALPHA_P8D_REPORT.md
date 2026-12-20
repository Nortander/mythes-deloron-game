# ALPHA-P8D — Rapport de livraison locale

Les corrections P8D sont intégrées et recettables localement. Les 269 tests passent ; les preuves natives ci-dessous sont terminées. La validation visuelle, sonore, ludique et d’équilibrage appartient à Daddy. Aucun PASS global, push, tag ni déploiement.

## Accès et remise

Point d’entrée : http://127.0.0.1:4173/code/alpha-p8d-review.html ; [guide des manipulations](ALPHA_P8D_GUIDE_RECETTE.md), [matrice 1–26](ALPHA_P8D_MATRIX.md), [couverture et empreintes](ALPHA_P8D_PROOFS.json).

Firefox est laissé sur l’index, Campagnes normales, Collection et préparation Solo. Profil de recette préservé : 14 avatars, 9 decks dont deux témoins intentionnels à 0/1 Approvisionnement. Aucune partie, IA ou horloge active. Fenêtre maximisée, viewport réel relevé 1920×947, zoom 100 %. La pause audio de remise utilise pauseForReview en mémoire, sans modifier la préférence du profil ; sa reprise par une interaction normale et la continuité de MUS000023 entre pages ont été vérifiées.

Services observés le 20 décembre 2026 à la remise : serveur 18368, pilote Firefox 24264, Firefox 14120. Leur état final et les SHA sont aussi relevés dans `.local/ALPHA-P8D-20261219-210241/GIT-FINAL.json`. Un PID décrit une observation, pas une garantie après fermeture du processus.

## Résultats effectivement obtenus

- Référence exécutée avant modification : 230/230. Suite finale : 269/269, sans échec, skip ni assertion de production assouplie. Les 39 nouveaux tests couvrent règles, ouverture, immunités, droits, IA, Embrasement et Pestilence. Deux assertions historiques de compte de pools ont été adaptées en vérifiant explicitement les anciennes compositions préservées et les nouvelles admises.
- 108 compositions : validation structurelle/import et possibilités de paiement simultané sur six emplacements ; 108 parcours préparation → JOUER → introduction → première phase d’action. Les quatorze premiers parcours changent et enregistrent l’avatar humain dans la Collection, sans substitution. Ce ne sont pas 108 parties intégrales.
- 14 parties représentatives avec deux tours natifs de l’IA, couvrant les 14 avatars et les trois niveaux, sans état artificiel injecté après le lancement. Le joueur humain passe ses tours. Résultats et deck IDs dans la couverture machine.
- 11 cas tactiques Adepte et 6 répétitions comparatives Novice/Maître : sacrifice utile ou inutile, menace adverse, Rempart, Rune payable/seuil absent/main pleine/retour au tour suivant, Nécrâne et ses invocations, victoire immédiate, renforcement préalable. Les trois niveaux réutilisent la même politique tactique native ; la difficulté choisit son pool de compositions. Aucun bonus caché ni lecture de main privée humaine.
- Quatre cartes jouées avec capture audio à 1× : S000068, S000062, ORC000001, ORC000017. Un déclenchement global de SOUNDS000003 par effet résolu. Compléments : renouvellement, immunité, combinaison froid/feu d’une carte, deux cartes distinctes, mute, arrière-plan et priorité du résultat. Les WebM et comptages sont conservés ; l’écoute finale reste humaine.
- Forestier humain/IA : trajet physique, pulsation native Elfe des bois unique, absence de popup et de révélation privée. Main pleine, paquet vide, Faveur automatique, annulation et redimensionnement ne laissent pas de fantôme.
- Kyra : Gel/Coup de glace bloqués ; dégât, Hypnose et Pestilence autorisés. Vraie cible Insensible protégée. Rampant : donnée native 2/4, coût 3 Nourritures, pose, aperçu survolé et Collection ; infection à 1, renforcement de la valeur courante, mort et cimetière. Le premier combat sans infection a été conservé puis corrigé sur les dégâts réellement rendus, avant une riposte mortelle.
- Hokhan humain/IA : cinq Échos initiaux et RAME5. Témoin économique sur huit cycles de tours natifs : 5→4 au premier paiement, aucun nouveau crédit au rerendu, Nécropole renouvelable, Mage du Cercle puis Forgeron puis Lame payés. La Nécropole occupe deux places, la réserve une et les deux sources d’Aria deux : cinq places sur six. Après paiement du Forgeron, son doublement canonique des gains porte la production de 2 à 4. Ce témoin réordonne les cartes de la vraie composition de 60 et utilise un adversaire artificiellement limité aux Approvisionnements ; il prouve la chaîne économique, pas son équilibrage dans une partie normale.
- Nécrâne : six permutations déterministes, ordres natifs distincts, plateau plein, une seule place libre et disparition des créatures liées après son départ.
- Campagnes : déploiement/réduction, survols, refus de lancement sans contenu, rail glissé et clavier, GIF non réinitialisé, Hiver/Convocation et compteurs indépendants. Centrage natif des chiffres et contour exact réservé aux missions terminées ; agrandissement du rendu fourni. Lena, gemmes et blason agrandis ; campagnes futures et chapitres sans scénario restent indisponibles normalement.
- Les 12 déverrouillages sont partagés entre texte et modèle, du chapitre 12 au chapitre 56. Victoire, persistance et idempotence sont vérifiées au modèle, avec perte/fixture/doublon/rechargement. Révocation/réactivation native des droits de recette, texte normal et conservation des decks vérifiés séparément ; aucune victoire canonique manquante n’est inventée.
- 21 surfaces de rendu Firefox : sept pages × 1920×1080, 1920×940 et 1366×768, images et polices chargées au moment des captures. Contrôles physiques séparés : sept pages au zoom Firefox réel 100/125 %, puis redimensionnement et glisser-déposer/clic sur PLAT000004 et PLAT000001, soit 16 cas. L’outil temporaire de zoom a été retiré et le zoom restauré. Quatre gabarits Paramètres mesurés ; gemmes du menu au repos, survol et clic.
- Projet, smoke, syntaxe JS et scripts HTML, JSON, UTF-8, liens HTTP, casse et hashes médias : vérifiés. Les 49 assets du manifeste P8C sont identiques ; aucun des 403 chemins assets/data suivis au jalon de départ n’est modifié. La nouvelle gemme violette est un fichier distinct autorisé ; [provenance](ALPHA_P8D_ASSET_PROVENANCE.md), [manifeste](ALPHA_P8D_MEDIA_MANIFEST.json).

## Catalogue et sources

129 compositions recensées : 127 admises, soit 19 antérieures et 108 révisions P8D. Les deux anciens Mage du Cercle Uram/Hokhan restent en attente. Les 21 objets initiaux sont préservés exactement ; aucun conflit avec le minimum de deux Approvisionnements n’y a été trouvé. La dépendance au vol voulue pour Uram initial est conservée.

Les 108 révisions ont des IDs stables, des plans distincts et une économie vérifiée : neuf compositions majoritairement Trolls, neuf majoritairement Nains, onze factions représentées, niveaux Novice/Adepte/Maître sans règle de triche de Mage du Cercle. Les B000010/B000011 absents des définitions natives sont écartés. La chaîne des Lames n’est admise que là où son amorçage est possible. [Proposition avant/après](ALPHA_P8D_PROPOSITION_DECKS.md) et [CSV au format ID / nom / quantité par type](ALPHA_P8D_PROPOSITION_DECKS.csv). Cette proposition diverge intentionnellement du Google Sheet ; aucune écriture en ligne n’a été faite.

Commande P8D lue avant les retours et autres sources. Travail limité à `G:\Mythes-d-Eloron-Workspace`, départ main `96285650eb09d04d223f1f201ca96c556d767e8d` ; F: n’a pas servi de dépôt de travail. Référentiel Campagnes et quatre maquettes comparés visuellement, cinq captures Daddy examinées. Les tableaux en ligne ont été figés en lecture seule le 19 décembre : 14 onglets IA et références cartes/règles/avatars/Échos. Dernier export principal local présent à la remise : 18.12.2026, 186709721 octets, SHA-256 `03f585b5de40a986b429eb8214a22513f0f113295ea14370d6304f4942b2d2c4` ; il est inchangé.

## Réserves et limites

La réserve convenue reste explicite : message Firefox intermittent au rechargement de Collection, de cause indéterminée, sans impact durable observé dans les essais réalisés. Les erreurs « Image corrupt or truncated. », polices et autoplay des essais antérieurs restent dans les preuves ; elles ne sont pas déclarées globalement résolues par des chargements ultérieurs réussis. Aucun droit autoplay, identifiant ni média original n’a été modifié.

Pour le rognage, un écart reproductible a été établi entre surface imposée et fenêtre physique, par exemple 1920×1080 dans une fenêtre extérieure 1296×860. La remise emploie les dimensions natives et les contrôles ci-dessus ont passé. Cela ne démontre pas à lui seul l’origine exacte de la bande noire dans les captures de Daddy ; cette limite est conservée.

Les rendus ont été inspectés, mais la fidélité artistique, l’écoute, l’agrément des parties et l’équilibrage restent à valider par Daddy. Les ressources d’un témoin économique, les états des témoins tactiques et le lorem des simulations ne deviennent jamais canoniques. Les pages de recette P8C restent conservées.

## Essais infructueux conservés

Le dossier contient les erreurs originales et les reprises, sans réécriture des assertions de production : recherche de l’état dans la fenêtre hôte au lieu de sa page intégrée ; ancienne commande de tests navigateur hors liste arrêtée ; deux comptes de pools devenus obsolètes ; montage initial de possessions/anciens decks incorrect ; mauvaise constante couleur Forestier ; Gel comparé à l’ID Coup de glace au lieu de Gel ; cible de S000062 omise ; attente de clic automatisé sur aria-disabled remplacée par une vraie souris ; mauvais attribut de carte Collection corrigé dans le pilote ; captures commencées avant chargement et mauvaise URL Profils ; première connexion de l’outil de zoom sans contexte approprié, outil retiré puis reprise correcte. Le contrôle Git a refusé la nouvelle gemme encore absente de sa liste fermée : seul son chemin exact a été ajouté, sans changer la comparaison stricte ni ouvrir un motif générique. Le journal de refus est conservé. Le témoin économique a d’abord rencontré le plafond de trois cartes, puis une attente de phase et le gain doublé par le Forgeron : les reprises respectent ces règles au lieu de les contourner. Un contrôle de remise a été bloqué par le quota de la vérification automatique, sans exécution ; il a été repris ensuite.

Les erreurs de signal Embrasement mortel et de Pestilence du Rampant sont des défauts moteur reproduits et corrigés, distincts des erreurs de pilotage ci-dessus. Les traces natives, captures et WebM sont recensés dans le manifeste de preuves, avec leurs empreintes au moment de la remise.

## Git et fichiers du lot

Commits d’implémentation locaux déjà créés, sans réécriture de l’historique :

- `af47d86c69e8c189c404ff799793a68ff5e6f3ee feat: refine P8D campaign and menu visuals with reversible avatar access`
- `4b12591b7c5a2a61bb88d4a721a438b5180d2037 feat: admit 108 revised P8D AI decks with economy and launch coverage`
- `738ca2171c3553c0a6eea07c920ce0b95d16de7f fix: correct P8D rules, status feedback and AI sacrifices`

Le commit de recette/documentation et l’état Git final sont recensés après leur création dans `GIT-FINAL.json` du dossier de preuves ; ce fichier donne les SHA complets et l’avance/retard selon les références Git réellement contrôlées. Les onze commits locaux préexistants sont préservés. Aucun push, tag, déploiement ou changement d’identifiants.

Fichiers du lot depuis le jalon de départ :

- `assets/icones/IC00000ORDI-P8D.png`
- `code/ai-deck-import.js`
- `code/ai-deck-rules.js`
- `code/ai-decks.v1.json`
- `code/alpha-p7-coverage.v1.json`
- `code/alpha-p8-runtime.js`
- `code/alpha-p8b-runtime.js`
- `code/alpha-p8d-coverage.v1.json`
- `code/alpha-p8d-deck-proposal.v1.json`
- `code/alpha-p8d-profile.js`
- `code/alpha-p8d-review.html`
- `code/alpha-p8d-review.js`
- `code/alpha-p8d-scenarios.js`
- `code/avatar-framing.js`
- `code/avatar-unlocks.js`
- `code/campagnes.css`
- `code/campagnes.html`
- `code/campagnes.js`
- `code/campaign-definitions.js`
- `code/campaign-match.js`
- `code/campaign-storage.js`
- `code/chapter-gem-geometry.v1.json`
- `code/collection-presentation.js`
- `code/collection.html`
- `code/collection.js`
- `code/decks-model.js`
- `code/main-menu.css`
- `code/main-menu.js`
- `code/menu-entry.js`
- `code/menu-host.js`
- `code/menu-principal.html`
- `code/opening-order.js`
- `code/partie-test-1.html`
- `code/preparation-solo.js`
- `code/settings-page.css`
- `code/solo-ai-controller.js`
- `code/solo-ai-sacrifice.js`
- `code/solo-p8d-review.js`
- `code/solo-session.js`
- `docs/ALPHA_P8D_ASSET_PROVENANCE.md`
- `docs/ALPHA_P8D_GUIDE_RECETTE.md`
- `docs/ALPHA_P8D_MATRIX.md`
- `docs/ALPHA_P8D_MEDIA_MANIFEST.json`
- `docs/ALPHA_P8D_PROOFS.json`
- `docs/ALPHA_P8D_PROPOSITION_DECKS.csv`
- `docs/ALPHA_P8D_PROPOSITION_DECKS.md`
- `docs/ALPHA_P8D_REPORT.md`
- `tests/alpha-p7-ai-decks.test.mjs`
- `tests/alpha-p8c-avatar.test.mjs`
- `tests/alpha-p8d-burn.test.mjs`
- `tests/alpha-p8d-rampant.test.mjs`
- `tests/alpha-p8d-rules.test.mjs`
- `tests/alpha-p8d-unlocks-ai.test.mjs`
- `tools/audit-p8d-decks.mjs`
- `tools/check-p8d-workspace.mjs`
- `tools/verify-workspace.mjs`
