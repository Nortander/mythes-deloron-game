# ALPHA-P8E — Provenance des médias

Les originaux sont conservés. Aucun PNG d’origine n’a été écrasé, recoloré globalement ou recompressé. Les empreintes, tailles décodées et rectangles alpha sont dans ALPHA_P8E_MEDIA_MANIFEST.json. Les six dérivés du menu sont créés par l’outil image_gen intégré ; aucun appel CLI ni nouvelle génération sonore.

## Fond et supports

Source : assets/menu/menu-alpha-incomplete.png, 1672×941. Le dérivé menu-p8e-background.png enlève entièrement les six anciens supports, gemmes et lettres, en raccordant le mur et le sol. L’affichage conserve en superposition le haut de l’original, opaque jusqu’à 43 % puis fondu jusqu’à 47 %. Le titre, son symbole et l’architecture supérieure restent donc les pixels de l’original ; les anciens supports commencent sous la zone conservée.

Instruction de génération du fond : conserver la scène, son angle de vue, ses textures de pierre, son éclairage et son identité ; remplacer toute l’ancienne rangée par un mur et un sol continus, sans nouveaux boutons, texte, emblème ou reflet. Résultat distinct, à la résolution de la source.

Source du support : mêmes socles en marbre dans le menu original. Instruction : un seul support octogonal vide, carré aux coins coupés, frontal, sans inclinaison, pierre claire biseautée et centre de pierre sombre, fond transparent, sans gemme, texte, or, motif, reflet ou halo. menu-p8e-pedestal.png est répété six fois, sans perspective ni rotation.

## Gemmes

Sources : IC00000ORDI-P8D.png, IC00000CAMPAGNE.png, IC00000COLLECTION.png et IC00000PARAM.png. Instruction commune : reconstruire une gemme carrée/octogonale frontale de même famille, conserver la couleur et les facettes, retirer complètement les lettres/gravures et reconstruire le centre ; aucun texte, symbole, bordure d’or ajoutée, ombre, halo ou reflet ; transparence et détails nets. Sorties distinctes menu-p8e-solo/campaign/collection/settings.png.

Leur alpha visible est mesuré sans modifier les pixels. Une mise à l’échelle uniforme et une fenêtre octogonale commune normalisent l’emprise visible ; cette fenêtre peut rogner les seules marges/facettes extérieures les plus larges. Les proportions internes ne sont pas étirées. Les quatre libellés HTML utilisent la même famille/épaisseur, blanc légèrement teinté. Le libellé Solo a deux lignes et une taille adaptée à sa longueur. Le halo de survol est limité à la silhouette du bouton, sans projection sur le sol ni ajout de contour jaune. La fidélité artistique et l’équilibre lumineux restent soumis à Daddy.

## Autres médias

- ICONE_CADENAS.png : source exacte, sans modification ; cadrage CSS calculé depuis l’alpha visible [302,130,1000,1048] dans 1312×1199. Le sujet occupe environ 75 % de la hauteur d’un slot carré, avec ses proportions conservées. Second emplacement bloqué de Nécropole uniquement.
- CAMP_ARRIEREPLAN_2.png : source exacte, 4674×2629, sans modification ; fond du Souffle de l’Hiver avec le même voile/flou que Convocation.
- EDB000017-P8E.png : copie binaire distincte de EDB000017 (alter).png, 1024×1536. Variante retravaillée présente dans le Workspace ; l’original EDB000017.png est également conservé. Aucune retouche générative de cette illustration.
- EN000016.png : illustration canonique nommée par ID, 1448×1086, sans modification. Les variantes alter 1/2/3 restent conservées et inutilisées ; aucun média générique.

Tous les chemins nécessaires sont recensés individuellement dans la liste fermée du dépôt. Les illustrations/statistiques/sons des autres cartes restent inchangés.

Après le retour Daddy du 23 décembre, l’illustration d’Ashawe est remontée par object-position:center 95% dans les cadres du jeu et de la Collection, pour inclure l’extrémité métallique du bâton. Les pixels et l’empreinte du PNG restent inchangés.
