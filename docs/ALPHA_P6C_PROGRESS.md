# P6C — état de livraison, 4 décembre 2026

Corrections enregistrées localement :
- 884e51050858534d88ef56fc96d679b45d5937d3 : présentation des cartes, sélecteurs, halos, notifications et cadence IA.
- 239ac7a8b49e5aa21c0822673ab9d2ddde9a7f4c : arrêt propre de l’attente IA lorsqu’un tour est sauté.

La documentation et l’index accompagnent ces commits ; leur SHA final est consigné dans le rapport local.
Départ préservé : main 609250d47a2782fd2288d1cc4703aaa996cc6e9c, treize commits locaux antérieurs. Aucun push/fetch/tag/déploiement.

Preuves : .local/ALPHA-P6C-CORRECTIONS-20261204-140301.
Index : http://127.0.0.1:4173/code/alpha-p6-review.html.
Guide : docs/ALPHA_P6C_REVIEW.md. Arbitrages : docs/ALPHA_P6C_RULES.md.

44 tests ciblés PASS. Syntaxe initiale de 15 scripts et deux scripts classiques intégrés PASS ; les quatre scripts du complément « tour sauté » sont également vérifiés. Vérification du projet et HTTP PASS ; derniers contrôles et état Git dans le rapport.
Recettes natives : couleurs, huit variantes de choix à deux hauteurs, Vengeance 0/1/plusieurs, Anneau, trois branches zerbites, messages et sauvetages, ancien rendu réactif et frontières de légalité.
Films normaux : Anneau, soins, J/K/L, six tours NOV1 et sous-cas avec plusieurs sorts, deux annonces visibles avant la première action.
Le cas « démonstration pendant un tour sauté » est reproduit avant correction puis vérifié : arrêt stale-turn, aucune action périmée ; parcours normal des deux annonces vérifié à nouveau.
Le mouvement réduit est testé dans un profil Firefox séparé avec sa préférence réelle ; l’émulation seule n’avait pas appliqué le réglage.

Les erreurs et premières preuves insuffisantes sont conservées dans BROWSER.json et les fichiers INITIAL/AVANT.
Les premiers films du groupe ont été rejetés visuellement pour décalage et remplacés par des mesures de position et les films FINAL.
Les assertions historiques de cinq pulses de source et du marqueur de soin ont été adaptées aux changements explicites P6C, avec des assertions plus fortes de géométrie et de cycle.

Profil de recette comparé avant/après : inchangé. Aucun profil habituel utilisé pour ces essais.
À la reprise du soir, serveur et Firefox arrêtés ont été relancés. Trois pages finales : index P6C, Collection et IA NOV1 réinitialisée, cadence normale. PID serveur 13972, Firefox natif 17924, auxiliaire 13756. Les PID ne sont valables que tant que ces processus restent actifs.

Aucun correctif P6C identifié ne reste ouvert dans le périmètre de la recette décrite. La validation esthétique/ludique de Daddy reste en attente.
Réserve Firefox : « Image corrupt or truncated. », cause indéterminée, sans impact durable observé dans les essais réalisés. Erreurs conservées ; défaut non déclaré résolu, aucune nouvelle campagne générale.
