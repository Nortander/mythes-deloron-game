# ALPHA-P8C â€” rapport local de revue

Les sept corrections et la page Campagnes sont intÃ©grÃ©es pour revue locale. Les quatorze avatars dÃ©marrent en Novice avec leurs compositions et leurs identitÃ©s ; Zahaar et Isgrimm ont Ã©tÃ© relancÃ©s aprÃ¨s les corrections en ligne de Daddy. Les 56 chapitres canoniques ne sont pas dÃ©clarÃ©s jouables : leurs scÃ©narios, decks, rÃ©cits et rÃ©compenses restent Ã  fournir. Aucun push ni dÃ©ploiement.

## Ã‰tat initial et sources

Workspace exclusivement `G:\Mythes-d-Eloron-Workspace`. DÃ©part propre sur main, HEAD `63e571f170ae9b784e3987665a36417a5a485476`, neuf commits locaux devant le distant connu `44b913db710abdde6e0210abd0f0ec75179751d3`. Destination vÃ©rifiÃ©e : Nortander/mythes-deloron-game. Aucun fetch, reset, amend, rebase, tag ou changement dâ€™identifiants. Les commits P8/P8A/P8B sont conservÃ©s.

La commande P8C, le canon et les quatre maquettes ont Ã©tÃ© lus avant intÃ©gration. Canon conservÃ© sans rÃ©Ã©criture dans `ME-ARCH-PAGE-CAMPAGNES-ARBITRAGES.md`. Source principale du 18 dÃ©cembre vÃ©rifiÃ©e par empreinte ; document IA en ligne prÃ©fÃ©rentiel, 129 compositions dÃ©sormais rÃ©fÃ©rencÃ©es. La matrice dÃ©taille les 19 admises, les deux anciens Mage du Cercle et les 108 ajouts en attente. Les six Rohen historiques sont conservÃ©s. Les deux derniÃ¨res modifications source sont documentÃ©es dans SOURCE-CORRECTIONS-FINALES.json.

## Chantiers

| Chantier | Ã‰tat, cause et changement | Preuve principale |
|---|---|---|
| A1 Silhouettes/profils | CorrigÃ© : dimensions et marges transparentes diffÃ©rentes, mÃ©tadonnÃ©es anciennes pour variantes -2. Mesures par rÃ´le et cadrage non destructif centralisÃ©, hauteur/ancrage cohÃ©rents ; AVP inchangÃ©s. | Deux planches 14 avant/aprÃ¨s, AVATARS-NATIVE-RENDU.json |
| A2 Ã‰rÃ©on | CorrigÃ© : coordonnÃ©es/transition hÃ©ritÃ©es du support transformÃ©. Portail public hors plateau transformÃ©, cadrage viewport, entrÃ©e/maintien 3000 ms/sortie, file native et annulation. Aucun son ajoutÃ© ni recto privÃ© rÃ©vÃ©lÃ©. | Deux clips, complÃ©ment deux camps/chaÃ®nes/zoom/resize et Solo iframe |
| A3 LÃ©tal IA | CorrigÃ© : lâ€™ancienne conservation de terrain pouvait prÃ©cÃ©der le gain. Preuve publique bornÃ©e prioritaire avant heuristiques, actions natives et rÃ©Ã©valuation. Effets inconnus exclus ; pas dâ€™optimalitÃ© gÃ©nÃ©rale. | IA-PASSIFS-NATIFS-P8C*.json et tests tactiques |
| A4 Quatorze avatars | RaccordÃ© : import/couverture/identitÃ©s et capacitÃ©s manquantes. CoÃ»ts Undergast/Isgrimm/FlÃ»te, ShÃ¢r, Ianna et Main dâ€™argent reliÃ©s au moteur. Uram dÃ©pend volontairement du vol ; autres limites signalÃ©es. | Matrice 14, lancements/actions 1Ã—, audits de paiement natifs |
| A5 Musique menus | CorrigÃ© : pause de recette distincte de pause explicite, refus rÃ©essayÃ© au premier geste rÃ©el, et course lecture/focus pendant navigation corrigÃ©e. Un lecteur, prÃ©fÃ©rences live, aucun contournement autoplay. | MUSIQUE-MENUS-NATIVE-P8C.json et tests musicaux |
| A6 Igor | CorrigÃ© : pulsation des crÃ©ations raccordÃ©e Ã  la couleur Non-affiliÃ©s native #e06080, par occurrence et synchronisÃ©e avec 015 ; prÃ©paration et limites de places conservÃ©es. | Clip natif avec signal audio ; cinq cas complÃ©mentaires rÃ©els |
| A7 DÃ©placement instantanÃ© | CorrigÃ© : choix stratÃ©gique selon statistiques courantes, capacitÃ©, menace publique, blessures et espace de retour ; protÃ©gÃ©/illÃ©gal/sans bÃ©nÃ©fice Ã©cartÃ©s. Le lÃ©tal certain reste prioritaire. | Cas fort/utile/abstention natifs ; critÃ¨res et lÃ©galitÃ© testÃ©s |
| B Campagnes | Page commune livrÃ©e : 14 axes Ã— 4 chapitres, ordre horaire, gemmes et liserÃ©s, narrateur/GIF stable, parchemin, scroll, clavier, verrous, progression/idempotence et frontiÃ¨re moteur explicite. Contenus canoniques manquants visibles. | Sept Ã©tats UI, unitÃ©s de progression et rÃ©sultat/retour natif artificiel |

Ianna : une fois pendant son propre tour, confirmÃ© par Daddy. Main dâ€™argent : lâ€™attaque annulÃ©e est consommÃ©e, vÃ©rifiÃ© Ã  lâ€™instant de lâ€™annulation. Le parchemin vertical a Ã©tÃ© crÃ©Ã© Ã  la demande explicite de Daddy Ã  partir du visuel ; prompt, rÃ©fÃ©rences, empreinte et provenance sont consignÃ©s. 49 mÃ©dias exactement ajoutÃ©s, originaux conservÃ©s ; aucune allowlist assets/**.

## Campagnes : frontiÃ¨res et donnÃ©es manquantes

Le chapitre accessible et le chapitre prÃªt Ã  lancer sont deux Ã©tats distincts. Rohen est accessible Ã  0/56 ; JOUER explique lâ€™absence de contenu et conserve MUS000023. Les 56 chapitres ont une configuration manquante, aucun rÃ©cit canonique improvisÃ© et aucune rÃ©compense Ã©conomique inventÃ©e. Hiver/PhÃ©nix sont annoncÃ©s seulement. Hiver12/Lena et les progressions avancÃ©es sont des fixtures en mÃ©moire, signalÃ©es en bleu gris-blanc.

Le contrat fixed-decks-v1 valide deux decks de 60 cartes et des rÃ¨gles explicites ; les conditions non raccordÃ©es sont refusÃ©es. Session/profil/campagne/chapitre sont vÃ©rifiÃ©s avant rÃ©sultat. Le vrai rÃ©sultat natif, testÃ© sur une position artificielle annoncÃ©e, dÃ©clenche un reÃ§u idempotent et le retour 1/56 ; le profil stockÃ© demeure identique. Le retour attend sa transaction. Aucune rÃ©compense rÃ©elle ni son de rÃ©compense au simple dÃ©verrouillage. MUS000018 rÃ©servÃ© au contexte explicite Convocation en partie ; MUS000023 reste sur la page.

Ã€ fournir : configurations/scÃ©narios et decks des 56 chapitres, rÃ¨gles particuliÃ¨res explicites, rÃ©cits dÃ©finitifs, rÃ©fÃ©rences et rÃ¨gles dâ€™attribution des rÃ©compenses ; roster/structure dÃ©finitifs des campagnes futures si elles deviennent disponibles. Choix dâ€™ergonomie rÃ©visables et format de stockage sont documentÃ©s dans le contrat.

## VÃ©rification et rÃ©serves

200 tests de rÃ©fÃ©rence rÃ©ellement exÃ©cutÃ©s avant modification ; 230 tests rÃ©ussis dans la suite finale. Les trois parcours de rÃ©gression P8B (13/11/9 cas) sont rejouÃ©s, distincts des captures natives Ã  vitesse normale. Les contrÃ´les projet, syntaxe (dont six blocs classiques), UTF-8/JSON, 49 empreintes/casse/dÃ©codages, 55 URL passent ; diffcheck propre hors deux sauts Markdown du canon. Les 354 anciens mÃ©dias/data suivis restent inchangÃ©s.

Les erreurs initiales et journaux sont conservÃ©s, sans assouplissement des assertions pour masquer un dÃ©faut. RÃ©serves Â« Image corrupt or truncated. Â», polices et autoplay maintenues avec leurs contextes. Le refus contrÃ´lÃ© nâ€™est pas prÃ©sentÃ© comme un refus natif. Lâ€™Ã©coute et lâ€™acceptation esthÃ©tique/ludique restent Ã  Daddy. Aucun PASS global de campagne finalisÃ©e ni des 108 nouveaux decks.

## Remise et commits

[Guide](ALPHA_P8C_REVIEW_GUIDE.md) Â· [Matrice](ALPHA_P8C_MATRIX.md) Â· [Couverture et incidents](ALPHA_P8C_COVERAGE.md) Â· [Contrat](ALPHA_P8C_CAMPAIGNS_CONTRACT.md) Â· [Provenance du parchemin](ALPHA_P8C_ASSET_PROVENANCE.md).

Les SHA complets des commits locaux, fichiers changÃ©s, Ã©tat Git final, restauration du profil de recette et PID vÃ©rifiÃ©s sont consignÃ©s aprÃ¨s commit dans [RAPPORT-FINAL-P8C.md](../.local/ALPHA-P8C-20261218-235153/RAPPORT-FINAL-P8C.md), sans autorÃ©fÃ©rence de commit documentaire. Le serveur et quatre onglets isolÃ©s restent disponibles : index P8C, Campagnes normale, Collection, prÃ©paration Solo. Pas de partie, IA, horloge ou file audio active ; pause musicale temporaire de remise sans changement des prÃ©fÃ©rences. Un clic ordinaire de navigation reprend lâ€™Ã©coute autorisÃ©e. Livraison strictement locale, sans push.

Diffcheck brut : deux alertes de blancs de fin de ligne aux lignes 4/5 du référentiel canonique (sauts de ligne Markdown déjà présents dans le document fourni). Le canon est conservé à l’identique ; ces alertes restent dans DIFF-FINAL-BRUT.log. Le contrôle de tous les autres fichiers ne signale aucun blanc fautif. Aucun réglage Git permanent n’a été modifié.

Commit d’implémentation local : `2f30d4030dc506364eab48fbceef89b0c64e2ba7` (95 fichiers ciblés). Le SHA du complément documentaire figure dans le rapport de remise local lié ci-dessus.
