# P8 — diagnostic Porte/Clef

Avant correction, la pose de S000007 appelait `addEntryToRuntimeZone(opponent, 'deck', keyEntry, {position:'top'})`. Cette voie ajoute par `arr.push`, tandis que la pioche parcourt le paquet depuis son dernier index : la Clef créée arrivait systématiquement au sommet. Le constat repose sur le chemin exécuté, pas sur une petite série de pioches. Extrait avant : `.local/ALPHA-P8-20261214-154247/PORTE-CLEF-AVANT.html.txt`.

Après correction, le paquet natif est suivi par ses identités puis `insertStoneKey` choisit `floor(random() * (N+1))` et insère par splice à cet index. Chaque position de 0 à N correspond à un intervalle de même largeur du RNG natif. Aucun mélange ni appel audio au RNG. Les cartes déjà présentes restent dans le même ordre et gardent leurs identités. N=0 et N=1 sont couverts par les tests.

L’éligibilité de Clef ne dépend plus de sa Porte d’origine. La résolution choisit une seule Porte active, non réservée, sur le terrain du piocheur, uniformément parmi la liste. Une réservation empêche une deuxième Clef de prendre la même Porte ; la résolution revalide activité et terrain. La Porte et la Clef suivent les tombes natives prévues ; seule la case choisie est libérée.

Le son Gate est émis à la pose réussie et à l’ouverture effectivement réalisée. Sans Porte, la Clef suit le chemin de pioche ordinaire et reste en main, selon l’arbitrage de Daddy ; aucun coût d’action, choix bloquant ou son Gate. La garde native de main pleine est conservée.

Preuves après : `tests/alpha-p 8-door-key.test.mjs` (6 cas déterministes) ; `.local/ALPHA-P8-20261214-154247/NATIF-PORTE-CLEF-V2.json` (deux propriétaires, plusieurs Portes, Clef d’une autre Porte, bornes fond/sommet, tombes/actions/identités), `NATIF-CLEF-SANS-PORTE-V2.json`. Le premier probe a comparé une identité avant son suivi natif ; l’erreur d’instrumentation est conservée et le probe V2 initialise ce suivi avant de comparer. Les assertions d’ordre et d’identité n’ont pas été retirées.
