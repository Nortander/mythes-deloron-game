# ALPHA-P8G — Guide de recette Daddy

Ouvrir [l’index P8G](../code/alpha-p8g-review.html) dans le Firefox isolé habituel. Le vrai menu utilise les mêmes profils que P8F. Les liens `scenario=alpha-p8g-…` sont des états artificiels en mémoire : deck partiel, ressources imposées, vitesse normale, aucune progression durable. Un rechargement les réinitialise. Les valeurs 0/24/50 et 2500 des preuves de dos viennent d’un stockage jetable séparé, jamais d’un profil Daddy.

## 1. Premier accueil

Utiliser un stockage vide distinct pour [bienvenue.html](../code/bienvenue.html), sans effacer les profils existants. Vérifier les silhouettes PROFIL de Rohen et du Sombre entières, leurs pieds sur la même ligne, puis la sélection souris et flèches gauche/droite, Entrée/Espace. Essayer un pseudo vide, un pseudo valide et la création. Le choix de silhouette est conservé sans créer une fausse partie passée. Comparer à 1366×768 et au zoom Firefox réel 125 % après décodage des deux images.

## 2. Ashawe EDB000017

Dans Collection, rechercher EDB000017, ouvrir le détail ; dans le [témoin Ashawe](../code/partie-test-1.html?scenario=alpha-p8g-ashawe), observer la main, l’aperçu puis poser la carte et survoler le terrain. Source P8E inchangée, largeur et hauteur remplies par `cover`, foyer vertical 68 %. Les grandes cartes réservent 66 % à l’illustration. Ce compromis conserve davantage du corps et du bâton ; des extrémités de chevelure et, dans les vignettes carrées, davantage de source restent recadrées. Aucune bande unie/floutée ni extension graphique.

## 3. Invocations et dernier son

À volume d’effets audible, lancer : [Mage unique](../code/partie-test-1.html?scenario=alpha-p8g-ice), [Pixie trois copies](../code/partie-test-1.html?scenario=alpha-p8g-pixie), [une place](../code/partie-test-1.html?scenario=alpha-p8g-one-place), [deux places](../code/partie-test-1.html?scenario=alpha-p8g-two-places), [plein](../code/partie-test-1.html?scenario=alpha-p8g-full), [deux Mages distincts](../code/partie-test-1.html?scenario=alpha-p8g-two-mages). Pour les Mages, finir le tour après leur pose, sauf les deux déjà présents. Attendre la fin audible : S15 dure 3,581724 s. Les arrivées restent espacées d’environ 500 ms. Une lecture ne devient intermédiaire qu’à la prochaine arrivée effective de la même activation. Mute, arrière-plan et résultat gardent priorité ; aucun rattrapage au retour. Vérifier aussi un refus de lecture : la partie doit continuer.

Le mixage est borné : deux lectures par série, huit lectures d’invocation au total et huit autres effets. Les dernières lectures de séries indépendantes peuvent se chevaucher sans se tronquer. À saturation, une nouvelle requête est filtrée ; les dernières lectures protégées ne sont pas coupées. Le gain S15 ×0,7 et les préférences restent effectifs. Les intermédiaires conservent une queue de 900 ms avec fondu final de 80 ms, ou un fondu après la prochaine arrivée si celle-ci survient plus tard.

## 4. Prêtre impérial du soleil EN000013

[Main normale](../code/partie-test-1.html?scenario=alpha-p8g-priest) et [main de douze cartes](../code/partie-test-1.html?scenario=alpha-p8g-priest-full). Jouer le Prêtre : deux Boules de feu dans le premier cas, une seule lorsque le paiement de la carte ne libère qu’une place. Aucune notification spéciale de Zarrach ni son attente. Pulsation, création, coût et Initiative restent présents. Les preuves distinguent les chemins des deux propriétaires et le véritable contrôleur IA. Les doubles commandes se vérifient dans un Solo normal ; un appel concurrent direct au moteur de scénario ne reproduit pas le verrou Solo.

## 5. Nécrâne H000030

[Témoin Nécrâne](../code/partie-test-1.html?scenario=alpha-p8g-necrane). Poser, terminer ses tours pour créer les serviteurs liés, puis provoquer réellement son départ. La Vengeance retire les liés et accorde 1–3 Échos par serviteur selon son coût imprimé ; Nécrâne revient via sa Rune. Le Faucheur d’âmes conserve aussi ses propres deux Échos de Vengeance. Le grand message de dissipation disparaît, pas les événements ni ces effets. Comparer les deux camps et un départ sans lié.

## 6. Halos

Comparer repos, survol et focus Tab, à 100 % et 125 % : les quatre gemmes du Menu ; retour bleu, Collection verte, Paramètres ambre et Jouer orange dans la préparation ; chapitre accessible de Campagnes ; gemme de fin de tour ; fermeture dorée, emplacement de deck et choix possédé de galerie dans Collection. Les fonctions verrouillées ne deviennent pas actives. Aucun déplacement de contrôle, halo résiduel au départ de la souris ni lumière projetée sur le sol du Menu. Le traitement partagé ne modifie pas les zones de clic ni les sons.

## 7. Sanctuaire, essai graphique

[Menu P8G intégré](../code/menu-principal.html), [menu P8F conservé](../code/menu-p8f-comparison.html), à mêmes dimensions. Contrôler 1920×1080, 1920×947, 1366×768 et 125 % réel. Quatre clics : préparation Solo, Campagne, Collection, Paramètres, puis retour. Multijoueur et Statistiques restent indisponibles. MUS000023 garde son lecteur et son cycle entre menus ; MUS000018 reste propre à Convocation. Aucun nouvel audio.

Décor obtenu : **1672×941**, pas 4K. Logo : 2172×724 ; sertissage et quatre gemmes : 1254×1254. La recherche et la demande de source 4K n’ont pas fourni un décor de cette définition. Les textes, halos, gemmes et supports sont séparés. Les [sept dérivés](ALPHA_P8G_MEDIA_MANIFEST.json) et les originaux sont distincts. L’inspection technique n’est pas une validation esthétique : choix final Daddy attendu.

## 8. Dos et progression

Dans Collection, ouvrir un deck ou un nouvel emplacement, puis son dos. Cliquer ou activer au clavier un dos verrouillé : titre exact **DÉVERROUILLAGE**, condition de la colonne D du 24 décembre, progression à sa suite, rouge et blanc, Échap pour fermer. La possession et le dos choisi ne changent pas. Changer de profil et recharger pour vérifier la persistance.

- Victoires : résultat final unique, avatar du deck au départ, Solo et futur Multijoueur. Campagne, défaite, nul, recette et résultat rejoué ne donnent pas une victoire supplémentaire.
- Miracle de lumière : arrivées humaines effectives du propriétaire en **Partie contre l’ordinateur et Multijoueur uniquement**, selon l’arbitrage Daddy ; Campagne exclue. Les rendus et tentatives refusées n’incrémentent pas. Le raccord des retours/résurrections passe par l’arrivée réelle.
- 250 cartes : IDs différents possédés et obtenables, hors avatars et cosmétiques, convention Collection existante ; six exemplaires d’un ID ne font qu’une carte différente.
- Campagnes : tous les chapitres canoniques doivent être réellement terminés. Sélectionner le dernier ne suffit pas. Les campagnes sans liste achevée n’inventent pas un 0/1 fiable.

Les anciens profils n’ont pas d’historique reconstructible de victoires par avatar ni d’invocations. Migration additive `collectionProgress.version=1`, portée « suivis depuis… ; historique antérieur indisponible ». Les profils créés maintenant ont une couverture complète depuis leur naissance. Aucune rétro-attribution de dos n’a été ajoutée : l’information de progrès ne prouve pas qu’une récompense automatique existe. L’audit n’a trouvé que le dos initial attribué au départ ; prévoir séparément un mécanisme d’attribution idempotent après arbitrage.

## Preuves et réserves

Consulter le [rapport](ALPHA_P8G_REPORT.md), la [matrice](ALPHA_P8G_MATRIX.md) et le [registre des preuves](ALPHA_P8G_PROOFS.json). Les captures et clips lourds restent dans `.local/ALPHA-P8G-20261224-211253/`, hors Git. Les clips montrent Firefox à vitesse normale avec le son de ses vrais lecteurs, sans musique ajoutée, à cadence de captures variable autour de 5–7 images/s. Les tests de contrat ne remplacent pas une victoire jouée intégralement.

Les premiers échecs et reprises restent conservés. Réserve Firefox « Image corrupt or truncated. », limites de polices/autoplay et campagnes incomplètes maintenues. La pause temporaire de remise ne change pas la préférence musicale enregistrée.
