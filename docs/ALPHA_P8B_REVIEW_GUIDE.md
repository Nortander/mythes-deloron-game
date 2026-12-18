# ALPHA P8B — guide pratique

Livraison locale pour revue de Daddy. [Index P8B](http://127.0.0.1:4173/code/alpha-p8b-review.html), [Collection](http://127.0.0.1:4173/code/collection.html), [préparation Solo](http://127.0.0.1:4173/code/preparation-solo.html).

Le Firefox de recette utilise une base isolée. Sa dotation et ses paramètres temporaires sont restaurés à la remise ; aucun gain dans le profil personnel. Les 22 liens de l’index imposent seulement un montage en mémoire. Les ressources du Collecteur ×20, statistiques de combat, quatre Larrons de Pillage et cartes du paquet de Pierres sont des supports annoncés. Les règles et l’IA des parties normales ne reçoivent pas ces états.

## Écouter

L’index possède « Écouter / mettre en pause la musique des menus » et un bouton de préécoute par son. À la remise, les trois onglets sont muets manuellement, sans désactiver les préférences sauvegardées. Le bouton de musique de chaque page permet de reprendre. Garder la fenêtre visible pour les animations et le son ; un onglet masqué se tait. Une permission audio refusée par Firefox exige un geste sur ce bouton, pas une modification d’identifiants ou de réglages du navigateur.

La préécoute vérifie le fichier, pas l’événement de jeu. Le catalogue indique requested (demande), started (événement playing réel), play-accepted (promesse de lecture acceptée), ended (fin réelle). L’écoute, le confort et la balance restent à Daddy.

## Gestes à vérifier

| Montage | Action et résultat attendu |
|---|---|
| Clics de tour | Le lien permet le clic humain 021. Pour « Tour adverse », lancer un vrai Solo : un clic refusé donne uniquement 014 ; les clics rapprochés sont écartés sans rattrapage. Une expiration ne donne pas 021. |
| Quatre combats | Cliquer le serviteur du bas, puis la cible du haut. 007/008/009/200 selon les pertes directes ; le son commence pendant le flash d’impact. Les statistiques sont imposées. |
| Avatar | Cliquer le serviteur du bas puis le portrait adverse. L’attaque sonne pendant l’impact ; une seule variante de provocation suit, si le seuil réel le permet. |
| Igor | Poser Igor. Deux Élémentaires arrivent séparément ; pulsation de leur propre faction au playing de 015, seconde arrivée après sa fin. Ils se préparent et ne peuvent pas attaquer. |
| Mage de guerre | Poser le Mage ; la combinaison froide/Embrasement donne uniquement 002, au compteur. |
| Embrasement | Ouvrir « Recette P8B » : Appliquer puis Rafraîchir seulement l’affichage (silencieux), puis Renouveler (003). Ce sont des commandes d’état natives annoncées, pas un sort de carte complet. |
| Pillage | Jouer S000014 : 120 commence à l’acceptation, avant les arrivées. Les quatre Larrons déjà en place sont des supports du montage. |
| Éclaireur / Naingociant | Poser la carte. Une vraie occurrence rejoint la main depuis le deck ; charte de la carte tirée, ou Approvisionnement pour le Naingociant. Aucun message de succès supplémentaire. |
| Pierres de communication | Jouer S000019 puis terminer trois tours propriétaires. Au troisième début : quatre cartes au total ; seule chacune des trois supplémentaires reçoit la pulsation Sort. Les deux messages d’ambiance ont le texte demandé. |
| Gabar 1 à 4 | Poser la forme concernée. Le panneau P8B montre evolution-inserted, index et longueur ; l’extrémité de fin du tableau est le sommet. Un tirage au sommet est valide. |
| Golem | Utiliser le bouton annoncé de dégâts natifs ou un sort légal. Son emplacement est libéré pour sa Vengeance ; les Élémentaires remplissent uniquement les places libres. |
| Éréon normal | Finir le tour pour faire piocher l’adversaire : activation publique avec carte et message, aucun nouveau son d’Éréon. |
| Éréon / Quête | Jouer Quête magique : même confirmation publique. Le silence d’Éréon est intentionnel. |
| Tueur à gages | Poser H000046 : 3/1, coût 2 dans le groupe Sélène/Fer/Aria, Camouflage natif. Le second montage montre son interaction avec Vigilance. |
| Visuels | L’index présente profils/silhouettes -2 pour 009/013/014, et conserve -1 en variantes. AVP, AV et AVS restent distincts. |

Une création pendant le tour adverse respecte la préparation native : elle reste « Se prépare » pendant son premier tour propriétaire, nettoyée à la fin de celui-ci ; elle peut attaquer à la fenêtre propriétaire suivante. La résurrection et la transformation gardent leurs exceptions existantes.

Pour H000046 dans la Collection, « Toutes » permet de voir la carte sans l’octroyer. Une dotation H000046 ×4 et un deck de recette ont servi uniquement dans la base isolée pendant le parcours ; ils sont retirés par restauration à la remise.

## Preuves à vitesse normale avec audio

Répertoire : [.local/ALPHA-P8B-20261218-144052](../.local/ALPHA-P8B-20261218-144052/). Les WebM finaux sont P8B-COMBAT-IMPACT-FINAL, P8B-AVATAR-PROVOCATION, P8B-INVOCATIONS-IGOR, P8B-COMPTEUR-CHAUD-FROID, P8B-PILLAGE-LANCEMENT, P8B-ECLAIREUR-PIOCHE, P8B-EREON-PUBLIC-SILENCE et P8B-EMBRASEMENT-RENOUVELLEMENT. Leurs JSON CAPTURES-AV* conservent les frames, temps réels, playing/ended et signal audio mesuré.

Ces captures associent les images réelles du navigateur et les sorties de ses lecteurs audio natifs, avec la même horloge MediaRecorder. Animations à 1×, aucun montage accéléré. Les images sont acquises autour de 8–10 fois par seconde ; la cadence annoncée par le conteneur ne prouve pas 60 images distinctes par seconde. La présence d’une piste et d’un signal audio ne remplace pas l’écoute humaine. Les premiers essais invalides restent identifiés dans le rapport.

SOLO-P8B-FINAL.json décrit un extrait normal de dix tours individuels observés, dix commandes humaines natives dont six poses, une expiration et les actions IA. Il ne s’agit pas d’une partie complète. Préparation → JOUER, pioche normale et graine créée par le lancement, aucun état de jeu imposé après le lancement. Deux pioches d’Éclaireur IA sont présentes avec verso et identité masquée dans la trace, ainsi qu’une pioche humaine. Retour par Précédent vers la préparation : arrêt de l’IA/horloge/lecteurs, puis nouveau cycle MUS000023 à zéro. Les résultats terminaux sont couverts séparément par les 18 cas natifs P8 rejoués.

La campagne n’est pas créée. MUS000018 reste inéligible en Solo, multijoueur et contexte de campagne absent/inexact ; seul mode campaign avec campaignId guerre-de-la-convocation le rend éligible. MUS000023 reste réservé aux menus.

Voir le [rapport](ALPHA_P8B_REPORT.md), la [matrice sonore](ALPHA_P8B_MATRIX.md) et la [couverture](ALPHA_P8B_COVERAGE.md). Les erreurs Firefox et la réserve autoplay sont conservées ; aucune recette entièrement PASS ni validation à l’oreille n’est annoncée.