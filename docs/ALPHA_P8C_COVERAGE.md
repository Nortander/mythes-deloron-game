# P8C â€” couverture et limites de preuve

Preuves locales : `.local/ALPHA-P8C-20261218-235153`.

| Nature | ExÃ©cution | Preuve |
|---|---|---|
| RÃ©fÃ©rence avant modifications | 200 tests effectivement rejouÃ©s, sans Ã©chec | BASELINE-200.json/log |
| Suite finale | 230 tests, 230 rÃ©ussites : rÃ©fÃ©rence adaptÃ©e aux exigences + 27 tests P8C + 3 cas musicaux | UNIT-FINAL-REFERENCE.json/log |
| RÃ©gressions P8B fonctionnelles | 13 + 11 + 9 cas dans Firefox ; accÃ©lÃ©ration/silence dÃ©clarÃ©s | REGRESSIONS-P8B-REJOUEES.json, sous-dossiers p8b-* |
| Quatorze lancements rÃ©els | PrÃ©paration â†’ session Solo â†’ actions IA Ã  1Ã—, rectos adverses privÃ©s | NOVICE-14-CONSOLIDE.json ; corrections tardives NOVICE-CORRECTIONS-NATIVES.json |
| Tactique et passifs | LÃ©tal Novice/Cercle, exact, Rempart, prÃ©paration, rÃ©duction ; S56 fort/utile/abstention ; Ianna et Main dâ€™argent | IA-PASSIFS-NATIFS-P8C*.json, MAIN-ARGENT-CONSOMMATION-NATIVE.json |
| Paiement/passifs natifs | CoÃ»ts Rohen/Undergast/Isgrimm/FlÃ»te ; Choc mental de ShÃ¢r avec tirage de fixture explicite | AVATARS-COUTS-SHAR-NATIFS.json |
| PrÃ©sentations | Deux captures Ã‰rÃ©on + Igor avec audio, vitesse native ; deux camps, mute, chaÃ®nes, main pleine, redimensionnement | CAPTURES-AV-P8C.json, PRESENTATIONS-COMPLEMENT-P8C.json, EREON-SOLO-IFRAME-NATIF.json |
| Musique des menus | Autostart observÃ©, navigation/historique, pause de remise levÃ©e par geste, profils/live/volume zÃ©ro/arriÃ¨re-plan ; refus NotAllowed contrÃ´lÃ© | MUSIQUE-MENUS-NATIVE-P8C.json |
| Campagnes | 0/1/4/16/55/56, Hiver12, clavier/verrou/quota, GIF/carte stables, historique/musique, 1366 | CAMPAGNES-UI-NATIVE.json et CAMPAGNES-FINAL-*.png |
| FrontiÃ¨re de campagne | Lancement explicite, vrai rÃ©sultat natif et retour 1/56 en fixture, profil identique | CAMPAGNE-NATIVE-RESULTAT-RETOUR.json |
| Projet | Verify, smoke, syntaxe JS et six blocs classiques HTML, UTF-8/JSON, 49 mÃ©dias SHA/casse/dÃ©codage, 55 URL HTTP, diffcheck hors deux sauts Markdown du canon | CONTROLES-FINAL-P8C.json, MEDIAS-DECODE-FINAL.json |

## Incidents conservÃ©s

Tous les essais en Ã©chec sont conservÃ©s avec leurs journaux. Le premier Ã‰rÃ©on entrait hors champ Ã  cause dâ€™une transition hÃ©ritÃ©e ; les assertions de cadre/durÃ©e sont conservÃ©es aprÃ¨s correction. Les premiÃ¨res lectures de parcours Novice Ã©taient prises avant rÃ©solution des actions ; la reprise attend le retour natif effectif. Un faux tÃ©moin Protectroll et une mesure dâ€™attaque aprÃ¨s remise Ã  zÃ©ro du tour ont Ã©tÃ© corrigÃ©s dans les montages ; la consommation de Main dâ€™argent est maintenant mesurÃ©e Ã  lâ€™instant natif de lâ€™annulation.

La premiÃ¨re reprise musicale a reproduit une course entre lecture en attente et perte/reprise de focus pendant navigation ; elle est corrigÃ©e et possÃ¨de un test ciblÃ©. Un profil de recette clonÃ© avec un propriÃ©taire de deck incohÃ©rent a Ã©tÃ© refusÃ© par la validation inchangÃ©e ; le montage temporaire utilise dÃ©sormais une liste de decks vide et le profil initial est restaurÃ©.

Une commande de test trop large a inclus des tests de navigateur P1/P2/P4/P5 non prÃ©vus et un dÃ©lai dâ€™attente ; seul son arbre de processus a Ã©tÃ© arrÃªtÃ©, trace UNIT-GLOB-HORS-PERIMETRE-INTERROMPU.log conservÃ©e. La suite finale utilise la liste explicite des 200 tests de rÃ©fÃ©rence et les ajouts P8C. Lâ€™assertion historique limitant toutes les rÃ©fÃ©rences Rohen Ã  six est adaptÃ©e Ã  lâ€™ajout de quatre rÃ©fÃ©rences source non admises ; les six compositions historiques restent comparÃ©es intÃ©gralement Ã  la source P7. Le premier contrÃ´le HTML a traitÃ© Ã  tort un script classique comme un module ; la compilation finale respecte son mode natif, sans modification de ce script pour passer le contrÃ´le.

RÃ©serves Firefox conservÃ©es : occurrences Â« Image corrupt or truncated. Â» avec URL/horodatage dans BROWSER.json et les journaux hÃ©ritÃ©s ; polices externes non chargÃ©es dans la recette isolÃ©e ; restrictions autoplay selon contexte. Le refus contrÃ´lÃ© de musique est explicitement simulÃ©, distinct dâ€™un refus natif observÃ©. Les Ã©vÃ©nements playing et les pistes audio enregistrÃ©es prouvent lâ€™activitÃ© du lecteur et du signal ; ils ne constituent pas une Ã©coute humaine ni une certification de tous les navigateurs.

La recherche tactique est volontairement limitÃ©e Ã  douze attaquants, 8191 nÅ“uds pour le direct et 8192 Ã©tats pour les Ã©changes simples publics. Les effets publics inconnus invalident la preuve ; aucune carte cachÃ©e ni ordre de pioche privÃ© nâ€™est utilisÃ©. RÃ©Ã©valuation aprÃ¨s chaque action native ; aucune optimalitÃ© gÃ©nÃ©rale annoncÃ©e.

La validation esthÃ©tique, sonore et ludique reste Ã  Daddy. Les 108 nouvelles compositions source nâ€™ont pas leur recette native complÃ¨te ; les 56 chapitres nâ€™ont pas leurs contenus canoniques. La livraison nâ€™est donc pas dÃ©clarÃ©e entiÃ¨rement PASS.

Le redémarrage final du helper a remplacé son rapport agrégé BROWSER.json du cycle de 13 h. L’archive du cycle précédent, les preuves dédiées (y compris les deux observations musicales) et les erreurs de travail restent disponibles ; l’exhaustivité de cet ancien journal agrégé n’est pas revendiquée. Le journal du cycle final est conservé séparément à la remise.

Diffcheck brut : deux alertes de blancs de fin de ligne aux lignes 4/5 du référentiel canonique (sauts de ligne Markdown déjà présents dans le document fourni). Le canon est conservé à l’identique ; ces alertes restent dans DIFF-FINAL-BRUT.log. Le contrôle de tous les autres fichiers ne signale aucun blanc fautif. Aucun réglage Git permanent n’a été modifié.
