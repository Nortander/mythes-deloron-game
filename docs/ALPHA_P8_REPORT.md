# ALPHA P8 — rapport de livraison locale

Intégration des bruitages et correction Porte/Clef, réalisée les 14–15 décembre 2026 dans G:\Mythes-d-Eloron-Workspace. La recette d’écoute, visuelle et ludique finale revient à Daddy ; aucun PASS esthétique/sonore total n’est annoncé.

## Résultat et accès

[Ouvrir l’index P8](http://127.0.0.1:4173/code/alpha-p8-review.html), [Collection](http://127.0.0.1:4173/code/collection.html), [préparation Solo](http://127.0.0.1:4173/code/preparation-solo.html). Voir le [guide](ALPHA_P8_REVIEW_GUIDE.md), la [matrice exhaustive des 203 IDs](ALPHA_P8_MATRIX.md), la [couverture des 14 clauses](ALPHA_P8_COVERAGE.md), les [arbitrages complets](ALPHA_P8_RULES.md) et le [diagnostic Porte/Clef](ALPHA_P8_DOOR_KEY.md).

Les 203 originaux sont disponibles en préécoute. 202 chemins de déclenchement sont implémentés ; Récompense SOUNDS000019 reste préparé pour une fonction future. Ces statuts ne certifient pas une observation native de chaque association. 31 IDs distincts ont un playing observé dans les preuves natives sélectionnées, hors préécoute. Les 13 parcours UI vérifient les demandes correctes ; ils ne sont pas assimilés automatiquement à une lecture entendue. Aucune capacité d’écoute humaine pour Cody : balance finale à Daddy.

## Sources et médias

Export local lu le 14 décembre à 14:43:33 UTC : data/Jeu de cartes fantasy « Mythes d'Eloron » - export 14.12.2026.xlsx. SHA-256 : 2047d878fb540ccdc25b81abf68ca2a059a7ce40ac7b1109be31ad88f93a87ec, conforme à l’exemplaire demandé malgré le suffixe de téléchargement différent. Consultation Google Drive refusée (403) : aucune comparaison en ligne ni parité affirmée, aucun mélange de sources. C26 vide est remplacé par l’association H000032 explicitement autorisée ; Gabar Timoré n’est pas utilisé. Gorgones et076 corrigés, 14 AVS explicitement résolus, 120/S000014 et188/S000026 restent des Sorts.

203 fichiers exacts, 149 MP3 et 54 WAV, 15 828 173 octets. Aucun manquant ni nom non référencé ; 203 décodages WebAudio dans Firefox réel. Taille, empreinte, signature, durée et canaux figurent dans [le manifeste](../code/sounds-manifest.v1.json). decodedSampleRate est la fréquence du décodage WebAudio, potentiellement rééchantillonné, pas la fréquence de l’original. SOUNDS000024 et082 ont le même contenu binaire ; leurs fichiers et associations distinctes sont conservés. Aucun son converti, coupé, normalisé ou remplacé ; aucun XLSX ni corpus d’illustrations ajouté.

Gain initial individuel 0,8, volume général × effets × gain ; une voix à la fois, attente 1500 ms, démarrage borné à 2500 ms, fin durée + 1200 ms plafonnée à 60 s, maximum 8 lecteurs actifs. Duck musical ×0,65 pendant les voix. Ces valeurs sont proposées pour recette, sans certification à l’oreille. Le choix de piste utilise un aléatoire audio indépendant de celui du jeu.

## Porte/Clef : constat et correction

Avant : pose de Porte → addEntryToRuntimeZone deck/top → push, avec pioche depuis le dernier index : sommet systématique établi. L’extrait avant correction est conservé dans PORTE-CLEF-AVANT.html.txt. Après : floor(RNG natif×(N+1)), insertion sans mélange ni changement des occurrences déjà présentes ; bornes et chaque position testées pour N=0,1,7. Le choix à la pioche est uniforme parmi les Portes éligibles du terrain du piocheur, sans restriction à l’origine. Une seule réservation, revalidation du terrain/statut, une seule case libérée, tombes natives conservées. Gate unique à la pose réussie et à l’ouverture réelle. Sans Porte : Clef en main, silence, aucune action, conformément à l’arbitrage complémentaire.

Preuves NATIF-PORTE-CLEF-V2.json et NATIF-CLEF-SANS-PORTE-V2.json : deux propriétaires, multiples Portes, autre Porte que l’origine, positions fond/sommet, ordre et identités, actions et tombes. Une petite série de tirages n’est pas présentée comme preuve statistique d’équiprobabilité.

## Contrôles et preuves

181 tests réussis,0 échec,0 ignoré :143 historiques rejoués +38 nouveaux P8 (27 sons,5 musique,6 Porte/Clef). CONTROLES-FINAL.json et FINAL-unit.log conservent les commandes et sorties. Projet, médias strictement autorisés (15 historiques+92 interface+203 sons), HTTP, UTF-8, JSON, syntaxe JavaScript et6 scripts classiques HTML, diff, empreinte source et fichiers protégés contrôlés. Le catalogue, decks IA, description/charte, spécification chrono, Récolte et renderer Collection sont inchangés. match-music.js est modifié explicitement pour le chantier audio, pas déclaré immuable rétroactivement.

13 parcours UI Firefox : navigation/filtres/pagination/éditeur/enregistrement refusé/galerie verrouillée et possédée/Solo/profils/préférences live. 18 cas natifs rares : Vengeance, résurrection silencieuse, rune physique revenue, dégâts après réduction et seuils Avatar/provocation, quota Raith et trois résultats canoniques. Les fichiers UI-PORTABLE-V2/UI-FIREFOX-V2.json et NATIVE-RARE/NATIVE.json distinguent leur nature. Les statuts playing/ended/position proviennent de vrais lecteurs Firefox ; un play accepté seul n’est pas traité comme preuve de lecture.

Preuves natives représentatives : NATIF-VOIX-INTERCALATION-VISIBLE-V2.json, NATIF-INVOCATIONS.json, NATIF-INVOCATIONS-FIN-TOUR.json, NATIF-ETATS-V2.json, NATIF-SOIN-PLEINE-VIE-V2.json, NATIF-COMBATS.json, NATIF-COMBAT-HALLEBARDIER.json et NATIF-FAVEUR-ADVERSE-PUBLIQUE-V2.json. Les faits d’états, seuils et résultats rares sont annoncés comme montages. Le groupe réellement simultané est couvert par la politique audio, sans regroupement fondé sur la proximité temporelle.

Interruptions : effets désactivés, volume nul, refus play simulé, erreur média404 volontaire, mute pendant et arrière-plan ; les attentes sont levées. NATIF-FIN-PENDANT-INVOCATION.json confirme aussi le résultat canonique au milieu de015 : attente libérée, une défaite, musique arrêtée, aucun015 tardif. NATIF-DUCKING-VOLUME.json : volume35%→22,75% pendant la voix, passage utilisateur à20%→13%, puis20% à sa fin, même piste et position progressive ; mute manuel conservé lors du retour au premier plan.

Vraie partie Solo V3 : préparation → JOUER, deck natif60, IA Novice et cadence normale, animations1×, réglage temporaire30 tours par joueur dans le profil isolé. Aucun état de main/terrain/paquet imposé après le lancement ; commandes de jeu normales du côté humain.39 commandes, dont9 poses humaines réussies. Fin naturelle à60 tours au total,30 par joueur,50/50 PDV : un seul match nul013. Les sons des deux camps sont présents. Musique suspendue à5,843968s lors de la perte de premier plan, même source et même position à la reprise, puis progression ; chrono natif conserve ses règles et son budget. SOLO-NATUREL-V3-FINAL.json et P8-SOLO-RESULTAT-NATUREL.png. Les résultats victoire/défaite ont été vérifiés séparément par états imposés, sans inventer une nouvelle cause de fin.

## Échecs conservés et réserves

Tous les essais initiaux et erreurs restent dans le dossier de preuves ; aucune assertion retirée pour obtenir PASS. BROWSER.json, scripts datés et rapports intermédiaires conservent notamment : course de chargement des scénarios P8 (barrière corrigée), probe d’identité avant suivi natif (probe V2 corrigé), fixture UI58 cartes (composition réelle60), sélecteur radio mal employé, panneau technique interceptant le clic musical (réduit par son bouton natif), contrôle de revue exécuté avant scénario prêt (attente native rétablie). Une tentative de lecture Git a dépassé le tampon Node lors du découpage de commit ; tampon augmenté, sans modification de l’arbre de travail.

Le premier Solo partiel a montré qu’un changement de fenêtre peut laisser document.hidden faux dans ce Firefox. La définition d’arrière-plan tient maintenant compte de hidden OU perte de focus ; la preuve naturelle V3 vérifie réellement la pause musicale et les lecteurs vides. Les premiers échecs et la preuve FOCUS-NATIF-FIREFOX.json sont conservés. Le premier essai visible de répliques avait chargé le scénario par défaut ; seul V2 avec assertion de scénario est retenu positif. Trois404 sur SOUNDS000015.wav proviennent uniquement de l’interception volontaire d’échec média.

Réserve Firefox maintenue : « Image corrupt or truncated. », réapparu le 14 décembre à 15:33:30 UTC sur alpha-p8-key, cause indéterminée, sans impact durable observé dans les essais terminés. Aucune enquête générale ni résolution annoncée. Refus autoplay : branches d’échec/reprise testées par simulations contrôlées ; aucun nouveau refus natif après correction reproduit pour fermer la limite antérieure. Source en ligne inaccessible (403). Comportement préexistant d’Envoûteuse hors périmètre, Zarrach inchangé. Pas de validation humaine de tous les volumes ou de chaque déclencheur individuel.

L’interruption de quota a bloqué une lecture d’état/PID le 14 décembre ; l’action n’avait pas été exécutée (échec du contrôle automatique, pas rejet de sûreté). Reprise autorisée le 15 décembre : vérification Git, réouverture serveur et Firefox isolé, sans nouvelle campagne de jeu.

## Git, profil et remise

Départ : main et origin/main sur 44b913db710abdde6e0210abd0f0ec75179751d3, arbre propre. Commits locaux réalisés avant le lot de preuves :

~~~text
5ce4ade feat: inventorier les 203 sons et etablir le service audio P8
d24b4bc feat: sonoriser les resultats des interfaces existantes
1ec6702 feat: relier les sons aux faits du moteur et aux attentes natives
202160a fix: inserer la Clef uniformement et ouvrir une Porte eligible aleatoire
~~~

Le dernier lot local ajoute la documentation, les outils de recette et les liens de revue. Son SHA, l’état final et les PID réellement observés sont consignés dans [HANDOFF.json](../.local\ALPHA-P8-20261214-154247/HANDOFF.json) et ETAT-GIT-FINAL.json, après commit ; aucun push, fetch, tag, déploiement ou changement d’identifiants. [Liste exhaustive des fichiers modifiés](../.local\ALPHA-P8-20261214-154247/FICHIERS-MODIFIES.json).

La restauration du profil de recette compare l’ensemble des données au snapshot d’avant P8, hors numéro de révision qui augmente par l’écriture native. Profil personnel jamais ouvert ni modifié. HANDOFF-BROWSER.json consigne les trois pages statiques, lecteurs actifs/attentes à0, aucune partie/IA/horloge ni musique en cours. Les contrôles finaux de remise et les PID sont lus sur les processus vivants, pas repris des fichiers périmés de la veille.

Dossier de preuves : .local\ALPHA-P8-20261214-154247. Pas de question de règle restante ; balance et recette finale à Daddy.
