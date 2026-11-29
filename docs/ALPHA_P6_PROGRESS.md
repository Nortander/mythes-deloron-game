# ALPHA-P6 — progression et reprise

Workspace autorisé : `G:\Mythes-d-Eloron-Workspace`. Jalon publié de départ : `4571cdb55d24632a034b63424c4ef480955f5ec4`. P6 ne comporte aucune autorisation de publication.

## Réalisé

- Sources corrigées lues sans modification ; trois empreintes revérifiées. Les 14 feuilles en ligne ont été relues, valeurs et formules, avec révision stable `2026-11-28T16:41:41.178Z`. 16 compositions remplies et 152 blocs vides exclus. Les corrections de composition ont été faites par Daddy, sans substitution automatique.
- Cinq fichiers de données précisément autorisés sauvegardés et retirés ; sauvegardes conservées, tailles et SHA-256 revérifiés. Aucun nettoyage global.
- 24 nouvelles cartes : donnée, rendu et effets natifs intégrés. 339 cartes obtenables ; cartes générées distinctes. Anciennes modifications de coûts/maxima/factions limitées aux champs explicitement autorisés. Deux anciens Ogres de contexte raccordés avec leurs sources ; aucune dotation nouvelle.
- Récolte suit le document fonctionnel de Daddy, versionné inchangé. Anneau/Gabar/Ombre/Sombre affaire, L’Étranger, Choc renforcé et Zahaar suivent les derniers arbitrages. Les recettes zerbites contraignent uniquement la branche générée, avec hasard natif pour les autres effets.
- 20 recettes dans `code/alpha-p6-review.html`, 24 IDs nouveaux couverts, trois distincts maximum par lien. Rechargement = réinitialisation de la fixture. Le sélecteur de scénario affiche les recettes et les graines sont enregistrées.
- Première IA locale Novice, recette Rohen NOV1, graine 61009. Six tours, mélange reproductible, paiement/attaques natifs, évaluation sans consommer le hasard moteur, plateau plein et annulation pendant la cession de main vérifiés. Aucun service externe.
- Audit borné des 16 decks avec paiements et productions natifs, séquences simultanées et six emplacements incluant la réserve d’Échos. Détail JSON/CSV, cartes générées explicitement suivies et cas non déterminés conservés.

## Vérifications et réserves

37 tests de cœur P3/P4/P5/P6 réussis, douze groupes natifs de cartes réussis, huit cas de régression des profils réussis à la reprise, vérifications de projet/HTTP/syntaxe réussies. Les 24 aperçus ont été rouverts ; images originales décodées et instantané complet du profil de recette strictement inchangé. Captures 1920×947 et 1920×900, sans assimiler cette inspection à l’approbation esthétique de Daddy.

Arbitrage complémentaire du 29 novembre : Récolte suit la Nourriture effectivement utilisée par le paiement. Si un paiement légal complet sans Nourriture est possible, le moteur le choisit par défaut ; les minima alimentaires obligatoires restent applicables. Daddy confirme explicitement que cette priorité vaut aussi pour une alternative en Échos : les Échos choisis sont consommés normalement. Le résolveur existant est réutilisé, sans modifier la disponibilité réelle affichée ni les règles d’éligibilité. Sept cas de paiement et trois poses natives sont couverts par `tests/alpha-p6-harvest-payment-native.mjs` ; les recettes B4/B5 emploient des Approvisionnements normaux dans la limite de six emplacements. Les 24 contrôles natifs de coût, les cycles de Récolte, six tours de l’IA et l’audit des 16 decks ont été rejoués après ce changement. L’export et le document fonctionnel de Daddy restent inchangés ; l’arbitrage est séparé dans le fichier dédié.

La réserve Firefox « Image corrupt or truncated. » reste ouverte : cause indéterminée, sans impact durable observé. Le premier contrôle P1 a aussi relevé une erreur transitoire `document.body is null`, conservée ; sa reprise ciblée a réussi sans correctif ni changement d’assertion. Les échecs de capture/polices lorsque Firefox était masqué et les erreurs initiales de tests restent dans les preuves. Ne pas annoncer une recette entièrement PASS sans réserve.

## Limites et suite

Validation humaine des 24 cartes et des recettes encore en attente. Les 16 compositions restent conservées, mais leur couverture complète n’est pas certifiée : six anciennes cartes de ces decks manquent de données natives et plusieurs définitions de paiement canoniques sont absentes ou spéciales. Un témoin de paiement n’établit pas à lui seul une chaîne générée, un prérequis dynamique ou une fiabilité de pioche. Le résultat borné ne prouve jamais l’impossibilité générale. Randall demande 4 Aria alors que les sources directes de Rohen NOV1 fournissent au plus 3 ; aucune composition n’a été modifiée pour masquer l’alerte.

L’IA est un premier socle. Les quatorze avatars, toutes les activations et toutes les décisions anciennes ne sont pas certifiés. Son budget borne les décisions entre résolutions ; il n’interrompt pas brutalement une animation native déjà engagée, qui peut attendre la visibilité de Firefox. Le parcours complet reste à raccorder et à soumettre à Daddy. Solo « Jouer » demeure indisponible, sans récompense, résultat sauvegardé ni mutation des profils habituels.

## Dossier de preuves et reprise

Tout est conservé sous `.local/ALPHA-P6-20261128-164519/` :

- `RAPPORT-FONCTIONNEL.md`, `GUIDE-REVUE.md`, `WORK_STATE.json` ;
- `NETTOYAGE-MANIFESTE.json`, `RECUPERATION.md`, `data-backup/` ;
- `sources/`, `ASSETS-24.json`, inventaires et comparaisons avant/après ;
- `AUDIT-RESSOURCES-FINAL.json`, `AUDIT-RESSOURCES.csv`, `AUDIT-SYNTHESE.md` ;
- `INVENTAIRE-MOTEUR.json`, `ETAT-IA.md`, preuves natives et captures ;
- `COMMITS-LOCAUX.json`, `ETAT-FINAL.json` pour les SHA et PID exacts de remise.

Index : `http://127.0.0.1:4173/code/alpha-p6-review.html`. Démonstration : `http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-ai-rohen`. Premier scénario simple : `http://127.0.0.1:4173/code/partie-test-1.html?scenario=alpha-p6-hutte`.

Ne pas réutiliser les anciens PID sans contrôle. Ne pas réinitialiser le stockage de recette, effacer les erreurs, élargir les médias Git ou pousser ces commits sans nouvelle commande.
