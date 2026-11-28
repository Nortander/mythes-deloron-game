# R000028 — Récolte hiémale

> **Mythes d'Éloron — Spécification fonctionnelle et cas de test**  
> **Statut :** arbitrages de conception validés par Daddy  
> **Dernière consolidation :** 28 novembre 2026  
> **Objet :** document de référence pour l'implémentation et la non-régression, à rapprocher de l'export de cartes actuellement utilisé dans le Workspace.

## 1. Identité, production et construction du deck

| Propriété | Valeur validée |
| --- | --- |
| Identifiant | `R000028` |
| Nom en jeu | **Récolte hiémale** |
| Type | Approvisionnement |
| Faction | Elfes de glace |
| Production initiale et maximale | **3 Nourritures** par exemplaire |
| Condition de deck | **Au moins 15 cartes Serviteur de faction Elfes de glace dans le deck de départ** |
| Nombre maximal par deck | **2 exemplaires** |
| Destruction à épuisement | **Non** : une production à zéro n'enlève pas la carte du terrain |

La condition des 15 serviteurs se vérifie à partir du **deck de départ**, et non de la pioche ou du terrain à l'instant de jeu. La limite de deux exemplaires est **définitivement validée**, et non une suggestion d'équilibrage.

> **Terminologie :** « production » désigne la quantité de Nourriture apportée par chaque exemplaire de la carte. La diminution décrite ci-dessous modifie cette production, et non une réserve de ressources consommée au moment de payer un coût.

## 2. Événement qui diminue la production

Lorsqu'un joueur **joue depuis sa main une carte Serviteur dont le coût comprend au moins 1 Nourriture**, diminuer de **1 exactement** la production d'**un seul** exemplaire allié éligible de `R000028`.

- La réduction est **toujours de 1**, même si le serviteur coûte 2, 3 ou davantage de Nourriture.
- Un serviteur joué depuis la main dont le coût ne comprend **aucune Nourriture** ne déclenche pas cet effet.
- Jouer un **sort** ne déclenche pas cet effet, même si son coût comprend de la Nourriture.
- Une unité qui apparaît sur le terrain par une autre voie que **jouer une carte Serviteur depuis la main** ne déclenche pas cet effet à elle seule (invocation automatique, transformation, création d'unité, etc.).
- Si aucun exemplaire allié de `R000028` ne peut légalement perdre 1, l'événement n'entraîne aucune diminution.
- Une carte à 0 reste en jeu.

**Note pour l'implémentation :** distinguer l'événement « carte Serviteur jouée depuis la main » des événements génériques « unité entre sur le terrain ». Éviter tout double déclenchement.

## 3. Choix d'un exemplaire quand plusieurs récoltes sont en jeu

Pour chaque événement de consommation défini en section 2 :

1. Recenser tous les exemplaires alliés de `R000028` sur le terrain.
2. Écarter les exemplaires dont la production est déjà à leur **minimum applicable** (section 4).
3. Parmi les exemplaires encore éligibles, rechercher la **production actuelle la plus élevée**.
4. S'il reste plusieurs exemplaires ayant cette valeur maximale, **choisir aléatoirement un seul** de ces exemplaires éligibles.
5. Retirer **1 Nourriture de production** à l'unique exemplaire sélectionné.
6. Évaluer si cet exemplaire vient d'atteindre son minimum, auquel cas activer sa régénération (section 5).

**Il ne faut jamais retirer 1 à chaque exemplaire simultanément pour un seul serviteur joué.** Les égalités se départagent parmi les exemplaires **éligibles** seulement, jamais parmi ceux déjà bloqués au minimum.

| Production A / B | Druide allié ? | Résultat après un serviteur éligible |
| --- | --- | --- |
| 3 / 2 | Non | 2 / 2 |
| 2 / 2 | Non | 1 / 2 **ou** 2 / 1, aléatoirement |
| 1 / 0 | Non | 0 / 0 |
| 0 / 0 | Non | 0 / 0 (aucune réduction) |
| 2 / 1 | Oui | 1 / 1 |
| 1 / 1 | Oui | 1 / 1 (aucune réduction) |

## 4. Minimum de production et Druide des fleurs de glace

Le **minimum applicable** de chaque récolte est :

- **0** tant qu'aucun `Druide des fleurs de glace` allié n'est sur le terrain ;
- **1** tant qu'**au moins un** `Druide des fleurs de glace` allié est sur le terrain.

Deux Druides ou davantage ne cumulent pas cet effet : le minimum reste **1**.

### 4.1. Arrivée d'un Druide

Lorsque l'effet de protection passe de l'état **absent** à l'état **présent** :

- Chaque récolte alliée produisant **0** passe **immédiatement à 1**. Cette restauration immédiate n'attend **pas** le début du prochain tour.
- Chaque récolte alliée produisant **1** et n'ayant pas de régénération active **entre en régénération**, puisqu'elle se trouve désormais à son minimum applicable.
- Les récoltes déjà en régénération conservent leur état.
- La restauration immédiate de **0 → 1** n'est **pas** une seconde récupération périodique : le `+1` périodique ne survient qu'au début d'un tour éligible.
- Une récolte initialement à 0 était normalement déjà en régénération ; cette arrivée de Druide ne doit ni réinitialiser ni dupliquer son cycle.

### 4.2. Départ d'un Druide

Lorsque **le dernier** Druide allié quitte le terrain :

- Le minimum de chaque récolte redevient **0**.
- La production **ne baisse pas immédiatement**. Une récolte à 1 reste à 1 ; elle pourra descendre à 0 lors d'une **prochaine** consommation admissible.
- Les états de régénération déjà actifs restent actifs.
- Si d'autres Druides alliés restent en jeu, le minimum demeure 1 et aucun changement de seuil n'a lieu.

**Principe validé :** le Druide peut **augmenter immédiatement** une production de 0 à 1 lorsqu'il apporte sa protection ; il ne provoque **jamais une diminution immédiate** de production en arrivant ou en partant.

## 5. Régénération : une machine à états par exemplaire

Chaque exemplaire de `R000028` possède **son propre état** de régénération (`inactive` / `active`).

### 5.1. Début du cycle

Un exemplaire **active sa régénération** lorsqu'il **atteint son minimum applicable** :

- par une diminution due à un serviteur joué depuis la main ;
- ou en raison de l'arrivée d'un Druide qui fait de **1** le nouveau minimum, alors que la récolte est à 1 et n'était pas déjà en régénération.

La simple présence d'une récolte à 2 **hors régénération** n'autorise **aucune récupération périodique**.

### 5.2. Récupération périodique et consommation pendant la régénération

Au **début de chacun des tours suivants du joueur**, chaque exemplaire dont la régénération est active gagne **+1 Nourriture de production**, dans la limite de **3**.

- Tous les exemplaires en régénération se récupèrent **indépendamment** (+1 chacun).
- Les serviteurs joués depuis la main qui coûtent de la Nourriture continuent de produire leur diminution normale (sections 2 et 3) **pendant la régénération**.
- Ces diminutions **ne suspendent et ne réinitialisent pas** la régénération ; elles peuvent simplement ralentir son retour à 3.
- Retomber au minimum alors qu'un cycle est déjà actif ne crée pas un second cycle ou une seconde récupération.
- La production ne dépasse **jamais 3**.
- L'effet de régénération est **récurrent** : il n'est pas limité à une activation par partie.

### 5.3. Fin du cycle et nouveau cycle

Dès que la production atteint **3**, la régénération de cet exemplaire se **termine**. Tant que sa production reste au-dessus du minimum applicable, elle **ne remonte plus automatiquement** au début des tours.

Après de nouvelles diminutions, si la production atteint **à nouveau** son minimum applicable, **un nouveau cycle** démarre. Le nombre de cycles n'est pas limité.

### 5.4. Exemple sans Druide

| Étape | Production | Régénération |
| --- | ---: | --- |
| Apparition de la carte | 3 | Inactive |
| 1er serviteur avec Nourriture joué depuis la main | 2 | Inactive |
| 2e serviteur | 1 | Inactive |
| 3e serviteur | 0 | **Active** |
| Début du tour suivant | 1 | Active |
| Nouveau serviteur avec Nourriture | 0 | Active |
| Début du tour suivant | 1 | Active |
| Début du tour suivant, sans autre consommation | 2 | Active |
| Début du tour suivant | 3 | **Inactive** (cycle terminé) |
| Nouveau serviteur avec Nourriture | 2 | Inactive (pas de +1 au tour suivant) |

### 5.5. Exemple avec deux récoltes

- A produit **0**, régénération active.
- B produit **2**, régénération active.
- Au début du tour suivant : **A passe à 1 ; B passe à 3**.
- B termine son cycle ; A poursuit le sien.
- Un prochain événement de consommation sélectionnera toujours **l'exemplaire éligible le plus productif**, qu'il soit ou non en régénération.

## 6. Ordre des effets et invariants techniques

Pour éviter toute divergence fonctionnelle :

1. Lors de l'arrivée ou du départ du **premier / dernier** Druide allié, actualiser le minimum applicable et appliquer les ajustements immédiats autorisés (section 4), **sans générer une récupération périodique artificielle**.
2. Lorsqu'un serviteur avec coût de Nourriture est joué depuis la main, sélectionner **une seule** récolte d'après la production **actuelle** et le minimum **actuel**, puis appliquer au plus une diminution de 1.
3. Après la diminution, vérifier si la récolte vient d'atteindre son minimum et, si nécessaire, activer son cycle.
4. Au début du tour du propriétaire, récupérer **+1 par récolte en régénération**, plafonné à 3 ; mettre fin au cycle dès qu'elle atteint 3.
5. Une variation de seuil ne provoque jamais directement une perte de production ; la restauration de 0 à 1 à l'arrivée du Druide, elle, est **immédiate**.

**Invariants :** production entière entre 0 et 3 ; production au minimum 1 **tant que la protection du Druide est active** ; une seule réduction par événement de consommation ; état de régénération indépendant par exemplaire ; pas de régénération automatique en phase inactive.

## 7. Scénarios de test exigés

### Composition du deck

- [ ] 14 serviteurs Elfes de glace dans le deck de départ : condition non satisfaite.
- [ ] 15 serviteurs Elfes de glace : condition satisfaite.
- [ ] Un troisième exemplaire de R000028 dans le deck : refus selon les contraintes de construction applicables.

### Déclencheur et consommation

- [ ] Serviteur joué depuis la main, coût sans Nourriture : **0 réduction**.
- [ ] Serviteur joué depuis la main, coût avec 1 Nourriture : **−1**.
- [ ] Serviteur joué depuis la main, coût avec plusieurs Nourritures : **−1**, pas davantage.
- [ ] Sort joué depuis la main (même coûtant de la Nourriture) : **0 réduction**.
- [ ] Unité créée ou invoquée autrement que par un Serviteur joué depuis la main : **0 réduction**.
- [ ] Deux récoltes : **une seule** perd 1 par événement.
- [ ] Exemplaires 3 / 2 : le 3 est choisi ; 2 / 2 : départage aléatoire.
- [ ] Tous les exemplaires au minimum : pas de diminution.

### Protection du Druide

- [ ] Aucun Druide : minimum 0.
- [ ] Un Druide : minimum 1.
- [ ] Plusieurs Druides : minimum **toujours 1**, pas de cumul.
- [ ] Récolte à 0, arrivée du premier Druide : **1 immédiatement**.
- [ ] Récolte à 1 hors régénération, arrivée du premier Druide : activation du cycle.
- [ ] Récolte à 1, départ du dernier Druide : reste à 1, minimum devient 0.
- [ ] Deux Druides présents, départ d'un seul : protection maintenue.
- [ ] Avec Druide, récoltes 2 / 1 : diminution uniquement de celle à 2 ; 1 / 1 : aucune diminution.

### Cycles de régénération

- [ ] Récolte à 2 hors régénération : aucun +1 automatique.
- [ ] Atteinte du minimum : activation du cycle.
- [ ] Début du tour suivant : +1 par exemplaire en régénération, au plus jusqu'à 3.
- [ ] Consommation pendant le cycle : réduction normale, cycle maintenu.
- [ ] Retour à 3 : cycle terminé.
- [ ] Après un retour à 3, redescente à 2 : pas de régénération sans nouvelle atteinte du minimum.
- [ ] Nouvelle atteinte du minimum : nouveau cycle possible.
- [ ] Deux exemplaires à des valeurs / états de régénération différents : récupération indépendante.
- [ ] Arrivée d'un Druide à une récolte à 0 en régénération : correction immédiate à 1, **sans +1 périodique supplémentaire immédiat**.

### Robustesse / régressions

- [ ] Une carte épuisée à 0 reste sur le terrain.
- [ ] Pas de double déclenchement lors d'une seule action de jeu.
- [ ] Les autres cartes Approvisionnement conservent leur comportement habituel.
- [ ] Les valeurs et états sont correctement actualisés lors des interactions avec le Druide.

## 8. Intention de conception (à préserver)

Les **Elfes de glace** vivent dans un environnement naturellement pauvre en nourriture. Leur savoir-faire leur permet une **production initiale élevée** malgré cette rareté, mais la consommation épuise progressivement le rendement ; ils doivent alterner développement, **frugalité**, **rationnement** et **repos des ressources**. Les serviteurs ne coûtant pas de Nourriture rendent ces périodes stratégiquement jouables.

Les **Elfes des bois**, à l'inverse, bénéficient d'un environnement plus généreux et peuvent développer une économie alimentaire beaucoup plus importante en milieu et fin de partie, notamment grâce à des cartes comme **Buissons à baies**, **Jardins botaniques** et **Envoûteuse**.

Le Druide des fleurs de glace joue un rôle de **préservation / restauration du minimum vital**, et non de bonus illimité de production. **Ne pas convertir cette carte en Approvisionnement à production constante** : son identité est l'alternance entre épuisement et régénération.

## 9. Consignes à Cody et intégration au Workspace

1. Confronter cette spécification à la dernière version de l'export et aux implémentations existantes, sans supposer que tout le texte figure déjà dans les fichiers suivis.
2. Ajouter cette documentation au **dossier de spécifications fonctionnelles approprié** du Workspace après vérification de son arborescence (ne pas créer arbitrairement une nouvelle structure parallèle).
3. Documenter les points de raccordement au moteur : événement de jeu depuis la main, calcul dynamique du minimum, état de régénération par instance, déclenchement de début de tour, sélection aléatoire en cas d'égalité.
4. Implémenter les tests de la section 7 et vérifier l'absence de régression.
5. Signaler explicitement tout cas ou ordre d'effets incompatible avec la mécanique existante **avant de substituer une autre règle**.
6. Respecter les consignes habituelles de sécurité du projet : ne travailler que dans `G:\Mythes-d-Eloron-Workspace`, jamais dans `F:\`, et ne pas publier de commit/push sans autorisation explicite.

---

**Provenance :** décisions de conception explicitement validées par Daddy dans ses échanges avec Boy, consolidées au 28 novembre 2026. Ce document décrit les **règles souhaitées** et non un constat d'implémentation déjà réalisée ou testée.
